import assert from 'node:assert/strict';
import {scenarioExecutionMath} from '../src/scenario-execution-math.js';
import {scenarioFor} from '../src/market.js';
import {readScenarioEvidence} from '../src/scenario-evidence.js';
import {selectScenarioEvidence} from '../src/scenario-selection.js';
import {formatHistoricalEvidence} from '../src/scenario-plan-view.js';

const span=300,t=1700000000;
const wave=[100,101,102,103,104,105,106,107,108,109,109,108];
const base=Array.from({length:24},(_,i)=>{const c=wave[i%12];return [t+i*span,c,c+.5,c-.5,c];});
const model=scenarioFor(base,'range-up');
assert(model.setup);
const at=t+24*span,good=model.entry+.01,late=model.entry+(model.target-model.entry)*.55;
assert(scenarioExecutionMath(model,good,15).passes);
assert.equal(scenarioExecutionMath(model,late,0).passes,false);
assert.equal(scenarioExecutionMath(model,model.entry,0).passes,false);
assert.equal(scenarioExecutionMath(model,good,-1),null);
const reflect=p=>250-p;
const mirrored={direction:-1,entry:reflect(model.entry),target:reflect(model.target),stop:reflect(model.stop)};
assert(scenarioExecutionMath(mirrored,reflect(good),10).passes);
assert.equal(scenarioExecutionMath(mirrored,reflect(late),0).passes,false);
const sample=Array.from({length:180},(_,i)=>{
  const entry=i%3===0?good:late, end=i%3===2?model.stop:model.target;
  const forward=Array.from({length:12},(_,j)=>{
    const open=j===0?model.entry-.01:j===1?entry:end;
    const close=j===0?entry:end;
    return [at+j*span,open,Math.max(open,close)+.01,Math.min(open,close)-.01,close];
  });
  return [...base,...forward].map(([stamp,...prices])=>[stamp+i*span*100,...prices]);
}).flat();
const options={verified:true,symbol:'TEST/USD',source:'Kraken',interval:5,
  horizon:12,cutoff:sample.at(-1)[0]+span,costBps:15};
const unrestricted=readScenarioEvidence(sample,{...options,direction:1,mode:'range-up'});
const matched=selectScenarioEvidence(sample,[model],options).rows[0];
assert(matched?.limitations.includes('matched-chart-cost-risk-gate'));
assert.equal(unrestricted.later.counts.target,36);
assert.equal(unrestricted.later.counts.stop,18);
assert.equal(matched.later.excludedCostRisk,36);
assert.equal(matched.later.counts.target,18);
assert.equal(matched.later.counts.stop,0);
assert.equal(matched.later.rate,null,'18 valid examples cannot be presented as a reliable rate');
const tr=formatHistoricalEvidence({state:'limited',later:matched.later},15,(_en,tr)=>tr);
assert(tr.includes('36 teyitte'));
console.log('Evidence uses the chart cost/risk gate at confirmation; rejects both late wins and late losses, without reading their outcomes.');
