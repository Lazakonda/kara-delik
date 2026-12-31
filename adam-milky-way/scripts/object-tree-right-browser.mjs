import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const start=app.indexOf('let objectTreePanel=null'),end=app.indexOf('const clearGuided=document.createElement',start);
assert(start>=0&&end>start);
assert(app.includes('const overlay=objectTreeAdamRun&&!hiddenAdamRuns.has(active)?active:null'));
assert(app.includes('const overlays=[objectTreeAdamPeer,overlay].filter(item=>item&&!hiddenAdamRuns.has(item))'));
assert(app.includes('items:marketDrawings.visibleItems()'));
const html=`<!doctype html><html lang=tr class="mission-shell mw-focus"><meta charset=utf8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<section id=terminal><div class=chart-reading-layout><article id=chart-panel><div data-chart-tab="tabA" aria-selected=true></div><canvas id=chart tabindex=0></canvas></article></div></section>
<dialog id=chart-drawer></dialog><button id=reader aria-expanded=false>ADAM</button><select id=lens><option value=5>5 dk</option></select>
<script type=module>
import {mountWorkbench} from '/src/workbench-shell.js';
import {mountChartObjectTree,createScopedLayerMask} from '/src/chart-object-tree.js';
import {chartObjects} from '/src/chart-object-catalog.js';
import {createMarketDrawingState,marketDrawingScope,paintManualMarketDrawings} from '/src/manual-market-drawings.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr,chartPanel=byId('chart-panel');
const canvas=byId('chart'),context=canvas.getContext('2d'),time=[300,600,900];
const bars=[time],layerNames={sma20:['SMA20','SMA20'],levels:['Entry / SL / TP','Giriş / SL / TP']},enabled=new Set(['sma20','levels']);
let view='bars',state='ready',replayEnd=null,loadedInterval='5',source='Kraken',chartBroker='',request=1,spotlight='',symbol='BTC/USD';
let paints=0,mapped=false,shownAdam=false,shownSma=false;
const currentSymbol=()=>[symbol],guidedIdentity=()=>symbol+'|'+loadedInterval;
const run={identity:guidedIdentity(),visible:true,running:false,examples:[{type:'breaks'}]},guided={get:()=>run};
const marketDrawings=createMarketDrawingState();
${app.slice(start,end)}
function draw(){
 const scope=objectTreeScope();
 marketDrawings.setScope(scope);
 objectTreeAdamRun=scope&&run.identity===guidedIdentity()?run:null;
 shownAdam=Boolean(objectTreeAdamRun&&!hiddenAdamRuns.has(run));
 shownSma=!objectTreeLayers.has(scope,'sma20');
 context.clearRect(0,0,canvas.width,canvas.height);
 paintManualMarketDrawings(context,{frame:{left:8,right:220,top:0,bottom:120},getBarIndex:t=>time.indexOf(t),first:0,priceY:p=>120-p,position:i=>12+i*40},{...marketDrawings.get(),items:marketDrawings.visibleItems()});
 mapped=context.getImageData(21,70,2,2).data.some((x,i)=>i%4===3&&x>0);paints++;
 objectTreePanel?.refresh();
}
marketDrawings.setScope(objectTreeScope());
marketDrawings.select('horizontal');marketDrawings.point({price:50,time:600});
let lockSma=false;
function readTree(){
 const snapshot=objectTreeSnapshot();
 if(snapshot&&lockSma)snapshot.groups.find(g=>g.kind==='indicator').items.find(i=>i.id==='sma20').locked=true;
 return snapshot;
}
const work=mountWorkbench({chart:chartPanel,drawer:byId('chart-drawer'),reader:byId('reader'),phrase,openDrawer:()=>{},closeDrawer:()=>{},
 objectTree:()=>objectTreePanel??=mountChartObjectTree(document,{phrase,read:readTree,apply:applyObjectTreeVisibility})});
draw();
window.testTree={read:()=>({count:marketDrawings.get().items.length,mapped,shownAdam,shownSma,paints,enabled:enabled.has('sma20')}),
 tab:()=>{chartPanel.querySelector('[data-chart-tab]').dataset.chartTab='tabB';},
 mode:(what)=>{replayEnd=what==='replay'?1:null;draw();},
 lock:value=>{lockSma=value;draw();},
 filter:value=>{spotlight=value;draw();},
 renew:()=>{request++;draw();},
 interval:()=>{byId('lens').add(new Option('1 sa','60'));byId('lens').value=loadedInterval='60';draw();},
 provider:()=>{source='CSV';chartBroker='Fixture';draw();},
 other:()=>{symbol='ETH/USD';request++;draw();}};
</script></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6500);
  await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.testTree);
  if(width<500)await page.getByRole('button',{name:'Araçlar',exact:true}).tap();
  await page.getByRole('button',{name:'Nesne ağacı',exact:true})[width<500?'tap':'click']();
  const dlg=page.getByRole('dialog',{name:'Nesne ağacı'}),read=()=>page.evaluate(()=>window.testTree.read());
  for(const text of ['Elle çizilenler','ADAM çizimleri','Grafik göstergeleri'])assert(await dlg.getByRole('heading',{name:text}).isVisible());
  await dlg.getByRole('button',{name:'Yatay çizgi · Gizle'}).click();
  assert.equal((await read()).count,1);assert.equal((await read()).mapped,false);
  await dlg.getByRole('button',{name:'Yatay çizgi · Göster'}).click();assert.equal((await read()).mapped,true);
  await dlg.getByRole('button',{name:'ADAM yapı çizimi · Gizle'}).click();assert.equal((await read()).shownAdam,false);
  await dlg.getByRole('button',{name:'ADAM yapı çizimi · Göster'}).click();assert.equal((await read()).shownAdam,true);
  assert(await dlg.getByRole('button',{name:'Giriş / SL / TP · Gizle'}).isDisabled());
  const scope=dlg.locator('.mw-object-tree-scope'),sma=dlg.locator('[data-object-key="indicator:sma20"]');
  const focused=locator=>locator.evaluate(n=>document.activeElement===n);
  const expectNeutral=async reason=>{
   assert(await focused(scope),reason+': moved to scope, not a row');
   const before=await read();
   await page.keyboard.press('Enter');
   assert.deepEqual(await read(),before,reason+': Enter does not change another layer');
  };
  await page.evaluate(()=>window.testTree.tab());
  await dlg.getByRole('button',{name:'SMA20 · Gizle'}).click();assert.equal((await read()).shownSma,true,'stale tab action rejected');
  await expectNeutral('stale tab');
  await dlg.getByRole('button',{name:'SMA20 · Gizle'}).click();assert.equal((await read()).shownSma,false);
  assert(await focused(sma),'same chart keeps focus on the toggled indicator');
  await page.keyboard.press('Enter');assert.equal((await read()).shownSma,true);
  await page.keyboard.press('Space');assert.equal((await read()).shownSma,false);
  assert(await focused(sma));
  assert.equal((await read()).enabled,true,'indicator settings are unchanged');
  await page.evaluate(()=>window.testTree.mode('replay'));
  assert(await dlg.getByText('Etkin mum grafiği yok.').isVisible());
  await expectNeutral('replay');
  await page.evaluate(()=>window.testTree.mode('normal'));
  assert(await focused(scope),'leaving replay does not auto-select a row');
  await sma.focus();await page.evaluate(()=>window.testTree.other());
  assert.match(await scope.textContent(),/ETH\/USD/);
  await expectNeutral('changed symbol');
  assert.equal(await dlg.getByRole('button',{name:'Yatay çizgi · Gizle'}).count(),0);
  assert.equal(await dlg.getByRole('button',{name:'ADAM yapı çizimi · Gizle'}).count(),0);
  assert.equal((await read()).shownSma,true,'not hidden on a different symbol');
  for(const action of ['renew','interval','provider']){
   await sma.focus();await page.evaluate(key=>window.testTree[key](),action);
   await expectNeutral(action);
  }
  await sma.focus();await page.evaluate(()=>window.testTree.lock(true));
  assert(await sma.isDisabled());await expectNeutral('locked');
  await page.evaluate(()=>window.testTree.lock(false));
  await sma.focus();await page.evaluate(()=>window.testTree.filter('levels'));
  assert.equal(await sma.count(),0);await expectNeutral('removed row');
  const close=dlg.locator('.workbench-utility-close');
  await close.focus();await page.evaluate(()=>window.testTree.filter(''));
  assert(await focused(close),'refresh preserves focus outside the list');
  await sma.focus();await page.evaluate(()=>window.testTree.renew());await expectNeutral('new request');
  await page.keyboard.press('Escape');assert(!(await dlg.isVisible()));
  assert(await page.evaluate(()=>['objects','tools'].includes(document.activeElement.dataset.workbenchTool)));
  assert.deepEqual(errors,[]);assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await page.close();
 }
 console.log('Actual Object Tree: owners separate, local Canvas hide/restore, ADAM display, locked plan, row focus, stale chart/tab/period/source, replay and Escape at 320/390/1440.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
