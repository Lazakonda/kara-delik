import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
function section(from,to){
  const start=source.indexOf(from),end=source.indexOf(to,start+from.length);
  assert.ok(start>=0&&end>start);
  return source.slice(start,end);
}
const basis=section('function adamHeikinSourceBasis(', 'function ');
const answer=section('function currentStudyAnswer(', 'function liveAdamScenarioProof(');
const read=new Function('chartType','study','phrase','deps',`
  const {adamScenarioLayer, studyScope, studyGate, studyRevision, studyDecisionKey, studyStopTouched,
    studyAnswer, currentSymbol, loadedInterval, source, priceText, timeLabel, studyAnimationNotice}=deps;
  const chartOffset=0; const studyNotice=()=> 'Invalid chart';
  ${basis}
  ${answer}
  return currentStudyAnswer(study);
`);
const study={scope:'active',revision:1,key:'close',scan:{at:1767979500,last:106.25,inputBars:720},
  selection:{kind:'read'},focus:'read',provider:'Kraken'};
const tested={text:'Verified chart\nRSI14: 42',details:'Calculated levels'};
const deps={studyScope:()=>study.scope,studyGate:()=>({ready:true}),studyRevision:()=>study.revision,
  studyDecisionKey:()=>study.key,studyStopTouched:()=>false,studyAnswer:()=>({...tested}),currentSymbol:()=>['BTC/USD'],
  loadedInterval:5,source:'Kraken',priceText:String,timeLabel:sec=>new Date(sec*1000).toISOString(),studyAnimationNotice:()=>''};
for(const t of [(en,tr)=>tr,en=>en]){
  const output=read('candles',study,t,deps);
  assert.match(output.text,t(/Analysis input: 720 closed candles · Kraken/,/Analiz verisi: 720 kapanmış mum · Kraken/));
  assert.match(output.text,t(/Last close used: 2026-01-09T17:25:00.000Z · 106.25/,/Son esas alınan kapanış: 2026-01-09T17:25:00.000Z · 106.25/));
  assert.equal(output.details,tested.details);
  assert.equal(read('candles',{...study,focus:'trade'},t,deps).text,tested.text);
  assert.equal(read('candles',{...study,scope:'other'},t,deps).text,'Invalid chart');
  assert.equal(read('candles',{...study,scan:{...study.scan,at:undefined}},t,deps).text,tested.text);
}
console.log('ADAM analysis reports the exact scan input count and last close (TR/EN); trade decisions are unchanged.');
