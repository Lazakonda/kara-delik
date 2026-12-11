import assert from 'node:assert/strict';
import {findAdaptiveLiveSetup,inspectAdaptiveLiveSearch,rankFreshAdaptiveCandidates} from '../src/adaptive-live-search.js';
import {adaptiveObservation} from '../src/adaptive-observer.js';
import {refreshScanResult,scanResultStage} from '../src/trade-desk.js';
import {pinnedTradeView} from '../src/trade-follow.js';

const row=(confirmationTime,remainingRatio,closedAt=300,priority=0,trial='active',levels={})=>
  ({plan:{closedAt},priority,trial:{trial,levels,confirmationTime,remainingRatio}});
const original=row(900,1.3,300);
const better=row(900,1.5,600,1);
const newer=row(1200,1.1,900,2);
assert.equal(rankFreshAdaptiveCandidates([original,better,newer])[0],newer);
assert.equal(rankFreshAdaptiveCandidates([original,better])[0],better);
const oldButSame=row(900,1.5,300,0);
assert.equal(rankFreshAdaptiveCandidates([oldButSame,better])[0],better);
const preference=row(900,1.5,600,0);
assert.equal(rankFreshAdaptiveCandidates([better,preference])[0],preference);
assert.deepEqual(rankFreshAdaptiveCandidates([
  row(1200,.9),row(1200,Infinity),row(null,2),row(1200,2,300,0,'managed'),
  row(1200,2,300,0,'active',null),
]),[]);

const start=1700002800,step=300;
const series=Array.from({length:282},(_,i)=>{
  const p=100+i*.03;return [start+i*step,p-.02,p+.42,p-.58,p];
});
let seed=463175608;
const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
let p=series.at(-1)[4];
for(let i=282;i<320;i++){
  const open=p;p+=(random()-.4)*.85;
  series.push([start+i*step,open,Math.max(open,p)+.03+random()*.24,Math.min(open,p)-.03-random()*.24,p]);
}
const scope={symbol:'BTC/USD',interval:'5',source:'Kraken',view:'bars',state:'ready'};
const options={now:start+314*step+1,cost:4,horizon:12,mode:'breakout'};
const pick=(bars,opts=options)=>findAdaptiveLiveSetup(bars,scope,opts);
const read=(plan,bars)=>adaptiveObservation(plan,scope,bars,{now:options.now,cost:options.cost,
  baseline:pinnedTradeView(plan,scope,bars,{now:options.now})});
const winner=pick(series);
assert.equal(winner.closedAt,1700096400);
const runnerUp=pick(series,{...options,omit:p=>p.closedAt!==1700096100});
assert.equal(runnerUp.closedAt,1700096100);
const measured=read(winner,series),legacy=read(runnerUp,series);
assert.equal(measured.confirmationTime,legacy.confirmationTime);
assert(measured.remainingRatio>legacy.remainingRatio,'both confirmed on the same candle; choose more room after costs, not first anchor');
assert.deepEqual(pick(series.slice(0,314)),winner,'future and still-open candles cannot change the result');
assert.deepEqual(pick(series.map(b=>b[0]<start+314*step?b:[b[0],999,1000,900,991])),winner);
assert.equal(read(winner,series).trial,'active');
const mirror=series.map(([t,o,h,l,c])=>[t,220-o,220-l,220-h,220-c]);
const short=pick(mirror,{...options,cost:0});
assert.equal(short.direction,-1);
assert.equal(short.closedAt,winner.closedAt);
const broken=series.filter((_,i)=>i!==100);
assert.equal(inspectAdaptiveLiveSearch(broken,scope,options).kind,'no-context');
assert.equal(pick(series,{...options,cost:3000})?.closedAt===winner.closedAt,false);
console.log('Adaptive selection: fresher confirmation first, then net reward-to-risk; same-candle competition, short symmetry, cost and no future-data leak.');

// Drive the real search loop through a regime boundary. The individual
// classification is covered with closed OHLC by scenario-regime-v127.
const {readFileSync}=await import('node:fs');
const {default:vm}=await import('node:vm');
const {scenarioExecutionMath}=await import('../src/scenario-execution-math.js');
const {closedWindow}=await import('../src/closed-window.js');
const {contextualScenario}=await import('../src/scenario-regime.js');
const {freezeTradePlan,matchingTradePlan}=await import('../src/trade-follow.js');
const searchSource=readFileSync(new URL('../src/adaptive-live-search.js',import.meta.url),'utf8')
  .replace(/^import .*\n/gm,'').replace(/^export /gm,'');
const latestAt=start+314*step;
const oldRegime={kind:'trend',dir:1};
let lastMode={kind:'trend',dir:1};
let evaluated=0;
const context=vm.createContext({scope,options,series,closedWindow,contextualScenario,freezeTradePlan,matchingTradePlan,
  inspectLiveAdaptiveRegime:(_,__,anchor)=>anchor===latestAt?
    {kind:lastMode?'ready':'no-context',regime:lastMode}:{kind:'ready',regime:oldRegime},
  scenarioFor:()=>({setup:true,mode:'breakout',direction:1,entry:110,stop:109,target:114}),
  adaptResearchLevels:model=>model,pinnedTradeView:()=>({}),scenarioExecutionMath,
  adaptiveObservation:plan=>{evaluated++;
    return plan.closedAt===latestAt?{trial:'waiting'}:{trial:'active',levels:{},confirmationTime:latestAt-step,remainingRatio:1.5};
  }});
vm.runInContext(searchSource,context);
const suggested=()=>vm.runInContext('inspectAdaptiveLiveSearch(series,scope,{...options,explicit:true})',context);
assert.equal(suggested().plan.closedAt,latestAt-step);
for(const mode of [{kind:'trend',dir:-1},{kind:'range',dir:0},{kind:'transition',dir:0},null]){
  lastMode=mode;evaluated=0;
  assert.equal(suggested().plan,null,'a fresh chart suggestion cannot re-use the previous regime blindly');
  assert.equal(evaluated,0);
}
lastMode=oldRegime;
const incumbent={...winner,closedAt:latestAt-6*step};
context.incumbent=incumbent;
const withIncumbent=()=>vm.runInContext(
  "inspectAdaptiveLiveSearch(series,scope,{...options,explicit:true,incumbent,omit:p=>p.closedAt!==incumbent.closedAt})",context);
assert.equal(withIncumbent().plan.closedAt,incumbent.closedAt);
lastMode={kind:'trend',dir:-1};
assert.equal(withIncumbent().plan,null);

const later=options.now+step;
const expanded=series.slice(0,314), last=expanded.at(-1)[4];
expanded.push([options.now-1,last,last+.0001,last-.0001,last]);
const observe=now=>adaptiveObservation(winner,scope,expanded,{now,cost:options.cost,
  baseline:pinnedTradeView(winner,scope,expanded,{now})});
const activeRead=observe(later);
assert(activeRead.levels&&!activeRead.levels.management);
assert.equal(activeRead.expiry,1700097420);
const scan={...scope,closedAt:later-1,kind:'scenario',adaptiveRead:activeRead,adaptivePlan:winner};
assert.equal(scanResultStage(refreshScanResult(scan,{now:activeRead.expiry-1})),'technical');
const expired=refreshScanResult(scan,{now:activeRead.expiry});
assert.equal(observe(activeRead.expiry).levels,null);
assert.equal(expired.adaptiveRead.levels,null);
assert.equal(scanResultStage(expired),'blocked');
assert(activeRead.levels,'refresh leaves original result immutable');
