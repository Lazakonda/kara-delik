import assert from 'node:assert/strict';
import {assessTradeCandidate,scanTradeDesk,scanTradeDeskFresh,refreshScanResult,scanAuditSnapshot,scanPreviousDiagnosis} from '../src/trade-desk.js';
const t=1800000000, tr=(_en,text)=>text;
let now=t+400;
const base={symbol:'COPPERUSDT',interval:'5',kind:'adaptive-context',contextIssue:'timeout',
  closedAt:t,source:'biquote',scanSettings:{horizon:12,levelMode:'adaptive'},
  scanCheck:{at:now*1000,state:'adaptive-context',reason:'context',issue:'timeout'},
  candles:[[99]],adaptivePlan:{entry:1,stop:2,target:3}};
const item=(row,at)=>scanAuditSnapshot([row],{style:'fast',now:at*1000}).items[0];
const original=item(base,now);
assert.equal(original.issue,'timeout');
assert.equal(scanPreviousDiagnosis(base,tr),'');
for(const [settings,state] of [[{now:t+420},'scan-expired'],[{now,online:false},'offline'],
  [{now,horizon:24},'scan-settings-changed']]){
  const current=refreshScanResult(base,settings), record=item(current,settings.now);
  assert.equal(record.state,state);assert.equal(record.issue,null);
  assert.deepEqual(record.firstCheck,original.firstCheck);
  assert.deepEqual(record.latestRecordedCheck,original.latestRecordedCheck);
  assert.doesNotMatch(JSON.stringify(record),/"entry"|"stop"|"target"|"candles"/);
  assert.equal(current.adaptivePlan,undefined);
}
assert.equal(scanPreviousDiagnosis(refreshScanResult(base,{now:t+420}),tr),
  'Son kontrolde: Üst zaman dilimi zaman aşımı · Şimdi: Tarama yenilenmeli');
const closed={kind:'closed',checkedAt:(t+410)*1000};
const rateError=new Error('HTTP 429');
const failed=await scanTradeDesk('fast',['XAU/USD','EUR/USD','GBP/USD'],
  async (symbol)=>{if(symbol==='XAU/USD')throw rateError;throw new DOMException('fixture','TimeoutError');},undefined,
  {now:()=>now,pace:0,allMarkets:true,sourceFor:()=> 'biquote',retryTransient:false});
const limit=failed.find(r=>r.symbol==='XAU/USD'),deferred=failed.find(r=>r.symbol==='GBP/USD');
assert.equal(limit.issue,'limited');
assert.equal(item(limit,now+20).firstCheck.checkedAt,new Date(now*1000).toISOString());
assert.equal(deferred.issue,'limit-deferred');
assert.equal(item(deferred,now+20).latestRecordedCheck,null);
const timedOut=failed.find(r=>r.symbol==='EUR/USD');
assert.equal(item(timedOut,now+20).latestRecordedCheck.issue,'timeout');
assert.equal(item({symbol:'BTC/USD',kind:'unavailable',issue:'cancelled'},now+20).firstCheck,null);

now=t+10;
let sessionCalls=0;
const result=await scanTradeDeskFresh('fast',['XAU/USD','BTC/USD','ETH/USD'],
 async symbol=>{
   if(symbol==='ETH/USD')now=t+430;
   return {source:symbol==='XAU/USD'?'biquote':'Kraken',
     series:Array.from({length:26},(_,i)=>[t-26*300+i*300,100,101,99,100])};
 },undefined,{now:()=>now,pace:0,allMarkets:true,retryTransient:false,
   sourceFor:s=>s==='XAU/USD'?'biquote':'Kraken',
   sessionLookup:()=>async()=>++sessionCalls>1?closed:null});
const xau=item(result.find(r=>r.symbol==='XAU/USD'),now+10);
assert.equal(xau.state,'closed');
assert.equal(xau.firstCheck.state,'none');
assert.equal(xau.firstCheck.checkedAt,new Date((t+10)*1000).toISOString());
assert.equal(xau.latestRecordedCheck.checkedAt,new Date((t+430)*1000).toISOString());
assert.equal(xau.latestRecordedCheck.state,'closed');
console.log('Scan diagnostics retain original and updated UTC observations separately from current state, without prices or fabricated checks.');

const bar=j=>[t-j*300,100,101,99,100];
const gapFixture=Array.from({length:30},(_,i)=>30-i).filter(j=>![29,9,7,6].includes(j)).map(bar);
const gap=assessTradeCandidate({symbol:'GBP/JPY',source:'biquote',series:gapFixture},'fast',t+2,{evaluate:false});
assert.equal(gap.kind,'gap');
const iso=n=>new Date(n*1000).toISOString();
assert.deepEqual(item({...gap,interval:'5',symbol:'GBP/JPY'},t+2).closedWindow.missingCloseTimes,
  [9,7,6].map(j=>iso(t-(j-1)*300)),'export only missing closes inside the last 24 time slots');
const short=assessTradeCandidate({symbol:'GBP/JPY',source:'biquote',series:[bar(5),bar(4),bar(1)]},'fast',t+2,{evaluate:false});
assert.deepEqual(item({...short,interval:'5',symbol:'GBP/JPY'},t+2).closedWindow.missingCloseTimes,
  [3,2].map(j=>iso(t-(j-1)*300)),'do not infer missing slots before the first observed candle');
const irregular=assessTradeCandidate({source:'biquote',series:[bar(6),bar(5),[t-3*300+17,100,101,99,100],bar(1)]},'fast',t+2,{evaluate:false});
assert.equal(item({...irregular,interval:'5',symbol:'GBP/JPY'},t+2).closedWindow.missingCloseTimes,undefined);

// On an automatic repeat a healthy window may replace the failing one.
// Keep the exact original candle timings in the diagnostic, not raw quotes.
const [broken]=await scanTradeDesk('fast',['GBP/JPY'],async()=>({source:'biquote',series:gapFixture}),
  undefined,{now:()=>t+2,pace:0,allMarkets:true,sourceFor:()=> 'biquote'});
const [healthy]=await scanTradeDesk('fast',['GBP/JPY'],async()=>({source:'biquote',
  series:Array.from({length:30},(_,i)=>bar(29-i))}),
  undefined,{now:()=>t+302,pace:0,allMarkets:true,sourceFor:()=> 'biquote'});
const recovered=item({...healthy,firstScanCheck:broken.scanCheck},t+302);
assert.equal(recovered.state,'none');
assert.equal(recovered.closedWindow.consecutiveCount,24);
assert.equal(recovered.firstCheck.state,'gap');
assert.equal(recovered.firstCheck.lastCandleClose,iso(t));
assert.equal(recovered.firstCheck.intervalMinutes,5);
assert.equal(recovered.firstCheck.source,'biquote');
assert.deepEqual(recovered.firstCheck.closedWindow.missingCloseTimes,[9,7,6].map(j=>iso(t-(j-1)*300)));
assert.equal(recovered.latestRecordedCheck.closedWindow,undefined);
assert.doesNotMatch(JSON.stringify(recovered),/"(?:candles|series|entry|stop|target|open|high|low|close)"\s*:/);

// The count across 24 observed candles can cover more than 24 clock slots.
// Match the production gold sample: 20 current consecutive closes, 12
// historical missing slots, only 4 inside the latest 24 clock slots.
const goldSeries=[...Array.from({length:4},(_,i)=>bar(36-i)),...Array.from({length:20},(_,i)=>bar(20-i))];
const [gold]=await scanTradeDesk('fast',['XAU/USD'],async()=>({source:'biquote',series:goldSeries}),
  undefined,{now:()=>t+150,pace:0,allMarkets:true,sourceFor:()=> 'biquote'});
for(const window of [item(gold,t+150).closedWindow,item(gold,t+150).firstCheck.closedWindow]){
  assert.equal(window.missing,12);
  assert.equal(window.missingCloseTimes.length,4);
  assert.equal(window.missingOutsideRecentWindow,8);
}
assert.equal(item({...irregular,interval:'5',symbol:'GBP/JPY'},t+2).closedWindow.missingOutsideRecentWindow,undefined);
assert.equal(item({...short,interval:'5',symbol:'GBP/JPY'},t+2).closedWindow.missingOutsideRecentWindow,undefined);
