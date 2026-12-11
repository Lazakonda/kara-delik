import assert from 'node:assert/strict';
import {assess} from '../scripts/spider-selection-replay.mjs';
const start=1700002800, step=300, now=start+step;
const plan={direction:1,entry:100,closedAt:start,horizon:3};
const levels={stop:99,target:104};
const candles=[[now,100.1,101.1,99.4,100.5],[now+step,100.5,101.2,99.8,100.2],
  [now+2*step,100.2,104.6,99.2,104.4]];
const marked=assess(plan,levels,candles,now,10);
assert.equal(marked.kind,'timeout');
assert(Math.abs(marked.r-((100.2-100.1)-.1001)/(100.1-99+.1001))<1e-12);
assert.deepEqual(assess(plan,levels,candles.slice(0,1),now,10),{kind:'gap',r:null});
assert.deepEqual(assess(plan,levels,[[now,100.1,105,98,101]],now,10),{kind:'ambiguous',r:null});
assert.deepEqual(assess(plan,levels,[[now,100.1,101,98,100]],now,10),{kind:'stop',r:-1});
assert.equal(assess(plan,levels,[[now,101,105,100,104]],now,10).kind,'target');
console.log('Replay: final allowed close marks timeout, future bars ignored, gaps and ambiguous exits not given a price.');
