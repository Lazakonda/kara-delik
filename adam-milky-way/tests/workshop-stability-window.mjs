import assert from 'node:assert/strict';
import {minResearchStabilityCandles,researchSampleCeiling} from '../src/research-review.js';
import {minimumStabilityCases} from '../src/research-practice.js';
assert.equal(minResearchStabilityCandles(12,minimumStabilityCases),2637);
for (const horizon of [3,6,12,24,48]) {
  const min=minResearchStabilityCandles(horizon,minimumStabilityCases);
  const floor=n=>Math.min(...researchSampleCeiling(n,horizon).laterSegments.map(segment=>segment.maxCases));
  assert.equal(floor(min),minimumStabilityCases);
  assert.equal(floor(min-1),minimumStabilityCases-1);
}
assert.equal(minResearchStabilityCandles(12,0),null);
console.log('Workshop derives the smallest possible matching closed-candle sample for all three later sections, not a promise of resolved cases.');
