import assert from 'node:assert/strict';
import {createChartTabTransition} from '../src/chart-tab-transition.js';
let ownerKey='BTC chart',allowed=true,visible='BTC/USD';
const jobs=[],changes=[];
const controller=createChartTabTransition({
 owner:()=>ownerKey,eligible:()=>allowed,
 read:(scope,signal)=>new Promise(resolve=>jobs.push({scope,signal,resolve})),
 commit:packet=>{visible=packet.scope.symbol;return true;},notify:change=>changes.push(change.kind)
});
const first={symbol:'ETH/USD',interval:15,type:'line'},second={symbol:'XAU/USD',interval:10080,type:'candles'};
const result=job=>({kind:'ready',scope:job.scope,bars:[[0,1,2,0,1]]});
const a=controller.activate(first);
assert.deepEqual(await controller.activate(first),{kind:'already-loading'});
assert.equal(visible,'BTC/USD');
const b=controller.activate(second);
assert(jobs[0].signal.aborted);jobs[0].resolve(result(jobs[0]));
assert.equal((await a).kind,'obsolete');
assert.equal(visible,'BTC/USD');
jobs[1].resolve({...result(jobs[1]),scope:first});
assert.equal((await b).kind,'unavailable');
assert.equal(visible,'BTC/USD');
const c=controller.activate(second);
ownerKey='manual navigation';jobs[2].resolve(result(jobs[2]));
assert.equal((await c).kind,'obsolete');
const d=controller.activate(second);
jobs[3].resolve(result(jobs[3]));
assert.equal((await d).kind,'ready');
assert.equal(visible,'XAU/USD');
const e=controller.activate(first);
allowed=false;controller.cancel();
assert(jobs[4].signal.aborted);jobs[4].resolve(result(jobs[4]));
assert.equal((await e).kind,'obsolete');
assert.equal(visible,'XAU/USD');
assert.equal((await controller.activate(first)).kind,'unavailable');
assert.equal(changes.filter(x=>x==='ready').length,1);
console.log('Chart tab transaction: exact scope and candles, duplicate, abort, manual navigation, weekly interval, and no false switch passed.');
