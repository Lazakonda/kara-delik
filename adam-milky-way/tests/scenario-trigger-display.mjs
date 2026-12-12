import assert from 'node:assert/strict';
import {scenarioTriggerDisplay,scenarioTriggerGuides} from '../src/scenario-trigger-display.js';
import {followFrozenTrade,freezeTradePlan} from '../src/trade-follow.js';
import {chartEntryStatus} from '../src/chart-entry-status.js';
import {chartLevelDisplay} from '../src/chart-level-display.js';

const b=1800000000;
for(const interval of ['5','60','240']){
 const step=Number(interval)*60;
 for(const direction of [1,-1]){
  const plan=freezeTradePlan('TEST/USD',interval,{source:'Kraken',mode:'breakout',direction,closedAt:b,
    entry:100,stop:100-direction*4,target:100+direction*12},12);
  const wick=[b,100-direction*.4,101,99,100-direction*.1];
  const confirm=[b+step,100-direction*.4,101.1,98.9,100+direction*.6];
  const base={plan,matching:true,hasBars:true,view:'bars',isReplay:false,offset:0,state:'ready',online:true,follow:true,feedReady:true,cost:2};
  const now=b+step*.5;
  const read0=followFrozenTrade(plan,[wick],{now});
  assert.equal(read0.status,'waiting');
  const noDecision=chartLevelDisplay('standard',chartEntryStatus({...base,read:read0}),null,plan);
  const touch=scenarioTriggerDisplay({plan,decision:noDecision,openCandle:wick,now});
  assert.equal(touch.stage,'touched');
  assert.equal(touch.levels,null);
  assert.deepEqual(scenarioTriggerGuides(touch).map(x=>x.kind),['trigger']);
  const read1=followFrozenTrade(plan,[wick],{now:b+step});
  assert.equal(read1.status,'waiting','a closed wick with no directional close is not confirmation');
  const at=b+step*2+1;
  const read=followFrozenTrade(plan,[wick,confirm],{now:at});
  assert.equal(read.status,'active');
  const yes=chartLevelDisplay('standard',chartEntryStatus({...base,read:{...read,fresh:true,
    checkedAt:at,lastClose:confirm[4]}}),null,plan);
  assert(yes.levels);
  const levels=scenarioTriggerDisplay({plan,decision:yes,validUntil:at+10,now:at});
  assert.equal(levels.stage,'confirmed');
  assert.equal(levels.trigger,100);
  assert.equal(levels.levels.entry,100+direction*.6);
  assert.notEqual(levels.levels.entry,levels.trigger);
  assert.deepEqual(scenarioTriggerGuides(levels).map(x=>x.kind),['entry','stop','target','trigger']);
  assert.equal(scenarioTriggerDisplay({plan,decision:yes,validUntil:at+10,now:at+10}),null);
  assert.equal(scenarioTriggerDisplay({plan,decision:{kind:'standard',reason:'risk',trigger:null,levels:null},now:at}),null);
  const outdated=scenarioTriggerDisplay({plan,decision:noDecision,openCandle:wick,now:b+step});
  assert.equal(outdated.stage,'waiting','an old wick is not called a newly touched open candle');
  const adaptive=scenarioTriggerDisplay({plan,decision:{kind:'adaptive',reason:'observed',trial:'active',levels:yes.levels},
    adaptiveTrigger:99.9,validUntil:at+10,now:at});
  assert.equal(adaptive.trigger,99.9);
  const halted=scenarioTriggerDisplay({plan,decision:{kind:'adaptive',reason:'observed',trial:'waiting',trigger:100,decisionReason:'window'},now:at});
  assert.equal(halted,null);
 }
}
console.log('Trigger vs entry: long and short 5m/1h/4h, open wick, closed wick, verified close, adaptive trigger and expiry.');
