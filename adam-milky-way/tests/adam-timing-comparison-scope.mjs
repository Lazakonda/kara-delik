import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {formatAdamCandleState} from '../src/adam-closed-candle-reading.js';
import {adamDataTimingRows,readAdamDataTimingQuestion} from '../src/adam-chart-data-question.js';
const sourceText=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const from=sourceText.indexOf('function adamDataTimingScope(){');
const to=sourceText.indexOf('function currentAdamChartIdentity(){',from);
assert(from>=0&&to>from);
const start=sourceText.indexOf('  if(chartQuestion.candleStateAnswer){');
const end=sourceText.indexOf('  if(chartQuestion.chartDataAnswer){',start);
assert(start>=0&&end>start);
let sidebar=false,workspace=false,message='',reads=0;
const bar=[300,4,10,1,5];
const ctx={
  view:'bars',source:'Kraken',chartBroker:'',chartOffset:0,loadedInterval:'5',state:'ready',bars:[bar],
  pairWorkspace:{isOpen:()=>workspace},byId:id=>id==='pair-compare'?{open:sidebar}:{value:'5'},
  currentSymbol:()=>['BTC/USD'],chartTabOwner:()=>'test-owner',visibleCandleEnd:()=>1,
  Date:{now:()=>620000},phrase:(_,tr)=>tr,timeLabel:String,formatAdamCandleState,adamDataTimingRows,
  chartReadinessEvidence:()=>{reads++;return {visible:true,kind:'latest',lastClosed:600,headline:'Son mum kapanışı: 600'};},
  currentOpenCandle:()=>{reads++;return [600,5,6,4,5];},
  currentLiveQuote:()=>{reads++;return {timestamp:609000,receivedAt:610000};},
  scenarioReadDataBlock:()=>null,present:msg=>{message=msg;}
};
const {timing,candle,redraw}=vm.runInNewContext(sourceText.slice(from,to)+
  'function renderChartAnswer(){'+sourceText.slice(start,end)+'}\n({timing:answerAdamDataTiming,candle:answerAdamCandleState,redraw:renderChartAnswer})',ctx);
for(const [ask,normal,blocked] of [
  [timing,/canlı kotasyon: 609/,/okunabilecek tek bir mum grafiği yok/],
  [candle,/Planlanan kapanış: 900/,/mum durumunu doğrulayamıyorum/],
  [()=>candle('candle-left'),/Kontrol anında kalan süre: 04:40/,/Kalan süreyi doğrulayamıyorum/],
]){
  ask();assert.match(message,normal);
  for(const mode of ['sidebar','workspace']){
    if(mode==='sidebar')sidebar=true;else workspace=true;
    redraw();assert.match(message,/Grafik bağlamı değişti/,mode);
    const before=reads;
    ask();assert.match(message,blocked,mode);
    assert.equal(reads,before,'Must not read the primary chart while comparing');
    assert.doesNotMatch(message,/600|609|900|BTC/);
    sidebar=workspace=false;
    ask();assert.match(message,normal);
  }
}
console.log('ADAM comparison timing refuses main-chart candle and quote evidence in both comparison modes.');
for(const q of ['Mumun kapanışına kalan saat', 'ADAM bu mum ne zaman kapanacak?', 'Mum kapanışına kaç dk kaldı?',
  'Şu anki mumun kapanmasına daha ne kadar var?', 'When does this candle close?',
  'How much time is left until the current candle closes?', 'Time until candle close'])
  assert.equal(readAdamDataTimingQuestion(q),'candle-left',q);
for(const q of ['Mumun kapanmasına kaç sn kaldı?', 'Mum kaç saniye sonra kapanır?', 'How many seconds until this candle closes?'])
  assert.equal(readAdamDataTimingQuestion(q),'candle-seconds',q);
for(const q of ['Mum kapandı mı?', 'Kapanışa ne kadar kaldı?', 'Son mum ne zaman kapandı?', 'Mum kapanışına 30 sn kala alarm kur',
  'Mum kapanışına kaç dk kaldı? ve al', 'Fiyat kaç?', 'Dünkü mum ne zaman kapanacak?', 'BTC mum kapanışına kaç dk kaldı?',
  '“Mum ne zaman kapanacak?”', 'When did this candle close?', 'Time until candle close and sell'])
  assert.equal(readAdamDataTimingQuestion(q),null,q);
ctx.phrase=en=>en;
ctx.byId=id=>id==='pair-compare'?{open:false}:{value:ctx.loadedInterval};
const startMs=28800000;
ctx.currentOpenCandle=()=>[startMs/1000,4,6,3,5];
ctx.chartReadinessEvidence=()=>({kind:'latest',visible:true,lastClosed:startMs/1000});
for(const [minutes,ms,expected] of [[5,1000,'04:59'],[5,299999,'00:01'],[240,1000,'03:59:59'],
  [240,10800000,'01:00:00'],[240,10801000,'59:59'],[1440,0,'24:00:00']]){
  ctx.loadedInterval=String(minutes);ctx.Date.now=()=>startMs+ms;
  candle('candle-left');
  assert(message.includes('Time left at check: '+expected),message);
  assert(message.includes('Scheduled close: '+(startMs/1000+minutes*60)));
  const stored=message;ctx.Date.now=()=>startMs+minutes*60000;redraw();
  assert.equal(message,stored);
  candle('candle-left');assert.doesNotMatch(message,/Time left at check:|Scheduled close:/);
}
ctx.Date.now=()=>startMs+1;
candle('candle-seconds');assert.match(message,/24:00:00 \(86400 s\)/);
ctx.currentOpenCandle=()=>null;
candle('candle-left');assert.match(message,/can’t verify the remaining time/);
console.log('ADAM candle countdown: scoped TR/EN questions, rounding, 1h and 24h boundaries, snapshot and expiry passed.');
