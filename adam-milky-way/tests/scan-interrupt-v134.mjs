import assert from 'node:assert/strict';
import {scanTradeDesk} from '../src/trade-desk.js';

const now=1700000000;
const series=Array.from({length:24},(_,i)=>[now-(24-i)*300,100,101,99,100]);
for (const symbols of [['BTC/USD','ETH/USD','SOL/USD'],['ETH/USD','BTC/USD','SOL/USD']]){
  const controller=new AbortController(),requests=[],completed=[],batches=[];
  const scan=scanTradeDesk('fast',symbols,async symbol=>{
    requests.push(symbol);
    if(symbol==='BTC/USD')return {series,source:'Kraken'};
    return new Promise(()=>{});
  },controller.signal,{now:()=>now+1,limit:3,retryTransient:false,
    onBatch:rows=>batches.push(rows),
    onRow:row=>{
      completed.push(row);
      controller.abort(new DOMException('offline','AbortError'));
    },
  });
  await assert.rejects(scan,{name:'AbortError'});
  assert.deepEqual(requests,symbols.slice(0,2));
  assert.deepEqual(completed.map(row=>row.symbol),['BTC/USD']);
  assert.notEqual(completed[0].kind,'unavailable');
  assert.deepEqual(batches,[],'An aborted pair is not a complete batch');
}
console.log('Scan: a completed market survives either slot in an interrupted pair.');
