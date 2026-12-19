import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {adamScenarioProof,adamScenarioProofResult} from '../src/adam-decision-proof.js';

import {correctChartText} from '../src/adam-dialogue.js';
import {normalizeAdam} from '../src/adam-conversation.js';

const context={scope:'XAU/USD:5:fixture',status:{data:'ready',entry:'supported'},
  decision:{levels:{entry:100,stop:96,target:109}},closedBar:[600,98,102,96,100],validUntil:900,now:700};
const proof=adamScenarioProof(context);
assert(proof&&Object.isFrozen(proof)&&Object.isFrozen(proof.bar));
assert.equal(adamScenarioProofResult(proof,adamScenarioProof({...context,now:725})),'same');
for(const changes of [
 {scope:'EUR/USD:5:fixture'},{scope:'XAU/USD:60:fixture'},
 {status:{data:'ready',entry:'technical'}},{closedBar:[900,98,102,96,100]},
 {closedBar:[600,98,103,96,100]},{validUntil:925},
 {decision:{levels:{entry:100,stop:96,target:110}}}
])assert.equal(adamScenarioProofResult(proof,adamScenarioProof({...context,...changes})),'changed');
for(const changes of [
 {status:{data:'ready',entry:'waiting'}},{status:{data:'ready',entry:'managed'}},
 {status:{data:'stale',entry:'supported'}},{now:900},{now:NaN},{validUntil:NaN},
 {decision:{levels:{entry:100,stop:105,target:109}}},
 {decision:{levels:{entry:100,stop:100,target:109}}},
 {decision:{levels:{entry:100,stop:96,target:109,management:true}}},
 {closedBar:null}
])assert.equal(adamScenarioProofResult(proof,adamScenarioProof({...context,...changes})),'unavailable');
assert.equal(adamScenarioProofResult(null,proof),'missing');
assert(adamScenarioProof({...context,decision:{levels:{entry:100,stop:104,target:91}}}));
const source=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=source.indexOf('function liveAdamScenarioProof(');
const end=source.indexOf("byId('question-form').addEventListener('submit', (event) => {",start);
assert(start>=0&&end>start);
const bind=new Function('adamScenarioProof','adamScenarioProofResult','correctChartText','normalizeAdam',`
  ${source.slice(start,end)}
  const phrase=(_,tr)=>tr,chartReadingDock={isOpen:()=>true};
  const readAdamChartClarification=s=>normalizeAdam(s)==='grafikte ciz'?'draw':null;
  let view='bars',state='ready',source='fixture',replayEnd=null,chartOffset=0,loadedInterval='5',chartBroker='fixture';
  let symbol='XAU/USD',now=700,closedBar=[600,98,102,96,100],entryStatus='supported';
  const currentSymbol=()=>[symbol],currentChartLevelMode=()=>'standard',revealed=()=>[closedBar];
  const chartDecisionInput=()=>({decision:{levels:{entry:100,stop:96,target:109}},validUntil:900,now});
  const describeChartDecision=()=>({data:'ready',entry:entryStatus});
  let chartQuestion,draws=0,reply='';
  const draw=()=>draws++,renderChartAnswer=()=>{},replyAdam=text=>reply=text;
  function pin(){chartQuestion={intent:'levels',spokenScenario:liveAdamScenarioProof()};}
  return {pin,draw:adamSameScenarioDrawing,draws:()=>draws,reply:()=>reply,
   changed:()=>{closedBar=[900,101,102,100,101]},expire:()=>{now=900},pan:()=>{chartOffset=1},
   otherSymbol:()=>{symbol='EUR/USD'},wait:()=>{entryStatus='waiting'},scenario:()=>chartQuestion};
`);
for(const text of ['grafikte ciz','grafkte czi','bunu grafikte ciz','aynisini tekrar grafige ciz']){
  const f=bind(adamScenarioProof,adamScenarioProofResult,correctChartText,normalizeAdam);f.pin();
  assert(f.draw(text));assert.equal(f.draws(),1);assert(f.scenario().reuseScenario);
}
for(const action of ['changed','expire','pan','otherSymbol','wait']){
  const f=bind(adamScenarioProof,adamScenarioProofResult,correctChartText,normalizeAdam);f.pin();f[action]();
  assert(f.draw('grafikte ciz'));assert.equal(f.draws(),0);assert.match(f.reply(),/bir şey çizmedim/);
}
const noPlan=bind(adamScenarioProof,adamScenarioProofResult,correctChartText,normalizeAdam);
noPlan.wait();noPlan.pin();assert(noPlan.draw('grafikte ciz'));assert.equal(noPlan.draws(),0);
assert.equal(noPlan.draw('grafikte cizme'),false);
assert(source.indexOf('if(adamSameScenarioDrawing(submitted))return;')<source.indexOf('const dialogue=chartReadingDock?.isOpen()?chartReadingDock.workspace?.interpret?.(submitted)'));
console.log('Decision follow-up: identical closed-candle scenario only; reject expiry, changed source, levels, view and missing confirmation.');
