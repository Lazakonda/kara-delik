import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const wiring=app.slice(app.indexOf('let chartBreakoutContext=null'),app.indexOf('const updateAdaptiveObserver'));
const fixture=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><style>body{margin:8px;color:#eaf3ff;background:#0d1625;font:15px system-ui}main{max-width:800px}</style>
<main><h2>Altın · 5 dk</h2><p id=anchor></p><section id=report></section><button id=stale>Veri eskidi</button></main>
<script type=module>
import {mountStructureContext} from '/src/structure-context-view.js';
import {compareBreakoutContext,appendBreakoutComparison} from '/src/breakout-context.js';
const t=20000*86400, bars=Array.from({length:90},(_,i)=>[t+i*300,100,102,98,100]);
bars[76]=[bars[76][0],100,103,99,103];
bars[77]=[bars[77][0],103,103.4,99,101];
const phrase=(_en,tr)=>tr;
const seen=bars.slice(0,78);
Date.now=()=>(t+78*300)*1000;
const request=1,marketRevision=0,loadedInterval='5',source='Fixture',language=1,
  view='bars',replayEnd=null,chartOffset=0,state='ready',autoFollow=true,feedWarning=false;
const chartLevelStatus=()=>document.querySelector('#anchor'),priceText=String,timeLabel=String,liveCandidateContext=()=>({kind:'ready'});
${wiring.replace('Context(verified?bars:[]','Context(verified?seen:[]')}
updateChartStructureContext('latest');
appendBreakoutComparison(document.querySelector('#report'),compareBreakoutContext(bars,5),{phrase});
document.querySelector('#stale').onclick=()=>updateChartStructureContext('stale');
document.body.dataset.ready='yes';
</script></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/')return res.setHeader('Content-Type','text/html;charset=utf-8').end(fixture);
 if(!/^\/src\/[a-z0-9.-]+\.(js|css)$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,height] of [[320,330],[390,760],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const structure=page.locator('.structure-context');
  await structure.locator('summary').getByText(/Sahte yukarı kırılım/).click();
  assert.match(await structure.textContent(),/00:00–06:00 UTC.*Sahte yukarı kırılım/);
  assert.match(await structure.textContent(),/Üst \/ alt sınıra mesafe.*ATR/);
  const research=page.locator('.breakout-comparison');
  await research.locator('summary').click();
  assert.match(await research.textContent(),/18 ortak kapalı mum/);
  assert.match(await research.textContent(),/emri, kazanma oranı veya getiri değil/);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.getByRole('button',{name:'Veri eskidi'}).click();
  assert(!await structure.isVisible());
  assert(await research.isVisible());
  assert.deepEqual(errors,[]);
  await page.close();
  console.log(width+' px: false break, distances and UTC session appear in chart context; paired frozen comparisons and stale isolation.');
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
