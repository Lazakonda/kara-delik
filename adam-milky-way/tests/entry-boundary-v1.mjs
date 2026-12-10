import assert from 'node:assert/strict';
import {test} from 'node:test';
import {confirmedChartDecision} from '../src/confirmed-chart-levels.js';
import {freezeTradePlan,pinnedTradeView} from '../src/trade-follow.js';
const at=1800010000,step=300;
const scope={symbol:'BTC/USD',source:'Kraken',interval:'5',state:'ready'};
const fixture=(direction,type='breakout')=>{
 const plan=freezeTradePlan(scope.symbol,'5',{mode:type,direction,closedAt:at,entry:100,stop:100-direction*4,target:100+direction*12,source:scope.source});
 const bar=direction>0?[at,99,102,98,101]:[at,101,102,98,99];
 return {plan,read:pinnedTradeView(plan,scope,[bar],{now:at+step+1})};
};
for (const side of [1,-1]){
 test((side===1?'long':'short')+' boundary is strictly more conservative with costs',()=>{
  const {plan,read}=fixture(side);
  const free=confirmedChartDecision(plan,read,null,0);
  const paid=confirmedChartDecision(plan,read,null,25);
  assert.equal(free.levels.entry,100+side);
  assert.equal(free.levels.target,plan.target);
  assert.equal(free.levels.stop,plan.stop);
  assert(Math.abs(free.execution.limit-(100+4*side))<1e-9);
  assert(side*(free.execution.limit-paid.execution.limit)>0);
  assert(paid.execution.ratio<free.execution.ratio);
  const limit=paid.execution.limit;
  assert(confirmedChartDecision(plan,{...read,lastClose:limit},null,25).levels);
  assert.equal(confirmedChartDecision(plan,{...read,lastClose:limit+side*.001},null,25).reason,'risk');
 });
 test((side===1?'long':'short')+' worse close lowers remaining ratio without moving confirmed entry',()=>{
  const {plan,read}=fixture(side);
  const early=confirmedChartDecision(plan,read,null,20);
  const late=confirmedChartDecision(plan,{...read,lastClose:100+2*side},null,20);
  assert.equal(late.levels.entry,early.levels.entry);
  assert.equal(late.execution.reference,100+2*side);
  assert(late.execution.ratio<early.execution.ratio);
 });
}
test('no execution figures on wick-only, reverted or completed scenarios',()=>{
 const {plan,read}=fixture(1);
 for(const override of [{status:'waiting'},{lastClose:99.9},{status:'target'},{fresh:false}]){
   const out=confirmedChartDecision(plan,{...read,...override},null,20);
   assert.equal(out.levels,null);assert.equal(out.execution,undefined);
 }
});
