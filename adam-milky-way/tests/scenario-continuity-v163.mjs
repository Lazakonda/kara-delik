import assert from 'node:assert/strict';
import {chartAnalysisMarks,chartLevelDisplay} from '../src/chart-level-display.js';
import {chartEntryLine,chartEntryStatus} from '../src/chart-entry-status.js';
import {canRetainWatchReading,currentWatchResult,readTradeWatchStatuses,standardWatchReference,tradeWatchBucket,watchRefreshAt} from '../src/trade-watch.js';
import {freezeTradePlan} from '../src/trade-follow.js';

const at=1740000000, plan=freezeTradePlan('BTC/USD','5',{
  source:'Kraken',closedAt:at,mode:'breakout',direction:1,entry:100,stop:95,target:112},12);
const options={phrase:(_en,tr)=>tr,price:String};
const baseline=Array.from({length:24},(_,i)=>[at+(i-24)*300,98,100,97,99]);
const series=[...baseline,[at,98,100.5,97,99],[at+300,99,103,98,102],[at+600,102,103,101,102]];
const row={plan,key:'test'};
const get=async(now,costBps=0)=>(await readTradeWatchStatuses([row],async()=>({source:'Kraken',series}),undefined,
  {now:()=>now,costBps})).get(row.key);
const pending=await get(at+301);
assert.equal(tradeWatchBucket(pending),'pending');
assert.match(standardWatchReference(plan,pending,options),/100/);
assert.doesNotMatch(standardWatchReference(plan,pending,options),/TP|SL/);
const result=await get(at+601);
const decision=chartEntryStatus({plan,read:result,matching:true,hasBars:true,view:'bars',state:'ready',online:true,follow:true,feedReady:true,cost:0});
assert.deepEqual(result.levels,decision.levels);
assert.deepEqual(result.levels,{entry:102,stop:95,target:112,supported:false});
assert.equal(standardWatchReference(plan,result,options),chartEntryLine(decision,plan,options));
assert.equal(watchRefreshAt(plan,result),at+1020);
assert.equal(canRetainWatchReading(row,result,0,at+1019),true);
assert.equal(canRetainWatchReading(row,result,0,at+1020),false);
assert.equal(canRetainWatchReading(row,result,400,at+601),false);
assert.equal(canRetainWatchReading(row,{...result,marketClosed:true},0,at+601),false);
assert.equal(canRetainWatchReading(row,{...result,feedStale:true},0,at+601),false);
assert.equal(canRetainWatchReading(row,{...result,latestCloseAt:at+602},0,at+601),false);
assert.equal(canRetainWatchReading(row,pending,0,at+301),false);
for(const denied of [await get(at+601,400),await get(at+1020),{...result,fresh:false}]){
  assert.notEqual(tradeWatchBucket(denied),'confirmed');
  assert.equal(standardWatchReference(plan,denied,options),'');
}
for(const reason of ['risk','finished','window','reverted','gap','offline','feed','no-scenario','source-mismatch','ambiguous','paused','checking','history']){
  assert.equal(chartLevelDisplay('standard',{reason,levels:null},null,plan).trigger,null,reason);
}
for(const reason of ['waiting','retested'])assert.equal(chartLevelDisplay('standard',{reason,levels:null},null,plan).trigger,100);
const raw=[['levels',100],['levels',112],['liquidity',92]];
assert.deepEqual(chartAnalysisMarks(raw),[['liquidity',92]]);
assert.deepEqual(chartAnalysisMarks(raw,true),raw);

const adaptive={adaptive:true,levels:result.levels,latestCloseAt:at+600,costBps:0,
  observation:{kind:'observed',trial:'active',expiry:at+800,confirmationTime:at+300}};
assert.equal(watchRefreshAt(plan,adaptive),at+800,'reschedule using exact adaptive expiry');
const old=currentWatchResult({...row,displayMode:'adaptive'},adaptive,0,at+800);
assert.equal(old.observation.reason,'window');
assert.equal(old.levels,null);
assert.notEqual(old.feedStale,true,'confirmation expiry is not a data issue');
assert.equal(currentWatchResult({...row,displayMode:'adaptive'},adaptive,10,at+700).observation.kind,'cost-changed');
console.log('Scenario continuity: chart/Watch price parity, historical isolation, fresh waiting, exact expiry and stale/cost gates.');

// Pending references, unlike historical outcomes, must be demoted at the feed deadline.
for(const status of ['waiting','retested']){
  const observed={status,fresh:true,latestCloseAt:at+300,checkedAt:at+301};
  const boundary=watchRefreshAt(plan,observed);
  assert.equal(tradeWatchBucket(currentWatchResult(row,observed,0,boundary-1)),'pending');
  const stale=currentWatchResult(row,observed,0,boundary);
  assert.equal(tradeWatchBucket(stale),'review');
  assert.equal(stale.feedStale,true);
  assert.equal(standardWatchReference(plan,stale,options),'');
}
const retestLine=standardWatchReference({...plan,mode:'pullback'},{status:'retested',fresh:true},options);
assert.match(retestLine,/Geri test kapanmış mumda görüldü.*100 üzerinde/);
assert.doesNotMatch(retestLine,/TP|SL/);
