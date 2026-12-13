import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const base=process.env.ADAM_MOBILE_BASE;
const captures=process.env.ADAM_MOBILE_CAPTURES;
if(captures)await mkdir(captures,{recursive:true});
const shell=`<!doctype html><html lang="tr" class="mission-shell"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css">
<link rel="stylesheet" href="/src/classic-quality.css">
<link rel="stylesheet" href="/src/mission-shell.css">
<title>ADAM · Mobil yerleşim örneği</title>
<main class="mission-main"><section class="terminal" id="terminal">
<div class="mission-dock"><strong class="mission-view-title">Piyasa grafiği</strong><nav class="top-nav">
<a href="#terminal" aria-current="location">Grafik</a><a href="#lab">Atölye</a>
<details class="top-nav-more"><summary>Diğer</summary><div class="top-nav-more-links"><a href="#history">Arşiv</a><a href="#journal">Günlük</a></div></details></nav>
</div>
<article id="chart-panel" class="chart-panel panel">
<header class="terminal-header"><div><p class="label">Kapanmış mumlar · 4 saat</p><h2>COPPERUSDT</h2></div>
<div class="toolbar"><label><span>Zaman dilimi</span><select aria-label="Zaman dilimi"><option>4 saat</option></select></label></div>
<div class="chart-actions-main"><label aria-label="Sembol"><input id="market-search" type="search" aria-label="Sembol ara" placeholder="Piyasa ara"></label><button id="quick-image">Grafik yükle</button><button id="open-chart-drawer">Grafik araçları</button></div>
<button class="trade-watch-launch">Takiptekiler <span class="trade-watch-count">4</span></button></header>
<div class="chart-stage" style="height:clamp(230px,60vw,350px)"><canvas id="chart"></canvas></div>
<div class="chart-meta"><div id="chart-context" class="chart-context"><p class="chart-decision-summary" data-data="ready">Veri: Güncel kapanmış mumlar · Giriş: Teyit için mum kapanışı bekleniyor</p></div></div>
</article>
<dialog class="trade-desk" id="trade-desk" aria-labelledby="trade-desk-title">
<div class="trade-desk-chrome"><header class="trade-desk-header"><h2 id="trade-desk-title">İşlem masası</h2><button id="desk-close">Grafiğe geç</button></header>
<div class="trade-desk-tabs"><button aria-pressed="true">Senaryo tara</button><button aria-pressed="false">Takiptekiler</button></div></div>
<section class="trade-desk-hero"><small class="trade-desk-eyebrow">Kapanmış mumlar</small><h3 class="trade-desk-hero-title">Senaryo tara</h3><p class="trade-desk-hero-help">Teyitli senaryoları, bekleyen tetikleri ve veri durumunu ayrı ayrı gör.</p></section>
<div class="trade-desk-overview"><button class="trade-desk-stat" aria-pressed="true"><strong>2</strong><span>Teyitli</span></button><button class="trade-desk-stat" aria-pressed="false"><strong>7</strong><span>Tetik bekliyor</span></button><button class="trade-desk-stat" aria-pressed="false"><strong>18</strong><span>Piyasa ve veri durumu</span></button></div>
<div class="trade-desk-results">${[...Array(21)].map((_,i)=>`<article class="trade-desk-card" data-kind="scenario"><h3>${i?'BTC/USD':'COPPERUSDT'}</h3><p class="trade-desk-meta">4 saat · kaynak doğrulandı</p><p class="trade-plan-title">Kırılım · tetik bekleniyor</p><button>Grafiği aç</button></article>`).join('')}</div>
</dialog>
</section></main>
<script type="module">
import {mountScenarioTriggerStrip,mountScenarioTriggerMarker} from '/src/scenario-trigger-display.js';
const tr=(_,text)=>text, cost=0, price=n=>n.toFixed(2), dialog=document.querySelector('#trade-desk');
const launch=document.createElement('button');launch.className='trade-desk-launch';launch.textContent='İşlem masası';document.querySelector('.mission-view-title').after(launch);launch.onclick=()=>dialog.showModal();
document.querySelector('#desk-close').onclick=()=>dialog.close();
const strip=mountScenarioTriggerStrip(document.querySelector('#chart-context'));
const model={stage:'waiting',source:'Kraken',direction:1,mode:'breakout',automatic:true,trigger:112.4,levels:null,
 bracket:{floor:112.52,stop:110.12,target:117.8,clearance:.12}};
strip(model,tr,price,'fixture');
mountScenarioTriggerMarker(document.querySelector('#chart'),button=>strip.toggleFrom(button))({model,top:130,...strip.markerState()},tr,price);
document.body.dataset.ready='yes';
</script>`;
const serve=(res,code,content)=>res.writeHead(200,{'Content-Type':code}).end(content);
const server=createServer(async(req,res)=>{
  const url=new URL(req.url,'http://local'),path=url.pathname;
  if(path==='/fixture')return serve(res,'text/html',url.searchParams.has('base')&&base?shell.replace('/src/observatory.css','/base.css'):shell);
  const file=resolve(path==='/base.css'&&base?base:root, path==='/base.css'&&base?'src/observatory.css':path.slice(1));
  if(!file.startsWith((path==='/base.css'&&base?resolve(base):root)+sep)){res.writeHead(403).end();return;}
  try{serve(res,file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'text/html',await readFile(file));}
  catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const fits=el=>el.scrollWidth<=el.clientWidth+1;
try{
 for(const width of [320,390,667,1440]){
  const page=await browser.newPage({viewport:{width,height:width===320?650:width===390?800:width===667?375:900},
    isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'/fixture');await page.locator('body[data-ready=yes]').waitFor();
  if(base&&captures){
   await page.goto(origin+'/fixture?base');await page.locator('body[data-ready=yes]').waitFor();
   await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
   await page.locator('#trade-desk').evaluate(el=>{el.scrollTop=620;});
   const clipped=await page.locator('#desk-close').evaluate(n=>{const r=n.getBoundingClientRect();return !n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});
   assert(clipped,'baseline scroll hides the close action at '+width);
   await page.screenshot({path:resolve(captures,'before-desk-'+width+'.png')});
   await page.goto(origin+'/fixture');await page.locator('body[data-ready=yes]').waitFor();
  }
  assert(await page.locator('#chart-panel').evaluate(fits),'chart container fits '+width);
  await page.getByRole('button',{name:/Tetik: şu seviyedeki/}).click();
  const details=page.getByRole('region',{name:/Teyit gelirse/});
  await details.waitFor();
  assert(await details.evaluate(fits),'trigger details fit '+width);
  if(captures){await page.locator('#chart-panel').screenshot({path:resolve(captures,'after-chart-'+width+'.png')});}
  await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
  const desk=page.locator('#trade-desk');
  assert(await desk.evaluate(fits),'desk fits '+width);
  const close=page.getByRole('button',{name:'Grafiğe geç',exact:true});
  const act=desk.getByRole('button',{name:'Takiptekiler',exact:true});
  const before=await close.boundingBox(),tabBefore=await act.boundingBox();
  await desk.evaluate(el=>{el.scrollTop=620;});
  const after=await close.boundingBox();
  assert(Math.abs(before.y-after.y)<8,'close stays reachable after scrolling at '+width);
  assert(await close.evaluate(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'close unobstructed');
  assert(after.height>=44,'close target >=44px');
  const tabAfter=await act.boundingBox();
  assert(Math.abs(tabAfter.y-tabBefore.y)<8&&tabAfter.height>=44,'tabs remain pinned and touchable');
  assert(await act.evaluate(n=>{const r=n.getBoundingClientRect();return n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));}),'watch tab is unobstructed');
  if(captures)await page.screenshot({path:resolve(captures,'after-desk-'+width+'.png')});
  await close.click();assert(!await desk.isVisible());
  assert.deepEqual(errors,[]);
  console.log(width+' px: chart and trigger fit; scrolled scan drawer keeps its unobstructed 44px close target.');
  await page.close();
 }
} finally {await browser.close();await new Promise(r=>server.close(r));}
