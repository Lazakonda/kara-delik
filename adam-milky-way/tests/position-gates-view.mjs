import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scenarioBranch,tradingWindowText,formatHistoricalEvidence} from '../src/scenario-plan-view.js';
import {runPositionEvidence} from '../src/position-evidence-runner.js';
const tr=(_,t)=>t;
const plan={interval:5,horizon:12,direction:-1,mode:'pullback'};
assert.match(scenarioBranch(plan,{status:'waiting'},tr).rule,/ayrı bir mumun kapanışı/);
assert.match(scenarioBranch(plan,{status:'expired'},tr).next,/sona erdi/);
assert.match(tradingWindowText(scenarioBranch(plan,{status:'active',observed:4},tr).clock,tr),/1 sa.*tahmini değil.*8 mum kaldı/);
assert.doesNotMatch(tradingWindowText(scenarioBranch(plan,{status:'active',observed:4,feedPaused:true},tr).clock,tr),/mum kaldı/);
assert.match(formatHistoricalEvidence({state:'limited',later:{cases:8,counts:{target:3,stop:5},resolved:8}},10,tr),/oran vermek için yetersiz/);
assert.doesNotMatch(formatHistoricalEvidence({state:'limited',later:{rate:.99,interval95:[.9,1],counts:{}}},10,tr),/%99/);
const demo={state:'ready',later:{rate:.6,interval95:[.5,.7],cases:50,triggered:35,counts:{target:18,stop:12},meanNet:.2,
 timeToTarget:{n:20,p25Candles:2,medianCandles:4,p75Candles:6}}};
assert.match(formatHistoricalEvidence(demo,10,tr),/%60.*%95 aralık.*Bu işlemin olasılığı değil.*0,2 R.*4 mum ortanca/);
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
assert.match(app,/const fixed=pin&&!chartOffset\?\(approved\?\[approved.entry,approved.stop,approved.target\]:\[\]\):null/);
assert.match(app,/const guides=scenarioTriggerGuides\(model\);/);
assert.match(app,/scenarioSpider\.present\(currentScenarioWeave\)/);
assert.match(app,/const activeLevels = fixed\?\(approved\?fixed:null\)/);
assert.match(app,/pin&&!chartOffset\?displayedChartLevels\(pin\):null/);
assert.match(app,/imageScenarios\?\.\[imageSide\]\?\.slice\(0,1\)/);
assert.match(app,/const levels=eligibleFrozenLevels\(frozenTradePlan\)/);
assert.doesNotMatch(app,/priceText\(stats\.(stop|target)\)/);
let worker;
class ExampleWorker {
  constructor(){worker=this;}
  postMessage(payload){this.payload=payload;}
  terminate(){this.stopped=true;}
}
const control=new AbortController(), client=runPositionEvidence([],{},control.signal,[],{WorkerType:ExampleWorker});
control.abort();
await assert.rejects(client,{name:'AbortError'});
assert.equal(worker.stopped,true);
const result=runPositionEvidence([],{},undefined,[],{WorkerType:ExampleWorker});
worker.onmessage({data:{ok:true,result:{state:'limited'}}});
assert.deepEqual(await result,{state:'limited'});
assert.equal(worker.stopped,true);
console.log('Scenario branches, no fake ETA, sample caution, gated chart levels and cancellable evidence worker.');
