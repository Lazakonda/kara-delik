import {withinRequestBudget} from "../src/request-budget.js";
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {inspectLiveAdaptiveRegime,supportsNativeAdaptive,nativeAdaptiveInterval} from '../src/adaptive-regime-live.js';
import {inspectAdaptiveLiveSearch} from '../src/adaptive-live-search.js';

const hour=3600,step=300,end=1700002800;
const cutoff=end+1800;
const full=Array.from({length:294},(_,i)=>{
  const p=100+i*.03;
  return [end+(i-288)*step,p-.02,p+.42,p-.58,p];
});
const roll=full.slice(-288);
const native=Array.from({length:24},(_,i)=>{
  const b=full.slice(i*12,(i+1)*12);
  return [b[0][0],b[0][1],Math.max(...b.map(r=>r[2])),Math.min(...b.map(r=>r[3])),b.at(-1)[4]];
});
const scope={symbol:'EUR/USD',interval:'5',source:'biquote',state:'ready',view:'bars'};
const receipt={symbol:'EUR/USD',source:'biquote',interval:'60',series:native};
const withNative={...scope,nativeAdaptive:receipt};
const check=(base=roll,context=withNative,asOf=cutoff)=>inspectLiveAdaptiveRegime(base,context,asOf);
const swap=(overrides)=>({...scope,nativeAdaptive:{...receipt,...overrides}});
assert.equal(check(roll,scope).kind,'no-context');
const derived=check(full);
const supplemented=check();
assert.equal(supplemented.contextSource,'native-hourly');
assert.deepEqual(supplemented.regime,derived.regime);
assert.equal(derived.contextSource,undefined,'complete M5 takes precedence');
assert.equal(check(roll,swap({symbol:'XAU/USD'})).kind,'no-context');
assert.equal(check(roll,swap({source:'Kraken'})).kind,'no-context');
assert.equal(check(roll,swap({interval:'240'})).kind,'no-context');
for (const symbol of ['COPPERUSDT','XAUUSDT']) {
  assert.equal(check(roll,{...withNative,symbol}).kind,'no-context');
}
const copper={...withNative,symbol:'COPPERUSDT',nativeAdaptive:{...receipt,symbol:'COPPERUSDT'}};
assert.equal(nativeAdaptiveInterval(copper),'60');
assert.equal(nativeAdaptiveInterval({...copper,interval:'60'}),null);
assert.equal(check(roll,copper).contextSource,'native-hourly');
assert.equal(check(roll,{...copper,nativeAdaptive:{...copper.nativeAdaptive,symbol:'XCU/USD'}}).kind,'no-context');
for(const oil of ['Brent','WTI']){
 const energy={...withNative,symbol:oil,nativeAdaptive:{...receipt,symbol:oil}};
 assert.equal(nativeAdaptiveInterval(energy),'60');
 assert.equal(nativeAdaptiveInterval({...energy,interval:'60'}),null);
 assert.equal(check(roll,energy).kind,'ready');
 const missing=check(roll,{...energy,nativeAdaptive:{...energy.nativeAdaptive,series:native.slice(3)}});
 assert.equal(missing.kind,'no-context');assert.deepEqual(missing.coverage,{issue:'gaps',hours:21,required:24});
 assert.equal(check(roll,{...energy,nativeAdaptive:{...energy.nativeAdaptive,source:'Kraken'}}).kind,'no-context');
}
for(const symbol of ['GBP/USD','USD/JPY','AUD/USD','USD/CAD','USD/CHF','NZD/USD']){
 const market={...withNative,symbol,nativeAdaptive:{...receipt,symbol}};
 assert.equal(nativeAdaptiveInterval(market),'60');
 assert.equal(nativeAdaptiveInterval({...market,interval:'60'}),null,'no unverified H4 expansion');
 assert.equal(nativeAdaptiveInterval({...market,source:'Kraken'}),null);
 assert.equal(check(roll,market).contextSource,'native-hourly');
 assert.deepEqual(check(full,market),derived,'prefer complete lower candles, do not replace them');
 assert.equal(check(roll.slice(-17*12),market).kind,'no-context','weak overlap remains rejected');
 const bad=native.filter((_,i)=>i!==18);
 assert.equal(check(roll,{...market,nativeAdaptive:{...market.nativeAdaptive,series:bad}}).kind,'no-context');
 const conflicting=native.map(row=>[...row]);conflicting[3][2]+=1;
 assert.equal(check(roll,{...market,nativeAdaptive:{...market.nativeAdaptive,series:conflicting}}).kind,'no-context');
}
const copperConflict=native.map(row=>[...row]);copperConflict[3][2]+=1;
assert.equal(check(roll,{...copper,nativeAdaptive:{...copper.nativeAdaptive,series:copperConflict}}).kind,'no-context');
assert.equal(check(roll,{...copper,nativeAdaptive:{...copper.nativeAdaptive,series:native.slice(1)}}).kind,'no-context');
assert.equal(check(roll,swap({series:native.filter((_,i)=>i!==12)})).kind,'no-context');
const changed=native.map(row=>[...row]);changed[3][2]+=1;
assert.equal(check(roll,swap({series:changed})).kind,'no-context','reject contradictory highs in overlapping hours');
const partial=native.map(row=>[...row]);partial[0][4]+=.01;
assert.equal(check(roll,swap({series:partial})).kind,'no-context','partial hours still verify the surviving close');
assert.equal(check(roll.slice(-17*12),withNative).kind,'no-context','avoid weak overlap');
const open=[end,1,10,0,9];
assert.deepEqual(check(roll,swap({series:[...native,open]})),supplemented,'current partial native hour is never used');
assert.equal(check(roll,withNative,cutoff+hour).kind,'no-context','stale H1 cannot cover the next hour');
const opts={now:cutoff+2,cost:0,horizon:12,mode:'breakout',explicit:true};
assert.equal(inspectAdaptiveLiveSearch(roll,scope,opts).kind,'no-context');
assert.equal(inspectAdaptiveLiveSearch(roll,withNative,opts).kind,'found');
assert.equal(inspectAdaptiveLiveSearch(roll,{...withNative,replay:true},opts).kind,'unavailable');
assert.equal(inspectAdaptiveLiveSearch(roll,{...withNative,feedPaused:true},opts).kind,'unavailable');
const code=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const logic=code.slice(code.indexOf('let adaptiveHourly=null;'),code.indexOf('function recentChartPlan(){'));
let complete, calls=0, redraws=0, market=new AbortController();
const env={scope, selected:['EUR/USD'], chartLevelMode:'adaptive', currentChartLevelMode:()=>env.chartLevelMode, request:1,marketConnectionEpoch:0,feedWarning:false, document:{hidden:false},
  navigator:{onLine:true},view:'bars',state:'ready',chartOffset:0,replayEnd:null, marketRequest:market,
  Date:{now:()=>(cutoff+2)*1000},withinRequestBudget,supportsNativeAdaptive,nativeAdaptiveInterval,currentSymbol:()=>env.selected,
  fetchBars:(_symbol,interval)=>{assert.equal(interval,'60');calls++;return new Promise(resolve=>{complete=resolve;});},
  render:()=>{redraws++;},at:cutoff+2};
vm.createContext(env);
vm.runInContext(logic,env);
const run=code=>vm.runInContext(code,env);
run('requestAdaptiveHourly(scope,at); requestAdaptiveHourly(scope,at)');
assert.equal(calls,1,'duplicate redraws cannot issue duplicate requests');
complete({source:'biquote',series:native});await new Promise(setImmediate);
assert.equal(redraws,1);
assert.equal(run('adaptiveContextInput(scope,at).nativeAdaptive.symbol'),'EUR/USD');
assert.equal(run('adaptiveContextInput({...scope,replay:true},at).nativeAdaptive'),undefined);
assert.equal(run('adaptiveContextInput(scope,at+3600).nativeAdaptive'),undefined);
env.request=2;
run('requestAdaptiveHourly(scope,at)');
assert.equal(calls,2);
env.request=3;
complete({source:'biquote',series:native});await new Promise(setImmediate);
assert.equal(redraws,1,'late response must not redraw a different chart');
assert.equal(run('adaptiveContextInput(scope,at).nativeAdaptive'),undefined);
console.log('Adaptive hourly: same source/symbol and overlap equality, no missing-hour or open-bar inference, standard/replay gates unchanged.');


const handlers={};
Object.assign(env,{
  source:'biquote',bars:roll,feedWarning:false,feedIssue:'',refreshDue:0,
  refreshConnectionRequest:null,comparisonController:null,customPair:null,
  window:{addEventListener:(event,fn)=>{handlers[event]=fn;}},
  updateConnectionDisplay:()=>{},canRetryMarket:()=>false,
  followCandles:()=>{env.feedWarning=false;},
});
const start=code.indexOf("window.addEventListener('offline',()=>{");
const endEvents=code.indexOf('const startupHash=location.hash;',start);
assert(start>=0&&endEvents>start);
run(code.slice(start,endEvents));
const disconnect=()=>{env.navigator.onLine=false;handlers.offline();};
const reconnect=()=>{env.navigator.onLine=true;handlers.online();};
const read=()=>run('adaptiveContextInput(scope,at)');
const lookup=()=>run('requestAdaptiveHourly(scope,at)');
const settle=()=>new Promise(setImmediate);
lookup();
assert.equal(calls,3);
disconnect();assert.equal(env.feedWarning,true);
reconnect();assert.equal(env.feedWarning,false,'the visible chart recovered first');
complete({source:'biquote',series:native});await settle();
assert.equal(read().nativeAdaptive,undefined,'an upper-period read from before a disconnect cannot certify the recovered chart');
assert.equal(inspectAdaptiveLiveSearch(roll,read(),opts).kind,'no-context');
assert.equal(redraws,1,'discarded context cannot repaint analysis');
lookup();assert.equal(calls,4,'a stale slot must not delay a fresh request');
complete({source:'biquote',series:native});await settle();
assert.equal(inspectAdaptiveLiveSearch(roll,read(),opts).kind,'found');
assert.equal(redraws,2);
disconnect();assert.equal(read().nativeAdaptive,undefined,'offline contexts cannot reuse an earlier verified slot');
reconnect();assert.equal(read().nativeAdaptive,undefined,'recovery does not re-verify the old slot');
lookup();const obsolete=complete;assert.equal(calls,5);
disconnect();reconnect();
lookup();assert.equal(calls,6,'a pre-disconnect pending slot cannot block a new lookup');
complete({source:'biquote',series:native});await settle();
obsolete({source:'biquote',series:[]});await settle();
assert.equal(inspectAdaptiveLiveSearch(roll,read(),opts).kind,'found','late completion cannot replace the fresh context');
assert.equal(redraws,3);
console.log('Adaptive hourly rejects cached and delayed context across a disconnect; a fresh verified read restores analysis.');
