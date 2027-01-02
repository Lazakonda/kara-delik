import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>Mesaj <input></label></form><output></output><div id=layers><button data-layer=fvg>FVG</button><button data-layer=fib>Fibonacci</button></div><input id=lens value=5>
<script type=module>
import {interpretDialogue} from '/src/adam-dialogue.js';
import {readLayerState} from '/src/adam-layer-command.js';
import {adamLayerTransaction} from '/src/adam-layer-transaction.js';
const phrase=(_,tr)=>tr,byId=id=>document.getElementById(id),layerNames={fvg:['FVG','FVG'],fib:['Fibonacci','Fibonacci']};
const state='ready',view='bars',source='Kraken',loadedInterval='5',replayEnd=null,chartOffset=0,spotlight=false,currentSymbol=()=>['BTC/USD'];
const chartTabs=null,chartTabOwner=()=>source,chartBroker='',bars=[[1,1,2,1,2]],pairWorkspace=null;
let enabled,preset,edits,reads,refuseWrite,lastAdamEdit=null,adamAverage=null;
const chartReadingDock={recordVerified(){}},layerSnapshot=()=>({key:'btc5',ids:[...enabled].sort(),preset,custom:null});
const adamChainProof=()=> 'closed-candle-1';
function syncAdamLayers(ids,p){
 enabled=new Set(ids);preset=p;
 for(const b of byId('layers').children){
   if(refuseWrite&&ids.includes('fvg')&&b.dataset.layer==='fvg')continue;
   b.setAttribute('aria-pressed',String(enabled.has(b.dataset.layer)));
 }
}
const trackIndicatorEdit=()=>edits++;
const replyAdam=text=>{document.querySelector('output').textContent=text;};
const answerAdamClosedCandle=receipt=>{reads++;replyAdam(receipt+'\\nKapanmış mum okundu.');};
${take('function guardedLayerCommit(', 'function adamPresetControlsMatch(')}
${take('function changeIndicators(', 'function suggestLayerUndo(')}
${take('function adamLayerScope()', 'function applyAdamLayerCommand(')}
${take('function runAdamDialogue(dialogue){','function liveAdamScenarioProof(')}
document.querySelector('form').onsubmit=e=>{e.preventDefault();runAdamDialogue(interpretDialogue(document.querySelector('form input').value));};
const button=id=>byId('layers').querySelector('[data-layer='+id+']');
window.fixture={reset(ids){refuseWrite=false;reads=edits=0;for(const b of byId('layers').children)b.disabled=false;syncAdamLayers(ids,'ict');},
 state:()=>({edits,reads,...layerSnapshot()}),disable:id=>button(id).disabled=true,mismatch:id=>button(id).setAttribute('aria-pressed','false'),
 refuse:()=>refuseWrite=true,group(ids){runAdamDialogue({steps:[{kind:'group',ids,enabled:true},{kind:'closedCandle'}]});}};
window.fixture.reset(['fvg']);document.body.dataset.ready='yes';
</script>`;
// A real mobile dock hides the chart under the composer. A correct toggle
// alone does not prove that the person can see the animation.
const mounted=`<!doctype html><html class="mw-focus mission-shell"><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<main id=terminal><div class=workbench-shell><div id=chart-panel>
<header><button id=anchor>Grafik</button></header><input id=lens hidden value=5>
<div id=layers><button data-layer=fvg>FVG</button><button data-layer=fib>Fibonacci</button></div>
<canvas id=chart tabindex=0></canvas></div>
<details class=market-question open><form id=question-form><label>Mesaj <input id=question-input></label>
<button>Sor</button></form><p id=question-answer role=status></p></details></div></main>
<script type=module>
import {mountChartReadingDock} from '/src/chart-reading-dock.js';
import {adamRequest,createLayerHistory} from '/src/adam-conversation.js';
import {readFive} from '/src/adam-five.js';
import {readAdamOverlayRemoval} from '/src/adam-guided-plot.js';
import {resolveChartQuestion} from '/src/market-search.js';
import {readLayerState,readAdamLayerCommand} from '/src/adam-layer-command.js';
import {adamLayerTransaction} from '/src/adam-layer-transaction.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>location.search==='?en'?en:tr;
const chartReadingDock=mountChartReadingDock({chart:byId('chart-panel'),launcherAnchor:byId('anchor'),
 form:byId('question-form'),answer:byId('question-answer'),phrase,getContext:()=>'BTC/USD · 5 dk'});
const layerNames={fvg:['FVG','FVG'],fib:['Fibonacci','Fibonacci']},enabled=new Set();
const view='bars',state='ready',loadedInterval='5',source='Kraken',chartBroker='',chartType='candles',currentSymbol=()=>['BTC/USD'];
const chartTabs=null,chartTabOwner=()=>tab,pairWorkspace=null,bars=[[1,1,2,1,2]],instruments=[],replayEnd=null,chartOffset=0;
let tab=1,marketRevision=1,chartQuestion=null,activePreset='',spotlight='',frames=[],hidden=[],options={};
const indicatorToolbar=null,analysis=null,resetTrace=()=>{},renderLab=()=>{},guided={get:()=>null};
const objectTreeScope=()=>tab,objectTreeLayers={has:(_,id)=>hidden.includes(id)};
const motionAllowed=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
function draw(){
 if(adamAverage)adamAverage.painted=adamAverage.periods.map(()=>!options.noData);
 if(layerReveal)frames.push({ids:[...layerReveal.ids].sort(),progress:layerFraction([...layerReveal.ids][0]),
   visible:getComputedStyle(byId('chart-panel')).visibility==='visible'});
}
${take('let adamAverage=null;', 'function paintAdamBands(')}
${take('function guardedLayerCommit(', 'function adamPresetControlsMatch(')}
${take('function changeIndicators(', '// Unlike the reusable average overlay')}
${take('function adamLayerScope()', 'function applyAdamLayerCommand(')}
${take('let layerReveal=null;', 'let reactionCache=null;')}
${take('function replyAdam(', 'async function suggestAdamTool(')}
${take('function renderChartAnswer(', '  if (!chartQuestion) {')}
${take('  if(chartQuestion.workspaceReply){','  if(chartQuestion.removeDrawing){')}
}
${take('function adamExplicitInterval(input)', 'function getAdamPlanEvidence(')}
chartReadingDock.workspace={request:adamRequest};
chartReadingDock.animateLayers=animateAdamLayers;
byId('chart').addEventListener('focus',()=>{if(options.switchOnFocus)tab++;});
byId('question-form').addEventListener('submit',e=>{
 e.preventDefault();const input=byId('question-input').value;
 chartReadingDock.prepare(()=>{
    const five=readFive(input);
    if(five?.steps?.length===1){applyAdamRequest(five.steps[0]);return;}
${take('    const editIntent=chartReadingDock.workspace','    const action=chartReadingDock.workspace')}
 });
 if(options.draft){
   const field=byId('question-input');field.value='Sonraki mesaj';field.dispatchEvent(new Event('input',{bubbles:true}));
 }
});
window.start=cfg=>{
 options=cfg;hidden=cfg.hidden||[];frames=[];
 if(!cfg.keep){adamAverage=null;syncAdamLayers(cfg.initial||[],'');}
 byId('layers').firstElementChild.disabled=!!cfg.disabled;
 chartReadingDock.open({focus:false});
};
window.snapshot=()=>({frames,open:chartReadingDock.isOpen(),ids:layerSnapshot().ids,
 ready:!chartReadingDock.isPreparing()&&!layerReveal&&!!byId('question-answer').textContent,
 answer:byId('question-answer').textContent,draft:byId('question-input').value});
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://fixture').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(p==='/mounted')return res.setHeader('content-type','text/html; charset=utf-8').end(mounted);
 if(p==='/src/experience-tokens.css'||p==='/src/mission-shell.css'||p==='/src/observatory.css')return res.setHeader('content-type','text/css').end(await readFile('.'+p));
 if(!/^\/src\/[a-z0-9-]+\.js$/.test(p))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+p));}catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const input=page.getByLabel('Mesaj'),answer=page.locator('output');
  const ask=async text=>{await input.fill(text);await input.press('Enter');};
  const fixture=(action,value)=>page.evaluate(([a,v])=>window.fixture[a](v),[action,value]);
  const on='FVG aç, sonra son kapanan mumu oku',off='FVG kapat, sonra son kapanan mumu oku';
  const snapshot=(ids,edits,reads,preset='ict')=>({edits,reads,key:'btc5',ids,preset,custom:null});
  await ask(on);assert.match(await answer.textContent(),/FVG zaten açık.\s+Kapanmış mum okundu/);
  assert.deepEqual(await fixture('state'),snapshot(['fvg'],0,1));
  await fixture('reset',[]);await ask(off);assert.match(await answer.textContent(),/zaten kapalı/);
  assert.deepEqual(await fixture('state'),snapshot([],0,1));
  for(const condition of ['disable','mismatch']){
   await fixture('reset',['fvg']);await fixture(condition,'fvg');await ask(on);
   assert.match(await answer.textContent(),/doğrulayamadım.*Sonraki adım uygulanmadı/s);
   assert.deepEqual(await fixture('state'),snapshot(['fvg'],0,0));
  }
  await fixture('reset',['fvg','fib']);await fixture('group',['fvg','fib']);
  assert.match(await answer.textContent(),/zaten açık.\s+Kapanmış mum okundu/);
  assert.deepEqual(await fixture('state'),snapshot(['fib','fvg'],0,1));
  await fixture('reset',['fvg']);await fixture('disable','fib');await fixture('group',['fvg','fib']);
  assert.match(await answer.textContent(),/Sonraki adım uygulanmadı/);
  assert.deepEqual(await fixture('state'),snapshot(['fvg'],0,0));
  await fixture('reset',[]);await ask(on);
  assert.match(await answer.textContent(),/FVG açıldı.\s+Kapanmış mum okundu/);
  assert.deepEqual(await fixture('state'),snapshot(['fvg'],1,1,''));
  await fixture('reset',[]);await fixture('refuse');await ask(on);
  assert.match(await answer.textContent(),/geri yükledim.*Sonraki adım uygulanmadı/s);
  assert.deepEqual(await fixture('state'),snapshot([],0,0));
  assert.deepEqual(errors,[]);await page.close();
 }
 for(const width of [320,390,760,761,1440]){
  const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<=760,isMobile:width<=760});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const field=page.locator('#question-input');
  const send=async(text,cfg={})=>{
   await page.evaluate(cfg=>window.start(cfg),cfg);
   await field.fill(text);await field.press('Enter');
   await page.waitForFunction(()=>window.snapshot().ready,undefined,{timeout:5000});
   return page.evaluate(()=>window.snapshot());
  };
  const both=['fib','fvg'];
  const check=(result,ids)=>{
   assert.equal(result.open,width>760,result.answer);
   assert.deepEqual(result.frames[0]?.ids,ids,result.answer);
   assert.ok(result.frames.every(f=>f.visible),'Chart behind chat: '+width);
   assert.ok(result.frames.some(f=>f.progress>0&&f.progress<1),'No intermediate frame: '+width);
  };
  const quiet=result=>{assert.deepEqual(result.frames,[]);assert.equal(result.open,true,result.answer);};
  for(const lang of ['en','tr']){
   await page.goto('http://127.0.0.1:'+server.address().port+'/mounted?'+lang);
   await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
   for(const text of lang==='tr'?['FVG ve Fibonacci çiz','tüm indikatörleri çiz']:['FVG and Fibonacci add','show all indicators']){
    const result=await send(text);
    assert.deepEqual(result.ids,both);check(result,both);
    if(width===390){
     check(await send(text,{keep:true}),both);
     const undo=await send('geri al',{keep:true});quiet(undo);assert.deepEqual(undo.ids,[]);
    }
   }
  }
  if(width===390||width===1440){
   const group='FVG ve Fibonacci çiz';
   check(await send('Bollinger 20 çiz'),['custom']);
   check(await send('EMA 9 ve 21 çiz'),['custom']);
   const mixed=await send('FVG aç, Fibonacci kapat',{initial:['fib']});
   check(mixed,['fvg']);assert.deepEqual(mixed.ids,['fvg']);
   quiet(await send('FVG ve Fibonacci kapat',{initial:both}));
   quiet(await send('Bollinger 20 çiz',{noData:true}));
   for(const option of [{hidden:['fib']},{disabled:true}]){
    const failed=await send(group,option);quiet(failed);assert.deepEqual(failed.ids,[]);
   }
   const draft=await send(group,{draft:true});quiet(draft);assert.equal(draft.draft,'Sonraki mesaj');
   assert.deepEqual((await send(group,{switchOnFocus:true})).frames,[]);
   await page.emulateMedia({reducedMotion:'reduce'});
   const reduced=await send(group);
   assert.equal(reduced.open,width>760);assert.deepEqual(reduced.ids,both);assert.deepEqual(reduced.frames,[]);
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Group and all-layer reveals visible at 320/390/760/761/1440 px; repeat, undo, mixed edits, draft, focus and motion guards passed.');
 console.log('An already verified layer satisfies the next step without an edit; mismatched, disabled and failed controls stop safely.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
