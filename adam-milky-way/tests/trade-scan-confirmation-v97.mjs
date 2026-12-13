import assert from 'node:assert/strict';
import { scenarioFor } from '../src/market.js';
import { scanTradeDesk, classifyScanResults } from '../src/trade-desk.js';
import { recentScanConfirmation, readScanConfirmation, resolveScanConfirmation } from '../src/trade-scan-confirmation.js';
import { selectScenarioEvidence } from '../src/scenario-selection.js';

const step=300,t=1700000000;
const wave=[100,101,102,103,104,105,106,107,108,109,109,108];
const base=Array.from({length:24},(_,i)=>{const p=wave[i%12];return [t+i*step,p,p+.5,p-.5,p];});
const model=scenarioFor(base,'range-up');
assert(model.setup);
const at=t+24*step,price=model.entry+.03;
const bar=[at,model.entry-.03,price+.03,model.entry-.04,price];
const ready={source:'Kraken',series:[...base,bar]};
const options={symbol:'TEST/USD',interval:'5',scanModes:['range-up','range-down'],horizon:12,now:at+step+5};
const formed=recentScanConfirmation(ready,options);
assert.equal(formed.matches[0].plan.closedAt,at);
assert.equal(formed.matches[0].plan.entry,model.entry);
assert.equal(formed.matches[0].read.triggerPrice,price);
assert.equal(recentScanConfirmation(ready,{...options,now:at+step-1}),null,'latest still forming');
assert.equal(recentScanConfirmation(ready,{...options,now:at+3*step}),null,'old');
assert.equal(recentScanConfirmation({...ready,source:'CSV'},options),null,'wrong source');
assert.equal(recentScanConfirmation({source:'biquote',series:ready.series,providerState:{kind:'closed',checkedAt:options.now*1000}},options),null);
assert.equal(recentScanConfirmation({...ready,series:[...base,[...bar.slice(0,4),model.entry-.01]]},options),null,'wick only');
assert.equal(recentScanConfirmation({...ready,series:ready.series.filter((_,i)=>i!==10)},options),null,'missing bar');
assert.equal(recentScanConfirmation({...ready,series:[...ready.series,[at+step,price,model.target+.1,price-.01,model.target]]},{...options,now:at+2*step+5}),null,'already reached target');
const studies=Array.from({length:260},(_,i)=>{
  const forward=Array.from({length:12},(_,j)=>j===0?bar:[at+j*step, j===1?price:model.target,model.target+.02,price-.02,model.target]);
  return [...base,...forward].map(([s,...row])=>[s-(260-i)*100*step,...row]);
}).flat();
const study=async(plan,candidates)=>{
  const report=selectScenarioEvidence(studies,candidates,{verified:true,symbol:plan.symbol,source:plan.source,
    interval:plan.interval,horizon:plan.horizon,cutoff:plan.closedAt,costBps:0});
  return {report,cost:0};
};
assert.equal((await readScanConfirmation(ready,options,study)).status,'eligible','independent actual backtest');
assert.equal((await readScanConfirmation(ready,options,async()=>null)).status,'unproven');
assert.equal((await readScanConfirmation(ready,options,async()=>{throw Error('network');})).status,'unproven');
assert.equal((await readScanConfirmation(ready,options,async(...args)=>{const r=await study(...args);return {...r,cost:30};})).status,'unproven');
const validRows=await scanTradeDesk('fast',['TEST/USD'],async()=>ready,undefined,{now:()=>options.now,study});
assert.equal(classifyScanResults(validRows).candidates[0].confirmation.status,'eligible');
assert.equal((await scanTradeDesk('fast',['TEST/USD'],async()=>ready,undefined,{now:()=>options.now,study:async()=>null}))[0].confirmation.status,'unproven');
console.log('v97 scan: causal recent confirmation, actual independent evidence, stale/finished/gap/partial-data veto, and explicit unproven fallback passed.');

// A good historical sample cannot override too little reward on the actual
// confirmed price after the configured spread, fees and slippage.
const withCost=await readScanConfirmation(ready,options,async plan=>{
  const key=plan.mode+':'+plan.direction;
  return {cost:110,report:{state:'selected',selectedKey:key,source:plan.source,symbol:plan.symbol,
    interval:Number(plan.interval),cutoff:plan.closedAt,costBps:110,rows:[{...plan,key,eligible:true,
      later:{rate:.97,lastClose:plan.closedAt,meanNet:1.3,interval95:[.94,.99]}}]}};
});
assert.equal(withCost.status,'unproven');
assert.equal(withCost.reason,'risk');

// Synthetic two-match setup exercises the resolver independently of which
// modes the live generator currently emits together. Both matches start
// valid; an older trigger expires while a newer one remains usable.
const later=formed.matches[0];
assert.equal(later.expiresAt,at+step*2,'next candle boundary caps this match');
const earlier={
  ...later,
  plan:{...later.plan,mode:'breakout',closedAt:at-step},
  read:{...later.read,triggerTime:at-step,observed:2},
  confirmedAt:at,
  expiresAt:at+step+120,
};
const combined={...formed,matches:[earlier,later]};
let clock=options.now;
const timed={...options,clock:()=>clock,costBps:0};
const waited=await resolveScanConfirmation(combined,ready.series,timed,async(plan)=>{
  assert.equal(plan,earlier.plan,'the older match is current at the start');
  clock=earlier.expiresAt;
  return null;
});
assert.equal(waited.plan,later.plan,'expiry during study must not hide the still-valid match');
assert.equal(waited.expiresAt,later.expiresAt,'the returned candidate owns its deadline');
assert(waited.levels);
const startedLate=await resolveScanConfirmation(combined,ready.series,timed,async(plan)=>{
  assert.equal(plan,later.plan,'an expired match must not kick off a study');
  return null;
});
assert.equal(startedLate.plan,later.plan);
clock=later.expiresAt;
assert.equal(await resolveScanConfirmation(combined,ready.series,timed,()=>assert.fail('all expired')),null);

// Let the fetch finish after an edit, as it would in another UI view.
// A frozen scan always hands the original modeled cost to its studies.
let release;let amount=0;
const held=new Promise(done=>{release=done;});
const snapshot=scanTradeDesk('fast',['TEST/USD'],()=>held,undefined,{now:()=>options.now,costBps:amount,
 study:async(plan,choices,series,signal,settings)=>{
   assert.equal(amount,12);
   assert.equal(settings.costBps,0);
   assert(Object.isFrozen(settings));
   return study(plan,choices);
 }});
amount=12;release(ready);
const [startedAtZero]=await snapshot;
assert.equal(startedAtZero.confirmation.status,'eligible');
assert.equal(startedAtZero.confirmation.cost,0);
const mismatch=await readScanConfirmation(ready,{...options,costBps:0},async(...args)=>{
 const evidence=await study(...args);
 return {...evidence,cost:12};
});
assert.equal(mismatch.status,'unproven','a mismatched study cannot support the configured snapshot');
assert.equal(mismatch.cost,0);
console.log('Pending scan studies use the initial cost; a returned mismatched historical study never upgrades confirmation.');
