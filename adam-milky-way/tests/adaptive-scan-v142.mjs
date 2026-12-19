import assert from 'node:assert/strict';
import {scanTradeDesk,scanTradeDeskFresh,scanAuditSnapshot,adamScanSymbolStatus,readAdaptiveScan,refreshScanResult,scanResultStage,tradeProfiles} from '../src/trade-desk.js';
import {inspectAdaptiveLiveSearch} from '../src/adaptive-live-search.js';
import {adaptiveObservation} from '../src/adaptive-observer.js';
import {pinnedTradeView} from '../src/trade-follow.js';
const start=1700002800,step=300;
const series=Array.from({length:282},(_,i)=>{
  const p=100+i*.03;return [start+i*step,p-.02,p+.42,p-.58,p];
});
let seed=463175608;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
let p=series.at(-1)[4];
for(let i=282;i<320;i++){
  const open=p;p+=(random()-.4)*.85;
  series.push([start+i*step,open,Math.max(open,p)+.03+random()*.24,Math.min(open,p)-.03-random()*.24,p]);
}
const scope={symbol:'BTC/USD',interval:'5',source:'Kraken',view:'bars',state:'ready'};
const options={now:start+314*step+1,cost:4,horizon:12,mode:'breakout'};

const bars=series.slice(0,314);
const scan=async (load,changes={})=>(await scanTradeDesk('fast',[scope.symbol],load,undefined,{
  ...options,now:()=>options.now,levelMode:'adaptive',costBps:4,study:()=>{throw Error('standard evidence must not run');},...changes
}))[0];
const row=await scan(async()=>({series:bars,source:scope.source}));
assert.equal(row.kind,'scenario');
assert.equal(scanResultStage(row),'technical');
assert.equal(row.confirmation,undefined,'adaptive technical levels cannot inherit standard evidence');
const chart=inspectAdaptiveLiveSearch(bars,scope,{...options,allowedModes:tradeProfiles.fast.modes});
assert.deepEqual(row.adaptivePlan,chart.plan);
const chartObservation=adaptiveObservation(row.adaptivePlan,scope,bars,{...options,baseline:pinnedTradeView(row.adaptivePlan,scope,bars,options)});
assert.deepEqual(row.adaptiveRead.levels,chartObservation.levels);
assert.notEqual(row.adaptiveRead.levels.entry,row.adaptivePlan.entry,'chart receives the original, not adjusted plan');
assert.equal(refreshScanResult(row,{now:options.now,online:false}).adaptivePlan,undefined);
assert.equal(refreshScanResult(row,{now:options.now,cost:5}).kind,'scan-cost-changed');
assert.equal(refreshScanResult(row,{now:row.closedAt+420,cost:4}).kind,'scan-expired');
const gap=await scan(async()=>({series:bars.filter((_,i)=>i!==100),source:scope.source}));
assert.equal(gap.kind,'adaptive-context');
assert.equal(gap.adaptiveRead,undefined);
const waiting=readAdaptiveScan(series.slice(0,288),scope,{now:start+288*step+2,horizon:12,cost:0,modes:['breakout']});
assert.equal(waiting.observation.trial,'waiting');
assert.equal(waiting.observation.levels,null);
const blocked=readAdaptiveScan(series.slice(0,288),scope,{now:start+288*step+2,horizon:12,cost:3000,modes:['breakout']});
assert.equal(blocked.kind,'cost-impossible');
const calls=[];
const full=Array.from({length:294},(_,i)=>{const p=100+i*.03;return [start+(i-288)*step,p-.02,p+.42,p-.58,p];});
const hourly=Array.from({length:24},(_,i)=>{
  const b=full.slice(i*12,(i+1)*12);
  return [b[0][0],b[0][1],Math.max(...b.map(r=>r[2])),Math.min(...b.map(r=>r[3])),b.at(-1)[4]];
});
const euro=async (source)=> (await scanTradeDesk('fast',['EUR/USD'],async (symbol,interval)=>{
  calls.push([symbol,interval]);
  return interval==='60'?{series:hourly,source}:{series:full.slice(-288),source:'biquote'};
},undefined,{now:()=>start+1802,costBps:0,levelMode:'adaptive'}))[0];
assert.equal((await euro('biquote')).adaptiveRead.contextSource,'native-hourly');
assert.deepEqual(calls.splice(0),[['EUR/USD','5'],['EUR/USD','60']]);
assert.equal((await euro('Kraken')).kind,'adaptive-context');
const silverCalls=[];
const silver=(await scanTradeDesk('fast',['XAG/USD'],async(symbol,interval)=>{
  silverCalls.push([symbol,interval]);return {series:full.slice(-288),source:'biquote'};
},undefined,{now:()=>start+1802,costBps:0,levelMode:'adaptive'}))[0];
assert.equal(silver.kind,'adaptive-context');
assert.equal(silver.contextIssue,'native-hourly-not-configured');
assert.equal(silver.closedAt,full.at(-1)[0]+step);
assert.deepEqual(silverCalls,[['XAG/USD','5']],'missing route must not be logged as a provider request');
assert.equal(adamScanSymbolStatus([silver],['XAG/USD'])[0].contextDetail,'not-configured');
console.log('Adaptive scan/chart parity: original anchor, same adjusted levels, missing context, source verification, stale/cost/offline guards and no false evidence.');

// While the second market's 5m read is pending, its sibling may get 429.
// Keep the completed base window, but do not add an optional hourly request.
for(const peersShareProvider of [true,false]){
  const calls=[];
  let releaseBase;
  const initialLimit=new Promise(resolve=>{releaseBase=resolve;});
  const results=await scanTradeDesk('fast',['XAUUSD','EUR/USD'],async(symbol,interval)=>{
    calls.push([symbol,interval]);
    if(symbol==='XAUUSD')throw new Error('HTTP 429');
    if(interval==='5'){
      await initialLimit;
      return {series:full.slice(-288),source:'biquote'};
    }
    return {series:hourly,source:'biquote'};
  },undefined,{
    now:()=>start+1802,costBps:0,levelMode:'adaptive',
    onRow:row=>{if(row.symbol==='XAUUSD')releaseBase();},
    sourceFor:symbol=>symbol==='EUR/USD'||peersShareProvider?'biquote':'Kraken'
  });
  assert.equal(results.find(row=>row.symbol==='XAUUSD').issue,'limited');
  const euro=results.find(row=>row.symbol==='EUR/USD');
  assert.equal(calls.some(([symbol,interval])=>symbol==='EUR/USD'&&interval==='60'),!peersShareProvider);
  if(peersShareProvider){
    assert.equal(euro.kind,'adaptive-context');
    assert.equal(euro.contextIssue,'context-limit-deferred');
    assert.equal(euro.closedAt,full.at(-1)[0]+step);
    assert.equal(euro.scanCheck.issue,'context-limit-deferred');
    assert.equal(euro.adaptiveRead,undefined);
  }else assert.equal(euro.adaptiveRead.contextSource,'native-hourly');
}

// Only the optional hourly request was refused. Keep the actual base
// window and preserve the provider hold for the rest of the same batch.
const contextLimitAt=(start+3602)*1000;
const directCalls=[];
const direct=await scanTradeDesk('fast',['EUR/USD','XAUUSD','USD/JPY','BTC/USD'],async(symbol,interval)=>{
  directCalls.push([symbol,interval]);
  if(symbol==='EUR/USD'&&interval==='60')throw Object.assign(new Error('HTTP 429'),{retryAfterAt:contextLimitAt});
  if(symbol==='XAUUSD')return new Promise(resolve=>setTimeout(()=>resolve({series:full.slice(-288),source:'biquote'}),20));
  if(symbol==='BTC/USD')return {series:full,source:'Kraken'};
  return {series:full.slice(-288),source:'biquote'};
},undefined,{
  now:()=>start+1802,levelMode:'adaptive',costBps:0,pace:0,allMarkets:true,
  sourceFor:symbol=>symbol==='BTC/USD'?'Kraken':'biquote'
});
const refused=direct.find(row=>row.symbol==='EUR/USD');
assert.equal(refused.issue,'limited');
assert.equal(refused.closedAt,full.at(-1)[0]+step,'hourly refusal must preserve the completed 5m close');
assert.equal(refused.kind,'adaptive-context');
assert.equal(refused.limitStage,'context');
assert.equal(refused.retryAfterAt,contextLimitAt);
assert.equal(refused.adaptiveRead,undefined);
assert.equal(direct.find(row=>row.symbol==='USD/JPY').issue,'limit-deferred');
assert.ok(!directCalls.some(([symbol])=>symbol==='USD/JPY'));
assert.ok(directCalls.some(([symbol])=>symbol==='BTC/USD'));
const audit=scanAuditSnapshot(direct,{style:'fast',now:(start+1802)*1000});
assert.equal(audit.coverage.checked,3);
assert.equal(audit.coverage.pending,1);
const euroAudit=audit.items.find(row=>row.symbol==='EUR/USD');
assert.equal(euroAudit.reason,'context');
assert.equal(euroAudit.closedWindow.closedCount,24);
assert.deepEqual(euroAudit.latestRecordedCheck.rateLimit,{stage:'context',retryAfter:new Date(contextLimitAt).toISOString()});

// An optional finish refresh that gets only a new base candle must
// keep it as evidence, not count it as successful analysis.
let finishNow=start+1802;
const releaseAt=(start+5402)*1000;
const renewed=[],hourlyRequests=[],cooldowns=[];
let resumePeer;
const peerWaiting=new Promise(resolve=>{resumePeer=resolve;});
const shifted=[...full,[full.at(-1)[0]+step,109,110,108,109]].slice(-288);
const finalRows=await scanTradeDeskFresh('fast',['EUR/USD','XAU/USD','BTC/USD'],async (symbol,interval)=>{
  if(symbol==='BTC/USD'){
    finishNow+=430;
    return {series:shifted,source:'Kraken'};
  }
  const finish=finishNow>start+1802;
  if(interval==='60'){
    hourlyRequests.push([symbol,finish]);
    if(finish)throw Object.assign(new Error('HTTP 429'),{retryAfterAt:releaseAt});
    return {series:hourly,source:'biquote'};
  }
  if(finish&&symbol==='XAU/USD')await peerWaiting;
  return {series:finish?shifted:full.slice(-288),source:'biquote'};
},undefined,{now:()=>finishNow,levelMode:'adaptive',costBps:0,pace:0,allMarkets:true,
  sourceFor:symbol=>symbol==='BTC/USD'?'Kraken':'biquote',
  onRefreshRow:row=>renewed.push(row.symbol),onFinishSessionLimit:at=>cooldowns.push(at),
  onRow:row=>{if(row.symbol==='EUR/USD'&&row.finishRefreshIssue==='limited')resumePeer();}
});
assert.deepEqual(hourlyRequests,[['EUR/USD',false],['XAU/USD',false],['EUR/USD',true]]);
assert.deepEqual(cooldowns,[releaseAt]);
assert.deepEqual(renewed,[]);
const finishedAudit=scanAuditSnapshot(finalRows.map(row=>refreshScanResult(row,{now:finishNow})),{now:finishNow*1000});
for(const [symbol,issue] of [['EUR/USD','limited'],['XAU/USD','context-limit-deferred']]){
  const item=finishedAudit.items.find(row=>row.symbol===symbol);
  assert.equal(item.state,'scan-expired');
  assert.equal(item.finishRefreshIssue,issue);
  assert.equal(item.lastCandleClose,new Date((start+1800)*1000).toISOString());
  assert.equal(item.finishRefreshCheck.lastCandleClose,new Date((start+2100)*1000).toISOString());
  assert.equal(item.finishRefreshCheck.closedWindow.consecutiveCount,24);
  assert.equal(item.finishRefreshCheck.rateLimit?.stage,issue==='limited'?'context':undefined);
}

const gapRow={symbol:'EUR/USD',source:'biquote',kind:'adaptive-context',interval:'5',
 adaptiveCoverage:{issue:'gaps',hours:23,required:24}};
const overlapRow={symbol:'XAU/USD',source:'biquote',kind:'adaptive-context',interval:'60',
 adaptiveCoverage:{issue:'overlap',interval:'240',matches:17,required:18}};
for(const [x,e] of [[gapRow,{interval:'H1',observed:23,required:24}],[overlapRow,{interval:'H4',observed:17,required:18}]]){
 assert.deepEqual(adamScanSymbolStatus([x],[x.symbol])[0].contextEvidence,e);
 assert.deepEqual(scanAuditSnapshot([x],{style:'fast',now:options.now*1000}).items[0].contextEvidence,e);
}
for(const x of [{...gapRow,issue:'limited',limitStage:'context'},{...gapRow,interval:'240'},
 {...gapRow,adaptiveCoverage:{...gapRow.adaptiveCoverage,hours:24}},
 {...overlapRow,adaptiveCoverage:{...overlapRow.adaptiveCoverage,interval:'60'}}
])assert.equal(scanAuditSnapshot([x],{style:'fast',now:options.now*1000}).items[0].contextEvidence,undefined);
