import assert from 'node:assert/strict';
import {liquidityZones,liquidityZoneMarks} from '../src/liquidity-zones.js';
const prices=[95,96,100,96,95,94,96,100.1,96,95];
const rows=prices.map((h,i)=>[(i+1)*60,h-1,h,h-3,h-1]);
const high=r=>liquidityZones(r,60).find(z=>z.side==='high');
assert.equal(high(rows.slice(0,9)),undefined);
const formed=high(rows);
assert(formed);assert.equal(formed.formed,9);assert.deepEqual([formed.first,formed.second],[2,7]);
assert.equal(formed.state,'formed');assert.equal(formed.end,null);
const bar=(i,o,h,l,c)=>[(i+1)*60,o,h,l,c];
const visit=bar(10,98,100,97,98);
const v=high([...rows,visit]);
assert.equal(v.state,'retested');assert.deepEqual(v.visits,[10]);
const contiguous=high([...rows,visit,bar(11,98,100,97,98)]);
assert.deepEqual(contiguous.visits,[10]);
const separated=high([...rows,visit,bar(11,95,96,94,95),bar(12,98,100,97,98)]);
assert.deepEqual(separated.visits,[10,12]);
const sweep=bar(11,99,102,97,98);
const swept=high([...rows,visit,sweep]);assert.equal(swept.state,'swept');assert.equal(swept.end,11);
const after=high([...rows,visit,sweep,bar(12,103,105,102,104)]);
assert.deepEqual(after,swept);
const broken=high([...rows,bar(10,99,103,98,102)]);assert.equal(broken.state,'broken');
for(const z of [v,contiguous,separated,swept,broken])for(const k of ['first','second','formed','top','bottom'])assert.equal(z[k],formed[k]);
assert.equal(high(rows.map((r,i)=>i<5?r:[r[0]+60,...r.slice(1)])),undefined);
assert.equal(high([...rows,[660,99,98,97,99]]),undefined);
assert.deepEqual(liquidityZones(rows,0),[]);
const reflect=r=>[r[0],200-r[1],200-r[3],200-r[2],200-r[4]];
const low=liquidityZones([...rows,visit,sweep].map(reflect),60).find(z=>z.side==='low');
assert.equal(low.state,'swept');assert.equal(low.formed,9);assert.equal(low.end,11);
assert.equal(low.bottom,200-formed.top);assert.equal(low.top,200-formed.bottom);
const mark=liquidityZoneMarks([...rows,visit,sweep],60).find(m=>m[2].startsWith('EQH'));
assert.deepEqual(mark.slice(0,6),['liquidity',formed.top,'EQH · Sweep',9,formed.bottom,11]);
console.log('Equal pivots: confirmation timing, frozen geometry, distinct retests, sweep vs breakout, both directions and gaps passed.');

// The same two extremes cannot span a confirmed close through their outer
// edge. A wick alone is not a close; on the boundary is still inside.
for(const mirror of [false,true]){
  const side=mirror?'low':'high',tag=mirror?'EQL':'EQH';
  const candles=[95,96,100,95,94,98,106,105,96,95,100.1,95,94].map((h,i)=>bar(i,h-1,h,h-3,h-1));
  candles[6]=bar(6,99,106,98,99);
  candles[7]=bar(7,99,105,96,97); // contains all tested closes, so true range is constant
  const chart=r=>mirror?r.map(reflect):r;
  const find=sample=>liquidityZones(sample,60).find(z=>z.side===side);
  const marked=sample=>liquidityZoneMarks(sample,60).filter(m=>m[2].startsWith(tag));
  const wick=chart(candles),zone=find(wick);
  assert.deepEqual([zone.first,zone.second,zone.formed],[2,10,12]);
  assert.equal(find(wick.slice(0,-1)),undefined,'second pivot is not confirmed yet');
  const touch=structuredClone(wick);
  touch[6][4]=mirror?zone.bottom:zone.top;
  assert.deepEqual(find(touch),zone,'touching the edge does not break a pair');
  const beyond=structuredClone(touch);
  beyond[6][4]+=mirror?-1e-6:1e-6;
  assert.equal(find(beyond),undefined,tag+' must not bridge a closing break');
  assert.deepEqual(marked(beyond),[]);
  const later=[...beyond,...chart([95,96,100.1,96,95].map((h,i)=>bar(i+13,h-1,h,h-3,h-1)))];
  assert.equal(find(later.slice(0,-1)),undefined);
  const fresh=find(later);
  assert.deepEqual([fresh.first,fresh.second,fresh.formed],[10,15,17],'reuse the new pivot, not the old one');
  assert.equal(marked(later).length,1);
}
console.log('Equal pivot continuity: strict intervening closes, wick-only, equality and fresh pairs passed.');
