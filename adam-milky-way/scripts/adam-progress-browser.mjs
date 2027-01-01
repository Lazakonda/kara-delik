import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const dispatch=source.split('\n').find(line=>line.includes('chartReadingDock.prepare(execute)'));
assert(dispatch,'Production ADAM submit dispatch must be tested');
const cut=(start,end)=>{
 const from=source.indexOf(start),to=source.indexOf(end,from+1);
 assert(from>=0&&to>from);return source.slice(from,to);
};
const quoteGuard=cut("  const rawMessage=byId('question-input').value;",'  const submitted = chartReadingDock');
assert(quoteGuard.includes('isAdamQuotedMessage(rawMessage)'));
const undo=cut('function suggestLayerUndo(', 'function drawAdamAverage(');
const snapshot=cut('function layerSnapshot()', 'function trackIndicatorEdit(');
const suggestion=cut('async function suggestAdamTool(', 'const adamStatReports=');
const guided=cut('function guidedIdentity()', 'function startGuided(');
const tabOwner=cut('function currentChartTabScope()', 'function chartTabTarget(');

const html=`<!doctype html><html class="mw-focus mission-shell"><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<main id=terminal><div class=workbench-shell><div id=chart-panel><header><button id=anchor>Grafik</button></header><select id=lens hidden><option value=15>15</option></select><canvas id=chart tabindex=0></canvas></div>
<details class=market-question open><form id=question-form><label>Mesaj <input id=question-input></label><button>Sor</button></form><p id=question-answer role=status></p></details></div></main>
<script type=module>
import {mountChartReadingDock} from '/src/chart-reading-dock.js';
import {isAdamQuotedMessage,isAdamEditQuestion} from '/src/adam-chat-phrases.js';
import {isAdamAmbiguousClearChart} from '/src/adam-guided-plot.js';
import {mountChartTabs} from '/src/chart-tabs-view.js';
import {createLayerHistory} from '/src/adam-conversation.js';
const get=id=>document.getElementById(id),answer=get('question-answer'),form=get('question-form');
let stops=0,draftCount=0,routedCount=0;
const dock=mountChartReadingDock({chart:get('chart-panel'),launcherAnchor:get('anchor'),form,answer,phrase:(en,tr)=>location.search==='?en'?en:tr,getContext:()=>'EUR/USD · 15 dk',getDraftIntent:()=>{draftCount++;return {needsChart:false};},onStop:()=>{stops++;}});
dock.open({focus:false});
const chartReadingDock=dock;dock.workspace={};
const phrase=(_,tr)=>tr,byId=get,currentSymbol=()=>['EUR/USD'];
const loadedInterval='15',source='biquote',view='bars',replayEnd=null,state='ready',bars=[[1800000000]],request=1,chartUpload='',chartType='candles';
let chartQuestion=null,chartBroker='Default',pairOpen=false,finishMatch=null,applied=[];
const pairWorkspace={isOpen:()=>pairOpen};
const adamTools={closer:['Zoom in','Yakınlaştır']},adamQueries=new Set();
${guided}
${tabOwner}
const chartTabs=mountChartTabs({before:document.querySelector('#chart-panel header'),phrase,getScope:currentChartTabScope,
  owner:chartTabOwner,allowed:()=>true,read:async()=>{throw Error('Same-market tab must not read the feed');},install:()=>false,openSearch:()=>{}});
const runAdamWorkspace=({id})=>{applied.push([id,chartTabs.list().find(tab=>tab.active)?.id]);return 'Uygulandı';};
const renderChartAnswer=()=>{
  answer.textContent=chartQuestion?.scopeNotice?'Grafik bağlamı değişti.':chartQuestion?.workspaceReply??'';
  dock.response('ready');
};
dock.local.match=()=>new Promise(resolve=>{finishMatch=resolve;});
${suggestion}
${undo}
${snapshot}
let adamAverage=null,activePreset=null,enabled=new Set();
const layerHistory=createLayerHistory(),layerApplied=[];
function replyAdam(text){chartQuestion={workspaceReply:text};renderChartAnswer();}
function applyAdamRequest({kind}){
 const next=layerHistory.move(kind,layerSnapshot());
 if(!next)return;
 enabled=new Set(next.ids);
 layerApplied.push(kind);replyAdam('Katman değişti.');
 suggestLayerUndo(kind==='undo'?'redo':'undo');
}
function addFixtureLayer(){
 const before=layerSnapshot();
 enabled.add('sma20');layerHistory.record(before,layerSnapshot());
 replyAdam('SMA 20 açık.');suggestLayerUndo();
}

form.addEventListener('submit',event=>{event.preventDefault();const text=get('question-input').value;
 ${quoteGuard}
 routedCount++;
 if(text==='Hızlı kapatılan istek'){dock.prepare(()=>dock.response('working','Hızlı işlem hazırlanıyor'));return;}
 if(text==='XAU/USD grafiğini beş dakikalık aç ve kapanışa bak'){
   const execute=()=>dock.response('working','Seçilen grafiğin mumları kontrol ediliyor…');
   ${dispatch}
   else execute();
   return;
 }
 if(text==='Bu görünümü biraz büyütebilir miyiz'){void suggestAdamTool(text);return;}
 if(text==='SMA 20 aç'){addFixtureLayer();return;}
 if(text==='FX çiz'){answer.textContent=text;dock.response('ready');return;}
 if(text==='hemen'){answer.textContent='Hızlı yanıt';dock.response('ready');return;}
 if(text==='belirsiz'){answer.textContent='Sembolü seç';dock.response('clarify');return;}
 dock.response('working','Seçilen grafik yükleniyor…');
});
window.fixture={ask:dock.ask,refresh:dock.refresh,routeCounts:()=>[draftCount,routedCount],event:(kind,text)=>{if(!['working','drawing'].includes(kind))answer.textContent=text||'';dock.response(kind,text);},
 check:(text)=>dock.recordVerified(text),stops:()=>stops,handoff:()=>dock.showChart({protectDraft:true}),
 finishMatch:()=>{const resolve=finishMatch;finishMatch=null;resolve?.('closer');},
 addTab:async()=>{const result=await chartTabs.add('EUR/USD',{focus:false});return result.kind;},
 reopenTab:async()=>{const target=chartTabs.list().find(tab=>!tab.active);return (await chartTabs.select(target.id,null,{focus:false})).kind;},
 broker:()=>{chartBroker='Other';},pair:()=>{pairOpen=true;},resetPair:()=>{pairOpen=false;},applied:()=>applied,layerApplied:()=>layerApplied,layerIds:()=>layerSnapshot().ids};

document.body.dataset.ready='yes';
</script>`;
const server=createServer(async (req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:js|css)$/.test(path))return res.writeHead(404).end();
 try{const bytes=await readFile('.'+path);res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(bytes);}
 catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 // History and the active chat share one scroll pane. A hidden but open
 // details element would still hide the current answer through :has().
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const page=await browser.newPage({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(7000);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?'+lang);
  await page.locator('body[data-ready=yes]').waitFor();
  const past=page.locator('.adam-past-tab'),chat=page.locator('.adam-chat-tab'),history=page.locator('.adam-history');
  const clear=history.locator('button'),input=page.locator('#question-input'),answer=page.locator('#question-answer');
  const settle=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))));
  const routed=()=>page.evaluate(()=>window.fixture.routeCounts()[1]);
  const active=async()=>{
   await settle();
   assert.equal(await chat.getAttribute('aria-pressed'),'true');
   assert.equal(await past.getAttribute('aria-pressed'),'false');
   assert.equal(await history.evaluate(el=>el.open),false);
   assert(await answer.isVisible());
  };
  const seed=async()=>{
   await page.evaluate(async()=>{
    for(let i=0;i<7;i++){
     window.fixture.ask('sample '+i+' data'.repeat(20));
     window.fixture.event('ready','fixture reply '+i);
     await new Promise(resolve=>setTimeout(resolve,0));
    }
   });
   await input.fill('unsent draft');
   await past.click();await clear.waitFor({state:'visible'});
   await page.evaluate(()=>window.fixture.refresh());await settle();
   assert(await history.evaluate(el=>el.open));
   assert(!await answer.isVisible());
   assert(await history.evaluate(el=>el.parentNode.scrollHeight>el.parentNode.clientHeight+48));
  };
  for(const method of ['keyboard','pointer']){
   await seed();const count=await routed();
   assert.equal(await clear.textContent(),lang==='tr'?'Önceki mesajları temizle':'Clear previous messages');
   if(method==='keyboard'){await clear.focus();await page.keyboard.press('Enter');}
   else await clear[width<500?'tap':'click']();
   await active();
   assert(await past.isDisabled());
   assert.equal(await history.locator('li').count(),0);
   assert.equal(await answer.textContent(),'fixture reply 6');
   assert.equal(await input.inputValue(),'unsent draft');
   assert.equal(await routed(),count);
   assert(!await input.evaluate(el=>el===document.activeElement));
   if(method==='keyboard')assert(await chat.evaluate(el=>el===document.activeElement));
   await input.fill('');
  }
  await seed();const count=await routed(),prior=await history.locator('li').count();
  await input.fill('   ');await input.press('Enter');await settle();
  assert(await history.evaluate(el=>el.open),'rejected edits must not close history');
  assert.equal(await routed(),count);
  await input.fill('hemen');await input.press('Enter');await active();
  assert.equal(await answer.textContent(),'Hızlı yanıt');
  assert.equal(await routed(),count+1);
  await past.click();await clear.waitFor({state:'visible'});
  assert.equal(await history.locator('li').count(),prior+1);
  await input.focus();await clear.evaluate(el=>el.click());await active();
  assert(await input.evaluate(el=>el===document.activeElement));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM history: clear, focus, draft, refresh and send from long history in TR/EN at 320/390/1440.');
 for(const [width,reducedMotion] of [[320,'reduce'],[390,'no-preference'],[1440,'no-preference']]){
  const page=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500,reducedMotion});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('body[data-ready=yes]').waitFor();
  const input=page.locator('#question-input'),progress=page.locator('.adam-progress');
  const event=(kind,text)=>page.evaluate(([k,t])=>window.fixture.event(k,t),[kind,text]);
  const ask=async text=>{await input.fill(text);await page.getByRole('button',{name:'Gönder',exact:true}).click();};
  assert.equal(await page.locator('.adam-fx-draw,.adam-five-launch').count(),0);
  assert.equal(await page.getByRole('button',{name:/^(FX çiz|ADAM 5.0 komutları)$/}).count(),0);
  await input.fill('FX çiz');await input.press('Enter');
  assert.equal(await page.locator('#question-answer').textContent(),'FX çiz');
  await ask('hemen');
  assert.equal(await page.locator('#question-answer').textContent(),'Hızlı yanıt');
  assert.equal(await progress.isVisible(),false);
  await input.fill('/');
  await page.locator('[role=listbox]').waitFor();
  assert.equal(await page.getByText('Örümcekle çiz',{exact:true}).count(),0);
  await page.keyboard.press('Escape');
  const quickText='XAU/USD grafiğini beş dakikalık aç ve kapanışa bak';
  await input.fill(quickText);await input.press('Enter');
  await progress.getByText('Düşünüyor',{exact:true}).waitFor();
  const head=progress.locator('.adam-activity-head'),phase=progress.locator('.adam-task-field');
  const clock=progress.locator('.adam-activity-clock');
  assert.match(await head.innerText(),/ADAM.*Plan/s);
  assert.equal(await phase.locator('span').first().textContent(),quickText);
  assert.equal(await progress.locator('.adam-word-ribbon').count(),0);
  const visible=await progress.evaluate(el=>{
    const r=el.getBoundingClientRect();
    const scroll=el.closest('.mw-reading').getBoundingClientRect();
    return r.width>100&&r.height>=125&&r.top>=scroll.top-1&&r.bottom<=Math.min(scroll.bottom,innerHeight)+1;
  });
  assert.equal(visible,true,'The full activity card is in the visible chat viewport');
  assert.equal(await page.locator('#question-answer').textContent(),'');
  await page.waitForFunction(()=>Number(document.querySelector('.adam-activity-clock').textContent.split(' ')[0])>=1);
  await event('ready','Yerel yanıt hazır');
  assert.equal(await page.locator('#question-answer').textContent(),'Yerel yanıt hazır');
  assert.equal(await phase.isVisible(),false);
  assert.equal(await clock.isVisible(),false);
  await ask('Hızlı kapatılan istek');
  assert.equal(await phase.isVisible(),true);
  assert.equal(await phase.locator('span').first().textContent(),'Hızlı kapatılan istek');
  await page.waitForFunction(()=>document.querySelector('.adam-progress').innerText.includes('Hızlı işlem hazırlanıyor'));
  await event('ready','Hızlı işlem');
  await page.waitForFunction(()=>document.getElementById('question-answer').textContent==='Hızlı işlem');
  assert.equal(await phase.isVisible(),false);
  assert.equal((await phase.textContent()).trim(),'');
  await ask('EURUSD’ye geç ve grafikte çiz şimdi');await progress.waitFor();
  assert.match(await progress.locator('strong').innerText(),/Düşünüyor/);
  assert.equal(await phase.locator('span').first().textContent(),'EURUSD’ye geç ve grafikte çiz şimdi');
  assert.equal(await phase.locator('span').first().evaluate(el=>getComputedStyle(el).animationName),
    reducedMotion==='reduce'?'none':'adam-float');
  assert.equal(await progress.locator('.adam-progress-dots i:visible').count(),1);
  const size=await progress.evaluate(el=>({width:el.getBoundingClientRect().width,parent:el.parentElement.clientWidth,
    height:el.getBoundingClientRect().height,radius:getComputedStyle(el).borderBottomLeftRadius}));
  assert(size.width<=size.parent&&size.height<180&&size.radius==='8px',JSON.stringify(size));
  assert.match(await progress.innerText(),/Seçilen grafik yükleniyor/);
  assert.equal(await progress.locator('[role=status]').getAttribute('aria-live'),'polite');
  assert.equal(await progress.locator('.adam-task-checks').isVisible(),false);
  const animated=await progress.locator('.adam-progress-dots i').first().evaluate(el=>getComputedStyle(el).animationName);
  assert.equal(animated,reducedMotion==='reduce'?'none':'adam-dot-breathe');
  await page.evaluate(()=>window.fixture.check('Kapanmış mumlar doğrulandı.'));
  assert.match(await progress.locator('.adam-activity-steps [data-verified]').innerText(),/Kapanmış mumlar doğrulandı/);
  await event('ready','EUR/USD açıldı.');
  assert.equal(await progress.getAttribute('data-phase'),'success');
  assert.match(await progress.innerText(),/Tamamlandı/);
  assert.equal(await progress.locator('.adam-progress-dots').isVisible(),false);
  await progress.getByText(/Yapılan kontroller/).click();assert.match(await progress.innerText(),/Kapanmış mumlar doğrulandı/);
  await ask('yeniden grafik aç');await progress.waitFor();
  await event('timeout','Piyasa verisi zamanında gelmedi.');
  assert.equal(await progress.getAttribute('data-phase'),'timeout');
  assert.equal(await page.getByRole('button',{name:'Tekrar dene',exact:true}).isVisible(),true);
  await ask('belirsiz');assert.equal(await progress.getAttribute('data-phase'),'clarify');
  assert.match(await progress.innerText(),/Ek bilgi gerekiyor/);
  assert.equal(await page.getByRole('button',{name:'Tekrar dene',exact:true}).isVisible(),false);
  await ask('grafiğe çiz');await progress.waitFor();
  await input.fill('Sıradaki mesajım');
  assert.equal(await phase.locator('span').first().textContent(),'grafiğe çiz');
  assert.equal(await page.evaluate(()=>window.fixture.handoff()),false);
  assert.equal(await input.inputValue(),'Sıradaki mesajım');
  assert.equal(await input.isVisible(),true);
  await event('drawing','İşaretler grafiğe çiziliyor…');
  assert.match(await head.innerText(),/Grafik/);
  assert.equal(await progress.locator('strong').innerText(),'Grafiğe çiziliyor');
  assert.equal(await phase.isVisible(),false);
  assert.match(await progress.innerText(),/İşaretler grafiğe çiziliyor/);
  await page.getByRole('button',{name:'Durdur',exact:true}).first().click();
  assert.equal(await page.evaluate(()=>window.fixture.stops()),1);
  await event('ready','Geç kalan sonuç');
  assert.equal(await progress.getAttribute('data-phase'),'cancelled');
  assert.match(await progress.innerText(),/İptal edildi/);
  assert.equal(await phase.isVisible(),false);
  assert.equal((await phase.textContent()).trim(),'');
  const raw='XAU/USD · 5 dk · ↓ Short · Koşullu\nGiriş koşulu · kapanış < 3.600,00\nTaslak · TP 3.550,00   SL 3.625,00\nGiriş teyitsiz. <img src=bad>';
  await ask('Örnek senaryo');await event('ready',raw);
  const reply=page.locator('#question-answer');
  assert.equal(await reply.textContent(),raw);
  assert.equal(await reply.locator('img').count(),0);
  assert.equal(await reply.locator('.ar-stop .ar-number').textContent(),'3.625,00');
  assert.equal(await reply.locator('.ar-target .ar-number').textContent(),'3.550,00');
  assert.equal(await reply.locator('.ar-down').textContent(),'↓ Short · Koşullu');
  assert(await reply.locator('.ar-body').evaluate(e=>e.scrollWidth<=e.clientWidth+1));
  await ask('Tekrar kontrol');await event('ready','Rechecked · sample\nNo new closed candle since the previous analysis.');
  assert.equal(await reply.locator('.ar-audit').count(),1);
  await ask('FX çiz');
  assert.equal(await reply.locator('.ar-body').count(),0);

  const suggest=()=>ask('Bu görünümü biraz büyütebilir miyiz');
  const finish=()=>page.evaluate(()=>window.fixture.finishMatch());
  const action=page.getByRole('button',{name:'Aracı kullan',exact:true});
  await suggest();
  assert.equal(await page.evaluate(()=>window.fixture.addTab()),'ready');
  assert.equal(await page.locator('[data-chart-tab]').count(),2);
  await finish();
  assert.equal(await reply.textContent(),'Grafik bağlamı değişti.','late result must not cross into an identical-looking tab');
  assert.equal(await action.isVisible(),false);
  await suggest();await finish();await action.waitFor();
  assert.deepEqual(await page.evaluate(()=>window.fixture.applied()),[],'proposal must not act on its own');
  assert.equal(await page.evaluate(()=>window.fixture.reopenTab()),'ready');
  await action.click();
  assert.equal(await reply.textContent(),'Grafik bağlamı değişti.');
  assert.deepEqual(await page.evaluate(()=>window.fixture.applied()),[],'a stale approval must not mutate the other tab');
  await suggest();await finish();await action.waitFor();
  await page.evaluate(()=>window.fixture.broker());await action.click();
  assert.deepEqual(await page.evaluate(()=>window.fixture.applied()),[],'a stale approval must not cross brokers');
  await suggest();await page.evaluate(()=>window.fixture.pair());await finish();
  assert.equal(await reply.textContent(),'Grafik bağlamı değişti.');
  assert.equal(await action.isVisible(),false);
  await page.evaluate(()=>window.fixture.resetPair());
  await suggest();await finish();await action.waitFor();
  assert.deepEqual(await page.evaluate(()=>window.fixture.applied()),[]);
  await action.click();
  assert.equal(await reply.textContent(),'Uygulandı');
  assert.equal((await page.evaluate(()=>window.fixture.applied())).length,1);
  console.log('ADAM tool suggestions stay with the original chart tab, broker and comparison context at '+width+'px.');
  const undoAction=page.getByRole('button',{name:'Geri al',exact:true});
  const redoAction=page.getByRole('button',{name:'Yeniden yap',exact:true});
  const layerState=()=>page.evaluate(()=>({ids:window.fixture.layerIds(),moves:window.fixture.layerApplied()}));
  await ask('SMA 20 aç');await undoAction.waitFor();
  assert.equal(await page.evaluate(()=>window.fixture.reopenTab()),'ready');
  await undoAction.click();
  assert.deepEqual(await layerState(),{ids:['sma20'],moves:[]},'chat undo must not change layers from a different tab');
  assert.match(await reply.textContent(),/İşlem yapmadım/);

  await page.reload();await page.locator('body[data-ready=yes]').waitFor();
  await ask('SMA 20 aç');await undoAction.click();
  assert.deepEqual(await layerState(),{ids:[],moves:['undo']});
  await redoAction.click();
  assert.deepEqual(await layerState(),{ids:['sma20'],moves:['undo','redo']});

  await page.reload();await page.locator('body[data-ready=yes]').waitFor();
  await ask('SMA 20 aç');await undoAction.click();await redoAction.waitFor();
  assert.equal(await page.evaluate(()=>window.fixture.addTab()),'ready');
  await redoAction.click();
  assert.deepEqual(await layerState(),{ids:[],moves:['undo']},'chat redo must not restore layers into a different tab');

  await page.reload();await page.locator('body[data-ready=yes]').waitFor();
  await ask('SMA 20 aç');await undoAction.waitFor();
  await page.evaluate(()=>window.fixture.pair());await undoAction.click();
  assert.deepEqual(await layerState(),{ids:['sma20'],moves:[]},'pair mode must invalidate the pending single-chart offer');
  console.log('ADAM chat undo and redo apply only to the original chart tab and view at '+width+'px.');
  await page.reload();await page.locator('body[data-ready=yes]').waitFor();
  await ask('SMA 20 aç');await undoAction.waitFor();
  const counts=()=>page.evaluate(()=>window.fixture.routeCounts());
  const first=await counts();
  assert(first[0]>0&&first[1]===1);
  for(const q of ['“Çizimleri temizle”','“SMA 20 kapat”','“EMA 20 çiz”',"'FVG aç'",'“ICT çiz”','«FX çiz»',
    '“VP çiz”','“Piyasayı tara”','“Onayla”','“gri”','“Clear the chart”','“Grafiği temizle”']){
    await ask(q);
    assert.match(await reply.textContent(),/tırnaksız gönder|hiçbir şeyi silmedim/);
    assert.deepEqual(await counts(),first,'quoted text must not stage a draft or reach actions: '+q);
    assert.deepEqual(await layerState(),{ids:['sma20'],moves:[]});
    assert.equal(await undoAction.isVisible(),false);
  }
  for(const q of ['Çizimleri temizle?','Çizimlerini kaldır?','EMA kaldır?','EMA 20 çiz?',
    'FVG aç?','FVG kapat?','Gann aç?','SMA 20 kapat?','Turn off FVG?','Clear your drawings?']){
    await ask(q);
    assert.match(await reply.textContent(),/Grafiği değiştirmedim.*soru işareti/);
    assert.deepEqual(await counts(),first,'ambiguous edits must not enter draft or action routing: '+q);
    assert.deepEqual(await layerState(),{ids:['sma20'],moves:[]});
    assert.equal(await undoAction.isVisible(),false);
  }
  await ask('FX çiz');assert.equal(await reply.textContent(),'FX çiz');
  assert.equal((await counts())[1],2);
  console.log('Quoted chat, draft and layer guard passed at '+width+'px.');
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('ADAM dock: real composer, loading/drawing, verified receipt, timeout/retry, clarification, cancel, and reduced motion at 320/390/1440.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
