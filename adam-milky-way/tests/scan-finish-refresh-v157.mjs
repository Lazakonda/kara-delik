import assert from 'node:assert/strict';
import {scanTradeDeskFresh,scanRefreshLimit,scanCoverage,refreshScanResult} from '../src/trade-desk.js';
const base=1800000000;
const candles=last=>Array.from({length:36},(_,i)=>[last-(36-i)*300,100,100,100,100]);
const sourceFor=s=>s.startsWith('K')?'Kraken':'biquote';
let now=base;
const calls=[],renewed=[];
const r=await scanTradeDeskFresh('fast',['K-first','B-stale','K-late','B-fresh'],async s=>{
 calls.push(s);
 if(s==='K-late')now=base+430;
 const close=s==='B-stale'?base-1200:now===base?base:base+300;
 return {source:sourceFor(s),series:candles(close)};
},undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now,onRefreshRow:row=>renewed.push(row.symbol)});
assert.deepEqual(calls,['K-first','B-stale','K-late','B-fresh','K-first']);
assert.deepEqual(renewed,['K-first']);
assert.equal(r.find(x=>x.symbol==='K-first').closedAt,base+300);
assert.equal(r.find(x=>x.symbol==='B-stale').kind,'stale');
assert.equal(scanCoverage(r.map(row=>refreshScanResult(row,{now}))).assessed,3);
now=base;
const seen=[];
const rate=await scanTradeDeskFresh('fast',['B-first','K-first','B-limit','K-late'],async s=>{
 seen.push(s);
 if(s==='B-limit')throw Error('HTTP 429');
 if(s==='K-late')now=base+430;
 return {source:sourceFor(s),series:candles(now===base?base:base+300)};
},undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now});
assert.deepEqual(seen,['B-first','K-first','B-limit','K-late','K-first']);
assert.equal(rate.find(x=>x.symbol==='B-limit').issue,'limited');
now=base;
const names=Array.from({length:12},(_,i)=>'K'+i);
const capped=[];
await scanTradeDeskFresh('fast',[...names,'K-last'],async s=>{
 capped.push(s);if(s==='K-last')now=base+430;
 return {source:'Kraken',series:candles(now===base?base:base+300)};
},undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now});
assert.deepEqual(capped.slice(13),names.slice(0,scanRefreshLimit));
now=base;
const stuck=[];
const timed=await scanTradeDeskFresh('fast',['K-first','K-peer','K-last'],async s=>{
 if(s==='K-last') now=base+430;
 if(stuck.includes(s))return new Promise(()=>{});
 stuck.push(s);return {source:'Kraken',series:candles(now===base?base:base+300)};
},undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now,refreshBudget:10});
assert.equal(timed.length,3);
assert.equal(refreshScanResult(timed.find(r=>r.symbol==='K-first'),{now}).kind,'scan-expired');
console.log('Finish refresh: only results that aged mid-scan; no repeat of already stale or limited feeds; bounded cap/time; keeps older results expired on timeout.');

now=base;
let passes=0;
const closedUpdates=[],newCandles=[];
const closedRefresh=await scanTradeDeskFresh('fast',['B-first','K-peer','K-late'],async s=>{
 if(s==='K-late')now=base+430;
 return {source:sourceFor(s),series:candles(now===base?base:base+300)};
},undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now,
 sessionLookup:()=>{const pass=++passes;return async ()=>pass===2?{kind:'closed',checkedAt:now*1000,quoteAt:(now-60)*1000}:null;},
 onRow:row=>{if(row.kind==='closed')closedUpdates.push(row.symbol);},onRefreshRow:row=>newCandles.push(row.symbol)});
const closedRow=closedRefresh.find(row=>row.symbol==='B-first');
assert.equal(closedRow.kind,'closed');
assert.equal(closedRow.sessionCheckedAt,(base+430)*1000);
assert.equal(closedRow.quoteAt,(base+370)*1000);
assert.equal(closedRow.closedAt,undefined);
assert.equal(closedRow.confirmation,undefined);
assert.equal(refreshScanResult(closedRow,{now}).kind,'closed');
assert.deepEqual(closedUpdates,['B-first']);
assert(!newCandles.includes('B-first'),'a closed status must not inflate the new candle count');
console.log('Finish refresh retains a verified same-source closure without candle or entry evidence.');
