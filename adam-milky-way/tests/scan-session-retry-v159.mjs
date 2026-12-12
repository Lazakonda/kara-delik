import assert from 'node:assert/strict';
import {createBiquoteScanStatus} from '../src/biquote-market-status.js';
import {scanTradeDeskFresh,scanCoverage,scanDataBreakdown} from '../src/trade-desk.js';
const stamp=Date.UTC(2026,11,12,1,10),now=()=>stamp;
const names=Array.from({length:44},(_,i)=>'TST'+String(i).padStart(2,'0'));
const market=s=>s==='BTC/USD'?[s,'XBTUSD']:[s];
const tick=code=>({symbol:code,marketState:'closed',bid:100,ask:102,mid:101,lastQuoteAt:new Date(stamp-3600000).toISOString()});
const list=path=>new URLSearchParams(path.split('?')[1]).getAll('symbols');
const timeout=()=>new DOMException('Simulated timeout','TimeoutError');
const probes=[];
const read=createBiquoteScanStatus(names,market,undefined,{now,request:async path=>{
  const codes=list(path);probes.push(codes);
  if(codes.length>=20||codes[0]==='TST12')throw timeout();
  return Object.fromEntries(codes.map(code=>[code,tick(code)]));
}});
const result=await Promise.all([read(names[0]),read(names[4]),read(names[12])]);
assert.deepEqual(result.map(x=>x?.kind??null),['closed','closed',null]);
assert.deepEqual(probes.map(x=>x.length),[24,12,12]);
assert.equal(await read(names[25]),null);
assert.deepEqual(probes.map(x=>x.length),[24,12,12,20]); // only one split per scan
const codes=names.slice(0,20),reads=[];
const rows=Array.from({length:40},(_,i)=>[stamp/1000-(40-i)*3600,100,101,99,100]);
const limited=await scanTradeDeskFresh('intraday',[...codes,'BTC/USD'],async symbol=>{
  reads.push(symbol);return {series:rows,source:'Kraken'};
},undefined,{allMarkets:true,pace:0,sourceFor:s=>s==='BTC/USD'?'Kraken':'biquote',now:()=>stamp/1000,
sessionLookup:(scope,signal)=>createBiquoteScanStatus(scope,market,signal,{now,request:async (path,active)=>{
  const group=list(path);
  if(group.length===20)throw timeout();
  if(group[0]===codes[0])throw Error('HTTP 429');
  return new Promise((_,reject)=>active.addEventListener('abort',()=>reject(active.reason),{once:true}));
}})});
assert.deepEqual(reads,['BTC/USD']);
assert.deepEqual(scanCoverage(limited),{total:21,checked:1,assessed:1,unavailable:0,pending:20});
assert.deepEqual(scanDataBreakdown(limited),[['pending',20]]);
const invalid=[];
assert.equal(await createBiquoteScanStatus(codes,market,undefined,{now,request:async path=>{
 invalid.push(list(path).length);throw Error('HTTP 403');
}})(codes[0]),null);
assert.deepEqual(invalid,[20]);
const c=new AbortController();
const aborted=createBiquoteScanStatus(codes,market,c.signal,{now,request:async path=>{
  if(list(path).length===20)throw timeout();
  c.abort();return {};
}});
await assert.rejects(aborted(codes[0]),{name:'AbortError'});
console.log('Session recovery: one bounded split, partial fallback, cancellation and HTTP 429 isolation.');
