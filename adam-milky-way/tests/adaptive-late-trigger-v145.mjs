import assert from 'node:assert/strict';
import {inspectAdaptiveLiveSearch} from '../src/adaptive-live-search.js';
import {adaptiveObservation} from '../src/adaptive-observer.js';
import {pinnedTradeView} from '../src/trade-follow.js';
import {readAdaptiveScan} from '../src/trade-desk.js';

const start=1700002800,step=300,t=start+307*step,anchor=start+302*step;
const original=Array.from({length:282},(_,i)=>{
  const price=100+i*.03;return [start+i*step,price-.02,price+.42,price-.58,price];
});
let seed=463175608, p=original.at(-1)[4];
const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
for(let i=282;i<320;i++){
  const open=p;p+=(random()-.4)*.85;
  original.push([start+i*step,open,Math.max(open,p)+.03+random()*.24,Math.min(open,p)-.03-random()*.24,p]);
}
const scope={symbol:'BTC/USD',interval:'5',source:'Kraken',view:'bars',state:'ready'};
const config={now:t,cost:4,horizon:12,mode:'breakout',explicit:true};
const choose=(bars,overrides={},context=scope)=>inspectAdaptiveLiveSearch(bars,context,{...config,...overrides});
const fixed={omit:p=>p.closedAt!==anchor};
const actual=choose(original);
assert.equal(actual.plan.closedAt,anchor,'the fifth close can confirm the original anchor');
const plan=actual.plan;
const baseline=pinnedTradeView(plan,scope,original,{now:t});
const r=adaptiveObservation(plan,scope,original,{...config,baseline});
assert.equal(r.trial,'active');
assert.equal(r.confirmationTime,t-step,'the candle that just closed supplies the confirmation');
assert.equal(r.levels.supported,false);
assert.deepEqual(readAdaptiveScan(original,scope,{...config,modes:['breakout']}).observation.levels,r.levels);
assert.deepEqual(choose(original.slice(0,307)),actual,'future/open bars cannot change the anchor');
assert.equal(choose(original,{...fixed,now:t-1}).plan,null,'no display before confirmation close');
assert.equal(choose(original.filter(([at])=>at!==anchor+step),fixed).plan,null,'no inferred confirmation across a gap');
assert.equal(choose(original,{...fixed,cost:3000}).plan,null,'cost gate still applies');
assert.equal(choose(original,{...fixed,now:anchor+12*step,incumbent:plan}).plan,null,'a past-horizon anchor is not revived');
assert.equal(choose(original,{...fixed,horizon:99}).kind,'unavailable');
assert.equal(choose(original,{...fixed},{...scope,feedPaused:true}).kind,'unavailable');
console.log('Late adaptive confirmation: real rule, fifth bar, original anchor, scan parity, closed/gap/cost/expiry guards.');
