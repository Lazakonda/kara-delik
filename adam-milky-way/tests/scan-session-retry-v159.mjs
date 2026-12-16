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

for(const preservePartialStatuses of [true,false]){
  const requests=[];
  const retryAfterAt=stamp+1800000;
  const partial=createBiquoteScanStatus(codes,market,undefined,{now,preservePartialStatuses,request:async path=>{
    const members=list(path);
    requests.push(members);
    if(members.length===20)throw timeout();
    if(members[0]===codes[0])return Object.fromEntries(members.slice(0,-1).map(code=>[code,tick(code)]));
    await new Promise(setImmediate); // left half has already settled
    throw Object.assign(Error('HTTP 429'),{retryAfterAt});
  }});
  const [known,absent,refused]=await Promise.allSettled([partial(codes[0]),partial(codes[9]),partial(codes[10])]);
  assert.deepEqual(requests.map(g=>g.length),[20,10,10]);
  if(preservePartialStatuses){
    assert.equal(known.status,'fulfilled','status-only lookup should keep an already verified sibling result');
    assert.equal(known.value.kind,'closed');
  }else{
    assert.equal(known.status,'rejected','initial candle preflight keeps the shared provider hold');
    assert.equal(known.reason.retryAfterAt,retryAfterAt);
  }
  for(const unresolved of [absent,refused]){
    assert.equal(unresolved.status,'rejected');
    assert.equal(unresolved.reason.message,'HTTP 429');
    assert.equal(unresolved.reason.retryAfterAt,retryAfterAt);
  }
}

// End-of-scan status refresh: keep 10 confirmed closures even when the
// parallel half is throttled, while retaining the existing shared cooldown.
const order=[], finishes=[], candleReads=[];
const staleBars=Array.from({length:30},(_,i)=>[stamp/1000-7200-(30-i)*300,100,101,99,100]);
const recovered=await scanTradeDeskFresh('fast',codes,async symbol=>{
  candleReads.push(symbol);
  return {source:'biquote',series:staleBars};
},undefined,{allMarkets:true,pace:0,sourceFor:()=> 'biquote',now:()=>stamp/1000,
  onFinishSessionLimit:t=>finishes.push(t),
  sessionLookup:(scope,active,{statusOnly=false}={})=>{
    order.push(statusOnly);
    if(!statusOnly)return async()=>null;
    return createBiquoteScanStatus(scope,market,active,{now,preservePartialStatuses:statusOnly,request:async path=>{
      const members=list(path);
      if(members.length===20)throw timeout();
      if(members[0]===codes[0])return Object.fromEntries(members.map(code=>[code,tick(code)]));
      await new Promise(setImmediate);
      throw Object.assign(Error('HTTP 429'),{retryAfterAt:stamp+1800000});
    }});
  }});
assert.deepEqual(order,[false,true]);
assert.deepEqual(finishes,[stamp+1800000]);
assert.deepEqual(candleReads,codes,'partial status success must not restart candle downloads');
assert.deepEqual(recovered.map(r=>r.kind),[...Array(10).fill('closed'),...Array(10).fill('stale')]);
assert.deepEqual(scanCoverage(recovered),{total:20,checked:20,assessed:0,unavailable:20,pending:0});
