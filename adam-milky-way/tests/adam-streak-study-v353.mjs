import assert from 'node:assert/strict';
import {readAdamStreakQuestion,studyClosedStreak,wilsonCountRange} from '../src/adam-streak-study.js';
assert.deepEqual(readAdamStreakQuestion('3 kırmızı günden sonra ne sıklıkla yeşil kapanıyor?'),{unit:'days',length:3});
assert.deepEqual(readAdamStreakQuestion('3 kırmızı mumdan sonra yeşil kapanıyor mu?'),{unit:'candles',length:3});
assert.deepEqual(readAdamStreakQuestion('How often does it close green after 3 red days?'),{unit:'days',length:3});
assert.equal(readAdamStreakQuestion('3 kırmızı günden sonra al'),null);
const bar=(i,d)=>[i*60,10,12,8,10+d];
const data=[bar(1,1),bar(2,-1),bar(3,-1),bar(4,-1),bar(5,1),bar(6,-1),bar(7,-1),bar(8,-1),bar(9,-1),bar(10,1),
  bar(11,-1),bar(12,-1),bar(13,-1),bar(15,1),bar(16,-1),bar(17,-1),bar(18,-1)];
const s=studyClosedStreak(data,{cadence:60,length:3,now:1140});
assert.equal(s.resolved,2);assert.equal(s.green,1);assert.equal(s.unresolved,2);assert.equal(s.breaks,1);
assert.equal(s.rate,0.5);assert.equal(s.interval,null);
assert.equal(studyClosedStreak([bar(1,-1),bar(2,-1),bar(3,-1),bar(4,1)],{cadence:60,length:3,now:300}).resolved,0);
assert.equal(studyClosedStreak([bar(1,1),bar(1,-1)],{cadence:60,length:3,now:300}),null);
const range=wilsonCountRange(5,10);assert(range[0]<0.5&&range[1]>0.5);assert.equal(wilsonCountRange(8,5),null);
console.log('Bounded red-streak study: no duplicate windows, gaps or replay look-ahead.');
