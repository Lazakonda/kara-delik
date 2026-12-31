import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const start=source.indexOf('let candleWindowReading=null'),end=source.indexOf('  const container = byId(\'chart-ohlc\');',start);
assert(start>=0&&end>start);
const glue=source.slice(start,end)+ '\n}';
const html=`<!doctype html><html lang=tr class="mission-shell mw-focus"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<section id=terminal><div class=chart-reading-layout><article id=chart-panel><div id=stage><canvas id=chart tabindex=0></canvas></div></article></div></section>
<dialog id=chart-drawer></dialog><button id=reader aria-expanded=false>ADAM</button>
<select id=lens><option value=5>5 dk</option><option value=60>1 saat</option></select>
<script type=module>
import {mountWorkbench} from '/src/workbench-shell.js';
import {mountCandleDataView} from '/src/candle-data-view.js';
import {candleVolume} from '/src/adam-volume-profile.js?v=99904';
import {derivedCandleVolume} from '/src/adam-volume-profile-derived.js?v=99978';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr,priceText=String;
let language=1,view='bars',state='ready',source='Kraken',loadedInterval='5',request=10,replayEnd=null,symbol='BTC/USD';
const real=[[1799999400,73,79,70,75],[1799999700,75,90,60,81],[1800000000,81,88,77,85]];
Date.now=()=>1800000150000;
const revealed=()=>replayEnd===null?real:real.slice(0,replayEnd),currentSymbol=()=>[symbol];
${glue}
const work=mountWorkbench({chart:byId('chart-panel'),drawer:byId('chart-drawer'),reader:byId('reader'),phrase,openDrawer:()=>{},closeDrawer:()=>{},
 dataWindow:()=>candleWindow??=makeCandleWindow()});
showOHLC(real[1]);
window.fixture={
 candle:(type)=>{
  if(type==='forming')showOHLC(real[2],{forming:true});
  if(type==='heikin')showOHLC(real[0]);
  if(type==='old')showOHLC(real[1]);
  if(type==='gap')showOHLC(real[1],{gapBefore:true});
  if(type==='wrongtime')byId('lens').value='60';
  if(type==='same')byId('lens').value='5';
  if(type==='replay')replayEnd=1;
  if(type==='image')view='image';
  if(type==='new'){
   view='bars';state='ready';source='biquote';symbol='XAU/USD';replayEnd=null;request++;
   showOHLC([1799999700,23,29,22,28]);
  }
  work.refresh();
 }
};
</script></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6500);
  await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.fixture);
  assert.equal(await page.locator('.mw-candle-data-view').count(),0);
  if(width<500)await page.getByRole('button',{name:'Araçlar',exact:true}).tap();
  await page.getByRole('button',{name:'Veri penceresi',exact:true})[width<500?'tap':'click']();
  const dialog=page.getByRole('dialog',{name:'Veri penceresi'}),fields=dialog.locator('dl dd'),status=dialog.locator('.mw-candle-data-status');
  await dialog.waitFor();
  const move=kind=>page.evaluate(kind=>window.fixture.candle(kind),kind);
  assert.deepEqual((await fields.allTextContents()).slice(2),['75','90','60','81','—']);
  assert.match(await status.innerText(),/Kapanmış mum/);
  await move('gap');assert.equal(await status.innerText(),'Kapanmış mum · Öncesinde zaman boşluğu');
  await move('old');assert.equal(await status.innerText(),'Kapanmış mum');
  await move('forming');assert.match(await status.innerText(),/Açık mum/);assert.equal((await fields.allTextContents())[5],'85');
  await move('gap');
  await move('wrongtime');assert.equal(await dialog.locator('dl').isVisible(),false);
  assert.doesNotMatch(await status.innerText(),/zaman boşluğu/);
  await move('same');await move('replay');assert.match(await status.innerText(),/veri|mum yok/);
  assert.doesNotMatch(await status.innerText(),/zaman boşluğu/);
  await move('heikin');assert.deepEqual((await fields.allTextContents()).slice(2),['73','79','70','75','—']);
  await move('image');assert.equal(await dialog.locator('dl').isVisible(),false);
  await move('new');assert.match(await dialog.locator('.mw-candle-data-source').innerText(),/XAU\/USD · biquote/);
  await dialog.getByRole('button',{name:'Kapat',exact:true}).click();await dialog.waitFor({state:'hidden'});
  assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.close();
 }
 console.log('Actual right data window: shown raw OHLC, missing volume, forming/replay/symbol scope and mobile/desktop at 320/390/1440.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
