import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const root=resolve(new URL('..',import.meta.url).pathname);
const fixture=`<!doctype html><html lang="tr" class="mission-shell"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><title>Senaryo tetiği · ADAM</title>
<body><main id="terminal" class="terminal"><h1>BTC/USD · 5 dk</h1>
<section id="chart-panel" class="panel"><p class="label" style="margin:.65rem">ÖRNEK SENARYO · SENTETİK VERİ</p><div class="chart-stage"><canvas id="chart" tabindex="0" width="200" height="120"></canvas></div><div id="strip"></div><div id="preview"></div></section>
<nav><button id="wait">Bekle</button><button id="wick">Fitil</button><button id="closed">Teyitli kapanış</button><button id="expired">Süresi doldu</button></nav></main>
<script type="module">
import {scenarioTriggerDisplay,mountScenarioTriggerStrip,mountScenarioTriggerMarker} from './src/scenario-trigger-display.js';
import {scenarioPreview} from './src/scenario-preview.js';
import {refreshScanResult,scanPreviewReference} from './src/trade-desk.js';
import {chartLevelDisplay} from './src/chart-level-display.js';
import {chartEntryStatus} from './src/chart-entry-status.js';
import {freezeTradePlan,pinnedTradeView} from './src/trade-follow.js';
import {manageExperimentalPlan} from './src/experimental-management.js';
import {confirmedEntryExpiresAt} from './src/confirmed-chart-levels.js';
import {measuredPatterns} from './src/scenario-structures.js';
const phrase=(_en,tr)=>tr,fmt=x=>x.toFixed(2);
const time=1800000000,step=300;
const prior=Array.from({length:24},(_,i)=>[time-(24-i)*step,99,100,98,99.5]);
const wick=[time,99.4,101.1,98.6,99.8], close=[time+step,99.5,101.3,99.1,101];
const plan=freezeTradePlan('BTC/USD','5',{source:'Kraken',mode:'breakout',direction:1,
 closedAt:time,entry:100,stop:96,target:112,pattern:Object.keys(measuredPatterns)[0],minBody:.375,minClearance:.625},12);
const context={symbol:'BTC/USD',interval:'5',source:'Kraken',view:'bars',state:'ready'};
const canvas=document.querySelector('#chart');
const update=mountScenarioTriggerStrip(document.querySelector('#strip'),{returnToChart:canvas});
const marker=mountScenarioTriggerMarker(canvas,update.toggleFrom);
const render=(stage)=>{
 const at=stage==='expired'?time+3600:stage==='closed'?time+601:time+150;
 const bars=['closed','expired'].includes(stage)?[...prior,wick,close]:prior;
 const read=pinnedTradeView(plan,context,bars,{now:at});
 const decision=chartLevelDisplay('standard',chartEntryStatus({plan,read,matching:true,
  hasBars:true,view:'bars',state:'ready',online:true,follow:true,feedReady:true,cost:4}),null,plan);
 const model=scenarioTriggerDisplay({plan,decision,now:at,openCandle:stage==='wick'?wick:null,
  validUntil:confirmedEntryExpiresAt(plan,read)});
 update(model,phrase,fmt);
 marker(model?{model,top:50,...update.markerState()}:null,phrase,fmt);
 const chart=scenarioPreview(document,bars,{phrase,trigger:model?.trigger,levels:model?.levels});
 document.querySelector('#preview').replaceChildren(...(chart?[chart]:[]));
};
for(const id of ['wait','wick','closed','expired'])document.querySelector('#'+id).onclick=()=>render(id);
window.renderManaged=direction=>{
 const p={...plan,direction,entry:100,stop:100-4*direction,target:100+12*direction};
 const entry=100+direction,open=entry+direction,progress=entry+5*direction;
 const at=time+2*step, bar=[time+step,open,Math.max(open,progress)+.5,Math.min(open,progress)-.5,progress];
 const tracked=manageExperimentalPlan(p,{triggerTime:time,triggerPrice:entry},[bar],{now:at,cost:4});
 const decision={kind:'adaptive',reason:'observed',trial:tracked.status,levels:tracked.levels};
 const m=scenarioTriggerDisplay({plan:p,decision,now:at,adaptiveTrigger:p.entry,validUntil:at+step});
 update(m,phrase,fmt);
 marker(m?{model:m,top:50,...update.markerState()}:null,phrase,fmt);
 document.querySelector('#preview').replaceChildren(scenarioPreview(document,[...prior,bar],{
   phrase,trigger:m.trigger,levels:decision.levels,interval:5}));
 return {entry:fmt(entry),stop:fmt(tracked.levels.stop),target:fmt(tracked.levels.target)};
};
window.renderGap=()=>{
 const bars=prior.map((row,i)=>[row[0]+(i>=5?30:0)+(i>=12?step*3:0),...row.slice(1)]);
 document.querySelector('#preview').replaceChildren(scenarioPreview(document,bars,{phrase,interval:5}));
};
window.renderScanPreview=(state,english=false)=>{
 const entered={entry:101,target:112,stop:96};
 const row={kind:'scenario',closedAt:time+600,interval:5,confirmation:{levels:entered,plan,cost:4,expiresAt:time+900}};
 const rendered=state==='pending'?{kind:'scenario',mode:plan.mode,entry:plan.entry}:
   refreshScanResult(row,{now:time+(state==='expired'?900:601),cost:state==='cost'?100:4});
 document.querySelector('#preview').replaceChildren(scenarioPreview(document,prior,{phrase:english?(en=>en):phrase,interval:5,...scanPreviewReference(rendered)}));
};
window.render=render;render('wait');document.body.dataset.ready='yes';
</script></body></html>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://test').pathname;
 if(path==='/'){res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);return;}
 if(!path.startsWith('/src/')){res.writeHead(404).end();return;}
 const file=resolve(root,path.slice(1));
 if(!file.startsWith(resolve(root,'src')+sep)){res.writeHead(404).end();return;}
 try{res.writeHead(200,{'Content-Type':file.endsWith('.css')?'text/css':'text/javascript'}).end(await readFile(file));}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const origin='http://127.0.0.1:'+server.address().port;
const captures=process.env.ADAM_TRIGGER_CAPTURES;
if(captures)await mkdir(captures,{recursive:true});
try{
 for(const width of [320,390,412,1440]){
  const page=await browser.newPage({viewport:{width,height:760},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin);await page.locator('body[data-ready=yes]').waitFor();
  const strip=page.locator('.chart-trigger-strip');
  assert(await strip.locator('[data-level=trigger] dd').isVisible());
  assert.equal(await strip.locator('[data-level=trigger] dd').textContent(),'100.00');
  assert(!await strip.locator('[data-level=entry]').isVisible());
  assert.match(await strip.locator('.chart-trigger-status').textContent(), /0,625.*0,375/);
  const marker=page.locator('.chart-trigger-marker');
  await marker.click();
  const detail=strip.locator('.chart-trigger-possibilities');
  assert(await detail.isVisible());
  assert.match(await marker.getAttribute('aria-label'),/gizle/);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'chart-trigger-possibilities');
  await page.keyboard.press('Escape');
  assert(!await detail.isVisible());
  assert(await marker.evaluate(e=>e===document.activeElement));
  assert.match(await marker.getAttribute('aria-label'),/gör/);
  const textToggle=strip.locator('.chart-trigger-disclose');
  await textToggle.click();
  assert(await detail.evaluate(n=>document.activeElement===n));
  const close=detail.getByRole('button',{name:'Seviye ayrıntısını kapat'});
  assert((await close.boundingBox()).height>=44);
  await close.click();assert(!await detail.isVisible());
  assert(await textToggle.evaluate(n=>document.activeElement===n));
  await marker.click();await close.click();
  assert(await marker.evaluate(n=>document.activeElement===n));
  await page.getByRole('button',{name:'Fitil',exact:true}).click();
  await strip.getByText(/Açık mum tetiğe değdi/).waitFor();
  assert.equal(await strip.locator('dl > div:visible').count(),1);
  await page.getByRole('button',{name:'Teyitli kapanış',exact:true}).click();
  assert.equal(await strip.locator('[data-level=trigger] dd').textContent(),'100.00');
  assert.equal(await strip.locator('[data-level=entry] dd').textContent(),'101.00');
  assert.equal(await strip.locator('strong').first().textContent().then(t=>t.split(' · ')[0]),'Teyitli senaryo');
  assert.match(await marker.getAttribute('aria-label'),/Çatı referansı: teyit ayrıntısını/);
  assert.equal(await strip.locator('.chart-trigger-disclose').textContent(),'Çatı referansı · teyit ayrıntısı');
  assert.doesNotMatch(await strip.locator('.chart-trigger-status').textContent(),/0,625|0,375/);
  assert.equal(await strip.locator('[data-level=target] dd').textContent(),'112.00');
  assert.equal(await strip.locator('[data-level=stop] dd').textContent(),'96.00');
  assert.deepEqual(await page.locator('.scenario-preview svg text').allTextContents(),['Giriş','SL','TP','Tetik referansı']);
  const rows=(await page.locator('.scenario-preview svg text').evaluateAll(nodes=>nodes.map(x=>Number(x.getAttribute('y'))))).sort((a,b)=>a-b);
  assert(rows.every((y,i)=>!i||y-rows[i-1]>=12));
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'no viewport overflow');
  await page.evaluate(()=>window.renderGap());
  const graphic=page.locator('.scenario-preview svg');
  assert.match(await graphic.getAttribute('aria-label'),/1 mum dizisi kesintisi/);
  assert.match(await page.locator('.scenario-preview figcaption').textContent(),/24 kapanmış mum.*1 mum dizisi kesintisi/);
  const gap=graphic.locator('[data-candle-gap]');
  assert.equal(await gap.count(),1);
  assert((await gap.boundingBox()).width>1);
  assert.equal(await graphic.locator('text').count(),0);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  for(const [phase,labels] of [['confirmed',['Giriş','SL','TP','Tetik referansı']],['cost',[]],['expired',[]],['pending',['Tetik']]]){
    await page.evaluate(phase=>window.renderScanPreview(phase),phase);
    assert.deepEqual(await graphic.locator('text').allTextContents(),labels);
    if(phase==='confirmed'){
      assert.match(await graphic.getAttribute('aria-label'),/Tetik yalnızca referans, giriş değil/);
      assert.match(await page.locator('.scenario-preview figcaption').textContent(),/Tetik yalnızca referans, giriş değil/);
      await page.evaluate(()=>window.renderScanPreview('confirmed',true));
      assert.deepEqual(await graphic.locator('text').allTextContents(),['Entry','SL','TP','Trigger reference']);
      assert(await graphic.locator('text').evaluateAll(nodes=>nodes.every(node=>node.getBBox().x+node.getBBox().width<=355)));
    }else{
      assert.doesNotMatch(await graphic.getAttribute('aria-label'),/yalnızca referans/);
    }
  }
  await page.evaluate(()=>window.render('closed'));
  if(captures)await page.locator('#chart-panel').screenshot({path:resolve(captures,'seviyeler-'+width+'.png')});
  await marker.click();
  const fit=await detail.evaluate(el=>{
    const tiles=[...el.querySelectorAll('[data-preview]')].map(e=>e.getBoundingClientRect());
    return {narrow: el.getBoundingClientRect().width<352,
      columns:tiles[1].y===tiles[2].y&&tiles[1].x<tiles[2].x,
      entryAbove:tiles[0].y<tiles[1].y,
      allFit:[...el.querySelectorAll('[data-preview]')].every(n=>n.scrollWidth<=n.clientWidth+1)};
  });
  assert(fit.allFit);
  if(fit.narrow)assert(fit.entryAbove&&fit.columns);
  if(width===1440){
    await page.locator('#chart-panel').evaluate(el=>el.style.maxWidth='310px');
    assert(await detail.evaluate(el=>{
      const tiles=[...el.querySelectorAll('[data-preview]')].map(e=>e.getBoundingClientRect());
      return tiles[0].y<tiles[1].y&&tiles[1].y===tiles[2].y;
    }));
  }
  await page.evaluate(()=>window.render('expired'));
  assert.equal(await page.evaluate(()=>document.activeElement.id),'chart');
  assert(!await strip.isVisible());
  assert.equal(await page.locator('.scenario-preview svg text').count(),0);
  for(const direction of [1,-1]){
    const refs=await page.evaluate(d=>window.renderManaged(d),direction);
    assert.equal(await strip.getAttribute('data-stage'),'managed');
    assert.equal(await strip.locator('strong').first().textContent().then(t=>t.split(' · ')[0]),'Mevcut senaryo');
    const boundary=direction===1?'Çatı':'Zemin';
    assert.match(await marker.getAttribute('aria-label'),new RegExp(boundary+' referansı: çıkış yönetimini'));
    assert.equal(await strip.locator('.chart-trigger-disclose').textContent(),boundary+' referansı · çıkış yönetimi');
    assert.match(await strip.locator('.chart-trigger-status').textContent(),/yeni giriş değil/);
    assert.equal(await strip.locator('[data-level=entry] dt').textContent(),'İlk teyit');
    assert.equal(await strip.locator('[data-level=entry] dd').textContent(),refs.entry);
    const managedGraph=page.locator('.scenario-preview svg');
    assert.deepEqual(await managedGraph.locator('text').allTextContents(),['İlk teyit','SL','TP','Tetik referansı']);
    assert.match(await managedGraph.getAttribute('aria-label'),/çıkış yönetimi; yeni giriş değil/);
    assert.match(await page.locator('.scenario-preview figcaption').textContent(),/çıkış yönetimi; yeni giriş değil/);
    assert(await managedGraph.locator('text').evaluateAll(nodes=>nodes.every(node=>node.getBBox().x+node.getBBox().width<=355)));
    assert.equal(await strip.locator('[data-level=stop] dd').textContent(),refs.stop);
    assert.equal(await strip.locator('[data-level=target] dd').textContent(),refs.target);
    await marker.click();
    assert.equal(await detail.getAttribute('data-kind'),'managed');
    assert.match(await detail.textContent(),/çıkış yönetimi/);
    await page.keyboard.press('Escape');
  }
  await page.evaluate(()=>window.render('expired'));
  assert(!await strip.isVisible());
  assert.deepEqual(errors,[]);
  console.log(width+' px: real wick/close decisions, separate trigger and entry, exactly four guide labels, callout price and expiry.');
  await page.close();
 }
}finally{await browser.close();await new Promise(r=>server.close(r));}
