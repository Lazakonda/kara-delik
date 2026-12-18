import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const code=await readFile('src/observatory.js','utf8');
const start=code.indexOf('    const alternatePriceView=priceViewGeometry('),end=code.indexOf('}else priceBars.forEach',start);
assert(start>=0&&end>start);
const drawBranch=code.slice(start,end)+'}';
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<div id=chart-types></div><canvas width=190 height=135 id=graph></canvas>
<script type=module>
import {mountChartPresentations} from '/src/chart-presentation.js';
import {mountChartSelectPopover} from '/src/chart-select-popover.js';
import {paintPriceView,priceViewGeometry} from '/src/chart-price-views.js';
import {drawSegmentedClose} from '/src/chart-viewport.js';
const container=document.querySelector('#chart-types'),phrase=(_,tr)=>tr;
const visibleBars=[[300,3,5,1,3],[600,3,7,1,5],[900,3,6,1,1],[1500,3,7,1,6],[1800,3,7,1,4]];
const closedBars=visibleBars.slice(0,4),breaks=[3],step=30,position=i=>20+i*step,priceY=x=>100-10*x,bottom=110;
const context=document.querySelector('canvas').getContext('2d');
let count=0;
function draw(chartType){
 context.clearRect(0,0,190,135);count++;
 ${drawBranch}
}
const localize=mountChartPresentations(container,draw);
localize(phrase);
for(const el of container.querySelectorAll('[data-tr]'))el.textContent=el.dataset.tr;
mountChartSelectPopover(container.querySelector('select'),{label:()=>phrase('Chart type','Grafik türü')});
window.pixel=(x,y)=>context.getImageData(x,y,1,1).data[3];
window.stats=()=>({count,bars:JSON.stringify(visibleBars)});
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;if(path==='/')return res.setHeader('Content-Type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:js|css)$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:650},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.waitForFunction(()=>window.stats);
  const toggle=page.getByRole('button',{name:/Grafik türü:/});
  const choose=async name=>{await toggle[width<500?'tap':'click']();await page.getByRole('option',{name,exact:true})[width<500?'tap':'click']();};
  const ink=(x,y)=>page.evaluate(([x,y])=>window.pixel(x,y),[x,y]),initial=await page.evaluate(()=>window.stats());
  await choose('İşaretli çizgi');assert((await ink(20,70))>100);assert.equal(await ink(95,65),0);
  await choose('Basamaklı çizgi');assert((await ink(35,69))>0);assert.equal(await ink(35,59),0);
  await choose('Baz çizgisi');assert((await ink(43,64))>0);
  await choose('Fiyat sütunları');assert((await ink(50,58))>0);assert.equal(await ink(95,58),0);
  const end=await page.evaluate(()=>window.stats());
  assert.equal(end.count-initial.count,4);assert.equal(end.bars,initial.bars);assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Four chart modes produce real Canvas ink, no drawn gap or changed OHLC, using touch and mouse at 320/390/1440.');
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
