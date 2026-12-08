import assert from 'node:assert/strict';
import { alignComposerBars } from '../src/composer-plot.js';
const bar=t=>[t,10,12,8,11];
const [a,b]=alignComposerBars([1,2,3,4,5].map(bar),[2,4,5,6].map(bar),2);
assert.deepEqual(a.map(x=>x[0]),[4,5]);
assert.deepEqual(a,b);
assert.deepEqual(alignComposerBars([1].map(bar),[2].map(bar)),[[],[]]);
console.log('Composer plots align two assets on actual shared candles without filling a missing candle.');
