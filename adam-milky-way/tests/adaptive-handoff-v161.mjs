import assert from 'node:assert/strict';
import {readAdaptiveScan,refreshScanResult,scanResultStage,scanShortlist} from '../src/trade-desk.js';
import {adaptiveObservation} from '../src/adaptive-observer.js';
import {pinnedTradeView} from '../src/trade-follow.js';
import {adaptiveReferenceDisplay,chartLevelDisplay,adaptiveDisplayMessage} from '../src/chart-level-display.js';

const start=1700002800,step=300,now=start+314*step+1;
const series=Array.from({length:282},(_,i)=>{const p=100+i*.03;return [start+i*step,p-.02,p+.42,p-.58,p];});
let seed=463175608,p=series.at(-1)[4];
const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
for(let i=282;i<314;i++){
  const open=p;p+=(random()-.4)*.85;
  series.push([start+i*step,open,Math.max(open,p)+.03+random()*.24,Math.min(open,p)-.03-random()*.24,p]);
}
const context={symbol:'BTC/USD',interval:'5',source:'Kraken',view:'bars',state:'ready'};
const opts={now,cost:4,horizon:12,modes:['breakout','pullback']};
const scan=readAdaptiveScan(series,context,opts),plan=scan.plan;
const observe=(bars=series,at=now,latestContext)=>adaptiveObservation(plan,context,bars,
  {now:at,cost:4,baseline:pinnedTradeView(plan,context,bars,{now:at}),latestContext});
assert(scan.observation.levels);
assert.deepEqual(adaptiveReferenceDisplay(scan.observation),chartLevelDisplay('adaptive',{reason:'waiting'},observe(),plan));
for(const regime of [{kind:'trend',dir:-plan.direction},{kind:'transition'},{kind:'range'}]){
  const outcome=observe(series,now,{regime});
  const display=adaptiveReferenceDisplay(outcome);
  assert.equal(display.trigger,null);assert.equal(display.levels,null);
  assert.equal(display.reason,regime.kind==='transition'?'transition':'regime-mismatch');
  assert.doesNotMatch(adaptiveDisplayMessage(display,{phrase:(_,tr)=>tr,price:String}),/\bTP\b|\bSL\b/);
}
const missing=observe(series,now,{regime:null,coverage:{issue:'conflict'}});
assert.equal(missing.kind,'no-context');
assert.equal(missing.coverage.issue,'conflict');
const target=scan.observation.levels.target;
const targetTouch=[now-1,p,Math.max(target+.01,p),p-.0001,Math.max(p,target)];
assert.equal(observe([...series,targetTouch],now+step,{regime:{kind:'trend',dir:-plan.direction}}).modelTouch.kind,'target');
const row={...context,kind:'scenario',adaptivePlan:plan,adaptiveRead:scan.observation,closedAt:now-1+step};
const expired=refreshScanResult(row,{now:scan.observation.expiry});
assert.equal(scanResultStage(expired),'blocked');
assert.deepEqual(scanShortlist([expired]),[]);
const old=adaptiveReferenceDisplay(expired.adaptiveRead);
assert.equal(old.trigger,null);assert.equal(old.levels,null);
assert.match(adaptiveDisplayMessage(old,{phrase:(_,tr)=>tr,price:String}),/teyit süresi doldu/);
const pending=adaptiveReferenceDisplay({kind:'observed',trial:'retested',trigger:100});
assert.equal(pending.trigger,100);assert.equal(pending.levels,null);
console.log('Adaptive handoff: same-day parity, changed context and expiry suppress entry levels, previous model outcomes retained.');
