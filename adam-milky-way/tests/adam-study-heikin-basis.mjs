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
const study={scope:'active',revision:1,key:'close',scan:{at:123},selection:{kind:'read'},focus:'read'};
const tested={text:'Verified chart\nRSI14: 42',details:'Calculated levels'};
const deps={studyScope:()=>study.scope,studyGate:()=>({ready:true}),studyRevision:()=>study.revision,
  studyDecisionKey:()=>study.key,studyStopTouched:()=>false,studyAnswer:()=>({...tested}),currentSymbol:()=>['BTC/USD'],
  loadedInterval:5,source:'Kraken',priceText:String,timeLabel:String,studyAnimationNotice:()=>''};
const tr=(en,tx)=>tx,en=english=>english;
for(const t of [tr,en]){
  const note=t('Heikin Ashi view; calculated from source OHLC candles.','Heikin Ashi görünümü; hesap kaynak OHLC mumlarından.');
  for(const focus of ['read','trade']){
    assert.deepEqual(read('heikin',{...study,focus},t,deps),{...tested,text:tested.text+'\n'+note});
    for(const type of ['candles','hollow','ohlc'])assert.deepEqual(read(type,{...study,focus},t,deps),tested);
  }
  assert.deepEqual(read('heikin',{...study,scope:'another chart'},t,deps),{text:'Invalid chart'});
  assert.doesNotMatch(read('heikin',study,t,{...deps,studyGate:()=>({ready:false,note:'No data'}),chartOffset:0}).text,/Heikin Ashi/);
}
console.log('ADAM current Heikin Ashi analysis/plan identifies actual OHLC calculation basis in Turkish and English.');
