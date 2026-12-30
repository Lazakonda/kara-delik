import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {normalizeAdam} from '../src/adam-conversation.js';
import {readFive} from '../src/adam-five.js';
import {closedTail,technicalReport} from '../src/adam-technical.js';

const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
function part(a,b){
  const start=app.indexOf(a),stop=app.indexOf(b,start+1);
  assert(start>=0&&stop>start,a);
  return app.slice(start,stop);
}
const source=part('function adamLayerOwner(){','function activeAdamLayerControl(')+
  part('function adamAverageKey(){','function drawAdamAverage(')+
  part('function visibleCandleEnd()', 'function renderQuoteReadiness(')+
  'function afterDraw(){'+part('  // A draw may switch native tabs','\n}\n\nfunction trace(')+'}\n'+
  part('function renderChartAnswer(', '  if(chartQuestion.removeDrawing){')+'}\nfunction ask(){'+
  part("    if(['technical','streak'].includes(final.kind)){","    if(final.kind==='historyRange'){")+'}';
const answer={dataset:{}},lens={value:'5'};
let plots,details,tab='first',pair=false,dialog=false,now=41000;
const rows=Array.from({length:120},(_,i)=>{
 const close=100+Math.cos(i*.53)*4;
 return [(i+1)*300,close-1,close+2,close-2,close];
});
const env={normalizeAdam,bars:rows,chartQuestion:null,view:'bars',replayEnd:null,chartOffset:0,state:'ready',
 source:'Kraken',chartBroker:'',marketRevision:1,feedWarning:'',loadedInterval:'5',
 byId:id=>id==='question-answer'?answer:id==='lens'?lens:{open:dialog},
 chartTabOwner:()=> 'identical',chartTabs:{list:()=>[{id:tab,active:true}]},pairWorkspace:{isOpen:()=>pair},
 phrase:en=>en,priceText:String,timeLabel:String,chartReadingDock:{showStudies:s=>plots=s,showEvidence:s=>details=s},
 technicalReport,closedTail,final:readFive('Teknik özet').steps[0],receipt:'',currentSymbol:()=>['BTC/USD'],
 Date:{now:()=>now*1000},replyAdam:text=>{answer.textContent=text;}};
const ctx=vm.createContext(env);
vm.runInContext(source,ctx);
function render(q='renderChartAnswer()'){vm.runInContext(q,ctx);}
function ask(){
 render('ask()');
 assert.equal(answer.dataset.context,'ready');
 assert.match(answer.textContent,/RSI 14/);assert.equal(plots.length,5);assert(details);
}
function stale(){
 render();
 assert.equal(answer.dataset.context,'notice');
 assert.match(answer.textContent,/Refresh this snapshot/);
 assert.doesNotMatch(answer.textContent,/RSI 14|MACD|Bollinger/);
 assert(!plots&&!details,'stale reply must also clear its charts and evidence');
}
const previous=raw=>{env.raw=raw;return vm.runInContext('previousAdamSnapshot(chartQuestion,raw)',ctx);};
ask();assert(previous('bunu çiz'));tab='other';
render('afterDraw()');assert(!plots&&!details);
assert.equal(previous('tekrar hesapla'),null);
stale();tab='first';render('afterDraw()');assert(plots?.length);

ask();pair=true;stale();pair=false;
ask();dialog=true;stale();dialog=false;
ask();lens.value='60';stale();lens.value='5';
ask();env.chartOffset=1;stale();env.chartOffset=0;
ask();env.feedWarning='stale';stale();env.feedWarning='';
ask();env.state='loading';stale();env.state='ready';
ask();env.replayEnd=100;stale();env.replayEnd=null;
ask();env.chartBroker='different';stale();env.chartBroker='';
ask();rows[40][4]+=1;stale();
assert.equal(previous('bunu çiz'),null,'no drawing based on corrected values');
assert.equal(previous('tekrar hesapla'),env.final,'a direct reread in this tab can recompute');
ask();rows[60][2]+=2;stale();
ask();rows[80][0]--;stale();rows[80][0]++;
ask();rows.push([121*300,104,106,102,103]);stale();
ask();env.marketRevision++;env.bars=rows.map(r=>[...r]);render();
assert.equal(answer.dataset.context,'ready','identical fresh copy is not a correction');
now=122*300+30;env.bars.push([122*300,110,112,101,106]);render();
assert.equal(answer.dataset.context,'ready','a forming candle cannot affect a closed study');
now=123*300;stale();
env.final=readFive('3 red candles then green').steps[0];render('ask()');
assert(!answer.textContent.includes('Refresh this snapshot'));
env.bars.at(-1)[4]=109;stale();
console.log('Technical answers and streaks: chart owner, closed-tail corrections, new close and open candle boundaries.');

// Revised feed metadata can change a session VWAP without changing OHLC.
// Test the same production unchanged-price branch with no VP drawing.
{
 const {attachCandleVolume,refreshCandleVolumes}=await import('../src/adam-volume-profile.js?v=99904');
 const start=86400;
 now=start+1200;
 env.bars=[100,102,104,106].map((p,i)=>{
   const row=[start+i*300,p,120,90,p];attachCandleVolume(row,p,1);return row;
 });
 env.volumeDataEpoch=0;env.volumeProfiles=new Map();
 env.refreshVolumeMetadata=next=>refreshCandleVolumes(env.bars,next);
 env.final=readFive('VWAP kaç?').steps[0];
 let paints=0;
 env.draw=()=>{paints++;render('afterDraw()');};
 render('ask()');
 assert.match(answer.textContent,/VWAP · UTC  103/);assert.equal(plots.length,1);
 const branch=part('      if(refreshVolumeMetadata(result.series)){','      repaintClosedFeedState(wasWarning,previousIssue);');
 const corrected=env.bars[0].slice();
 attachCandleVolume(corrected,104,1);env.result={series:[corrected]};
 render(branch);
 assert.equal(paints,1);stale();assert.equal(previous('bunu çiz'),null);
 assert.equal(previous('tekrar hesapla'),env.final);
 render('ask()');assert.match(answer.textContent,/VWAP · UTC  104/);
 render(branch);assert.equal(paints,1);
 env.chartOffset=1;stale();render('ask()');assert.equal(plots[0].until,start+900);
 env.chartOffset=0;stale();render('ask()');
 env.marketRevision++;render('afterDraw()');stale();
 render('ask()');env.feedWarning='stale';stale();env.feedWarning='';
 env.source='biquote';render('ask()');assert.match(answer.textContent,/Kraken/);assert(!plots);
 console.log('VWAP invalidation: corrected metadata without VP, repeat, changed owner, pan and unavailable feed.');
}
