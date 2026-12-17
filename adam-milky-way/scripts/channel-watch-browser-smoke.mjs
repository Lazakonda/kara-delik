import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=source.indexOf('const readSpiderChannel=createChannelChartReader();');
assert(start>=0,'missing chart integration');
const bridge=source.slice(start,source.indexOf('function draw() {',start));
assert.match(source,/channelWatch: \['Channel transitions', 'Kanal geçişleri'\]/);
assert.match(source,/if\(showLayer\('channelWatch'\)\)showSpiderChannel/);
assert.match(source,/showSpiderChannel\(context,closedBars,\{left:16,right/);
const fixture=`<!doctype html><html lang=tr class=mission-shell><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href="/src/observatory.css"><main id=terminal><section id=chart-panel class=panel>
<button id=toggle aria-pressed=false>Kanal geçişleri</button><canvas id=chart height=230 style="width:100%;height:230px"></canvas><div id=chart-context></div></section></main>
<script type=module>
import {createChannelChartReader,paintChannelWatch as paint} from '/src/channel-watch-chart.js';
import {mountChannelWatch} from '/src/channel-watch-view.js';
const t=1800000000,interval=300,wall=t+11*interval;
Date.now=()=>wall*1000;
let view='bars',state='ready',autoFollow=true,chartOffset=0,replayEnd=null,feedWarning=false,
 tracked=null,spotlight=null,ready=true,source='fixture',loadedInterval='5',language=1;
const currentSymbol=()=>['TEST/USD'],phrase=(en,tr)=>language?tr:en,priceText=x=>x.toFixed(2),timeLabel=String,
 byId=id=>document.getElementById(id),liveCandidateContext=()=>({kind:ready?'ready':'stale'});
const seed=[[95,98,94,96],[96,100,95,98],[98,99,92,94],[94,97,90,93],
 [93,99,92,98],[98,100.1,96,98],[98,99,92,95],[95,97,90.1,94],[94,98,92,96]];
const baseline=[...seed,[96,100,95,98],[98,100,95,96]].map((b,i)=>[t+i*interval,...b]);
let bars=baseline,currentPlot=null,layerEnabled=false;
const paintChannelWatch=(...args)=>{currentPlot=paint(...args);};
${bridge}
function draw(){
 currentPlot=null;
 const c=byId('chart');c.width=c.clientWidth;const right=c.width-8,step=(right-16)/11;
 if(!layerEnabled){spiderChannelPanel?.update(null);return;}
 showSpiderChannel(c.getContext('2d'),bars,{left:16,right,top:14,bottom:202,
   position:i=>16+(i+.5)*step,step,priceY:p=>180-(p-90)*8});
}
window.change=tile=>{
 source=tile==='source'?'another':'fixture';
 ready=!['stale','gap'].includes(tile); replayEnd=tile==='replay'?10:null; view=tile==='image'?'image':'bars';
 bars=tile==='trend'?baseline.map(([time],i)=>[time,100+i,102+i,99+i,101+i]):tile==='gap'?baseline.filter((_,i)=>i!==7):tile==='future'?[...baseline,[wall,98,145,80,130]]:baseline;
 draw();
};
byId('toggle').onclick=e=>{layerEnabled=!layerEnabled;e.target.setAttribute('aria-pressed',String(layerEnabled));draw();};
window.plotted=()=>currentPlot&&[currentPlot.lines.length,currentPlot.attempts.length];
draw();document.body.dataset.ready='yes';
</script></html>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://test').pathname;
 if(p==='/'){res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);return;}
 if(!/^\/src\/[\w-]+\.(js|css)$/.test(p)){res.writeHead(404).end();return;}
 try{res.writeHead(200,{'Content-Type':p.endsWith('.css')?'text/css':'text/javascript'})
  .end(await readFile(new URL('..'+p,import.meta.url)));}
 catch{res.end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:10000});
  assert.equal(await page.evaluate(()=>window.plotted()),null);
  await page.getByRole('button',{name:'Kanal geçişleri'}).click();
  const panel=page.locator('.channel-watch'),summary=panel.locator('summary');
  assert.equal(await summary.textContent(),'Çatı 1 · Zemin 0');
  assert.deepEqual(await page.evaluate(()=>window.plotted()),[2,0]);
  assert(!await panel.locator('ol').first().isVisible());
  assert((await summary.boundingBox()).height>=44);
  if(width<500)await summary.tap();else{await summary.focus();await page.keyboard.press('Enter');}
  await panel.getByText(/geri dönüş/).waitFor();
  assert.deepEqual(await page.evaluate(()=>window.plotted()),[2,1]);
  await page.evaluate(()=>window.change('future'));
  assert.equal(await summary.textContent(),'Çatı 1 · Zemin 0');
  await page.evaluate(()=>window.change('source'));
  assert(!await panel.locator('ol').first().isVisible());
  await page.evaluate(()=>window.change('trend'));
  assert.equal(await summary.textContent(),'Kanal doğrulanmadı');
  assert.equal(await page.evaluate(()=>window.plotted()),null);
  for(const tile of ['gap','stale','replay','image']){
   await page.evaluate(v=>window.change(v),tile);
   assert(!await panel.isVisible(),tile);
   assert.equal(await page.evaluate(()=>window.plotted()),null,tile);
  }
  await page.evaluate(()=>window.change('source'));
  await page.getByRole('button',{name:'Kanal geçişleri'}).click();
  assert(!await panel.isVisible());
  assert.equal(await page.evaluate(()=>window.plotted()),null);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  console.log(width+' px: two active edges, tap/keyboard details, open candle and wrong-context protection.');
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
