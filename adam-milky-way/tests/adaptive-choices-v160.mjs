import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {inspectAdaptiveLiveSearch,rankAdaptiveWaiting} from '../src/adaptive-live-search.js';
import {chartLevelDisplay,adaptiveDisplayMessage} from '../src/chart-level-display.js';
import {scanTradeDesk,scanResultStage,scanShortlist} from '../src/trade-desk.js';
import {closedWindow} from '../src/closed-window.js';
const start=Math.floor(1700002800/14400)*14400, step=3600;
const bars=Array.from({length:96},(_,i)=>{
  const p=100+(Math.floor(i/4)%2)*.4;return [start+i*step,p,p+.9,p-.8,p];
});
const now=start+96*step;
const scope={symbol:'BTC/USD',interval:'60',source:'Kraken',view:'bars',state:'ready'};
const opts={now,cost:0,horizon:12,mode:'breakout',allowedModes:['breakout','pullback']};
const range=inspectAdaptiveLiveSearch(bars,scope,opts);
assert.deepEqual(range,{kind:'no-match',plan:null,diagnosis:'range-style'});
const row=(await scanTradeDesk('intraday',[scope.symbol],async()=>({source:'Kraken',series:bars}),undefined,
  {now:()=>now,levelMode:'adaptive',costBps:0}))[0];
assert.equal(row.adaptiveReason,'no-match','1h scan now checks both range sides but rejects a narrow band');
assert.equal(scanResultStage(row),'none');
assert.deepEqual(scanShortlist([row]),[]);
const gap=bars.filter((_,i)=>i!==91);
assert.equal(inspectAdaptiveLiveSearch(gap,scope,opts).diagnosis,'candle-gap');
assert.deepEqual(inspectAdaptiveLiveSearch([...bars,[now,100,125,75,120]],scope,opts),range);
const display=chartLevelDisplay('adaptive',{reason:'no-scenario'},null,null,range.diagnosis);
assert.equal(display.trigger,null);
assert.equal(display.levels,null);
assert.match(adaptiveDisplayMessage(display,{phrase:(_,tr)=>tr,price:String}),/yatay.*yalnız trend/);
assert.equal(chartLevelDisplay('standard',{reason:'no-scenario'},null,null,'range-style').reason,'no-scenario');
assert.equal(chartLevelDisplay('adaptive',{reason:'offline'},null,null,'range-style').reason,'offline');
const waiting=(id,distance,ceiling)=>({plan:{id,closedAt:300},distance,ceiling,priority:0});
assert.deepEqual(rankAdaptiveWaiting([waiting('a',3,4),waiting('b',1,2),waiting('c',1,3)]).map(x=>x.plan.id),['c','b','a']);

const source=readFileSync(new URL('../src/adaptive-live-search.js',import.meta.url),'utf8').replace(/^import .*\n/gm,'').replace(/^export /gm,'');
const ctx=vm.createContext({scope,opts,bars,closedWindow,latestKind:'trend',phase:'waiting',examined:0,
  inspectLiveAdaptiveRegime:()=>({regime:{kind:ctx.latestKind,dir:1}}),matchingTradePlan:()=>false,
  contextualScenario:()=> 'matches',
  scenarioFor:(_bars,mode)=>({setup:true,mode,direction:1,entry:mode==='pullback'?100.1:101,stop:99,target:105,atr:1}),
  adaptResearchLevels:model=>model,freezeTradePlan:(_s,_i,plan)=>plan,pinnedTradeView:()=>({}),
  adaptiveObservation:()=>{ctx.examined++;return ctx.phase==='risk'?{trial:'active',reason:'risk'}:{trial:'waiting'};},
  scenarioExecutionMath:()=>({risk:1,reward:2})});
vm.runInContext(source,ctx);
const pick=()=>vm.runInContext('inspectAdaptiveLiveSearch(bars,scope,opts)',ctx);
assert.equal(pick().plan.mode,'pullback','current distance wins over the scenario menu order');
ctx.phase='risk';assert.equal(pick().diagnosis,'confirmation-risk');
ctx.latestKind='transition';ctx.examined=0;assert.equal(pick().diagnosis,'transition');assert.equal(ctx.examined,0);
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const inspect=app.slice(app.indexOf('function inspectCurrentScenario('),app.indexOf('let imageHandoff='));
assert(inspect.indexOf("currentChartLevelMode()==='adaptive'")<inspect.indexOf('currentChartCandidates()'));
assert.match(inspect,/renderChartLevelStatus\(note\);[\s\S]*?return;\s*}\s*const candidates/);
console.log('Adaptive decisions: rank provisional triggers, reject gaps, distinguish regimes and confirmed risk, preserve no-level and chart/scan parity.');
