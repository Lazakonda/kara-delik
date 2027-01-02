import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>Mesaj <input></label></form><output></output>
<script type=module>
import {readAdamCloseCorrection,readAdamClosedCandleIntent,isAdamScopedCandleField,readAdamCandleComparisonChoice,readAdamClosedCandle,formatAdamClosedCandle,compareAdamClosedCandles,formatAdamClosedCandleComparison,isAdamCandleStateQuestion,formatAdamCandleState} from '/src/adam-closed-candle-reading.js';
import {interpretDialogue} from '/src/adam-dialogue.js';
import {readAdamExplicitChartPeriod} from '/src/adam-explicit-chart-period.js';
import {isAdamLiveQuoteQuestion,adamLiveQuoteRows,isAdamChartIdentityQuestion,adamChartIdentityText,readAdamDataTimingQuestion,adamDataTimingRows} from '/src/adam-chart-data-question.js';
import {describeMarketReadiness} from '/src/market-readiness.js';
import {scenarioReadDataBlock} from '/src/adam-scenario-study.js';
import {createLiveMarketView,visibleLiveQuote,visibleOpenCandle} from '/src/live-market-view.js';
import {formatMarketPrice} from '/src/quote-integrity.js?v=99896';
import {mountCandleDataView,candlePriceLabels} from '/src/candle-data-view.js?v=99990';
import {attachCandleVolume,candleVolume} from '/src/adam-volume-profile.js?v=99904';
import {derivedCandleVolume} from '/src/adam-volume-profile-derived.js?v=99978';
import {combineChartBars,chartPeriodBaseMinutes} from '/src/chart-periods.js?v=99978';
const phrase=(_,tr)=>tr,timeLabel=String;
const priceText=(value,name=symbol,scale=value)=>formatMarketPrice(value,name,scale,'tr-TR');
const chartOffset=0,currentSymbol=()=>[symbol];
let view='bars',loadedInterval=5,lensInterval=5,state='ready',chartUpload=0;
const byId=()=>({value:lensInterval});
const currentChartTabScope=()=>({symbol,interval:loadedInterval,type:'candles'});
${take('function chartTabOwner(){','function chartTabTarget(')}
let chartBroker='',source='Kraken',symbol='BTC/USD',replayEnd=null,request=1,paired=false,active=true,now=600000,liveState={};
const pairWorkspace={isOpen:()=>paired};
const liveViewActive=()=>active&&replayEnd===null;
const liveCandleScope=liveViewActive,liveScopeReady=liveViewActive,canFollow=liveViewActive;
const visibleBiquoteMarketStatus=()=>timing?.marketState?{kind:timing.marketState}:null;
${take('function currentOpenCandle(','let priceAlarmPanel=null')}
const chartReadingDock={isOpen:()=>true,response:(_,text)=>present(text)},visibleCandleEnd=()=>bars.length;
const chartType='candles',spotlight=false,marketRevision=1;
const resolve=q=>readAdamExplicitChartPeriod(q,{liveIntervals:['5','240'],
 resolveSymbol:t=>t==='xau/usd ac'?{kind:'resolved',instrument:{name:'XAU/USD'}}:null});
let nextPacket;
const layerSnapshot=()=>({key:symbol}),canUseChartTabs=()=>active&&!paired;
const chartTabTarget=q=>q.symbol==='XAU/USD'&&q.interval==='240'?{symbol:[q.symbol,null]}:null;
const adamStudyScope=()=>canUseChartTabs()&&state==='ready'?{symbol,interval:String(loadedInterval),source}:null;
const feedWarning=false;
const readChartTab=()=>new Promise(r=>nextPacket=r);
const installChartTab=(packet,q)=>{
 symbol=packet.symbol??q.symbol;
 loadedInterval=lensInterval=Number(q.interval);
 source='biquote';bars=packet.bars;lastClosed=packet.closed;
 return true;
};
${take('function adamDialogueOwner(){','function readAdamDialogue(raw){')}
${take('function runAdamDialogue(dialogue){','function liveAdamScenarioProof(')}
let bars=[],chartQuestion,lastClosed=600,timing=null;
Date.now=()=>now;
const chartReadinessEvidence=({last,minutes,showSource}={})=>timing?
  describeMarketReadiness({source,view,state,interval:minutes,lastOpen:last,now:Date.now()/1000,showSource,...timing},phrase,{timeLabel}):
  ({lastClosed,kind:'latest',headline:'Doğrulanmış mum'});
const present=text=>{document.querySelector('output').textContent=text;};
const replyAdam=text=>{chartQuestion={workspaceReply:text};present(text);};
${take('function adamDataTimingScope(){', 'function runAdamDialogue(')}
function renderChartAnswer(){
 if(chartQuestion?.workspaceReply){present(chartQuestion.workspaceReply);return;}
 ${take('  if(chartQuestion.closedCandleReading){','  if(chartQuestion.entryDiagnosis){')}
 ${take('  if(chartQuestion.chartIdentityAnswer){','  if(chartQuestion.chartDataAnswer){')}
}
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();const raw=document.querySelector('input').value;
 const submitted=raw;
 const sequence=interpretDialogue(raw,{},resolve);
 if(sequence.target||sequence.issue){runAdamDialogue(sequence);return;}
 ${take('  const candleChoice=chartReadingDock?.isOpen()&&chartQuestion?.candleComparisonChoice?', '  const checkedLayerEdit=chartReadingDock?.isOpen()?')}
 ${take('  if(chartReadingDock?.isOpen()&&isAdamCandleStateQuestion(submitted)){','  if(chartReadingDock?.isOpen()&&isAdamAlertConfirmation(submitted)){')}
 const input=interpretDialogue(raw).text??raw;
 ${take('  const candleDetail=chartReadingDock?.isOpen()?readAdamClosedCandleIntent(input):null;','  if(chartReadingDock?.isOpen()&&isAdamEntryDiagnosis(input)){')}
 present('Başka soru');
};
window.fixture={
 set(open,close,verified=600){lastClosed=verified;bars=[[300,open,10,1,close]];},
 pair(rows,closed){bars=rows;lastClosed=closed;},
 volume(n){attachCandleVolume(bars.at(-1),bars.at(-1)[4],n);},
 configure(q){
   if('source' in q)source=q.source;
   if('timing' in q)timing=q.timing;
   if('state' in q)state=q.state;
   if('view' in q)view=q.view;
   if('interval' in q)loadedInterval=q.interval;
   if('lens' in q)lensInterval=q.lens;
   if('symbol' in q)symbol=q.symbol;
   if('replay' in q)replayEnd=q.replay;
   if('paired' in q)paired=q.paired;
   if('active' in q)active=q.active;
   if('quote' in q)liveState={quote:q.quote};
   if('sample' in q)liveState={...liveState,...q.sample};
   if('now' in q)now=q.now;
   if(q.newRequest)request++;
 },
 finish(q){nextPacket(q);},
 redraw(){renderChartAnswer();}
};
window.runDataWindowVolume=()=>{
 const Date={now:()=>1800007200000},t=1799992800;
 const request=1,replayEnd=null,revealed=()=>[];
 let candleWindowReading=null,candleWindow=null,provider='Kraken',period='5';
 const candleWindowScope=()=>({symbol:'BTC/USD',interval:period,source:provider,view:'bars'});
 ${take('function saveCandleWindowReading(', 'function makeCandleWindow()')}
 const card=mountCandleDataView(document,{phrase,formatPrice:String,formatDate:String,formatTime:String});
 document.body.append(card.element);
 const sample=[t,10,14,8,12];attachCandleVolume(sample,11,2.75);
 function value(bar,forming=false){saveCandleWindowReading(bar,forming);card.update(candleWindowScope(),candleWindowReading);
  return card.element.querySelector('dl dd:last-child')?.textContent;}
 const native=value(sample),unverified=value([...sample]),forming=value(sample,true);
 attachCandleVolume(sample,11,0.00001234);const tiny=value(sample);
 attachCandleVolume(sample,0,0);const zero=value(sample);
 provider='CSV';const csv=value(sample);provider='biquote';const biquote=value(sample);
 provider='Kraken';period='120';
 const child=[[t,10,14,8,12],[t+3600,12,15,10,13]];
 child.forEach(b=>attachCandleVolume(b,12,3));
 const derived=combineChartBars(child,60,120,{keepKrakenVolume:true})[0];
 const aggregate=value(derived);
 card.element.remove();return {native,unverified,forming,tiny,zero,csv,biquote,aggregate};
};
window.runKrakenBoundary=async()=>{
 const t=1800000000,old=[t,100,104,98,103],next=[t+300,103,106,101,105];
 let time=(t+299)*1000,seq=0,onBar;
 const loads=[],timers=new Map();
 const tick=()=>{const [id,timer]=[...timers.entries()][0];timers.delete(id);timer();};
 const flush=()=>new Promise(resolve=>setTimeout(resolve,0));
 const view=createLiveMarketView(()=>new Promise(resolve=>loads.push(resolve)),()=>{},{
  delay:6000,now:()=>time,connect:(_scope,push)=>{onBar=push;return ()=>{};},
  setTimer:fn=>{const id=++seq;timers.set(id,fn);return id;},cancelTimer:id=>timers.delete(id)
 });
 view.set({key:'btc',symbol:['BTC/USD','XBTUSD'],interval:'5'});
 onBar(old);loads[0](old);await flush();
 time=(t+301)*1000;onBar(old);
 const rejected=view.state().receivedAt===t+299;
 tick();if(loads.length!==2){view.set(null);return {rejected,loads:loads.length};}
 loads[1](next);await flush();
 const visible=visibleOpenCandle(view.state(),old,5,time/1000)?.[4]===105;
 time=(t+307)*1000;tick();
 const polled=loads.length===3;
 onBar(next);if(polled){loads[2](old);await flush();}
 const current=view.state().mode==='stream'&&view.state().bar[0]===next[0];
 view.set(null);return {rejected,visible,polled,current,clean:timers.size===0};
};
window.fixture.set(4,5);document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://fixture').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9-]+\.js$/.test(p))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+p));}catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const input=page.getByLabel('Mesaj'),answer=page.locator('output');
  const ask=async text=>{await input.fill(text);await input.press('Enter');};
  const set=(open,close,verified)=>page.evaluate(a=>window.fixture.set(...a),[open,close,verified??600]);
  for(const [close,label] of [[5,/Yukarı.*yeşil/],[3,/Aşağı.*kırmızı/],[4,/Yatay.*eşit/]]){
    await set(4,close);await ask('Son kapanan mum yeşil mi?');
    assert.match(await answer.textContent(),label);
    assert.match(await answer.textContent(),/Mum kapanışı: 600.*Açılış: 4.*Kapanış: [345]/);
    assert.match(await answer.textContent(),/trend veya canlı kotasyon değil/);
  }
  await ask('Son kapanan mumu oku');assert.match(await answer.textContent(),/En yüksek: 10 · En düşük: 1/);
  await set(4,3);await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Görünen mum değişti/);
  for(const evidence of [null,900]){await set(4,5,evidence===null?0:evidence);await ask('Son mum hangi renk?');
    assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  }
  await set(4,5);await ask('Son kapanış kaç?');
  assert.match(await answer.textContent(),/BTC\/USD · 5 dk/);
  assert.match(await answer.textContent(),/Son kapanış: 5 · Mum kapanış zamanı: 600/);
  assert.match(await answer.textContent(),/canlı kotasyon değildir/);
  assert.doesNotMatch(await answer.textContent(),/Açılış:|En yüksek:/);
  await set(4,5,900);await ask('Son mumun kapanış fiyatı nedir?');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  const config=q=>page.evaluate(q=>window.fixture.configure(q),q);
  await set(4,5);
  for(const command of ['Saatini değil, son mumun kapanış fiyatını söyle',
    'Not the time, tell me the closing price of the last candle']){
    await ask(command);
    assert.match(await answer.textContent(),/Son kapanış: 5/,command);
    assert.doesNotMatch(await answer.textContent(),/Mum kapanış zamanı:|Açılış:|En yüksek:/);
    assert.match(await answer.textContent(),/canlı kotasyon değildir/);
  }
  await set(4,5,0);
  await ask('Saatini değil, son mumun kapanış fiyatını söyle');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await set(4,5);await config({paired:true});
  await ask('Saatini değil, son mumun kapanış fiyatını söyle');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await config({paired:false,lens:60});
  await ask('Saatini değil, son mumun kapanış fiyatını söyle');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await config({lens:5});
  for(const command of ['Saatini değil, son mumun kapanış fiyatını söyle ve alarm kur',
    'Saatini değil, son mumun kapanış fiyatını söyleme','Not the time, tell me the closing price of the last candle and buy']){
    await ask(command);assert.equal(await answer.textContent(),'Başka soru',command);
  }

  await set(4,5);
  for(const command of ['Fiyatı değil, son mumun kapanış saatini söyle','Not the price, tell me when the last candle closed']){
    await ask(command);
    assert.match(await answer.textContent(),/Mum kapanış zamanı: 600/,command);
    assert.doesNotMatch(await answer.textContent(),/Son kapanış:|Açılış:|Kapanış:|900/);
  }
  await set(4,5,0);await ask('Fiyatı değil, son mumun kapanış saatini söyle');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await ask('Fiyatı değil, son mumun kapanış saatini söyle ve alarm kur');
  assert.doesNotMatch(await answer.textContent(),/Mum kapanış zamanı:/);
  await ask('Fiyatı değil, son mumun kapanış saatini söyleme');
  assert.doesNotMatch(await answer.textContent(),/Mum kapanış zamanı:/);
  await set(4,5);
  for(const command of ['Son mumun fiyatlarını söyle','Son kapanmış mumun OHLC’sini göster','Show the OHLC of the last closed candle']){
    await ask(command);
    assert.match(await answer.textContent(),/Mum kapanışı: 600.*Açılış: 4.*En yüksek: 10 · En düşük: 1.*Kapanış: 5/s);
  }
  await page.evaluate(()=>window.fixture.pair([[300,4,10,1,5],[600,12,14,11,13]],600));
  await ask('Son mumun fiyatlarını söyle');
  assert.doesNotMatch(await answer.textContent(),/Kapanış: 13/);
  await set(4,5);await config({lens:60});
  await ask('Son kapanmış mumun OHLC’sini göster');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  assert.doesNotMatch(await answer.textContent(),/Açılış:/);
  await config({lens:5,paired:true});
  await ask('Son mumun fiyatlarını söyle');assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await ask('Fiyatı değil, son mumun kapanış saatini söyle');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await config({paired:false});
  await ask('Son mumun fiyatlarını söyle ve alarm kur');assert.equal(await answer.textContent(),'Başka soru');

  await set(4,5);
  for(const [command,expected] of [
    ['Son kapanan mumun açılış fiyatı kaç?','Açılış: 4'],
    ['Son kapanan mumun en yüksek fiyatı kaç?','En yüksek: 10'],
    ['Son kapanan mumun en düşük fiyatı kaç?','En düşük: 1'],
    ['Son kapanan mumun en yüksek ve en düşük fiyatları kaç?','En yüksek: 10 · En düşük: 1'],
  ]){
    await ask(command);
    assert((await answer.textContent()).includes('\n'+expected+'\nMum kapanış zamanı: 600'),command);
  }
  await config({newRequest:true});await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Görünen mum değişti/);
  await config({lens:15});await ask('Son kapanan mumun en düşük fiyatı kaç?');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await config({lens:5});
  await set(4,5,900);await ask('Son kapanan mumun açılış fiyatı kaç?');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await ask('Son kapanan mumun en düşük fiyatı kaç ve al');
  assert.equal(await answer.textContent(),'Başka soru');

  await set(4,5);
  await ask('Son kapanan mumun üst fitili kaç?');assert.match(await answer.textContent(),/Üst fitil: 5\nFitil boyu fiyat farkıdır.*600/);
  assert.doesNotMatch(await answer.textContent(),/Alt fitil/);
  await ask('Son kapanmış mumun alt fitilinin boyu kaç?');assert.match(await answer.textContent(),/Alt fitil: 3/);
  assert.doesNotMatch(await answer.textContent(),/Üst fitil/);
  await set(4,10);
  await ask('Son kapanmış mumun üst ve alt fitili ne kadar?');assert.match(await answer.textContent(),/Üst fitil: 0 · Alt fitil: 3/);
  await config({newRequest:true});await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Görünen mum değişti/);
  await set(4,11);await ask('Son kapanan mumun üst fitili kaç?');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await set(4,5,900);await ask('Son kapanan mumun üst fitili kaç?');
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  const bodyQuestion='Son kapanan mumun gövdesi kaç?';
  const rangeQuestion='Son kapanmış mumun fitiller dahil tam aralığı ne kadar?';
  for(const [open,close,length] of [[4,5,1],[5,4,1],[4,4,0]]){
    await set(open,close);await ask(bodyQuestion);
    assert.match(await answer.textContent(),new RegExp('Gövde .*: '+length+'\nMum kapanış zamanı: 600'));
    assert.doesNotMatch(await answer.textContent(),/Tam aralık|Önceki kapanan mum/);
  }
  await ask(rangeQuestion);assert.match(await answer.textContent(),/Tam aralık .*: 9\nMum kapanış zamanı: 600/);
  assert.doesNotMatch(await answer.textContent(),/Gövde|Önceki kapanan mum/);
  await config({newRequest:true});await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Görünen mum değişti/);
  await config({lens:15});await ask(bodyQuestion);
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await config({lens:5});await set(4,5,900);await ask(rangeQuestion);
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  const volQuestion='Son kapanan mumun hacmi kaç?';
  await config({symbol:'SOL/USD',now:600000,interval:5,lens:5,source:'Kraken'});
  await page.evaluate(()=>window.fixture.pair([[300,144.001,144.004,144,144.003]],600));
  await ask('Son mum hangi renk?');
  assert.match(await answer.textContent(),/Yukarı.*Açılış: 144,001 · Kapanış: 144,003/s);
  await ask('Son kapanış kaç?');
  assert.match(await answer.textContent(),/Son kapanış: 144,003 · Mum kapanış zamanı: 600/);
  await ask('Son kapanan mumu oku');
  assert.match(await answer.textContent(),/Açılış: 144,001 · En yüksek: 144,004 · En düşük: 144 · Kapanış: 144,003/);
  await page.evaluate(()=>window.fixture.volume(2.75));
  await ask(volQuestion);
  assert.match(await answer.textContent(),/Kapanan mumun hacmi: 2,75 SOL\nMum kapanış zamanı: 600/);
  await page.evaluate(()=>{window.fixture.volume(0);window.fixture.redraw();});
  assert.match(await answer.textContent(),/Görünen mum değişti/);
  await ask('Last closed candle volume');
  assert.match(await answer.textContent(),/Kapanan mumun hacmi: 0 SOL/);
  await config({symbol:'BTC/USD'});
  await set(4,5);await ask(volQuestion);
  assert.match(await answer.textContent(),/BTC\/USD · 5 dk.*\n.*Kraken.*\n.*doğrulanmış hacim değeri yok.*sıfır olduğu anlamına gelmez.*\n.*kapanış zamanı: 600/);
  await config({newRequest:true});await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Görünen mum değişti/);
  for(const patch of [{lens:15},{paired:true},{view:'image'},{state:'loading'},{source:'unverified-source'}]){
    await config({lens:5,paired:false,view:'bars',state:'ready',source:'Kraken',...patch});
    await ask(volQuestion);assert.match(await answer.textContent(),/hacim için kapanmış bir mumu doğrulayamadım/);
  }
  await config({lens:5,paired:false,view:'bars',state:'ready',source:'CSV'});
  await ask('Kapanmış son mumun hacmi ne?');assert.match(await answer.textContent(),/Yerel CSV.*\n.*doğrulanmış hacim değeri yok/);
  await config({source:'Kraken',now:599000});
  await set(4,5);await ask(volQuestion);assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await config({now:600000});
  await ask('Açık mumun hacmi kaç?');assert.equal(await answer.textContent(),'Başka soru');

  await set(4,5);await ask('Şu an fiyat kaç?');
  assert.match(await answer.textContent(),/doğrulanmış canlı kotasyon yok/);
  assert.doesNotMatch(await answer.textContent(),/Son kapanış: 5|Son canlı orta fiyat:/);
  const fresh={price:12.34,timestamp:599000};
  await config({source:'biquote',quote:fresh});await ask('Şu an fiyat kaç?');
  assert.match(await answer.textContent(),/BTC\/USD · biquote/);
  assert.match(await answer.textContent(),/Son canlı orta fiyat: 12,34 · Kotasyon zamanı: 599/);
  await config({now:630001,quote:{price:99,timestamp:630000}});await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/doğrulanmış canlı kotasyon yok/);
  assert.doesNotMatch(await answer.textContent(),/12.34|99/);
  await config({now:600000,quote:fresh});await ask('Anlık fiyatı göster');
  await config({newRequest:true});await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Grafik bağlamı değişti/);
  for(const scope of [{replay:1},{paired:true},{active:false},{quote:{price:12.34,timestamp:550000}},
     {quote:{price:12.34,timestamp:605000}},{quote:null}]){
    await config({replay:null,paired:false,active:true,quote:fresh,...scope});await ask('Canlı fiyat nedir?');
    assert.match(await answer.textContent(),/doğrulanmış canlı kotasyon yok/);
    assert.doesNotMatch(await answer.textContent(),/12.34|Son kapanış: 5/);
  }
  await ask('Şu an fiyat kaç ve al');assert.equal(await answer.textContent(),'Başka soru');
  await ask('Bir sonraki mum kırmızı mı?');assert.equal(await answer.textContent(),'Başka soru');
  await config({source:'Kraken',symbol:'BTC/USD',interval:5,lens:5,view:'bars',state:'ready'});
  const previous=[300,4,10,1,5],current=[600,4,8,3,7];
  const loadPair=(rows,closed=900)=>page.evaluate(([rows,closed])=>window.fixture.pair(rows,closed),[rows,closed]);
  await config({now:900000});
  await loadPair([previous,current]);
  await ask('Son kapanan mum önceki mumdan büyük mü?');
  assert.match(await answer.textContent(),/Gövdeyi mi.*fitiller dahil/);
  await ask('Gövde');assert.match(await answer.textContent(),/Gövde.*Son kapanan mum: 3/s);
  await ask('Aralık');assert.equal(await answer.textContent(),'Başka soru');
  await ask('Son kapanan mum önceki mumdan büyük mü?');
  await ask('Fitiller dahil');assert.match(await answer.textContent(),/Aralık.*daha küçük/s);
  await ask('Son kapanan mum önceki mumdan büyük mü?');
  await config({newRequest:true});
  await ask('Gövde');assert.match(await answer.textContent(),/mumlar değişti.*yeniden iste/);
  await ask('Son kapanan mum önceki mumdan büyük mü?');
  await loadPair([[300,4,9,1,5],current]);
  await ask('Aralık');assert.match(await answer.textContent(),/mumlar değişti.*yeniden iste/);
  await loadPair([previous,current]);
  await ask('Son mumun gövdesi önceki mumdan büyük mü?');
  assert.match(await answer.textContent(),/Gövde.*Son kapanan mum: 3.*Önceki kapanan mum: 1.*daha büyük/s);
  await ask('Son iki mumun aralığını karşılaştır');
  assert.match(await answer.textContent(),/Aralık.*Son kapanan mum: 5.*Önceki kapanan mum: 9.*daha küçük/s);
  await loadPair([[300,4,9,1,5],current]);await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Görünen mum değişti/);
  await loadPair([[120,...previous.slice(1)],current]);await ask('Son iki mumun aralığını karşılaştır');
  assert.match(await answer.textContent(),/doğrulanmış iki ardışık kapanmış mum yok/);
  await loadPair([previous,current],1200);await ask('Son iki mumun aralığını karşılaştır');
  assert.match(await answer.textContent(),/doğrulanmış iki ardışık kapanmış mum yok/);
  const openingGap='Son kapanan mum önceki kapanışa göre boşluklu mu açıldı?';
  for(const [open,direction,shown] of [[4,/altında açıldı/,/−1/],[5,/aynı fiyattan açıldı/,/0/],[6,/üzerinde açıldı/,/\+1/]]){
    await loadPair([previous,[600,open,8,3,7]]);await ask(openingGap);
    const output=await answer.textContent();
    assert.match(output,direction);assert.match(output.split('\n').find(x=>x.startsWith('Açılış farkı: ')),shown);
    assert.match(output,/Önceki kapanış: 5.*Son mumun açılışı: /);
  }
  await loadPair([[300,4,10,1,4],current]);await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Görünen mum değişti/);
  await loadPair([[120,...previous.slice(1)],current]);await ask(openingGap);
  assert.match(await answer.textContent(),/doğrulanmış iki ardışık kapanmış mum yok/);
  await loadPair([previous,current]);await config({paired:true});await ask(openingGap);
  assert.match(await answer.textContent(),/doğrulanmış kapanmış mum yok/);
  await config({paired:false});await ask(openingGap.replace('?',' ve al'));
  assert.equal(await answer.textContent(),'Başka soru');
  await ask('Hangi paritedeyiz?');
  assert.equal(await answer.textContent(),'Açık grafik: BTC/USD · 5 dk · Kraken');
  await config({symbol:'EUR/USD'});await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Grafik bağlamı değişti/);
  await config({source:'CSV',interval:240,lens:240,replay:1});
  await ask('Şu an hangi zaman dilimindeyiz?');
  assert.equal(await answer.textContent(),'Açık grafik: EUR/USD · 4 sa · Yerel CSV · Mum tekrarı');
  await config({lens:60});await ask('Bu hangi grafik?');
  assert.match(await answer.textContent(),/sembolü ve zaman dilimini doğrulayamıyorum/);
  for(const invalid of [{state:'loading'},{view:'image'},{paired:true}]){
    await config({state:'ready',view:'bars',paired:false,lens:240,...invalid});
    await ask('Hangi paritedeyiz?');
    assert.match(await answer.textContent(),invalid.paired?/iki grafik açık/:/doğrulayamıyorum/);
    assert.doesNotMatch(await answer.textContent(),/EUR\/USD|4 sa/);
  }
  await ask('Hangi paritedeyiz, BTC aç'); assert.equal(await answer.textContent(),'Başka soru');
  await config({source:'biquote',interval:5,lens:5,view:'bars',state:'ready',paired:false,
    active:true,replay:null,now:610000,quote:{price:12.34,timestamp:608000,receivedAt:609000},timing:{fetchedAt:606}});
  await set(4,5);await ask('Bu grafik gecikmeli mi?');
  assert.match(await answer.textContent(),/Son mum kapanışı: 600.*Verinin alındığı saat: 606.*canlı kotasyon: 608.*sağlayıcının fiyat olay saati.*kotasyonun tarayıcıya geliş saati: 609.*Kontrol: 610/s);
  assert.match(await answer.textContent(),/Sağlayıcı gecikmesi ölçülmedi/);
  assert.doesNotMatch(await answer.textContent(),/12.34/);
  await config({now:9000000,quote:{price:12.34,timestamp:8940000,receivedAt:8999000},timing:{fetchedAt:8999}});
  await page.evaluate(()=>window.fixture.pair(Array.from({length:25},(_,i)=>[1500+i*300,4,10,1,5]).filter((_,i)=>i!==21),9000));
  await ask('Son kotasyon ne zaman geldi?');
  assert.match(await answer.textContent(),/Son mum kapanışı: 9000.*dizisinde boşluk var.*Sebebi doğrulanmadı.*doğrulanmış canlı kotasyon yok/s);
  assert.doesNotMatch(await answer.textContent(),/kotasyonun tarayıcıya geliş saati|Piyasa kapalı ·/);
  await config({now:610000,quote:{price:12.34,timestamp:608000,receivedAt:609000},timing:{fetchedAt:606}});
  await set(4,5);
  await config({newRequest:true});await page.evaluate(()=>window.fixture.redraw());
  assert.match(await answer.textContent(),/Grafik bağlamı değişti/);
  await config({active:false,now:1100000,timing:{fetchedAt:606,online:false}});
  await ask('Son veri ne zaman geldi?');
  assert.match(await answer.textContent(),/Çevrimdışı.*Verinin alındığı saat: 606.*doğrulanmış canlı kotasyon yok/s);
  await config({source:'CSV',timing:{fetchedAt:606}});
  await ask('Veri kaç dakika gecikiyor?');
  assert.match(await answer.textContent(),/Yerel arşiv.*canlı değil/s);
  assert.doesNotMatch(await answer.textContent(),/Verinin alındığı saat: 606/);
  await config({paired:true});await ask('Bu grafik gecikmeli mi?');
  assert.match(await answer.textContent(),/okunabilecek tek bir mum grafiği yok/);
  await ask('Bu grafik gecikmeli mi ve BTC aç');assert.equal(await answer.textContent(),'Başka soru');
  await config({source:'biquote',paired:false,active:true,replay:null,now:610000,quote:null,
    timing:{fetchedAt:606},sample:{bar:[600,5,8,4,7],kind:'ready',receivedAt:605}});
  await set(4,5);await ask('Bu mum kapandı mı?');
  assert.match(await answer.textContent(),/henüz oluşuyordu.*Açılış: 600.*Planlanan kapanış: 900/s);
  assert.match(await answer.textContent(),/doğrulanmış bir mum kapanışı değildir/);
  const remaining='Mumun kapanmasına ne kadar kaldı?';
  for(const q of [remaining,'Mum kaç dakika sonra kapanacak?', 'Mum kapanışına kaç saniye kaldı?',
    'How long until this candle closes?', 'Time until candle close']){
    await ask(q);
    assert.match(await answer.textContent(),/Kontrol anında kalan süre: 04:50.*Planlanan kapanış: 900.*Kontrol: 610/s,q);
    if(q.includes('saniye'))assert.match(await answer.textContent(),/290 sn/);
  }
  // A past response is a snapshot, not a running clock for a different bar.
  const snapshot=await answer.textContent();
  await config({now:611100});await page.evaluate(()=>fixture.redraw());
  assert.equal(await answer.textContent(),snapshot);
  await ask(remaining);assert.match(await answer.textContent(),/04:49/);
  await config({newRequest:true});await page.evaluate(()=>fixture.redraw());
  assert.match(await answer.textContent(),/Grafik bağlamı değişti/);
  for(const q of ['Mum kapanışına kaç saniye kaldı ve BTC aç', 'Mum ne zaman kapanacak ve emir ver',
    'How long until this candle closes and buy']){
    await ask(q);assert.doesNotMatch(await answer.textContent(),/Kontrol anında kalan süre:/,q);
  }
  const unavailable=async()=>{
    await ask(remaining);
    assert.match(await answer.textContent(),/Kalan süreyi doğrulayamıyorum/);
    assert.doesNotMatch(await answer.textContent(),/Kontrol anında kalan süre:|Planlanan kapanış:/);
  };
  for(const timing of [{panned:true},{online:false},{paused:true},{refreshFailed:true}]){
    await config({now:610000,timing});await unavailable();
  }
  await config({timing:{fetchedAt:606},lens:15});await unavailable();
  await config({lens:5,source:'CSV'});await unavailable();
  await config({source:'biquote',now:900000});await unavailable();
  await config({now:660000});await unavailable();
  await ask('Son mum hâlâ açık mı?');
  assert.match(await answer.textContent(),/açık mum örneği yok.*söyleyemiyorum.*son kapanış: 600/s);
  assert.doesNotMatch(await answer.textContent(),/Planlanan kapanış/);
  await config({now:610000,timing:{marketState:'closed'}});
  await unavailable();
  await ask('Bu mum kapandı mı?');
  assert.match(await answer.textContent(),/Piyasa kapalı.*söyleyemiyorum/s);
  await config({replay:1,timing:{replay:true}});
  await unavailable();
  await ask('Mum hâlâ oluşuyor mu?');
  assert.match(await answer.textContent(),/geçmiş görünüm.*son kapanış: 600/s);
  await config({paired:true});await unavailable();await ask('Bu mum kapandı mı?');
  assert.match(await answer.textContent(),/mum durumunu doğrulayamıyorum/);
  assert.doesNotMatch(await answer.textContent(),/600|900/);
  await ask('Bu mum kapandı mı ve al');assert.equal(await answer.textContent(),'Başka soru');
  for(const [command,mode] of [
    ['Altının 4 saatliğini aç, son mumun fiyatlarını söyle','ready'],
    ['Open the 4-hour gold chart, then show the OHLC of the last closed candle','ready'],
    ['Altının 4 saatliğini aç, son mumun fiyatlarını söyle','failed'],
    ['Altının 4 saatliğini aç, son mumun fiyatlarını söyle','wrong'],
    ['Altının 4 saatliğini aç, son mumun fiyatlarını söyle','forming'],
    ['Altının 4 saatliğini aç, son mumun fiyatlarını söyle','navigation']
  ]){
    await config({symbol:'BTC/USD',interval:5,lens:5,source:'Kraken',state:'ready',view:'bars',replay:null,paired:false,active:true,timing:null,now:28800000});
    await set(4,5);
    await ask(command);
    assert.match(await answer.textContent(),/mumları kontrol ediliyor/);
    if(mode==='navigation')await config({symbol:'EUR/USD'});
    const packet={kind:mode==='failed'?'failed':'ready',symbol:mode==='wrong'?'EUR/USD':undefined,
      bars:[[mode==='forming'?21600:14400,2000,2010,1990,2005]],closed:28800};
    await page.evaluate(x=>window.fixture.finish(x),packet);
    if(mode==='ready'){
      await answer.getByText(/En yüksek: 2\.010/).waitFor();
      assert.match(await answer.textContent(),/XAU\/USD · 240 dk\s+biquote/);
      assert.match(await answer.textContent(),/Açılış: 2\.000.*En yüksek: 2\.010.*En düşük: 1\.990.*Kapanış: 2\.005/s);
    }else{
      await answer.getByText(/Kalan adımları/).waitFor();
      assert.doesNotMatch(await answer.textContent(),/Açılış:|Kapanış: 2\.005/);
    }
  }
  assert.deepEqual(await page.evaluate(()=>window.runDataWindowVolume()),{native:'2,75',unverified:'—',forming:'—',tiny:'0,00001234',zero:'0',csv:'—',biquote:'—',aggregate:'6'});
  assert.deepEqual(await page.evaluate(()=>window.runKrakenBoundary()),{rejected:true,visible:true,polled:true,current:true,clean:true});
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Last closed candle direction in real ADAM routing: green/red/flat OHLC, rejects open/unverified data, stale redraw and future questions; live quotes require an active scoped and fresh quote, never closed-candle fallback; chart identity refuses stale, unloaded, image and paired views; comparisons distinguish body/range and require consecutive closes, and short follow-ups require the same verified pair; timing keeps candle close, receipt and quote separate without claiming provider latency; forming, missing, historic and closed-session samples do not become a confirmed close.');
 console.log('Natural gold chart and closed OHLC sequence passed.');
}finally{await browser.close();await new Promise(r=>server.close(r));}

console.log('Natural closed candle OHLC requests passed.');

console.log('Natural close time correction stays read-only and verified.');

console.log('Natural close price correction excludes timestamps and live quotes.');

await import('./chart-candle-context-browser.mjs');
