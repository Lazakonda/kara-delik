import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scanTradeDesk} from '../src/trade-desk.js';
const now=1700000000, step=300;
const rows=Array.from({length:24},(_,i)=>[now-(24-i)*step,100,101,99,100]);
const controller=new AbortController(),read=[];
await assert.rejects(scanTradeDesk('fast',['BTC/USD','ETH/USD','SOL/USD'],async symbol=>{
  read.push(symbol);
  return {series:rows,source:'Kraken'};
},controller.signal,{now:()=>now+1,limit:3,pace:10,onBatch:group=>{
  assert.deepEqual(group.map(r=>r.symbol),['BTC/USD','ETH/USD']);
  assert(group.every(r=>r.kind!=='unavailable'));
  controller.abort(new DOMException('offline','AbortError'));
}}),{name:'AbortError'});
assert.deepEqual(read,['BTC/USD','ETH/USD'],'no fresh request after connection is lost');
const launcher=readFileSync(new URL('../src/access.js',import.meta.url),'utf8');
assert.match(launcher,/pending = true;\s*loginGalaxy\?\.pause\(\)/);
assert.match(launcher,/finally \{\s*pending = false;[\s\S]*?syncLoginMotion\(\)/);
assert.match(launcher,/pending \|\| form\.contains\(document\.activeElement\)/);
assert.match(launcher,/iterations: 600000/);
console.log('Site adaptation: partial completed scan batch survives an abort; password processing still uses original protection.');
