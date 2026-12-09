import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import {
  researchSampleCeiling, researchSampleRange, classifyRegime, collectResearchCases,
  summarizeResearchCases, buildResearchReport, fingerprintCandles, stressProfiles,
} from '../src/research-review.js';
import { scenarioFor } from '../src/market.js';

const summary = researchSampleCeiling(720, 12);
assert.deepEqual(summary.earlier, { candles: 504, maxCases: 40 });
assert.deepEqual(summary.later, { candles: 216, maxCases: 16 });
assert.deepEqual(summary.laterSegments.map(x=>x.candles), [72, 72, 72]);
assert.equal(researchSampleCeiling(24,48).later.maxCases,0);
const indexFixture = [[60], [120], [180], [240], [300]];
assert.deepEqual(researchSampleRange(indexFixture, 250, 2), { start: 2, end: 4, candles: 2, available: 4, dates: [180,240] });
assert.deepEqual(researchSampleRange(indexFixture, 59).dates, []);
assert.deepEqual(researchSampleRange(indexFixture, null, 2).dates,[240,300]);

const wave = [100,101,102,103,104,105,106,107,108,109,109,108];
const warmup = Array.from({length: 24}, (_,i)=>[60*(i+1),wave[i%12],wave[i%12]+.5,wave[i%12]-.5,wave[i%12]]);
const range = scenarioFor(warmup, 'range-up');
assert(range.setup);
const settings = { mode:'range-up', cadence:60, horizon:12 };
const forward = (exit, length=12)=>Array.from({length}, (_, i)=>{
  const mid = i===0 ? range.entry : exit;
  return [60*(25+i), i===0 ? range.entry-.01 : i===1 ? range.entry : mid,
    Math.max(mid+.02, i<=1 ? range.entry : mid), Math.min(mid-.02, i<=1 ? range.entry-.01 : mid), mid];
});
const targetData = warmup.concat(forward(range.target));
const stopData = warmup.concat(forward(range.stop));
const targetCase = collectResearchCases(targetData,settings).cases[0];
const stopCase = collectResearchCases(stopData,settings).cases[0];
assert.deepEqual(targetCase.regime, stopCase.regime);
assert.deepEqual(targetCase.regime, classifyRegime(warmup));
assert.equal(targetCase.outcome,'target');
assert.equal(stopCase.outcome,'stop');
assert.equal(targetCase.anchor, warmup.at(-1)[0]);
assert.equal(targetCase.baseline.entryTime, targetCase.start);
assert.equal(targetCase.baseline.exitTime, targetCase.finish);
assert.equal(stopCase.baseline.exitTime, targetCase.baseline.exitTime);
assert.notEqual(targetCase.outcomeTime, targetCase.baseline.exitTime);
assert.equal(targetCase.baseline.entry, targetData[24][1]);
assert.equal(targetCase.baseline.exit, targetData.at(-1)[4]);
assert.equal(targetCase.baseline.grossR, (targetData.at(-1)[4]-targetData[24][1])/targetCase.initialRisk);
const afterTargetGap = targetData.map((bar,i)=>i>=26 ? [bar[0]+120,...bar.slice(1)] : bar);
const preserved = collectResearchCases(afterTargetGap,settings).cases[0];
assert.equal(preserved.outcome, 'target');
assert.equal(preserved.outcomeTime, targetCase.outcomeTime);
assert.equal(preserved.baseline,null);
const beforeOutcomeGap = targetData.map((bar,i)=>i>=25 ? [bar[0]+120,...bar.slice(1)] : bar);
const unknown = collectResearchCases(beforeOutcomeGap,settings).cases[0];
assert.equal(unknown.outcome, 'gap');
assert.equal(unknown.baseline, null);
assert.deepEqual(unknown.regime,targetCase.regime);
assert.equal(unknown.start,targetCase.start);
const combined = summarizeResearchCases([targetCase, stopCase, { ...stopCase, outcome:'untriggered', grossR:null }, stopCase, unknown, stopCase], 0);
assert.equal(combined.unresolvable,1);
assert.equal(combined.maxLossStreak,2);
assert.equal(combined.resolved,4);
assert.equal(combined.baseline.windows,5);
assert.equal(combined.paired.windows,4);
assert.equal(summarizeResearchCases([unknown], 5).meanNet, null);
assert.equal(summarizeResearchCases([unknown], 5).maxDrawdown, null);
assert.equal(summarizeResearchCases([unknown], 5).maxLossStreak, null);
assert.equal(summarizeResearchCases([unknown], 5).baseline.meanNet, null);
const fee = 17;
const priced = summarizeResearchCases([targetCase],fee);
assert(Math.abs(priced.meanNet - (targetCase.grossR - (Math.abs(targetCase.entry)/targetCase.initialRisk)*fee/10000)) < 1e-10);
assert(Math.abs(priced.baseline.meanNet - (targetCase.baseline.grossR - (Math.abs(targetCase.baseline.entry)/targetCase.initialRisk)*fee/10000)) < 1e-10);

const fixtures = [targetData,stopData,stopData,targetData,targetData,stopData,stopData];
const history=fixtures.flatMap((sample,j)=>sample.map(bar=>[bar[0]+j*60*36,...bar.slice(1)]));
const fingerprint = await fingerprintCandles(history);
assert.equal(fingerprint,createHash('sha256').update(JSON.stringify(history)).digest('hex'));
const options = { symbol:'TEST/USD', source:'test CSV', broker:'fixture', interval:1, mode:'range-up', horizon:12,
  cost:{ total:7, split:true, spread:2, fee:2, slippage:3 }, fingerprint, cap:30000, cutoff:null, createdAt:'2026-01-01T00:00:00.000Z' };
const report = buildResearchReport(history,options);
assert.equal(report.input.sha256,fingerprint);
assert.equal(report.input.candles,history.length);
assert.equal(report.periods.later.stress.length,stressProfiles.length);
assert.equal(report.periods.later.stress.at(-1).totalCostBps,13);
assert.deepEqual(report,buildResearchReport(history,options),'identical settings, same timestamp and identical candles should reproduce the same report');
assert(Object.isFrozen(report.periods.earlier.cases));
assert(Object.isFrozen(report.settings.cost));
const case0=report.periods.earlier.cases[0];
assert(Object.isFrozen(case0.regime));
assert.throws(()=>{report.settings.cost.total=12;},TypeError);
options.cost.total=55;
assert.equal(report.settings.cost.total,7);
options.cost.total=7;
const modifiedEarly=history.map((bar,i)=>i>=Math.floor(history.length*7/10)?bar:[bar[0],...bar.slice(1).map(v=>v*2)]);
assert.deepEqual(report.periods.later,buildResearchReport(modifiedEarly,options).periods.later,'holdout is independent of earlier candles');
assert.equal(report.periods.laterSegments.length,3);
assert.equal(report.source.timestampBasis,'UTC candle open, Unix seconds');
assert.equal(JSON.parse(JSON.stringify(report)).periods.later.cases.length,report.periods.later.cases.length);
console.log('Research report: ceilings, cutoff, matched-window baseline, ordered gaps, causal regimes, cost stress, loss streak, independent holdout and immutable export passed.');
