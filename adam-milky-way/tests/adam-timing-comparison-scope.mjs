import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {formatAdamCandleState} from '../src/adam-closed-candle-reading.js';
import {adamDataTimingRows} from '../src/adam-chart-data-question.js';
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
