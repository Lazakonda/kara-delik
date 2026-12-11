import assert from 'node:assert/strict';
import {scanDataReason,scanDataBreakdown,scanCoverage,scanTradeDesk,scanShortlist} from '../src/trade-desk.js';
const stale=Array.from({length:164},(_,i)=>({symbol:'MARKET-'+i,kind:'stale',source:'biquote'}));
const crypto=['BTC','ETH','SOL'].map(symbol=>({symbol,kind:'none',source:'Kraken'}));
assert.deepEqual(scanCoverage([...stale,...crypto],167),{total:167,checked:167,assessed:3,unavailable:164,pending:0});
assert.deepEqual(scanDataBreakdown([...stale,...crypto]),[['stale',164]]);
assert.deepEqual(scanShortlist([...stale,...crypto]),[]);
for(const [row,reason] of [
 [{kind:'closed'},'closed'],[{kind:'adaptive-context'},'context'],[{kind:'scan-expired'},'refresh'],
 [{kind:'unavailable',issue:'network'},'connection'],[{kind:'unavailable',issue:'timeout'},'connection'],
 [{kind:'unavailable',issue:'limit-deferred'},'pending'],[{kind:'unavailable',issue:'server'},'provider'],
 [{kind:'unavailable',issue:'wrong-source'},'integrity'],[{kind:'gap'},'candles'],[{kind:'unavailable',issue:'no-candles'},'candles'],
 [{kind:'unavailable'},'unknown'],[{kind:'scenario'},null]
])assert.equal(scanDataReason(row),reason);
const now=1800000000,series=Array.from({length:24},(_,i)=>[now-(i+40)*300,100,102,98,101]).reverse();
const rows=await scanTradeDesk('fast',['EUR/USD'],async()=>({source:'biquote',series}),undefined,{now:()=>now});
assert.equal(rows[0].kind,'stale');
assert.equal(rows[0].closedAt,now-39*300);
assert.equal(scanDataReason(rows[0]),'stale','Staleness alone never means the market is closed');
console.log('167 catalog rows distinguish stale, source-confirmed closures, timeouts, missing candles and deferred work; stale never enters the shortlist.');
