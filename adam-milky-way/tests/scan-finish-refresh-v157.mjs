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

// Long all-symbol scans can yield the same 4/167 headline for very
// different reasons. Here valid initial windows actually expired.
const {scanCoverageBreakdown,scanCoverageCopy,scanAuditSnapshot,scanShortlist}=await import('../src/trade-desk.js');
const catalog=Array.from({length:167},(_,i)=>'SYMBOL'+i);
now=base;
const longCalls=[];
const longScan=await scanTradeDeskFresh('fast',catalog,async symbol=>{
  longCalls.push(symbol);
  const index=Number(symbol.slice(6));
  if(index===163){await new Promise(resolve=>setTimeout(resolve,1));now=base+430;}
  return {source:'biquote',series:candles(index<163?base:base+300)};
},undefined,{allMarkets:true,sourceFor:()=> 'biquote',pace:0,now:()=>now});
assert.equal(longCalls.length,167+scanRefreshLimit,'same fixed network budget');
const current=longScan.map(row=>refreshScanResult(row,{now}));
assert.equal(scanCoverage(current).assessed,4);
const coverage=scanCoverageBreakdown(current);
assert.equal(coverage.checked,167);
assert.equal(coverage.expiredAssessments,163);
assert.equal(coverage.issues,0,'expiration of a once valid result is not a failed data read');
assert.match(scanCoverageCopy(coverage,(_en,tr)=>tr).headline,/4\/167 güncel.*163 değerlendirme eskidi/);
assert.equal(scanShortlist(current).length,0);
const audit=scanAuditSnapshot(current,{now:now*1000,style:'fast',total:167});
assert.equal(audit.coverage.assessed,4);
assert.equal(audit.coverageDetail.expiredAssessments,163);
assert.equal(audit.coverageDetail.dataIssues,0);
const {closedAt}=longScan[0];
const unassessed=refreshScanResult({kind:'adaptive-context',symbol:'NEVER',interval:'5',closedAt,
  scanCheck:{at:base*1000,state:'adaptive-context'}},{now:base+430});
assert.equal(unassessed.kind,'scan-expired');
assert.equal(scanCoverageBreakdown([unassessed]).expiredAssessments,0,'a never assessed context failure is not an expired assessment');

// A 429 from the end-of-scan status pass applies to the same provider's
// candle refresh too, even if initial candle downloads worked.
now=base;
const finishLimitCalls=[];
let preflights=0;
const finishLimited=await scanTradeDeskFresh('fast',['B-first','K-first','B-stale','K-late'],async s=>{
  finishLimitCalls.push(s);
  if(s==='K-late')now=base+430;
  return {source:sourceFor(s),series:candles(s==='B-stale'?base-1200:now===base?base:base+300)};
},undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now,sessionLookup:()=>{
  const pass=++preflights;
  return async ()=>{if(pass===2)throw Error('HTTP 429');return null;};
}});
assert.deepEqual(finishLimitCalls.slice(0,4).sort(),['B-first','B-stale','K-first','K-late']);
assert.deepEqual(finishLimitCalls.slice(4),['K-first'],
  'same provider must not receive a new candle request after its status 429');
assert.equal(finishLimited.find(r=>r.symbol==='B-stale').kind,'stale');
assert.equal(refreshScanResult(finishLimited.find(r=>r.symbol==='B-first'),{now}).kind,'scan-expired');
assert.equal(refreshScanResult(finishLimited.find(r=>r.symbol==='K-first'),{now}).kind,'none');

// A limit in the optional final refresh is not an unstarted catalog read.
now=base;
const retryCalls=[], finishIssues=[];
const refreshRate=await scanTradeDeskFresh('fast',['B-refused','B-peer','B-held','K-peer','K-last'],async symbol=>{
  retryCalls.push(symbol);
  if(symbol==='K-last')now=base+430;
  if(now>base&&symbol==='B-refused')throw Object.assign(Error('HTTP 429'),{retryAfterAt:(base+2430)*1000});
  return {source:sourceFor(symbol),series:candles(now===base?base:base+300)};
},undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now,onFinishSessionLimit:at=>finishIssues.push(at)});
assert.deepEqual(retryCalls.slice(5),['B-refused','B-peer','K-peer']);
assert.deepEqual(finishIssues,[(base+2430)*1000]);
for(const [symbol,issue] of [['B-refused','limited'],['B-held','limit-deferred']]){
  const row=refreshRate.find(x=>x.symbol===symbol);
  assert.equal(row.closedAt,base);
  assert.equal(row.kind,'none');
  const current=refreshScanResult(row,{now});
  assert.equal(current.kind,'scan-expired');
  const record=scanAuditSnapshot([current],{style:'fast',now:now*1000}).items[0];
  assert.equal(record.lastCandleClose,new Date(base*1000).toISOString());
  assert.equal(record.closedWindow.consecutiveCount,24);
  assert.equal(record.finishRefreshIssue,issue);
  assert.equal(record.latestRecordedCheck.state,'none');
  assert.equal(scanCoverage([current]).checked,1);
  assert.equal(scanCoverage([current]).assessed,0);
}

const finishAt=(base+430)*1000;
const retryAt=(base+2430)*1000;
const candleAudit=scanAuditSnapshot(refreshRate.map(row=>refreshScanResult(row,{now})),{now:finishAt});
assert.deepEqual(candleAudit.items.find(row=>row.symbol==='B-refused').finishRefreshCheck,{
  checkedAt:new Date(finishAt).toISOString(),state:'unavailable',reason:'pending',issue:'limited',
  rateLimit:{stage:'candles',retryAfter:new Date(retryAt).toISOString()},
});
assert.equal(candleAudit.items.find(row=>row.symbol==='B-held').finishRefreshCheck,undefined,
  'a deferred row did not itself receive an HTTP refusal');

now=base;
let sessionPasses=0;
const preflightDownloads=[];
const sessionRate=await scanTradeDeskFresh('fast',['B-first','K-peer','K-last'],async symbol=>{
  preflightDownloads.push(symbol);
  if(symbol==='K-last')now=base+430;
  return {source:sourceFor(symbol),series:candles(now===base?base:base+300)};
},undefined,{allMarkets:true,sourceFor,pace:0,now:()=>now,
  sessionLookup:()=>{const pass=++sessionPasses;
    return async ()=>{if(pass===2)throw Object.assign(Error('HTTP 429'),{retryAfterAt:retryAt});return null;};
  }});
assert.deepEqual(preflightDownloads.filter(symbol=>symbol==='B-first'),['B-first']);
const sessionAudit=scanAuditSnapshot(sessionRate.map(row=>refreshScanResult(row,{now})),{now:finishAt});
const refused=sessionAudit.items.find(row=>row.symbol==='B-first');
assert.equal(refused.latestRecordedCheck.state,'none','preserve earlier usable observation');
assert.deepEqual(refused.finishRefreshCheck?.rateLimit,{stage:'session',retryAfter:new Date(retryAt).toISOString()});
assert.equal(refused.state,'scan-expired');
