import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const html=`<!doctype html><html class="mission-shell"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><link rel="stylesheet" href="/src/mission-shell.css">
<header class=site-header><div class=top><span class=mission-workbench-brand>Samanyolu</span>
<details id=mission-workspace><summary>Çalışma alanı</summary><div class=mission-workspace-content><button>Çalışma alanı ayarları</button></div></details>
<div class=header-actions><button id=lock-terminal>Kilitle</button><button id=language>EN</button></div></div></header>
<main id=terminal><div class=chart-reading-layout><article id=chart-panel>
<header class=terminal-header><div class=workbench-chart-strip><button class=workbench-indicator-launch>İndikatörler</button><button id=quick-image>Grafik yükle</button><button class=workbench-replay-launch>Mum tekrarı</button></div></header>
<div class=workspace-plot><nav class=workspace-rail aria-label="Grafik kısayolları"><button id=open-chart-drawer>Grafik araçları</button><button id=open-pair-chart>Eş Grafik</button><button data-plot-drawing=horizontal aria-pressed=false>Yatay çizgi</button><p class=plot-drawing-help hidden>Bir fiyat seviyesi seç</p></nav><div id=stage><canvas id=chart tabindex=0 style="width:100%;height:380px"></canvas></div></div>
<details id=replay><summary>Tekrar denetimleri</summary></details></article><button class=chart-reading-launch aria-expanded=false>ADAM</button></div>
<dialog id=drawer><p>Grafik araçları açık</p></dialog></main>
<script type=module>
import {mountWorkbench,mountChartWorkspace} from '/src/workbench-shell.js';
import {mountSavedDrawingsPanel} from '/src/saved-drawings-panel.js';
const get=id=>document.getElementById(id),chart=get('chart-panel'),drawer=get('drawer'),replay=get('replay'),reader=document.querySelector('.chart-reading-launch');
const phrase=(_,tr)=>tr;
const work=mountWorkbench({chart,drawer,reader,replay,phrase,openDrawer:()=>drawer.showModal(),closeDrawer:()=>drawer.close()});
get('open-chart-drawer').onclick=()=>drawer.showModal();
document.querySelector('.workbench-replay-launch').onclick=()=>replay.open=!replay.open;
const line=document.querySelector('[data-plot-drawing]');
line.onclick=()=>{line.setAttribute('aria-pressed','true');document.querySelector('.plot-drawing-help').hidden=false;get('chart').focus();window.placed=true;};
const scope=JSON.stringify(['biquote','XAU/USD','5','',null]);
let items=[{kind:'trend',a:{time:60,price:400},b:{time:120,price:402}},{kind:'gannfan',a:{time:120,price:402},b:{time:300,price:410}}];
let completeHistory=false;window.loadFinalAnchor=()=>{completeHistory=true;};
let owner='tab-1',replaying=false;
const saved=mountSavedDrawingsPanel({doc:document,phrase,storage:localStorage,
 getChart:()=>replaying?null:({scope,owner,items,times:completeHistory?[60,120,300]:[60,120],label:'XAU/USD · 5 dk'}),
 apply:(key,next)=>{if(key!==scope)return false;items=next;return true;},returnToChart:()=>get('chart').focus()});
window.clearDrawings=()=>{items=[];};window.drawings=()=>items;
window.checkSavedReopen=async()=>{
 const dialog=get('mw-saved-drawings'),field=dialog.querySelector('input'),save=dialog.querySelector('button[type=submit]');
 const open=()=>saved.open(get('chart'));
 const closed=()=>new Promise(resolve=>dialog.addEventListener('close',()=>resolve(),{once:true}));
 const fill=text=>{field.value=text;field.dispatchEvent(new Event('input',{bubbles:true}));};
 const next=async()=>{const done=closed();dialog.close();await done;open();};
 const original=items;
 open();fill('old');
 const done=closed();
 dialog.close();owner='tab-2';open();field.focus();fill('new');
 await done;
 fill('reopened');
 const active=dialog.open&&document.activeElement===field&&!save.disabled;
 save.click();
 const sets=saved.execute({kind:'list'},scope).sets;
 const once=sets.length===1&&sets[0].name==='reopened'&&sets[0].scope===scope&&
   JSON.stringify(sets[0].objects)===JSON.stringify(original);
 // Identical symbol, feed and interval but the dialog belongs to another tab.
 await next();fill('foreign');owner='tab-3';save.click();
 const isolated=saved.execute({kind:'list'},scope).sets.length===1&&field.disabled&&save.disabled;
 await next();completeHistory=true;items=[];owner='tab-4';
 dialog.querySelector('li button')?.click();
 const blocked=dialog.open&&items.length===0&&field.disabled;
 if(!dialog.open)open();
 await next();replaying=true;
 dialog.querySelector('li button')?.click();
 const replaySafe=dialog.open&&items.length===0&&field.disabled;
 replaying=false;
 if(!dialog.open)open();
 await next();
 const canRestore=!!dialog.querySelector('li button');
 if(canRestore){
  const restored=closed();dialog.querySelector('li button').click();
  if(!dialog.open)await restored;
 }
 const restored=canRestore&&!dialog.open&&document.activeElement===get('chart')&&
   JSON.stringify(items)===JSON.stringify(original);
 return {active,once,isolated,blocked,replaySafe,restored};
};
mountChartWorkspace({chart,phrase,openSavedDrawings:button=>saved.open(button),getStatus:()=>({mode:'current',caption:'biquote',hint:'Kaynak'})});
document.body.dataset.ready='yes';
</script></html>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://test').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z-]+\.(?:js|css)$/.test(p))return res.writeHead(404).end();
 res.setHeader('content-type',p.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+p));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<600,isMobile:width<600});
  page.setDefaultTimeout(4500);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const reopened=await page.evaluate(()=>window.checkSavedReopen());
  console.log('Saved drawing reopen and scope checks',width,reopened);
  assert.deepEqual(reopened,{active:true,once:true,isolated:true,blocked:true,replaySafe:true,restored:true});
  await page.reload();await page.locator('body[data-ready=yes]').waitFor();
  const workspace=page.locator('#mission-workspace'),chart=page.locator('#chart'),tools=page.locator('.workbench-mobile [data-workbench-tool=tools]');
  const chartRail=page.locator('.workspace-rail'),popup=page.locator('.workbench-rail:popover-open');
  assert(await chart.isVisible());
  assert.equal(await page.locator('#quick-image').isVisible(),false);
  assert.equal(await page.locator('.workbench-replay-launch').isVisible(),false);
  const showGroup=async title=>{
   const summary=popup.locator('.mw-tool-group > summary').filter({hasText:title});
   if(!await summary.evaluate(n=>n.parentNode.open))await summary.click();
  };
  if(width<600){
   assert.equal(await workspace.isVisible(),false);
   assert.equal(await chartRail.isVisible(),false);
   await tools.click();
   assert(await popup.getByRole('button',{name:'Kayıtlı Çizimler',exact:true}).isVisible());
   assert.equal(await popup.locator('.mw-tool-group[open]').count(),0);
   await popup.getByRole('button',{name:'Kayıtlı Çizimler',exact:true}).click();
   let saved=page.getByRole('dialog',{name:'Kayıtlı Çizimler'});
   await saved.getByRole('textbox',{name:'Çizim setinin adı'}).fill('ICT çizgi');
   await saved.getByRole('button',{name:'Çizimleri kaydet'}).click();
   assert.match(await saved.getByRole('status').textContent(),/kaydedildi/i);
   await page.reload();await page.locator('body[data-ready=yes]').waitFor();
   await page.evaluate(()=>window.clearDrawings());
   await tools.click();await popup.getByRole('button',{name:'Kayıtlı Çizimler',exact:true}).click();
   saved=page.getByRole('dialog',{name:'Kayıtlı Çizimler'});
   await saved.getByRole('button',{name:'ICT çizgi 2 nesne'}).click();
   assert.match(await saved.getByRole('status').textContent(),/mumlar yüklü değil/);
   assert.deepEqual(await page.evaluate(()=>window.drawings()),[]);
   await page.evaluate(()=>window.loadFinalAnchor());
   await saved.getByRole('button',{name:'ICT çizgi 2 nesne'}).click();
   assert.deepEqual(await page.evaluate(()=>window.drawings()),[{kind:'trend',a:{time:60,price:400},b:{time:120,price:402}},{kind:'gannfan',a:{time:120,price:402},b:{time:300,price:410}}]);
   await page.waitForFunction(()=>document.activeElement===document.getElementById('chart'));
   await tools.click();await showGroup('Çalışma alanı');
   await popup.getByRole('button',{name:'Çalışma alanını aç',exact:true}).click();
   assert(await workspace.isVisible());
   assert(await workspace.getByText('Çalışma alanı ayarları').isVisible());
   assert.equal(await workspace.locator('summary').isVisible(),false);
   await workspace.getByRole('button',{name:'Çalışma alanını kapat'}).click();
   assert.equal(await workspace.isVisible(),false);
   assert(await tools.evaluate(n=>document.activeElement===n));
   await tools.click();
   await showGroup('Grafik görünümü');
   await popup.getByRole('button',{name:'Grafik araçları',exact:true}).click();
   assert(await page.getByText('Grafik araçları açık').isVisible());
   await page.keyboard.press('Escape');
   await tools.click();
   await showGroup('Çalışma alanı');
   await popup.getByRole('button',{name:'Mum tekrarı',exact:true}).click();
   assert.equal(await page.locator('#replay').evaluate(n=>n.open),true);
   await page.locator('.mw-end-playback').click();
   assert.equal(await page.locator('#replay').evaluate(n=>n.open),false);
   const oldChart=await chart.boundingBox();
   await tools.click();
   await showGroup('Çizim araçları');
   await popup.getByRole('button',{name:'Yatay çizgi',exact:true}).click();
   assert(await page.evaluate(()=>window.placed));
   await page.waitForFunction(()=>document.activeElement===document.getElementById('chart'));
   assert.equal(await chartRail.locator('[data-plot-drawing]').isVisible(),false);
   const newChart=await chart.boundingBox();
   assert(Math.abs(oldChart.height-newChart.height)<2,'overlay hint must not change chart geometry');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
  }else{
   assert(await workspace.locator('summary').isVisible());
   assert(await chartRail.locator('[data-plot-drawing]').isVisible());
   await workspace.locator('summary').click();
   await workspace.getByRole('button',{name:'Mum tekrarı'}).click();
   assert.equal(await page.locator('#replay').evaluate(n=>n.open),true);
  }
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Mobile 320/390 and desktop 1440: chart, drawing, workspace, replay and hidden upload remain reachable without duplicated controls.');
}finally{await browser?.close();server.close();}
