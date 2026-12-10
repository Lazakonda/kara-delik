import assert from 'node:assert/strict';
import { confirmedChartLevels as levels } from '../src/confirmed-chart-levels.js';
import { freezeTradePlan, pinnedTradeView } from '../src/trade-follow.js';

const at=1800010000,step=300;
const scope={symbol:'BTC/USD',source:'Kraken',interval:'5',state:'ready'};
const plan=freezeTradePlan(scope.symbol,'5',{mode:'breakout',direction:1,closedAt:at,
  entry:100,stop:96,target:111,source:scope.source});
const test=(bars,now,override={})=>pinnedTradeView(plan,{...scope,...override},bars,{now});
const wick=[at,99,103,98,99.9], trigger=[at,99,102,98,101];
assert.equal(levels(plan,test([wick],at+step+1)),null,'wick only');
assert.equal(levels(plan,test([trigger],at+step-1)),null,'open candle');
const active=test([trigger],at+step+1);
assert.deepEqual(levels(plan,active),{entry:101,stop:96,target:111,supported:false});
assert.equal(levels(plan,test([trigger],at+step+1,{panned:true})),null);
assert.equal(levels(plan,test([trigger],at+step+1,{source:'biquote'})),null);
assert.equal(levels(plan,test([trigger],at+step+1,{feedPaused:true})),null);
assert.equal(levels(plan,test([trigger],at+3600)),null);
for(const modifications of [{feedStale:true},{marketClosed:true},{offline:true},{observed:0},
  {lastClose:100},{lastClose:108},{lastClose:111},{triggerTime:at-1},{triggerPrice:100}]){
  assert.equal(levels(plan,{...active,...modifications}),null,JSON.stringify(modifications));
}
assert.equal(levels(plan,test([trigger,[at+2*step,101,102,100,101]],at+3*step)),null,'gap');
assert.equal(levels(plan,test([trigger,[at+step,101,112,100,110]],at+2*step)),null,'target already seen');
assert.equal(levels(plan,test([trigger,[at+step,101,102,95,100]],at+2*step)),null,'stop already seen');
assert.equal(levels(plan,active,undefined,1000),null,'cost spoils risk/reward');
const key='breakout:1';
const report={state:'selected',selectedKey:key,symbol:plan.symbol,source:plan.source,interval:5,
  cutoff:plan.closedAt,costBps:0,rows:[{...plan,key,eligible:true,later:{
     rate:.87,lastClose:plan.closedAt,meanNet:1.2,interval95:[.78,.94]}}]};
assert.equal(levels(plan,active,report).supported,true);
assert.equal(levels(plan,active,{...report,source:'biquote'}).supported,false,'never promote unmatched evidence');
const short=freezeTradePlan('BTC/USD','5',{...plan,direction:-1,entry:100,stop:104,target:89});
const down=pinnedTradeView(short,scope,[[at,101,102,97,99]],{now:at+step+1});
assert.deepEqual(levels(short,down),{entry:99,stop:104,target:89,supported:false});
console.log('v98: close-only long/short entry+TP+SL, technical vs historical proof, no stale or late-chase levels.');
