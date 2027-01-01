import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const from=app.indexOf('const layerNames ='),to=app.indexOf('const lessonKeys =',from);
assert.ok(from>=0&&to>from);
const html=`<!doctype html><html lang=tr class="mission-shell mw-focus"><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<style>canvas{display:block;width:100%;height:490px;touch-action:none}</style>
<section id=terminal><div id=chart-panel><header class=terminal-header></header>
 <div id=home><div id=chart-presets><button>Yapı ve likidite</button></div><div id=layers>
  <button data-layer=fib>Fibonacci</button><button data-layer=ob>Emir bloğu</button><button data-layer=levels>Giriş / SL / TP</button>
  <button data-layer=breaks>BOS / CHoCH</button><button data-layer=channelWatch>Kanal geçişleri</button><button data-layer=sweep>Likidite süpürmesi</button>
 </div></div>
 <select id=lens><option value=5>5 dk</option></select><canvas id=graph tabindex=0></canvas><nav id=rail></nav>
</div></section>
<script type=module>
import {mountChartIndicatorToolbar} from '/src/chart-indicator-toolbar.js';
import {mountChartOrbit} from '/src/chart-orbit-menu.js';
import {mountMarketDrawingTools,createMarketDrawingState,paintManualMarketDrawings} from '/src/manual-market-drawings.js';
const by=id=>document.getElementById(id),chart=by('chart-panel'),canvas=by('graph'),ctx=canvas.getContext('2d');
const locale=new URLSearchParams(location.search).get('catalog');
const phrase=(en,tr)=>locale==='en'?en:tr;
const layers=by('layers'),presets=by('chart-presets');
let indicatorChanges;
if(locale){
 document.documentElement.lang=locale;
 ${app.slice(from,to)}
 layers.replaceChildren();
 const controls=new Map();
 for(const [id,names] of Object.entries(layerNames)){
  const button=document.createElement('button');button.dataset.layer=id;
  button.textContent=phrase(...names);button.setAttribute('aria-pressed','false');
  layers.append(button);controls.set(id,button);
 }
 window.edits=[];
 indicatorChanges={state:()=>({custom:true,all:true}),edit(action){
  window.edits.push(action);
  for(const id of action.ids??[])controls.get(id).setAttribute('aria-pressed',String(action.enabled));
  return {changed:true,text:''};
 }};
}
layers.addEventListener('click',e=>{if(e.target.tagName==='BUTTON')e.target.setAttribute('aria-pressed','true');});
mountChartIndicatorToolbar({chart,header:chart.querySelector('header'),layerButtons:layers,presets,phrase,indicatorChanges});
const times=Array.from({length:40},(_,i)=>300*(i+1)),frame={left:4,right:canvas.clientWidth-35,top:10,bottom:465,min:50,max:100,times};
const drawings=createMarketDrawingState();drawings.setScope('BTC/USD|5|Kraken');
canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;
let strokes=0;
const draw=()=>{
 ctx.clearRect(0,0,canvas.width,canvas.height);
 paintManualMarketDrawings(ctx,{frame,getBarIndex:t=>times.indexOf(t),first:0,
  position:i=>frame.left+i*(frame.right-frame.left)/40,priceY:p=>frame.top+(100-p)*(frame.bottom-frame.top)/50},drawings.get());
 strokes=[...ctx.getImageData(0,0,canvas.width,canvas.height).data].filter((value,index)=>index%4===3&&value>0).length;
};
const tools=mountMarketDrawingTools({canvas,rail:by('rail'),phrase,getFrame:()=>frame,state:drawings,redraw:draw});
const orbit=mountChartOrbit({canvas,lens:by('lens'),phrase,canOpen:()=>!drawings.get().mode,selectObject:tools.chooseMode,indicators:()=>{},openTools:()=>{}});
canvas.addEventListener('pointerdown',e=>{if(e.clientX<20&&!drawings.get().mode)orbit.open(e.clientX,e.clientY,e.pointerId);});
window.fixture={get:()=>({mode:drawings.get().mode,items:drawings.get().items,strokes}),same:()=>by('layers')===layers&&by('chart-presets')===presets};
</script></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,428,1440]){
  const page=await browser.newPage({viewport:{width,height:780},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6500);
  await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.fixture);
  await page.getByRole('button',{name:'İndikatörler',exact:true})[width<500?'tap':'click']();
  const dlg=page.getByRole('dialog',{name:'İndikatörler'});
  assert.equal(await dlg.locator('.mw-indicator-presets').getAttribute('open'),null);
  assert.equal(await dlg.getByRole('button',{name:'Yapı ve likidite'}).isVisible(),false);
  if(width<500)assert.equal(await dlg.getByRole('button',{name:'Kapat',exact:true}).evaluate(e=>e===document.activeElement),true);
  const labels=dlg.locator('#layers > button:not([hidden])');
  assert.equal(await labels.count(),6);
  for(const size of await labels.evaluateAll(nodes=>nodes.map(e=>{
   const range=document.createRange();range.selectNodeContents(e);
   return {text:e.textContent,visibleWidth:range.getBoundingClientRect().width,icon:getComputedStyle(e,'::before').width,font:parseFloat(getComputedStyle(e).fontSize),pseudo:getComputedStyle(e,'::after').content};
  }))){
   assert(size.visibleWidth>22&&size.font>=11,size.text+' is readable, not one letter');
   assert.equal(size.pseudo,'none');
  }
  await dlg.getByRole('searchbox',{name:'İndikatör ara'}).fill('Kanal');
  assert.equal(await labels.count(),1);await labels.first()[width<500?'tap':'click']();
  assert.equal(await labels.first().getAttribute('aria-pressed'),'true');
  await dlg.getByRole('button',{name:'Kapat',exact:true}).click();await dlg.waitFor({state:'hidden'});
  // The dialog can already be hidden before its close event returns
  // the controls to the chart. Wait for the real layout before tapping.
  await page.locator('#home > #layers').waitFor({state:'attached'});
  assert.equal(await page.locator('#home > #chart-presets').count(),1);
  assert.equal(await page.evaluate(()=>window.fixture.same()),true);
  const canvas=page.locator('#graph'),orbit=page.locator('.chart-orbit');
  const tap=(x,y)=>width<500?page.touchscreen.tap(x,y):page.mouse.click(x,y);
  for(const [name,mode,pins] of [['Yatay çizgi','horizontal',[[65,110]]],['Dikey çizgi','vertical',[[93,145]]],['Trend çizgisi','trend',[[75,165],[141,210]]]]){
   const pos=await canvas.boundingBox();await tap(pos.x+16,pos.y+100);
   await orbit.locator('[data-orbit-objects]').click();
   assert.match(await orbit.evaluate(e=>getComputedStyle(e).backgroundColor),/rgb\(24, 26, 27\)/);
   assert.equal(await orbit.locator('[data-chart-object]:visible').count(),6);
   await orbit.getByRole('button',{name,exact:true})[width<500?'tap':'click']();await orbit.waitFor({state:'hidden'});
   assert.equal((await page.evaluate(()=>window.fixture.get())).mode,mode);
   for(const [x,y] of pins)await tap(pos.x+x,pos.y+y);
   const result=await page.evaluate(()=>window.fixture.get());
   assert.equal(result.items.at(-1)?.kind,mode);assert(result.strokes>20,'line drawn to real Canvas');
  }
  const pos=await canvas.boundingBox();await tap(pos.x+16,pos.y+100);await orbit.locator('[data-orbit-objects]').click();
  await orbit.getByRole('button',{name:'Tümü',exact:true}).click();assert.equal(await orbit.locator('[data-chart-object]:visible').count(),30);
  assert.deepEqual(errors,[]);await page.close();
 }
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const page=await browser.newPage({viewport:{width,height:780},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6500);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?catalog='+lang);
  const click=el=>width<500?el.tap():el.click();
  await click(page.locator('.workbench-indicator-launch'));
  const dlg=page.getByRole('dialog'),search=dlg.getByRole('searchbox');
  const enable=dlg.locator('[data-indicator-edit=all]'),hide=dlg.locator('[data-indicator-edit=none]');
  const visible=()=>dlg.locator('#layers > button:not([hidden])').evaluateAll(rs=>rs.map(r=>r.dataset.layer));
  assert.equal((await visible()).length,19);
  for(const q of ['EMA','EMA 20','BB','Bollinger','!!!','SL']){
   await search.fill(q);
   assert.deepEqual(await visible(),q==='SL'?['levels']:[],q);
   assert.ok(await enable.isDisabled()&&await hide.isDisabled(),q);
   if(q!=='!!!'&&q!=='SL'){
    const info=dlg.locator(':scope > p[role=status]');
    assert.ok(await info.isVisible());
    assert.match(await info.innerText(),lang==='tr'?/Özel gösterge/:/Custom indicator/);
    assert.equal(await dlg.locator('.mw-average-builder').getAttribute('open'),null);
   }
  }
  assert.deepEqual(await page.evaluate(()=>window.edits),[]);
  const edits=[];
  for(const [q,ids] of [['SMA',['sma20','sma50']],['BOS',['breaks']],['FVG',['fvg','gapLife']]]){
   await search.fill(q);
   assert.deepEqual(await visible(),ids);
   await click(enable);edits.push({kind:'group',ids,enabled:true});
   assert.ok(await enable.isDisabled()&&await hide.isEnabled());
   await click(hide);edits.push({kind:'group',ids,enabled:false});
   assert.deepEqual(await page.evaluate(()=>window.edits),edits);
  }
  await search.fill('SMA');
  await dlg.locator('.workbench-indicator-category').selectOption('structure');
  assert.deepEqual(await visible(),[]);assert.ok(await enable.isDisabled());
  await click(dlg.locator('.mw-indicator-filters button'));
  assert.equal((await visible()).length,19);
  assert.deepEqual(await page.evaluate(()=>window.edits),edits);
  assert.deepEqual(errors,[]);await page.close();
  console.log(width,lang,'19 indicators: exact batches, custom guidance, protected levels and reset.');
 }
 console.log('Actual indicators and drawing menu: full real text, neutral colors, compact first section, and horizontal/vertical/trend drawn in Chromium at 320/390/428/1440.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
