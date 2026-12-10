import assert from 'node:assert/strict';
import test from 'node:test';
import { allowsConditionalLevels } from '../src/scenario-selection.js';
import { closedScenarioTrigger, scenarioRuleVersion } from '../src/market.js';

const plan={symbol:'TEST/USD',source:'Kraken',interval:'5',closedAt:1800000000,horizon:6,
  mode:'breakout',direction:1,entry:100,stop:95,target:112,ruleVersion:scenarioRuleVersion};
const later={rate:.90,meanNet:.80,interval95:[.80,.95],denominator:60,lastClose:plan.closedAt};
const row={...plan,key:'breakout:1',eligible:true,later};
const report={state:'selected',selectedKey:row.key,rows:[row],symbol:plan.symbol,source:plan.source,
  interval:Number(plan.interval),cutoff:plan.closedAt,costBps:5};
const wick=[plan.closedAt,99,106,98,99.5];
const confirmed=[plan.closedAt,99,104,98,102];
const seen=closedScenarioTrigger(plan,[confirmed],{cadence:300,anchorTime:plan.closedAt-300});
const reading={...seen,fresh:true,checkedAt:plan.closedAt+305,observed:1};
const gate=(p=plan,r=reading,e=report)=>allowsConditionalLevels(e,p,r);
const testCases=[
  ['genuine fresh later close opens the gate',true,()=>gate()],
  ['missing anchor blocks reused report',false,()=>gate({...plan,closedAt:undefined})],
  ['report cutoff after anchor blocks lookahead',false,()=>gate(plan,reading,{...report,cutoff:plan.closedAt+300})],
  ['missing horizon blocks unbounded evidence',false,()=>gate({...plan,horizon:undefined})],
  ['horizon mismatch blocks reused evidence',false,()=>gate({...plan,horizon:12})],
  ['confirmation outside frozen horizon is rejected',false,()=>gate(plan,{...reading,triggerTime:plan.closedAt+1800,checkedAt:plan.closedAt+2100})],
  ['in-window but unobserved confirmation is rejected',false,()=>gate(plan,{...reading,triggerTime:plan.closedAt+300,checkedAt:plan.closedAt+605})],
  ['missing observed count cannot authenticate confirmation',false,()=>gate(plan,{...reading,observed:undefined})],
  ['active label after window close is rejected even with sparse recent evidence',false,()=>gate(plan,{...reading,checkedAt:plan.closedAt+1800})],
  ['active label after all observed bars is rejected',false,()=>gate(plan,{...reading,observed:6,checkedAt:plan.closedAt+1800})],
  ['historical/panned view vetoes inconsistent fresh flag',false,()=>gate(plan,{...reading,viewingHistory:true})],
  ['stale provider data cannot reveal levels',false,()=>gate(plan,{...reading,feedStale:true})],
  ['paused provider data cannot reveal levels',false,()=>gate(plan,{...reading,feedPaused:true})],
  ['offline state cannot reveal levels',false,()=>gate(plan,{...reading,offline:true})],
  ['closed market cannot reveal levels',false,()=>gate(plan,{...reading,marketClosed:true})],
  ['missing plan source fails closed',false,()=>gate({...plan,source:undefined})],
  ['different chart symbol cannot reuse report',false,()=>gate({...plan,symbol:'OTHER/USD'})],
  ['different broker cannot reuse report',false,()=>gate({...plan,broker:'other'})],
  ['different cadence cannot reuse report',false,()=>gate({...plan,interval:'60'})],
  ['old rule cannot reuse new evidence',false,()=>gate({...plan,ruleVersion:'adam-rules-1'})],
  ['contaminated holdout after anchor cannot reveal levels',false,()=>gate(plan,reading,{...report,rows:[{...row,later:{...later,lastClose:plan.closedAt+300}}]})],
  ['unfinished confirmation is rejected',false,()=>gate(plan,{...reading,checkedAt:plan.closedAt+299})],
  ['wick-only move does not enter the gate',false,()=>gate(plan,{...reading,...closedScenarioTrigger(plan,[wick])})],
  ['retest alone does not enter the gate',false,()=>gate(plan,{...reading,status:'retested'})],
  ['fresh near-target close cannot clear cost-adjusted lower bound',false,()=>gate(plan,{...reading,triggerPrice:111.99})],
];
assert.equal(testCases.length,25);
for(const [label,expected,only] of testCases)test(label,()=>assert.equal(only(),expected));
