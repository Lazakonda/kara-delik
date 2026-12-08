import assert from 'node:assert/strict';
import {tracePointAt} from '../src/composer-spider.js';
assert.equal(tracePointAt([],1),null);
assert.equal(tracePointAt([null,[1.2,.4],[-.01,.5]],.5),null);
assert.deepEqual(tracePointAt([[.2,.6],[.6,.4]],0,[200,100]),{point:[.2,.6],trail:[[40,60]]});
const midway=tracePointAt([[.2,.6],[.6,.4]],.5,[200,100]);
assert.deepEqual(midway.point,[.4,.5]);assert.deepEqual(midway.trail,[[40,60],[80,50]]);
assert.deepEqual(tracePointAt([[.2,.6],[.6,.4]],2,[200,100]),{point:[.6,.4],trail:[[40,60],[120,40]]});
console.log('Spider traverses only supplied chart coordinates and clips malformed traces.');
