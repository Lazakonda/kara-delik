import assert from 'node:assert/strict';
import {rankContextualScenarios as rank,scenarioOrderingCopy as copy} from '../src/scenario-ordering.js';
const ready=['pullback','range-up','breakout','range-down'].map((mode,i)=>Object.freeze({
 mode,direction:i===2||i===3?-1:1,setup:true,entry:100,stop:99,target:102
}));
const key=items=>items.map(({model})=>model.mode);
const modes=ready.map(m=>m.mode),tr=(_en,tr)=>tr;
const up={dir:1,kind:'trend'},down={dir:-1,kind:'trend'},side={dir:0,kind:'range'},change={dir:1,kind:'transition'};
assert.deepEqual(key(rank(ready,up)),modes);
assert.deepEqual(key(rank(ready,down)),['breakout','pullback','range-up','range-down']);
assert.deepEqual(key(rank(ready,side)),['range-up','range-down','pullback','breakout']);
assert.deepEqual(key(rank(ready,change)),modes);
assert.deepEqual(key(rank(ready,null)),modes);
assert.deepEqual(key(rank(ready,side).filter(x=>x.fit==='matches')),['range-up','range-down']);
const notReady=ready.map(m=>({...m,setup:m.mode!=='breakout'}));
const sorted=rank(notReady,down);
assert.equal(sorted.at(-1).model,notReady[2],'alignment cannot promote a not-ready model');
assert.equal(sorted.length,ready.length);
assert.match(copy(down,sorted,tr),/hazır aday yok/);
assert.match(copy(change,rank(ready,change),tr),/üst zaman dilimi/i);
assert.match(copy(side,rank(ready,side),tr),/hazır bant kırılımları önce/);
assert.match(copy(null,rank(ready,null),tr),/üst zaman dilimi/i);
assert.deepEqual(ready.map(m=>m.mode),modes);
assert.equal(rank(ready,down)[0].model,ready[2],'sorting retains exact scenario identity and levels');
console.log('Adaptive comparison: readiness and stable ties, trend/range/transition, fallback, identity and no promotion.');
