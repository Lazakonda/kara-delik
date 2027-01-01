import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const fixture=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/mission-shell.css><style>
*{box-sizing:border-box}body{margin:0;background:#0c1220;color:white}
main{min-height:2200px}#chart-panel{margin-top:475px}#chart-control{min-height:44px}
@media (max-width:500px){#chart-panel{margin-top:730px}}
</style><body><header class=site-header><div class=top></div></header>
<main><section id=terminal><nav><a href="#atlas" id="scene-link">Samanyolu</a></nav><section id=chart-panel><button id=chart-control>Grafik kontrolü</button></section></section><section id=atlas></section></main>
<script type=module>
import {installMissionShell} from '/src/mission-shell.js';
const get=s=>document.querySelector(s);
installMissionShell({header:get('header'),terminal:get('#terminal'),atlas:get('#atlas'),nav:get('nav'),chartPanel:get('#chart-panel'),idleDelay:750}).localize((_,tr)=>tr);
window.ready=true;
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/')return res.setHeader('content-type','text/html;charset=utf-8').end(fixture);
 if(!/^\/src\/[a-z0-9.-]+\.(js|css)$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [initial,next] of[[{width:844,height:390},{width:390,height:760}],[{width:390,height:760},{width:844,height:390}]]){
  const page=await browser.newPage({viewport:initial,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.waitForFunction(()=>window.ready);
  const chart=page.locator('#chart-control');
  const original=await chart.evaluate(el=>{window.scrollTo(0,window.scrollY+el.getBoundingClientRect().top-115);el.focus({preventScroll:true});return {top:el.getBoundingClientRect().top,scroll:window.scrollY};});
  assert(original.scroll>300);
  const dialog=page.getByRole('dialog',{name:'Bekleme sahnesi · Samanyolu'});
  // Scenes are manual. Activate without shifting the chart's focus or scroll.
  assert.equal(await dialog.count(),0);
  await page.locator('#scene-link').dispatchEvent('click',{button:0});
  await dialog.waitFor({timeout:5000});
  await page.setViewportSize(next);
  await dialog.getByRole('button',{name:'Sahneyi kapat'}).click();
  await dialog.waitFor({state:'hidden'});
  await page.waitForFunction(()=>document.activeElement?.id==='chart-control');
  const position=await chart.evaluate(el=>({top:el.getBoundingClientRect().top,scroll:window.scrollY}));
  assert(Math.abs(position.top-original.top)<=2,JSON.stringify({original,position}));
  assert(Math.abs(position.scroll-original.scroll)>100,'orientation reflow changes the absolute scroll position');
  await page.locator('.mission-theater-canvas').waitFor({state:'detached',timeout:3000});
  assert.equal(await page.locator('.mission-theater canvas').count(),0);
  assert.deepEqual(errors,[]);
  console.log(initial.width+' → '+next.width+' px: the same chart control and viewport-relative position are restored after rotation.');
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
