import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const pw=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const fixture=`<!doctype html><html lang="tr"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><link rel="stylesheet" href="/src/mission-shell.css">
<header><div class="top"><div class="header-actions"></div></div></header>
<main><section id="terminal"><nav><a href="#atlas">Atlas</a></nav><section class="quiet-scan" id="chart-panel">
<label>Grafik notu<input id="note"></label><button id="upload" type="button">Yükle</button><div id="stage" style="height:340px" tabindex="0">Fixture chart</div></section></section>
<section id="atlas"></section></main>
<script type="module">
import {installMissionShell} from '/src/mission-shell.js';
import {createScanReview} from '/src/scan-review.js';
const el=id=>document.getElementById(id);
const phrase=(_,tr)=>tr;
const panel=el('chart-panel'), stage=el('stage'), upload=el('upload');
const mount=installMissionShell({header:document.querySelector('header'),terminal:el('terminal'),atlas:el('atlas'),nav:document.querySelector('nav'),chartPanel:panel,idleDelay:3000,sceneBusy:()=>!window.allowTheater});
mount.localize(phrase);
createScanReview(stage,upload,action=>{if(action==='jump'){stage.focus({preventScroll:true});stage.scrollIntoView();}})(
{visible:true,bodies:28,structure:true,axis:'auto',ticks:8,wicks:24,resolvedIdentity:true,symbol:'XAU/USD',minutes:60,match:null,geometric:{direction:'up',count:28}},phrase);
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/'){res.writeHead(200,{'content-type':'text/html'}).end(fixture);return;}
 if(!/^\/src\/[a-z0-9.-]+\.(?:css|js)$/.test(path)){res.writeHead(404).end();return;}
 try{res.writeHead(200,{'content-type':path.endsWith('.js')?'text/javascript':'text/css'}).end(await readFile('.'+path));}
 catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await (pw.chromium??pw.default?.chromium).launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<500});
  const errors=[],remote=[];page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:'))remote.push(r.url());});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('[data-ready]').waitFor();
  const jump=page.getByRole('button',{name:'Görseli grafikte aç'});
  await jump.waitFor();
  assert((await jump.boundingBox()).height>=44);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.equal(await page.locator('.scan-review-identity').textContent(),'XAU/USD · 60 dk · Yaklaşık fiyatlar');
  await jump.click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'stage');
  await page.locator('#note').focus();
  await page.evaluate(()=>window.allowTheater=true);
  const sky=page.locator('.mission-theater[open] canvas');
  await page.waitForTimeout(3200);
  assert.equal(await sky.count(),0,'idle animation must not interrupt a focused editable field');
  await jump.click();
  await sky.waitFor({timeout:12000});
  const read=()=>sky.evaluate(x=>x.toDataURL());
  const first=await read();
  await page.waitForTimeout(500);
  assert.notEqual(await read(),first,'the procedural scene renders different pixels without video');
  await page.getByRole('button',{name:/Grafiğe dönmek/}).click();
  await sky.waitFor({state:'detached'});
  assert.equal(await page.evaluate(()=>document.activeElement.id),'stage');
  assert.deepEqual(errors,[]);
  assert.deepEqual(remote,[]);
  await page.close();
  console.log(width+'px: direct image jump, 44px action, no interruption while editing, live canvas without remote assets, close returns focus.');
 }
}finally{await browser.close();server.close();}
