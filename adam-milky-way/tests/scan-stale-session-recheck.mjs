import assert from 'node:assert/strict';
import {scanTradeDeskFresh,scanAuditSnapshot,scanCoverage} from '../src/trade-desk.js';
import {createBiquoteScanStatus} from '../src/biquote-market-status.js';
const at=Date.UTC(2026,11,12,18,20);
const msNow=()=>at;
const now=()=>at/1000;
const names=Array.from({length:26},(_,i)=>'TST'+String(i).padStart(2,'0'));
const scope=[...names,'BTC/USD'];
const sourceFor=name=>name==='BTC/USD'?'Kraken':'biquote';
const tuple=name=>name==='BTC/USD'?[name,'XBTUSD']:[name];
const bars=Array.from({length:40},(_,i)=>[at/1000-3600-(40-i)*300,100,101,99,100]);
const valid=code=>({symbol:code,marketState:'closed',bid:100,ask:102,mid:101,
  lastQuoteAt:new Date(at-3600000).toISOString()});
const calls=[],candleReads=[],paints=[],phases=[];
const sessionLookup=(names,signal)=>{
  const recheck=calls.length>0;
  calls.push([...names]);
  return createBiquoteScanStatus(names,tuple,signal,{now:msNow,request:async path=>{
    const codes=new URLSearchParams(path.split('?')[1]).getAll('symbols');
    if(!recheck)return {}; // first status preflight produced no usable quote for the batch
    return Object.fromEntries(codes.map(code=>[code,
      code==='TST21'?{...valid(code),marketState:'open',lastQuoteAt:new Date(at).toISOString()}:
      code==='TST22'?valid('WRONG'):code==='TST23'?{...valid(code),lastQuoteAt:new Date(at+3600000).toISOString()}:valid(code)]));
  }});
};
const options={allMarkets:true,pace:0,sourceFor,now,sessionLookup,
  onSessionRecheck:x=>phases.push(x),onRow:row=>paints.push([row.symbol,row.kind])};
const load=async name=>{candleReads.push(name);return {source:sourceFor(name),series:bars};};
const rows=await scanTradeDeskFresh('fast',scope,load,undefined,options);
assert.deepEqual(calls,[scope,names.slice(0,24)]);
assert.deepEqual(candleReads,scope,'no candle redownloads');
assert.deepEqual(phases,[24,0]);
assert.equal(rows.filter(x=>x.kind==='closed').length,21);
for(const name of ['TST21','TST22','TST23','TST24','TST25','BTC/USD'])
  assert.equal(rows.find(x=>x.symbol===name).kind,'stale');
assert.deepEqual(scanCoverage(rows),{total:27,checked:27,assessed:0,unavailable:27,pending:0});
const item=scanAuditSnapshot(rows,{now:at,style:'fast'}).items[0];
assert.equal(item.firstCheck.state,'stale');
assert.equal(item.latestRecordedCheck.state,'closed');
assert.equal(item.lastCandleClose,null);
assert.equal(item.closedWindow,undefined);
assert.deepEqual(item.previousCandleObservation,{
  source:'biquote',intervalMinutes:5,observedAt:new Date(at).toISOString(),lastCandleClose:new Date(at-3600000).toISOString(),
  closedWindow:{closedCount:24,consecutiveCount:24,requiredCount:24,breaks:0,missing:0,interruption:null}
});
assert.deepEqual(paints.filter(([sym])=>sym==='TST00'),[['TST00','stale'],['TST00','closed']]);
let attempts=0;
const timed=await scanTradeDeskFresh('fast',['TST00'],load,undefined,{...options,onSessionRecheck:undefined,onRow:undefined,
  sessionBudget:20,sessionLookup:()=>++attempts===1?async()=>null:()=>new Promise(()=>{})});
assert.equal(timed[0].kind,'stale');
const cancelled=new AbortController();attempts=0;
await assert.rejects(scanTradeDeskFresh('fast',['TST00'],load,cancelled.signal,{...options,onSessionRecheck:undefined,onRow:undefined,
  sessionLookup:()=>++attempts===1?async()=>null:async()=>{cancelled.abort();return {kind:'closed',checkedAt:at,quoteAt:at-1000};}}),{name:'AbortError'});
console.log('Bounded stale Biquote session reconciliation: provenance, fresh closure, no second candle request, limit, deadline and cancellation.');

// A current chart can carry independently checked status. Do not drop its
// timestamps, and do not let an older closed mark override a newer open probe.
const chartClosed={kind:'closed',checkedAt:at-30000,quoteAt:at-3600000};
const fresh=Array.from({length:32},(_,i)=>[at/1000-(32-i)*300,100,101,99,100]);
const loadWithChart=async()=>({source:'biquote',series:fresh,providerState:chartClosed});
const {scanTradeDesk,refreshScanResult}=await import('../src/trade-desk.js');
const {planAutoSessions}=await import('../src/auto-scan-clock.js');
const begin={allMarkets:true,pace:0,now,sourceFor};
const trusted=await scanTradeDesk('fast',['TST00'],loadWithChart,undefined,begin);
assert.equal(trusted[0].kind,'closed');
assert.equal(trusted[0].sessionCheckedAt,chartClosed.checkedAt);
assert.equal(trusted[0].quoteAt,chartClosed.quoteAt);
assert.equal(scanAuditSnapshot(trusted,{now:at}).items[0].previousCandleObservation,undefined);
assert.equal(refreshScanResult(trusted[0],{now:at/1000}).kind,'closed');
assert.deepEqual(planAutoSessions(trusted,new Map(),chartClosed.checkedAt+900000).scope,['TST00']);

const reopened=await scanTradeDesk('fast',['TST00'],loadWithChart,undefined,{...begin,sessionLookup:()=>async()=>({kind:'open',checkedAt:at,quoteAt:at})});
assert.equal(reopened[0].kind,'none','newer open status outranks an older closed chart observation');
const older=await scanTradeDesk('fast',['TST00'],loadWithChart,undefined,{...begin,sessionLookup:()=>async()=>({kind:'open',checkedAt:at-45000,quoteAt:at-45000})});
assert.equal(older[0].kind,'closed','newer closed evidence from the same chart may still win');

// The stale OHLC diagnosis and independently confirmed open quote can coexist.
// A newer quote is not a newer candle or an assessed market.
const receipt=scanAuditSnapshot(rows,{now:at,style:'fast'});
const openItem=receipt.items.find(x=>x.symbol==='TST21');
assert.deepEqual(openItem.sessionObservation,{state:'open',checkedAt:receipt.exportedAt,quoteAt:receipt.exportedAt});
assert.equal(openItem.state,'stale');
assert.equal(openItem.reason,'stale');
for(const symbol of ['TST22','TST23','TST24','BTC/USD'])
  assert.equal(receipt.items.find(x=>x.symbol===symbol).sessionObservation,undefined);
const initialStale=await scanTradeDesk('fast',['TST00'],load,undefined,{...begin,
 sessionLookup:()=>async()=>({kind:'open',checkedAt:at,quoteAt:at-1000})});
assert.equal(initialStale[0].kind,'stale');
assert.equal(scanAuditSnapshot(initialStale,{now:at}).items[0].sessionObservation.quoteAt,new Date(at-1000).toISOString());
for(const quoteAt of [at+1000,at-180000,NaN]){
 const invalid=await scanTradeDesk('fast',['TST00'],load,undefined,{...begin,
   sessionLookup:()=>async()=>({kind:'open',checkedAt:at,quoteAt})});
 assert.equal(scanAuditSnapshot(invalid,{now:at}).items[0].sessionObservation,undefined);
}

// A later response can still carry an older quote (e.g. on a fallback
// host). It must not make a known-open market disappear from stale coverage.
const openAt=at-20000;
async function conflictingRecheck(quoteAt,checkedAt){
 let reads=0,lookups=0;
 const [result]=await scanTradeDeskFresh('fast',['TST00'],async()=>{
   reads++;
   return {source:'biquote',series:bars};
 },undefined,{...begin,sessionLookup:()=>++lookups===1?
   async()=>({kind:'open',checkedAt:openAt,quoteAt:openAt}):
   async()=>({kind:'closed',checkedAt,quoteAt})});
 assert.deepEqual([reads,lookups],[1,2],'no added candle or status requests');
 return result;
}
const regressed=await conflictingRecheck(openAt-1000,at);
assert.equal(regressed.kind,'stale','new response with an older quote does not establish closure');
assert.deepEqual(regressed.openSession,{checkedAt:openAt,quoteAt:openAt});
assert.equal(scanCoverage([regressed]).assessed,0);
assert.equal((await conflictingRecheck(openAt,openAt-1)).kind,'stale','older observation cannot override open');
assert.equal((await conflictingRecheck(openAt,openAt)).kind,'stale','conflicting observations at same time are not conclusive');
assert.equal((await conflictingRecheck(openAt,at)).kind,'closed','a newer closure may use the same final quote');
assert.equal((await conflictingRecheck(openAt+1000,at)).kind,'closed');
