import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {readAdamIndicatorPreset,readAdamCustomPeriods,isAdamCustomSetupQuestion} from '../src/adam-layer-command.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j);};
for(const input of ['Fibonacci aç','ICT çiz','ICT setini açma','ICT setini uygula ve FVG kapat','trend seti aç'])
 assert.equal(readAdamIndicatorPreset(input),null,input);
assert.equal(readAdamIndicatorPreset('Apply the Gann and Fibonacci preset'),'gann');
assert.deepEqual(readAdamCustomPeriods('Özel göstergenin dönemlerini 9 ve 21 yap'),[9,21]);
assert.deepEqual(readAdamCustomPeriods('Set the custom indicator period to 34.'),[34]);
for(const input of ['Özel göstergenin dönemini -9 yap','Özel göstergenin dönemini +9 yap','Özel göstergenin dönemini 9.5 yap','Özel göstergenin dönemini 9 yapma','SMA20 aç'])
 assert.equal(readAdamCustomPeriods(input),null,input);
for(const q of ['Özel göstergenin periyotları ne?', 'Özel gösterge ayarlarım ne?', 'Özel gösterge açık mı?', 'What are the custom indicator periods?'])
 assert(isAdamCustomSetupQuestion(q),q);
for(const q of ['SMA 20 açık mı?', 'Özel göstergenin dönemini 9 yap', 'Özel gösterge ayarları ne, EMA 9 kur', 'özel göstergeyi kaldır'])
 assert(!isAdamCustomSetupQuestion(q),q);
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><main>
<form><label>Mesaj <input></label></form><button id=apply hidden></button><button id=undo hidden></button>
<p id=answer></p><pre id=details></pre><div id=layers></div><div id=chart-presets></div><input id=lens value=5>
<span id=chart-layer-count></span></main><script type=module>
import {readAdamIndicatorPreset,readAdamCustomPeriods,isAdamCustomSetupQuestion,readLayerState} from '/src/adam-layer-command.js';
import {adamLayerTransaction} from '/src/adam-layer-transaction.js';
import {createLayerHistory} from '/src/adam-conversation.js';
import {mountChartTabs} from '/src/chart-tabs-view.js';
const byId=id=>document.getElementById(id),phrase=(_,tr)=>tr,currentSymbol=()=>['BTC/USD'];
let source='Kraken',loadedInterval=5,chartBroker='',view='bars',state='ready',replayEnd=null,chartOffset=0,spotlight='',pair=false,chartQuestion=null,disturb=false,blockDraw=false;
const pairWorkspace={isOpen:()=>pair},analysis=null,indicatorToolbar=null;
const bars=[[1,2,3,4,5]],chartTabOwner=()=>JSON.stringify([source,loadedInterval,view]);
const chartTabs=mountChartTabs({before:document.querySelector('form'),phrase,
 getScope:()=>({symbol:currentSymbol()[0],interval:String(loadedInterval),type:'candles'}),
 owner:chartTabOwner,allowed:()=>true,read:async()=>{throw Error('Identical tab must not reload');},
 install:()=>false,openSearch:()=>{}});
const names={basic:'Sade',structure:'Yapı ve likidite',ict:'ICT inceleme',gann:'Gann & Fibonacci'};
${take('const layerNames =','const majorCurrencies =')}
${take('let adamAverage=null;','function indicatorEditState()')}
${take('function guardedLayerCommit(', 'function runAdamIndicatorFavorite(')}
${take('function changeIndicators(', 'function drawAdamAverage(')}
${take('function replyAdam(', 'function applyAdamRequest(')}
${take('function adamLayerScope()', 'function applyAdamLayerCommand(')}
const renderChartAnswer=()=>{
 const present=text=>{byId('answer').textContent=text;byId('details').textContent='';};
 ${take('  if(chartQuestion.customSetupAnswer){','  if(chartQuestion.namedLayerStatus){')}
 byId('answer').textContent=chartQuestion.workspaceReply;
 byId('details').textContent=chartQuestion.workspaceDetails??'';
 byId('apply').hidden=byId('undo').hidden=true;
};
const chartReadingDock={isOpen:()=>true,showResearchAction(fn,_,label){const b=byId('apply');b.textContent=label;b.hidden=false;b.onclick=fn;},
 offerAction(fn,label){const b=byId('undo');b.textContent=label;b.hidden=false;b.onclick=fn;},recordVerified(){}};
function applyAdamRequest(request){const result=changeIndicators(request);replyAdam(result.text,result.details);}
function resetTrace(){}
function draw(){if(adamAverage)adamAverage.painted=adamAverage.periods.map(()=>!blockDraw||!adamAverage.periods.includes(200));}
function renderLab(){
 for(const b of byId('chart-presets').children)b.setAttribute('aria-pressed',String(b.dataset.preset===activePreset));
 if(disturb&&activePreset==='ict')byId('chart-presets').querySelector('[data-preset=ict]').setAttribute('aria-pressed','false');
}
for(const [id,[,tr]] of Object.entries(layerNames)){
 const b=document.createElement('button');b.textContent=tr;b.dataset.layer=id;b.setAttribute('aria-pressed',String(enabled.has(id)));byId('layers').append(b);
}
for(const [id,name] of Object.entries(names)){const b=document.createElement('button');b.textContent=name;b.dataset.preset=id;byId('chart-presets').append(b);}
renderLab();
adamAverage={key:adamAverageKey(),type:'EMA',periods:[20],painted:[true]};
function ask(submitted){
 byId('apply').hidden=byId('undo').hidden=true;
 ${take('  if(chartReadingDock?.isOpen()&&isAdamCustomSetupQuestion(submitted)){','  if(chartReadingDock?.isOpen()&&isAdamLayerStatusFollowup(submitted)){')}
 ${take('  const customPeriods=chartReadingDock?.isOpen()?', '  const indicatorPreset=chartReadingDock?.isOpen()?')}
 ${take('  const indicatorPreset=chartReadingDock?.isOpen()?', '  const indicatorFavorite=chartReadingDock?.isOpen()?')}
 replyAdam('Başka komut');
}
document.querySelector('form').onsubmit=e=>{e.preventDefault();ask(document.querySelector('form input').value);};
window.fixture={addTab:async()=> (await chartTabs.add('BTC/USD',{focus:false})).kind,redraw:renderChartAnswer,setFocus:v=>spotlight=v,setPair:v=>pair=v,setOffset:v=>chartOffset=v,setDisturb:v=>disturb=v,setBlockDraw:v=>blockDraw=v,setType:type=>{adamAverage=type?{key:adamAverageKey(),type,periods:[20],painted:[true]}:null;},getState:layerSnapshot,catalog:chartPresets};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const input=page.getByLabel('Mesaj'),apply=page.locator('#apply'),undo=page.locator('#undo'),answer=page.locator('#answer');
  const ask=async text=>{await input.fill(text);await input.press('Enter');};
  const state=()=>page.evaluate(()=>window.fixture.getState());
  const matched=async id=>{
   const s=await state();assert.equal(s.preset,id);
   assert.deepEqual(s.ids,await page.evaluate(id=>window.fixture.catalog[id].slice().sort(),id));
   assert.equal(await page.locator('[data-preset='+id+']').getAttribute('aria-pressed'),'true');
   assert.deepEqual(await page.locator('[data-layer][aria-pressed=true]').evaluateAll(bs=>bs.map(b=>b.dataset.layer).sort()),s.ids);
   assert.deepEqual(s.custom,{type:'EMA',periods:[20]});
  };
  for(const [id,command] of [['ict','ICT setini uygula'],['structure','Yapı ve likidite gösterge setini aç'],['gann','Gann & Fibonacci setini seç'],['basic','Sade setini uygula']]){
   const before=await state();await ask(command);
   assert.match(await answer.textContent(),/onayını bekliyor/);
   assert.match(await page.locator('#details').textContent(),/Açılacak:.*\nKapanacak:.*\nMevcut özel/);
   assert.deepEqual(await state(),before);
   await apply.click();await matched(id);
   assert.match(await answer.textContent(),/seti uygulandı/);
   await undo.click();await matched(before.preset);
   await ask(command);await apply.click();await matched(id);
   await ask(command);assert.match(await answer.textContent(),/zaten açık/);assert.equal(await apply.isVisible(),false);
  }
  const previous=await state();
  await ask('ICT setini uygula');await apply.waitFor();
  assert.equal(await page.evaluate(()=>window.fixture.addTab()),'ready');
  assert.equal(await page.locator('[data-chart-tab]').count(),2);
  await apply.click();
  assert.deepEqual(await state(),previous,'preset confirmation must not cross tabs with identical symbol/interval');
  assert.match(await answer.textContent(),/Set uygulanmadı/);

  await ask('Özel göstergenin dönemlerini 9 ve 21 yap');await apply.waitFor();
  assert.equal(await page.evaluate(()=>window.fixture.addTab()),'ready');
  assert.equal(await page.locator('[data-chart-tab]').count(),3);
  await apply.click();
  assert.deepEqual(await state(),previous,'custom period confirmation must not cross tabs with identical symbol/interval');
  assert.match(await answer.textContent(),/Yeni dönem uygulanmadı/);
  console.log('ADAM indicator preset and period confirmations remain on the originating chart tab at '+width+'px.');
  await ask('ICT setini uygula');await page.evaluate(()=>window.fixture.setPair(true));await apply.click();
  await matched('basic');assert.match(await answer.textContent(),/uygulanmadı/);
  await page.evaluate(()=>window.fixture.setPair(false));await ask('ICT setini uygula');
  await page.evaluate(()=>window.fixture.setOffset(1));await apply.click();await matched('basic');
  assert.match(await answer.textContent(),/uygulanmadı/);
  await page.evaluate(()=>window.fixture.setDisturb(true));await ask('ICT setini uygula');await apply.click();
  await matched('basic');assert.match(await answer.textContent(),/geri yükledim/);
  await page.evaluate(()=>{window.fixture.setDisturb(false);window.fixture.setOffset(0);});
  await ask('Yapı ve likidite setini uygula');await apply.click();
  const original=await state();
  await ask('Özel göstergenin dönemlerini 9 ve 21 yap');
  assert.match(await answer.textContent(),/onayını bekliyor/);
  assert.match(await page.locator('#details').textContent(),/EMA 20 → 9 \/ 21/);
  assert.deepEqual(await state(),original);
  await apply.click();assert.match(await answer.textContent(),/dönemi güncellendi/);
  assert.deepEqual(await state(),{...original,custom:{type:'EMA',periods:[9,21]}});
  await undo.click();assert.deepEqual(await state(),original);
  for(const text of ['Özel göstergenin dönemini 1 yap','Özel göstergenin dönemlerini 34 ve 34 yap']){
   await ask(text);assert.match(await answer.textContent(),/2 ile 200/);assert.equal(await apply.isVisible(),false);
  }
  await ask('Özel göstergenin dönemini 34 yap');await page.evaluate(()=>window.fixture.setOffset(1));await apply.click();
  assert.match(await answer.textContent(),/uygulanmadı/);assert.deepEqual(await state(),original);
  await page.evaluate(()=>{window.fixture.setOffset(0);window.fixture.setBlockDraw(true);});
  await ask('Özel göstergenin dönemini 200 yap');await apply.click();assert.match(await answer.textContent(),/geri yükledim/);
  assert.deepEqual(await state(),original);
  await page.evaluate(()=>{window.fixture.setBlockDraw(false);window.fixture.setType('SMA');});
  await ask('Set the custom indicator period to 34');await apply.click();
  assert.deepEqual((await state()).custom,{type:'SMA',periods:[34]});
  await page.evaluate(()=>window.fixture.setType('BB'));
  await ask('Özel göstergenin dönemlerini 8 ve 21 yap');
  assert.match(await answer.textContent(),/tek dönem/);assert.equal(await apply.isVisible(),false);
  await ask('Özel göstergenin dönemini 34 yap');await apply.click();
  assert.deepEqual((await state()).custom,{type:'BB',periods:[34]});
  await page.evaluate(()=>window.fixture.setType(null));
  await ask('Özel göstergenin dönemini 34 yap');
  assert.match(await answer.textContent(),/özel EMA, SMA veya Bollinger yok/);assert.equal(await apply.isVisible(),false);
  assert.equal((await state()).custom,null);
  await ask('Özel göstergenin periyotları ne?');
  assert.match(await answer.textContent(),/ayarlanmış özel EMA, SMA veya Bollinger yok/);
  for(const [type,label] of [['EMA','EMA'],['SMA','SMA'],['BB','Bollinger']]){
   await page.evaluate(type=>window.fixture.setType(type),type);
   const before=await state();await ask('Özel göstergenin periyotları ne?');
   assert.match(await answer.textContent(),new RegExp('Ayarlı özel gösterge: '+label+' · Dönem: 20'));
   assert.match(await answer.textContent(),/çizginin çizildiğini doğrulamaz/);
   assert.deepEqual(await state(),before);
   assert.equal(await apply.isVisible(),false);assert.equal(await undo.isVisible(),false);
  }
  await page.evaluate(()=>{window.fixture.setType('EMA');window.fixture.redraw();});
  assert.match(await answer.textContent(),/Grafik veya özel gösterge değişti/);
  await page.evaluate(()=>window.fixture.setFocus('fvg'));await ask('Özel gösterge açık mı?');
  assert.match(await answer.textContent(),/katman odağı nedeniyle geçici olarak gizli/i);
  await page.evaluate(()=>window.fixture.setPair(true));await ask('Özel gösterge ayarları ne?');
  assert.match(await answer.textContent(),/ayarlarını doğrulayamıyorum/);
  assert.doesNotMatch(await answer.textContent(),/Dönem: 20/);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Four existing indicator presets via real ADAM routing and guarded transaction; preview, DOM controls, custom preservation, undo and rollback at 320/390/1440; custom EMA/SMA/BB period edits preserve presets and reject invalid/stale requests; read-only config rejects stale/paired scope and never verifies a line.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
