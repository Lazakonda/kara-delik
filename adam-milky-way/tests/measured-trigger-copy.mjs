import assert from 'node:assert/strict';
import {closedScenarioTrigger,scenarioRuleVersion} from '../src/market.js';
import {measuredPatterns} from '../src/scenario-structures.js';
import {chartEntryLine,pendingEntryExplanation} from '../src/chart-entry-status.js';
import {scenarioTriggerDisplay} from '../src/scenario-trigger-display.js';
import {pendingScenarioStep} from '../src/scenario-plan-view.js';

const tr=(_,s)=>s, opt={phrase:tr,price:x=>x.toFixed(2)}, closedAt=1800000000;
for(const interval of ['5','60','240'])for(const direction of [1,-1]){
  const step=+interval*60;
  const plan={entry:100,stop:100-direction*5,target:100+direction*15,direction,
    interval,source:'Kraken',closedAt,horizon:12,mode:'breakout',pattern:Object.keys(measuredPatterns)[0],
    ruleVersion:scenarioRuleVersion,minBody:.375,minClearance:.625};
  const bar=(t,o,c)=>[t,o,Math.max(o,c)+.1,Math.min(o,c)-.1,c];
  for(const values of [[100,100+direction*.5],[100+direction*.5,100+direction*.75]]){
    assert.equal(closedScenarioTrigger(plan,[bar(closedAt,...values)],{cadence:step,anchorTime:closedAt-step}).status,'waiting');
  }
  assert.equal(closedScenarioTrigger(plan,[bar(closedAt,100+direction*.25,100+direction*.625)],
    {cadence:step,anchorTime:closedAt-step}).status,'active');
  const decision={kind:'standard',reason:'waiting',trigger:100,levels:null};
  const model=scenarioTriggerDisplay({plan,decision,now:closedAt});
  assert.equal(model?.stage,'waiting');
  const copies=[chartEntryLine(decision,plan,opt),pendingEntryExplanation(plan,{observed:0,checkedAt:closedAt},'waiting',opt),
    pendingScenarioStep({...model,status:model.pendingStatus},tr)];
  for(const copy of copies){
    assert.match(copy,/0,625/,'the same minimum clearance used by the evaluator must be explained');
    assert.match(copy,/0,375/,'the same minimum body size used by the evaluator must be explained');
    assert.doesNotMatch(copy,/Entry|TP|SL/);
  }
  assert.match(chartEntryLine({reason:'retested'},{...plan,mode:'pullback'},opt),/Geri test.*0,625/);
  assert.doesNotMatch(chartEntryLine(decision,{...plan,pattern:undefined,minClearance:0},opt),/0,625|0,375/);
  assert.doesNotMatch(chartEntryLine({reason:'offline'},plan,opt),/0,625|0,375/);
}
console.log('Measured scenarios expose the actual minimum body and clearance in both directions and all supported chart intervals.');
