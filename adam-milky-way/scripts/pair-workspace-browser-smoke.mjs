import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
const start=src.indexOf('pairWorkspace=mountPairWorkspace(');
const end=src.indexOf('// The header is the single visible analysis launcher',start);
assert(start>0&&end>start);
const wiring=process.env.ADAM_PAIR_INLINE_BASELINE==='1'?'':src.slice(start,end);
const take=(a,b)=>{
 const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j);
};
const html=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href=/src/observatory.css>
<main id=terminal><div class=chart-reading-layout>
<section class=chart-reading-dock hidden>Yerel okuma</section>
<section id=chart-panel data-symbol="BTC/USD" data-timeframe=5 data-source=Kraken data-zoom=13>
<form id=adam-form><label>ADAM <input id=adam-input></label><button>Sor</button><output id=adam-answer></output></form>
<header><button id=open-pair-chart aria-controls=chart-drawer aria-haspopup=dialog>Eş Grafik</button><button id=reader>Sol okuma</button></header>
<canvas id=chart></canvas></section></div></main>
<dialog id=chart-drawer aria-label="Grafik araçları"><header class=drawer-header><button id=cancel>Kapat</button></header>
<div class=drawer-body><section data-drawer-panel=pair-compare><details id=pair-compare><summary>Eş Grafikler</summary>
<label>Eş sembol <select id=pair-choice><option>ETH/USD</option><option>SOL/USD</option></select></label>
<div class=pair-grid><section><h3>BTC/USD</h3><canvas id=pair-left class=pair-canvas></canvas></section>
<section><h3 id=peer>ETH/USD</h3><canvas id=pair-right class=pair-canvas></canvas></section></div>
<output id=pair-status></output></details></section></div></dialog>
<script type=module>
import {mountPairWorkspace} from '/src/chart-pair-workspace.js';
import {readWorkspaceAction} from '/src/adam-local.js';
import {correctChartText} from '/src/adam-dialogue.js';
const byId=id=>document.getElementById(id),phrase=(_,tr)=>tr;
const pair=byId('pair-compare'),drawer=byId('chart-drawer');
window.refreshes=0;let pairWorkspace;
const closeChartDrawer=()=>{if(drawer.open)drawer.close();};
const renderPairView=()=>{window.refreshes++;byId('pair-status').textContent=navigator.onLine?'Mumlar hazır':'Veri bekleniyor';};
drawer.addEventListener('close',()=>{for(const el of drawer.querySelectorAll('details'))el.open=false;});
byId('cancel').onclick=closeChartDrawer;
byId('open-pair-chart').onclick=()=>{
 if(pairWorkspace?.isOpen())return pairWorkspace.focus();
 drawer.showModal();pair.open=true;
};
byId('reader').onclick=()=>{const r=document.querySelector('.chart-reading-dock');r.hidden=!r.hidden;r.parentNode.classList.toggle('reader-open',!r.hidden);};
byId('pair-choice').onchange=e=>byId('peer').textContent=e.target.value;
${wiring}
const chartReadingDock={isOpen:()=>true};
const adamPriceScaleScope=()=>JSON.stringify({...byId('chart-panel').dataset});
const objectTreeCurrentKey=scope=>scope;
let chartQuestion=null;
const renderChartAnswer=()=>byId('adam-answer').textContent=chartQuestion.workspaceReply;
${take('function runAdamWorkspace(', 'function adamExamples(')}
byId('adam-form').onsubmit=event=>{
 event.preventDefault();const submitted=byId('adam-input').value;
 const scopedAction=readWorkspaceAction(submitted);
 ${take('  const direct=chartReadingDock?.isOpen()?readWorkspaceAction(correctChartText(submitted)):null;',
 '  const dialogue=chartReadingDock?.isOpen()?chartReadingDock.workspace?.interpret?.(submitted):null;')}
 byId('adam-answer').textContent='Komut eşleşmedi.';
};
window.original=pair;
document.body.dataset.ready='yes';
</script></html>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://local').pathname;
 if(p==='/')return res.setHeader('content-type','text/html').end(html);
 if(!/^\/src\/[a-z-]+\.(?:css|js)$/.test(p))return res.writeHead(404).end();
 res.setHeader('content-type',p.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+p));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [320,390,820,1440]){
  const page=await browser.newPage({viewport:{width,height:720},hasTouch:width<500});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(4500);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const launcher=page.getByRole('button',{name:'Eş Grafik',exact:true}), main=page.locator('#chart-panel');
  const metadata=()=>main.evaluate(el=>({...el.dataset}));
  const prior=await metadata();
  await launcher.focus();await page.keyboard.press('Enter');
  const pin=page.getByRole('button',{name:'Grafiğin yanına al'});
  assert.equal(await pin.count(),1,'original comparison must expose the inline option');
  await page.getByLabel('Eş sembol').selectOption('SOL/USD');
  await pin.focus();await page.keyboard.press('Enter');
  const pane=page.getByRole('region',{name:'Eş Grafik',exact:true});
  await pane.waitFor();assert.equal(await page.locator('#chart-drawer').isVisible(),false);
  assert.ok(await page.evaluate(()=>document.getElementById('pair-compare')===window.original));
  assert.equal(await page.locator('#pair-compare').count(),1);
  assert.ok(await pane.getByRole('heading',{name:'SOL/USD'}).isVisible());
  assert.equal(await page.locator('#pair-left').isVisible(),false);
  assert.equal(await page.locator('#pair-right').isVisible(),true);
  assert.equal(await launcher.getAttribute('aria-controls'),'pair-workspace');
  await launcher.click();assert.equal(await page.evaluate(()=>document.activeElement.id),'pair-workspace-title');
  assert.equal(await page.evaluate(()=>window.refreshes),1);
  const [l,r]=await Promise.all([main.boundingBox(),pane.boundingBox()]);
  if(width>=1024)assert.ok(l.x+l.width<=r.x);
  else assert.ok(l.y+l.height<=r.y);
  await page.getByRole('button',{name:'Sol okuma'}).click();
  if(width>=1024){
   const [reader,chart,peer]=await Promise.all([page.locator('.chart-reading-dock').boundingBox(),main.boundingBox(),pane.boundingBox()]);
   if(width>=1400)assert.ok(reader.x+reader.width<=chart.x&&chart.x+chart.width<=peer.x);
   else assert.ok(reader.y+reader.height<=chart.y&&chart.x+chart.width<=peer.x);
  }
  assert.deepEqual(await metadata(),prior);
  await pane.getByRole('button',{name:'Eş Grafiği kapat'}).focus();await page.keyboard.press('Escape');
  assert.equal(await pane.isVisible(),false);
  assert.ok(await launcher.evaluate(e=>document.activeElement===e));
  assert.equal(await launcher.getAttribute('aria-haspopup'),'dialog');
  assert.equal(await page.locator('#chart-drawer #pair-compare').count(),1);
  assert.equal(await page.locator('#pair-compare').evaluate(e=>e.open),false);
  await launcher.click();
  assert.equal(await page.locator('#pair-left').isVisible(),true);
  assert.equal(await page.getByLabel('Eş sembol').inputValue(),'SOL/USD');
  await pin.click();
  const ask=async text=>{
   await page.getByLabel('ADAM').fill(text);
   await page.getByRole('button',{name:'Sor',exact:true}).click();
   return page.locator('#adam-answer').textContent();
  };
  const requests=await page.evaluate(()=>window.refreshes);
  assert.match(await ask('Eş grafiği kapatma'),/eşleşmedi/);
  assert.equal(await pane.isVisible(),true);
  assert.match(await ask('Eş grafiği kapat'),/Eş grafiği kapattım\. Ana grafik açık kaldı/);
  assert.equal(await pane.isVisible(),false);
  assert.equal(await page.locator('#chart-drawer #pair-compare').count(),1);
  assert.equal(await page.locator('#pair-compare').evaluate(e=>e.open),false);
  assert.match(await ask('Yan yana grafiği kapat'),/zaten kapalı/);
  assert.equal(await page.evaluate(()=>window.refreshes),requests);
  assert.deepEqual(await metadata(),prior);assert.deepEqual(errors,[]);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.close();
  console.log(width+'px: in-place peer, same market scope, mobile stacking, focus, and modal restore.');
 }
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
