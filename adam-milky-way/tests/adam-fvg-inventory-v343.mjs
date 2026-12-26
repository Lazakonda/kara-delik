import assert from 'node:assert/strict';
import {isMultiFvgRequest,readFvgInventory,verifiedFvgInventory} from '../src/adam-fvg-inventory.js';

assert.deepEqual(readFvgInventory('Son 3 yükseliş FVG’yi listele'),{count:3,side:'up'});
assert.deepEqual(readFvgInventory('List latest bearish FVGs'),{count:3,side:'down'});
assert.deepEqual(readFvgInventory('List the last 3 FVGs'),{count:3,side:null});
assert.deepEqual(readFvgInventory('Son 2 FVG göster'),{count:2,side:null});
assert.deepEqual(readFvgInventory('Son FVG'),{count:1,side:null});
assert.deepEqual(readFvgInventory('Son FVGleri listele'),{count:3,side:null});
for(const q of ['Son 7 FVG','FVG','Son 3 FVG çiz','son 2 BOS','son 3 FVG BTCUSD'])assert.equal(readFvgInventory(q),null,q);
for(const text of ['Son üç FVG’yi listele, hangileri dolmuş?', 'Son 3 FVG’den hangileri doldu?', 'Which of the last three FVGs have been filled?'])
  assert.deepEqual(readFvgInventory(text),{count:3,side:null,contactSummary:true},text);
for(const text of ['Son üç FVG’yi çiz, hangileri dolmuş?', 'Son 3 FVG’yi listele, hangileri dolmuş ve alarm kur?', 'BTC/USD son 3 FVG’den hangileri doldu?'])
  assert.equal(readFvgInventory(text),null,text);
assert(isMultiFvgRequest('Son 3 FVG çiz'));
assert(!isMultiFvgRequest('FVG çiz'));
const bars=[[60,1,3,1,3],[120,2,7,2,7],[180,5,8,5,8],[240,4,7,4,7]];
const mark=['fvg',5,'FVG',0,3];
const items=verifiedFvgInventory([mark,mark],bars,60,{count:3,side:null});
assert.equal(items.length,1);assert.equal(items[0].closedAt,240);assert.equal(items[0].evidence.touch,'partial');
assert.deepEqual(verifiedFvgInventory([mark],bars.slice(0,2),60,{count:3,side:null}),[]);
assert.deepEqual(verifiedFvgInventory([mark],bars,60,{count:3,side:'down'}),[]);
assert.deepEqual(verifiedFvgInventory([mark],[bars[0],bars[2],bars[3]],60,{count:3,side:null}),[]);
console.log('FVG inventory: closed evidence, direction, reveal boundary, duplicates, and no drawing intent.');
