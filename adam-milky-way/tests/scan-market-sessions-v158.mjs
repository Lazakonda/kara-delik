import assert from 'node:assert/strict';
import {createBiquoteScanStatus} from '../src/biquote-market-status.js';
import {scanTradeDeskFresh,scanCoverage,scanDataBreakdown,scanRetriableMarkets,refreshScanResult,expiredScanMarkets,scanRowExpiry} from '../src/trade-desk.js';
const stamp=Date.UTC(2026,11,12,0,40), now=()=>stamp;
const rows=Array.from({length:40},(_,i)=>[stamp/1000-(40-i)*300,100,101,99,100]);
const instruments=new Map([['XAU/USD',['XAU/USD']],['BTC/USD',['BTC/USD','XBTUSD']],
  ['COPPERUSDT',['COPPERUSDT']],['XCU/USD',['XCU/USD']],['EUR/USD',['EUR/USD']]]);
const market=s=>instruments.get(s);
const sourceFor=s=>market(s)?.[1]?'Kraken':'biquote';
const quote=(symbol,marketState,offset=0)=>({symbol,marketState,bid:10,ask:12,mid:11,lastQuoteAt:new Date(stamp+offset).toISOString()});
const requests=[],bars=[];
const request=async(path,signal)=>{
  assert.equal(signal.aborted,false);
  requests.push([...new URLSearchParams(path.split('?')[1]).values()]);
  return {XAUUSD:quote('XAUUSD','closed',-3600000),XCUUSD:quote('COPPERUSDT','closed',-3600000),
    COPPERUSDT:quote('COPPERUSDT','open'),EURUSD:quote('EURUSD','closed',-3600000)};
};
const load=async symbol=>(bars.push(symbol),{series:rows,source:sourceFor(symbol)});
const setup=(scope,signal)=>createBiquoteScanStatus(scope,market,signal,{request,now});
const result=await scanTradeDeskFresh('fast',[...instruments.keys()],load,undefined,
  {allMarkets:true,pace:0,sourceFor,sessionLookup:setup,now:()=>stamp/1000});
assert.deepEqual(requests,[['XAUUSD','COPPERUSDT','XCUUSD','EURUSD']]);
assert.deepEqual(bars.sort(),['BTC/USD','COPPERUSDT','XCU/USD']);
assert.deepEqual(scanCoverage(result),{total:5,checked:5,assessed:3,unavailable:2,pending:0});
assert.deepEqual(scanDataBreakdown(result),[['closed',2]]);
assert.equal(result.find(x=>x.symbol==='XAU/USD').quoteAt,stamp-3600000);
assert.equal(result.find(x=>x.symbol==='XAU/USD').closedAt,undefined);
assert.deepEqual(scanRetriableMarkets(result),[]);
const closedRow=result.find(x=>x.symbol==='XAU/USD');
assert.equal(closedRow.sessionCheckedAt,stamp);
assert.equal(scanRowExpiry(closedRow),Infinity,'do not queue automatic candle refresh for a closure');
assert.equal(refreshScanResult(closedRow,{now:stamp/1000+119}).kind,'closed');
const expired=refreshScanResult(closedRow,{now:stamp/1000+120});
assert.equal(expired.kind,'session-expired');
assert.equal(expired.quoteAt,stamp-3600000);
assert.equal(expired.sessionCheckedAt,stamp);
assert.equal(refreshScanResult(closedRow,{now:stamp/1000+1,online:false}).kind,'session-expired');
assert.deepEqual(scanDataBreakdown([expired]),[['refresh',1]]);
assert.deepEqual(scanRetriableMarkets([expired]),[]);
assert.deepEqual(expiredScanMarkets([expired]),['XAU/USD']);
assert.deepEqual(expiredScanMarkets([expired],false),[]);
let clock=stamp;
const check=createBiquoteScanStatus(['XAU/USD'],market,undefined,{request,now:()=>clock});
assert.equal((await check('XAU/USD')).kind,'closed');
clock+=120001;assert.equal(await check('XAU/USD'),null);
const quiet=async()=>{throw new Error('HTTP 503');};
assert.equal(await createBiquoteScanStatus(['EUR/USD'],market,undefined,{request:quiet,now})('EUR/USD'),null);
const throttled=await scanTradeDeskFresh('fast',['XAU/USD','EUR/USD','BTC/USD'],load,undefined,
  {allMarkets:true,pace:0,sourceFor,now:()=>stamp/1000,sessionLookup:(scope,signal)=>
    createBiquoteScanStatus(scope,market,signal,{request:async()=>{throw new Error('HTTP 429');},now})});
assert.equal(throttled.find(x=>x.symbol==='BTC/USD').source,'Kraken');
assert.deepEqual(scanCoverage(throttled),{total:3,checked:1,assessed:1,unavailable:0,pending:2});
const c=new AbortController();
const cancelled=createBiquoteScanStatus(['XAU/USD'],market,c.signal,{now,request:async()=>{c.abort();return {};}});
await assert.rejects(cancelled('XAU/USD'),{name:'AbortError'});
const many=Array.from({length:25},(_,i)=>'TST'+i),groupLengths=[];
const batched=createBiquoteScanStatus(many,x=>[x],undefined,{now,request:async path=>{
  groupLengths.push([...new URLSearchParams(path.split('?')[1]).values()].length);return {};
}});
await Promise.all([batched(many[0]),batched(many[1]),batched(many[24])]);
assert.deepEqual(groupLengths,[24,1]);
console.log('Session preflight: identity, age, batching, fallback, abort and isolated rate limit passed');

const reopening={symbol:'XAU/USD',source:'biquote',interval:'240',kind:'reopened-awaiting',
  sessionCheckedAt:stamp,quoteAt:stamp-1000,openSession:{checkedAt:stamp,quoteAt:stamp-1000}};
assert.equal(refreshScanResult(reopening,{now:stamp/1000+119}).kind,'reopened-awaiting');
const expiredOpen=refreshScanResult(reopening,{now:stamp/1000+120});
assert.equal(expiredOpen.kind,'session-expired','a two-minute-old reopening is not a current verified open status');
assert.equal(expiredOpen.lastSessionState,'open');
assert.equal(refreshScanResult(reopening,{now:stamp/1000+10,online:false}).lastSessionState,'open');
assert.equal(refreshScanResult(reopening,{now:stamp/1000-1}).kind,'session-expired');
