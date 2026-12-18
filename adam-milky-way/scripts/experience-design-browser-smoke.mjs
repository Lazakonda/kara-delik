import assert from 'node:assert/strict';
import {readFile,mkdir} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve,sep} from 'node:path';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const preview=`<!doctype html>
<html lang="tr" class="mission-shell"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/mission-shell.css"><link rel="stylesheet" href="/src/observatory.css">
<title>ADAM çalışma alanı</title><body><main class="mission-main">
<section class="terminal" id="terminal">
  <div class="mission-dock"><strong class="mission-view-title">Piyasa grafiği</strong><nav class="top-nav">
    <a href="#terminal" aria-current="location">Grafik</a>
    <button id="lab-link">Atölye</button><button id="history-link">Arşiv</button><button id="journal-link">Günlük</button>
    <a href="#atlas">Samanyolu</a></nav><button class="trade-desk-launch">İşlem masası</button></div>
  <article class="panel chart-panel" id="chart-panel">
    <header class="terminal-header"><div><p class="label">Kraken · 5 dk</p><h2>BTC / USD</h2></div></header>
    <div id="chart-context"><p class="chart-decision-summary" data-data="ready">Veri: Güncel kapanmış mumlar · Giriş: Teyit için mum kapanışı bekleniyor</p></div>
    <div class="chart-stage"></div>
  </article>
</section>
<section id="atlas" class="atlas"><canvas id="galaxy"></canvas><div class="intro"><h2>Samanyolu</h2></div></section></main>
<dialog id="chart-drawer" aria-labelledby="chart-drawer-title"><div class="drawer-header"><h2 id="chart-drawer-title">Atölye</h2><button id="drawer-close">Kapat</button></div>
<div id="drawer-body" class="drawer-body">
<section id="lab-detail" data-panel="validation"><div class="workshop-pair-grid"><article><h4>Kırılım</h4><p>Sonraki dönem · 12 mum</p></article><article><h4>Geri çekilme</h4><p>Aynı veri · aynı masraf</p></article></div></section>
<section id="history-detail" data-panel="history" hidden><details class="archive-import-disclosure"><summary>CSV içe aktar</summary>Önizleme</details></section>
<section id="journal-detail" data-panel="journal" hidden><ul id="journal-list"><li><strong>BTC/USD · 5m</strong><p class="journal-decision-context">Not anında: Teyit için mum kapanışı bekleniyor</p></li></ul></section>
</div></dialog>
<script type="module">
import {mountExperiencePanel,mountExperienceAtlas} from './src/experience-design.js';
const dialog=document.querySelector('dialog');
const visual=mountExperiencePanel(document.querySelector('#drawer-body'));
mountExperienceAtlas(document.querySelector('#atlas'))((_,tr)=>tr);
for(const [button,key,title] of [['lab','validation','Atölye'],['history','history','Arşiv'],['journal','journal','Günlük']]){
 document.querySelector('#'+button+'-link').onclick=()=>{
  visual(key,(_,tr)=>tr);
  document.querySelector('#chart-drawer-title').textContent=title;
  dialog.querySelectorAll('[data-panel]').forEach(node=>{if(!node.classList.contains('experience-panel-intro'))node.hidden=node.dataset.panel!==key});
  dialog.showModal();
 }
}
document.querySelector('#drawer-close').onclick=()=>dialog.close();
document.body.dataset.ready='yes';
</script></body></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/preview'){res.writeHead(200,{'Content-Type':'text/html'}).end(preview);return;}
 const file=resolve(root,path.slice(1));
 if(!file.startsWith(root+sep)){res.writeHead(403).end();return;}
 try{
  const mime=file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':file.endsWith('.html')?'text/html':
    file.endsWith('.webp')?'image/webp':file.endsWith('.json')?'application/json':'application/octet-stream';
  res.writeHead(200,{'Content-Type':mime}).end(await readFile(file));
 }catch{res.writeHead(404).end();}
});
await new Promise(done=>server.listen(0,'127.0.0.1',done));
const origin='http://127.0.0.1:'+server.address().port;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const captures=process.env.ADAM_EXPERIENCE_CAPTURES;
if(captures)await mkdir(captures,{recursive:true});
try{
 for(const [width,height] of [[320,720],[390,720],[768,900],[1440,900],[320,330],[390,360],[667,375],[844,390]]){
  const short=height<=500;
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce',isMobile:width<500,hasTouch:width<500});
  if(width===320&&!short)await page.emulateMedia({forcedColors:'active',reducedMotion:'reduce'});
  const errs=[];
  page.on('pageerror',e=>errs.push(e.message));
  await page.goto(origin+'/index.html');
  await page.getByRole('button',{name:'Türkçe'}).click();
  await page.getByRole('button',{name:'Terminali aç'}).waitFor();
  assert(await page.getByRole('heading',{name:'Terminale giriş'}).isVisible());
  assert.equal(await page.locator('#access-galaxy').count(),0);
  assert(await page.locator('#access-submit').evaluate(el=>el.getBoundingClientRect().height>=44));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'entry fits viewport');
  if(captures&&(short||[390,1440].includes(width)))await page.screenshot({path:resolve(captures,'giris-'+width+'x'+height+'.png')});
  if(short){
   const button=await page.locator('#access-submit').boundingBox();
   assert(button.y+button.height<=height,'password and submit above fold at '+width+'x'+height);
   await page.getByRole('button',{name:"Parolayı göster"}).click();
   assert.equal(await page.locator('#access-password').getAttribute('type'),'text');
   await page.getByRole('button',{name:"Parolayı gizle"}).click();
   assert.equal(await page.locator('#access-password').getAttribute('type'),'password');
   assert.equal(await page.locator('.access-photo-caption').count(),0,'no photo credit or background overlays on the gate');
  }
  await page.goto(origin+'/preview');
  await page.locator('body[data-ready=yes]').waitFor();
  assert(await page.locator('#chart-context').getByText(/Güncel kapanmış mumlar/).isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'workspace fits viewport');
  for(const [name,note] of [['Atölye','İki kuralı aynı mumlar ve masraflarla test eder.'],['Arşiv','Kayıtlar sembol, periyot ve kaynağa göre ayrılır.'],['Günlük','']]){
   await page.getByRole('button',{name,exact:true}).click();
   const dial=page.getByRole('dialog',{name,exact:true});
   assert.equal(await dial.getByRole('heading',{level:2,name,exact:true}).count(),1);
   if(note){await dial.getByText(note,{exact:true}).waitFor();assert.equal(await dial.locator('.experience-panel-intro h3').count(),0);}
   else assert.equal(await dial.locator('.experience-panel-context').isVisible(),false);
   if(name==='Arşiv')await dial.getByText('CSV içe aktar',{exact:true}).waitFor();
   if(name==='Günlük')await dial.getByText(/Not anında:/).waitFor();
   assert(await dial.evaluate(el=>el.scrollWidth<=el.clientWidth+1),name+' fits viewport');
   if(captures&&(short||[390,1440].includes(width)))await page.screenshot({path:resolve(captures,name+'-'+width+'x'+height+'.png')});
   if(short){
    const close=await dial.getByRole('button',{name:'Kapat'}).boundingBox();
    const body=await dial.locator('.drawer-body').boundingBox();
    assert(close.height>=44,'touch target remains >=44px');
    assert(body.height>=height*.65,'majority of short viewport reserved for contents');
   }
   await dial.getByRole('button',{name:'Kapat'}).click();
  }
  await page.getByRole('link',{name:'Samanyolu'}).click();
  assert(await page.locator('#atlas').getByText('Canlı canlandırma · ölçekli değil').isVisible());
  assert.deepEqual(errs,[]);
  console.log(width+'x'+height+' px'+(width===320&&!short?' forced colors':'')+': real entry, chart status, four design surfaces, panel fit and accessible labels.');
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
