import assert from 'node:assert/strict';
import {chartEntryStatus,chartTriggerLabel,selectRecentChartPlan} from '../src/chart-entry-status.js';
import {scanChartDestination,refreshScanResult} from '../src/trade-desk.js';
import {freezeTradePlan,pinnedTradeView} from '../src/trade-follow.js';

const anchor=1800000000;
for(const interval of [5,60,240]){
 for(const direction of [1,-1]){
  const step=interval*60,scope={symbol:'TEST/USD',source:'Kraken',interval,state:'ready',view:'bars'};
  const frozen=freezeTradePlan(scope.symbol,interval,{source:scope.source,closedAt:anchor,
    mode:'breakout',entry:100,stop:100-direction*4,target:100+direction*12,direction});
  const confirming=direction===1?[anchor,99,102,98,101]:[anchor,101,102,98,99];
  const read=pinnedTradeView(frozen,scope,[confirming],{now:anchor+step+1});
  const input={plan:frozen,read,cost:0,matching:true,hasBars:true,view:'bars',state:'ready',online:true,follow:true,feedReady:true};
  const decision=chartEntryStatus(input);
  assert.equal(decision.levels.entry,100+direction);
  assert.equal(chartEntryStatus({...input,follow:false}).reason,'paused');
  assert.equal(chartEntryStatus({...input,offset:1}).reason,'history');
  assert.equal(chartEntryStatus({...input,cost:400}).reason,'risk');
  for(const reason of ['waiting','retested','gap','ambiguous','source-mismatch']){
   const denied=chartEntryStatus({...input,read:{...read,status:reason}});
   assert.equal(denied.reason,reason);
   assert.equal(denied.levels,null);
  }
  const newer={symbol:scope.symbol,interval:String(interval),source:scope.source,kind:'scenario',
    mode:'pullback',closedAt:anchor+step,entry:100+2*direction};
  const row={...newer,confirmation:{plan:frozen,levels:decision.levels,cost:0,expiresAt:anchor+step+121}};
  assert.deepEqual(scanChartDestination(row),{mode:'breakout',plan:frozen},'default chart preserves the confirmed plan');
  assert.equal(scanChartDestination(row,row,{preferConfirmation:false}).plan.mode,'pullback',
    'Opening the visible pending card must not silently switch to the confirmed breakout card');
  assert.equal(scanChartDestination(row,row,{preferConfirmation:false}).plan.entry,newer.entry);
  const alternative={mode:direction>0?'range-up':'range-down',entry:newer.entry};
  assert.equal(scanChartDestination(row,alternative).plan.mode,alternative.mode);
  assert.equal(scanChartDestination(row,alternative).plan.closedAt,newer.closedAt);
  const stale=refreshScanResult(row,{now:newer.closedAt+step+120,online:true,cost:0});
  assert.equal(scanChartDestination(stale).plan,null,'stale scan cannot pass any frozen scenario');
  const changed=refreshScanResult(row,{now:anchor+step+1,online:true,cost:30});
  assert.equal(scanChartDestination(changed).plan.mode,newer.mode,'changed cost cannot carry old approved fields');
 }
}
assert.equal(chartTriggerLabel('waiting',(_,tr)=>tr),'Tetik · teyit bekleniyor');
assert.equal(chartTriggerLabel('risk',(_,tr)=>tr),'Tetik · güncel giriş yok');
assert.equal(chartTriggerLabel('finished',(_,tr)=>tr),'Geçmiş tetik');
console.log('Entry handoff: same approved plan survives chart opening across 5m/1h/4h and both directions; stale, paused, risk and unconfirmed states remain blocked.');

const confirmed={mode:'breakout'};
assert.equal(selectRecentChartPlan([{plan:confirmed}],'pullback',true),null,'a prior confirmed mode cannot leak into the selected mode');
assert.equal(selectRecentChartPlan([{plan:confirmed}],'pullback',false),confirmed);
assert.equal(selectRecentChartPlan([{plan:confirmed}],'breakout',true),confirmed);
