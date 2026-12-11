import assert from 'node:assert/strict';
import {mergePositionHistory,rememberPositionHistory,positionHistoryFor} from '../src/position-history.js';
const row=(t,close=2)=>[t,2,5,1,close], now=Math.floor(Date.now()/1000);
assert.deepEqual(mergePositionHistory([row(300),row(600)],[row(600,3),row(900),row(1200)],5,1200),
  [row(300),row(600,3),row(900)]);
assert.deepEqual(mergePositionHistory([row(300)],[[600,2,0,1,2]],5,1200),[row(300)]);
assert.deepEqual(await positionHistoryFor('BTC/USD','CSV','5',[row(now-600)]),[],'No local CSV may masquerade as public history');
assert.deepEqual(await positionHistoryFor('BTC/USD','Kraken','5',[row(now-600)]),[row(now-600)],'Unavailable local storage falls back to current verified candles');
const memory=new Map();
globalThis.indexedDB={open(){
  const request={result:{close(){},transaction(){
    const transaction={objectStore(){return {
      get(key){const req={};queueMicrotask(()=>{req.result=memory.get(key);req.onsuccess?.();queueMicrotask(()=>transaction.oncomplete?.());});return req;},
      put(value,key){memory.set(key,value);}
    };}};return transaction;
  }}};
  queueMicrotask(()=>request.onsuccess?.());return request;
}};
assert(await rememberPositionHistory('XAU/USD','biquote','60',[row(now-7200)]));
assert.deepEqual(await positionHistoryFor('XAU/USD','Kraken','60',[]),[]);
assert.deepEqual(await positionHistoryFor('XCU/USD','biquote','60',[]),[]);
assert.deepEqual(await positionHistoryFor('XAU/USD','biquote','60',[]),[row(now-7200)]);
console.log('Position history: closed-only, source/symbol isolation, current revision wins, local fallback and private accumulation.');

const t=Math.floor(now/300)*300-1800;
const key=JSON.stringify(['Kraken','BTC/USD','5']);
memory.set(key,[row(t-300),row(t)]);
assert.deepEqual(await positionHistoryFor('BTC/USD','Kraken','5',[]),[row(t-300),row(t)]);
assert(await rememberPositionHistory('BTC/USD','Kraken','5',[row(t,3),row(t+300)],{requestStartedAt:30}));
assert(await rememberPositionHistory('BTC/USD','Kraken','5',[row(t,4)],{requestStartedAt:40}));
assert(await rememberPositionHistory('BTC/USD','Kraken','5',[row(t,4),row(t+300)],{requestStartedAt:20}));
memory.set(key,[row(t,4)]);
assert.deepEqual(await positionHistoryFor('BTC/USD','Kraken','5',[row(t,4),row(t+600)]),
  [row(t-300),row(t,3),row(t+300),row(t+600)],'an old response, chart slice or old tab cannot overwrite a correction');
assert(await rememberPositionHistory('BTC/USD','Kraken','5',[row(t,3.5),row(t+300)],{requestStartedAt:50}));
assert.deepEqual(await positionHistoryFor('BTC/USD','Kraken','5',[]),[row(t-300),row(t,3.5),row(t+300)]);
