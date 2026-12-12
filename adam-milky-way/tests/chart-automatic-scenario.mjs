import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {standardPendingChartPlan,retainStandardChartPlan,retainAdaptiveChartPlan} from '../src/chart-automatic-scenario.js';
import {pinnedTradeView} from '../src/trade-follow.js';
import {confirmedChartDecision} from '../src/confirmed-chart-levels.js';
import {adaptiveReferenceDisplay} from '../src/chart-level-display.js';
const t=1800000000;
const wave=[100,101,102,103,104,105,106,107,108,109,109,108];
const make=(step,d)=>Array.from({length:24},(_,i)=>{
 const q=d===1?wave[i%12]:220-wave[i%12];return [t-(24-i)*step,q,q+.5,q-.5,q];
});
const ctx=(interval='5')=>({symbol:'TEST/USD',source:'Kraken',interval,view:'bars',state:'ready'});
for(const interval of ['5','60','240'])for(const d of [1,-1]){
 const step=Number(interval)*60,mode=d===1?'range-up':'range-down', bars=make(step,d),scope=ctx(interval);
 const options={mode,now:t+3,horizon:12,cost:0};
 const plan=standardPendingChartPlan(bars,scope,options);
 assert(plan);
 const x=plan.entry, wick=[t,x-.05*d,x+.06,x-.06,x-.02*d],confirm=[t+step,x-.03*d,x+.08,x-.08,x+.03*d];
 const after=[...bars,wick],close=[...after,confirm];
 const openRead=pinnedTradeView(plan,scope,after,{now:t+step+1});
 assert.equal(openRead.status,'waiting');
 assert.equal(retainStandardChartPlan(plan,after,scope,{...options,now:t+step+1}),true,
   'keep the original threshold when a wick touches without a confirming close');
 const final=confirmedChartDecision(plan,pinnedTradeView(plan,scope,close,{now:t+step*2+1}),null,0);
 assert.equal(final.levels?.entry,confirm[4]);
 assert.equal(retainStandardChartPlan(plan,close,scope,{...options,now:t+step*2+1}),true);
 const corrected=bars.map(row=>[row[0],...row.slice(1).map(v=>v+1)]);
 assert.equal(retainStandardChartPlan(plan,corrected,scope,options),false,'price correction invalidates the original threshold');
 assert.equal(retainStandardChartPlan(plan,bars,{...scope,source:'biquote'},options),false);
 for(const gate of [{replay:true},{panned:true},{feedPaused:true},{state:'loading'},{source:'CSV'},{interval:'1'}]){
   assert.equal(standardPendingChartPlan(bars,{...scope,...gate},options),null);
   assert.equal(retainStandardChartPlan(plan,bars,{...scope,...gate},options),false);
 }
 assert.equal(standardPendingChartPlan(bars,scope,{...options,omit:()=>true}),null);
 assert.equal(standardPendingChartPlan(bars,scope,{...options,cost:3000}),null);
 assert.equal(retainStandardChartPlan(plan,after,scope,{...options,cost:3000,now:t+step+1}),false);
 assert.equal(retainStandardChartPlan(plan,bars,scope,{...options,now:t+step+121}),false);
 assert.equal(standardPendingChartPlan(bars.filter((_,i)=>i!==15),scope,options),null);
}
assert.equal(retainAdaptiveChartPlan({kind:'observed',trial:'waiting',trigger:100,pendingCostFit:true}),true);
assert.equal(retainAdaptiveChartPlan({kind:'observed',trial:'retested',trigger:100,pendingCostFit:false}),false);
assert.equal(retainAdaptiveChartPlan({kind:'regime-mismatch',trial:'waiting',trigger:100,pendingCostFit:true}),false);
assert.equal(adaptiveReferenceDisplay({kind:'observed',trial:'waiting',trigger:100,pendingCostFit:false}).trigger,null);

// Exercise the actual chart wiring: automatic approval path, no adaptive fallback,
// no overwriting user pins, and same anchor retained across a short outage.
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const source=app.slice(app.indexOf('function automaticChartReady()'),app.indexOf('function currentChartCandidates()'));
const scope=ctx();
let now=t+1, config='standard',ready='ready',offline=false,lookup=0;
const bars=make(300,1);
const state={view:'bars',chartOffset:0,replayEnd:null,state:'ready',tracked:null,autoFollow:true,feedWarning:false,
  navigator:{get onLine(){return !offline;}},liveCandidateContext:()=>({kind:ready}),Date:{now:()=>now*1000},
  historicalSettings:()=>({horizon:12,total:0}),currentSymbol:()=>['TEST/USD'],loadedInterval:'5',source:'Kraken',
  explicitChartModeScope:'',chartModeScope:()=> 'TEST/USD|5',setupMode:()=> 'range-up',currentChartLevelMode:()=>config,
  autoPin:false,frozenAutoMode:'',frozenTradePlan:null,dismissedConfirmation:'',adaptiveSearchKind:null,adaptiveCoverage:null,frozenReport:null,bars,
  frozenKey:p=>p?[p.symbol,p.closedAt,p.mode].join('|'):'',
  adaptiveContextInput:x=>x,pinnedTradeView,adaptiveObservation:()=>({kind:'no-context'}),retainAdaptiveChartPlan,
  inspectAdaptiveLiveSearch:()=>({kind:'no-context',plan:null}),requestAdaptiveHourly:()=>lookup++,
  recentScanConfirmation:()=>null,selectRecentChartPlan:()=>null,setupLabels:{'range-up':[]},
  standardPendingChartPlan,retainStandardChartPlan};
vm.createContext(state);vm.runInContext(source+';syncRecentChartPlan()',state);
const first=state.frozenTradePlan;
assert(first);
offline=true;ready='offline';vm.runInContext('syncRecentChartPlan()',state);
assert.equal(state.frozenTradePlan,first,'a feed dropout hides layers without changing the underlying model');
offline=false;ready='ready';vm.runInContext('syncRecentChartPlan()',state);
assert.equal(state.frozenTradePlan,first);
state.autoPin=false;config='adaptive';vm.runInContext('syncRecentChartPlan()',state);
assert.equal(state.frozenTradePlan,first,'manual pins are not overwritten');
state.autoPin=true;vm.runInContext('syncRecentChartPlan()',state);
assert.equal(state.frozenTradePlan,null);
assert.equal(lookup,1);
assert.equal(state.adaptiveSearchKind,'no-context');
console.log('Automatic chart: 5m/1h/4h both directions, no relabel after wick, correct confirmation, source/revision/cost guards, manual pins, no adaptive fallback.');
