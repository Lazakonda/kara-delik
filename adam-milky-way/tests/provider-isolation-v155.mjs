import assert from 'node:assert/strict';
import {scanTradeDesk,deferredScanSymbols,scanCoverage,scanLimitSummary} from '../src/trade-desk.js';
const now=1800000000, names=['EUR/USD','GBP/USD','XAU/USD','BTC/USD','ETH/USD','XCU/USD','SOL/USD'];
const sourceFor=name=>/^(BTC|ETH|SOL)/.test(name)?'Kraken':'biquote';
const rows=[], requested=[];
const series=Array.from({length:28},(_,i)=>[now-(28-i)*300,100,102,98,101]);
const load=async symbol=>{
 requested.push(symbol);
 if(symbol==='EUR/USD')throw Error('HTTP 429');
 return {source:sourceFor(symbol),series};
};
const result=await scanTradeDesk('fast',names,load,undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now,onRow:r=>rows.push(r)});
assert.deepEqual(requested,['EUR/USD','GBP/USD','BTC/USD','ETH/USD','SOL/USD']);
assert.deepEqual(deferredScanSymbols(result),['EUR/USD','XAU/USD','XCU/USD']);
assert.equal(result.filter(r=>r.kind==='none'||r.kind==='scenario').length,4);
assert.deepEqual(scanCoverage(result,7),{total:7,checked:4,assessed:4,unavailable:0,pending:3});
assert.equal(scanLimitSummary(rows,(_en,tr)=>tr),'İstek sınırı: biquote');
assert.equal(result.length,7);
assert.equal(result.find(r=>r.symbol==='XAU/USD').source,'biquote');
const retry=await scanTradeDesk('fast',deferredScanSymbols(result),async symbol=>({source:sourceFor(symbol),series}),undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now});
assert.deepEqual(scanCoverage([...result,...retry],7),{total:7,checked:7,assessed:7,unavailable:0,pending:0});
const adaptiveCalls=[];
const adaptive=await scanTradeDesk('fast',['EUR/USD','GBP/USD','XAU/USD','BTC/USD'],
 async(symbol,interval)=>{adaptiveCalls.push([symbol,interval]);if(symbol==='EUR/USD'&&interval==='60')throw Error('HTTP 429');return {source:sourceFor(symbol),series};},
 undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now,levelMode:'adaptive',costBps:4});
assert.equal(adaptive.find(r=>r.symbol==='EUR/USD').issue,'limited');
assert(!adaptiveCalls.some(([name])=>name==='XAU/USD'));
assert(adaptiveCalls.some(([name])=>name==='BTC/USD'));
console.log('Provider-level request limit keeps other feeds scanning and resumes only deferred symbols, including limits in higher-timeframe loads.');
