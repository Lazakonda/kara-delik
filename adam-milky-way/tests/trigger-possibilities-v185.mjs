import assert from 'node:assert/strict';
import {scenarioTriggerDisplay,scenarioTriggerGuides} from '../src/scenario-trigger-display.js';
import {chartLevelDisplay} from '../src/chart-level-display.js';
const t=1800000000;
for(const direction of [1,-1]){
 const plan={direction,interval:'5',source:'Kraken',mode:'breakout',closedAt:t,horizon:6,
    entry:100,stop:100-direction*2,target:100+direction*5,minClearance:.2};
 const options={plan,now:t+1,cost:10};
 const decision={kind:'standard',trigger:plan.entry,reason:'waiting'};
 const read=scenarioTriggerDisplay({...options,decision});
 assert.deepEqual(read.bracket,{floor:100+direction*.2,stop:plan.stop,target:plan.target,clearance:.2});
 assert.equal(read.levels,null);
 assert.deepEqual(scenarioTriggerGuides(read).map(x=>x.kind),['trigger']);
 assert.equal(scenarioTriggerDisplay({...options,cost:3000,decision}).bracket,null);
 assert.equal(scenarioTriggerDisplay({...options,now:t+1800,decision}),null);
 for(const reason of ['offline','feed','paused','history','gap','risk','window','no-scenario'])
   assert.equal(scenarioTriggerDisplay({...options,decision:{...decision,reason}}),null);
 const adjusted={entry:100+direction*.3,stop:100-direction*2.2,target:100+direction*5.2};
 const adaptive=chartLevelDisplay('adaptive',{reason:'waiting'},{kind:'observed',trial:'waiting',trigger:adjusted.entry,pendingCostFit:true,pendingBracket:adjusted},plan);
 assert.equal(scenarioTriggerDisplay({...options,decision:adaptive}).bracket.target,adjusted.target);
 assert.equal(scenarioTriggerDisplay({...options,decision:{...adaptive,pendingBracket:undefined}}).bracket,null);
 assert.equal(scenarioTriggerDisplay({...options,decision:chartLevelDisplay('adaptive',{reason:'waiting'},{kind:'no-context'},plan)}),null);
 const approved={entry:100+direction*.4,target:plan.target,stop:plan.stop};
 const confirmed=scenarioTriggerDisplay({...options,validUntil:t+100,decision:{...decision,reason:'technical',levels:approved}});
 assert.deepEqual(confirmed.levels,approved);
 assert(!Object.hasOwn(confirmed,'bracket'));
}
console.log('Conditional bracket isolated from real lines; both directions, adaptive scope, freshness, expiry and modeled costs.');

// A touched open candle preserves the closed-candle retest state.
const plan={direction:1,interval:'5',source:'Kraken',mode:'pullback',closedAt:t,horizon:6,entry:100,stop:98,target:105};
const openCandle=[t,101,102,99,101];
const {pendingScenarioStep}=await import('../src/scenario-plan-view.js');
for(const reason of ['waiting','retested']){
 const model=scenarioTriggerDisplay({plan,now:t+1,openCandle,decision:{kind:'standard',trigger:100,reason}});
 assert.equal(model.stage,'touched');
 assert.equal(model.pendingStatus,reason);
 assert.equal(model.levels,null);
 assert.match(pendingScenarioStep({mode:model.mode,direction:model.direction,status:model.pendingStatus,touched:true}),/not confirmation/);
 assert.match(pendingScenarioStep({mode:model.mode,direction:model.direction,status:model.pendingStatus,touched:true}),
   reason==='waiting'?/retest must be observed on a closed candle/:/Retest confirmed.*separate directional close/);
}
