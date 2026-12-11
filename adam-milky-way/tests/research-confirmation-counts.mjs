import assert from 'node:assert/strict';
import {collectResearchCases,summarizeResearchCases} from '../src/research-review.js';
import {scenarioFor} from '../src/market.js';

const wave=[100,101,102,103,104,105,106,107,108,109,109,108];
const warmup=Array.from({length:24},(_,i)=>{
  const p=wave[i%12];return[60*(i+1),p,p+.5,p-.5,p];
});
const plan=scenarioFor(warmup,'range-up');
assert(plan.setup);
const s={mode:'range-up',horizon:12,cadence:60};
function inspect(variation){
  const future=Array.from({length:12},(_,i)=>{
    const minutes=25+i;
    const t=60*minutes+(variation==='gap-before'||variation==='gap-after'&&i>0?60:0);
    const {entry,stop,target}=plan;
    if(i===0&&variation==='ambiguous-before')return[t,entry-.1,entry+.12,stop,entry+.1];
    if(i===0&&variation==='cancel')return[t,entry-.1,entry-.08,stop,entry-.1];
    if(i===1&&variation==='ambiguous-after')return[t,entry+.05,target,stop,entry+.05];
    const price=variation==='no-trigger'?entry-.2:entry+.05;
    return[t,i===0?entry-.1:price,Math.max(entry-.1,price)+.01,Math.min(entry-.1,price)-.01,price];
  });
  return collectResearchCases(warmup.concat(future),s).cases[0];
}
const examples=['ambiguous-before','ambiguous-after','gap-before','gap-after','no-trigger','cancel','timeout'];
const rows=examples.map(inspect);
assert.deepEqual(rows.map(row=>row.simulatorStatus),['ambiguous','ambiguous','gap','gap','expired','cancelled','unresolved']);
assert.deepEqual(rows.map(row=>row.observedCandles),[12,12,0,1,12,12,12],'counts describe continuous input available to simulator, not observation through event');
const ledger=summarizeResearchCases(rows,10);
assert.equal(ledger.triggered,3,'known confirmation and later ambiguity/gap/timeout each count once');
assert.equal(ledger.resolved,0);
assert.equal(ledger.meanNet,null);
assert.equal(ledger.unresolvable,5);
assert.deepEqual(ledger.disposition,{target:0,stop:0,invalidatedBeforeConfirmation:1,timeoutWithoutConfirmation:1,timeoutAfterConfirmation:1,
  ambiguousBeforeConfirmation:1,ambiguousAfterConfirmation:1,gapBeforeConfirmation:1,gapAfterConfirmation:1,other:0});
assert.equal(Object.values(ledger.disposition).reduce((a,b)=>a+b,0),ledger.total);
console.log('Atölye confirmation count: pre/post ambiguity and gaps, invalidation, timeouts and exhaustive disposition cross-check passed.');
const {formatAdamReport}=await import('../lab/report-summary.js');
const period={...ledger,candles:100};
const report={version:'adam-research-1',source:{symbol:'TEST',intervalMinutes:5},settings:{cost:{total:10}},
  input:{candles:200},periods:{earlier:period,later:period}};
assert.match(formatAdamReport(report),/Süre dolumu \(teyit öncesi\/sonrası\) 1 \/ 1/);
assert.match(formatAdamReport(report,'en-GB'),/Gaps \(before\/after\) 1 \/ 1/);
const inconsistent={...period,disposition:{...period.disposition,target:2}};
assert.doesNotMatch(formatAdamReport({...report,periods:{earlier:inconsistent,later:inconsistent}}),/Süre dolumu/);
