import assert from 'node:assert/strict';
import {inspectLiveAdaptiveRegime,nativeAdaptiveInterval} from '../src/adaptive-regime-live.js';
import {inspectAdaptiveLiveSearch} from '../src/adaptive-live-search.js';
import {adaptiveDisplayMessage} from '../src/chart-level-display.js';
import {scanTradeDesk,scanSummary} from '../src/trade-desk.js';

const step=3600,width=4*step,end=1800000000;
assert.equal(end%width,0);
const lower=Array.from({length:96},(_,i)=>{
  const p=100+i*.03;return [end+(i-96)*step,p-.02,p+.42,p-.58,p];
});
const higher=Array.from({length:24},(_,i)=>{
  const set=lower.slice(i*4,i*4+4);
  return [set[0][0],set[0][1],Math.max(...set.map(b=>b[2])),Math.min(...set.map(b=>b[3])),set.at(-1)[4]];
});
const gaps=lower.filter((_,i)=>![1,9,17,25].includes(i));
const scope={symbol:'XAU/USD',source:'biquote',interval:'60',state:'ready',view:'bars'};
const native=(series=higher,other={})=>({...scope,nativeAdaptive:{symbol:scope.symbol,source:scope.source,interval:'240',series,...other}});
assert.equal(nativeAdaptiveInterval(scope),'240');
assert.equal(nativeAdaptiveInterval({...scope,source:'Kraken'}),null);
assert.equal(nativeAdaptiveInterval({...scope,interval:'240'}),null,'do not apply unsupported daily calendar');
assert.equal(inspectLiveAdaptiveRegime(gaps,scope,end).kind,'no-context');
const usable=inspectLiveAdaptiveRegime(gaps,native(),end);
assert.equal(usable.contextSource,'native-four-hour');
assert.equal(usable.regime.asOf,end);
assert.deepEqual(inspectLiveAdaptiveRegime(gaps,native([...higher,[end,1,99,0,1]]),end+step),usable,'open higher candle excluded');
assert.equal(inspectLiveAdaptiveRegime(gaps,native(higher,{source:'Kraken'}),end).kind,'no-context');
assert.equal(inspectLiveAdaptiveRegime(gaps,native(higher,{symbol:'XCU/USD'}),end).kind,'no-context');
const conflict=higher.map(([t,o,h,l,c],i)=>[t,o,h+(i===23?.01:0),l,c]);
assert.deepEqual(inspectLiveAdaptiveRegime(gaps,native(conflict),end).coverage,{issue:'conflict',interval:'240'});
const missing=inspectLiveAdaptiveRegime(gaps,native(higher.slice(1)),end);
assert.deepEqual(missing.coverage,{issue:'gaps',hours:23,required:24,interval:'240'});
assert.match(adaptiveDisplayMessage({reason:missing.kind,coverage:missing.coverage},{phrase:(_en,tr)=>tr,price:String}),/4 saatlik geçmiş eksik \(23\/24 kapanmış mum\)/);
assert.deepEqual(inspectLiveAdaptiveRegime(gaps.slice(-65),native(),end).coverage,{issue:'overlap',matches:16,required:18,interval:'240'});
const opts={now:end+1,cost:0,horizon:12,mode:'breakout',explicit:true};
assert.equal(inspectAdaptiveLiveSearch(gaps,scope,opts).plan,null);
const candidate=inspectAdaptiveLiveSearch(gaps,native(),opts);
assert.equal(candidate.kind,'found');
const calls=[];
const loader=async (symbol,interval)=>{
  calls.push([symbol,interval]);
  return {source:'biquote',series:interval==='240'?higher:gaps};
};
const [row]=await scanTradeDesk('intraday',[scope.symbol],loader,undefined,{now:()=>end+1,levelMode:'adaptive',costBps:0});
assert.deepEqual(calls,[[scope.symbol,'60'],[scope.symbol,'240']]);
assert.equal(row.adaptiveRead.contextSource,'native-four-hour');
assert.deepEqual(row.adaptivePlan,candidate.plan);
assert.equal(row.adaptiveRead.levels,null);
console.log('M60 context: validated native H4 supplement, chart/scan parity, no calendar inference or cross-source levels.');

const tr=(_en,tr)=>tr;
assert.equal(scanSummary([row,{kind:'none'},{kind:'adaptive-context'}],tr),
  'Değerlendirilen: 2/3 · Kapanış bekliyor: 1 · Kurulum yok: 1 · Veri sorunu: 1');
assert.equal(scanSummary([{kind:'adaptive-context'},{kind:'stale'}],tr),
  'Değerlendirilen: 0/2 · Veri sorunu: 2');
const {createTradeWatchStore,readTradeWatchStatuses}=await import('../src/trade-watch.js');
const memory=new Map();
const storage={getItem:key=>memory.get(key)??null,setItem:(key,value)=>memory.set(key,value)};
const watch=createTradeWatchStore(()=>storage);
assert.equal(watch.add(candidate.plan,end+1,'adaptive').kind,'saved');
const [watched]=watch.read();
const rows=await readTradeWatchStatuses([watched],loader,undefined,{now:()=>end+1,costBps:0});
assert.equal(rows.get(watched.key).status,'waiting');
assert.equal(rows.get(watched.key).observation.trigger,row.adaptiveRead.trigger);
assert.equal(rows.get(watched.key).levels,null);

const [slow]=await scanTradeDesk('intraday',[scope.symbol],async(symbol,interval,signal)=>{
  if(interval==='240'){
    // A same-provider fallback can legitimately arrive later than 4.5 seconds.
    await new Promise(resolve=>setTimeout(resolve,4600));
    signal.throwIfAborted();
  }
  return loader(symbol,interval);
},undefined,{now:()=>end+1,levelMode:'adaptive',costBps:0});
assert.equal(slow.adaptiveRead.contextSource,'native-four-hour');
assert.equal(slow.adaptiveRead.levels,null);
const [timedOut]=await scanTradeDesk('intraday',[scope.symbol],async(symbol,interval)=>{
  if(interval==='240')throw new DOMException('fixture','TimeoutError');
  return loader(symbol,interval);
},undefined,{now:()=>end+1,levelMode:'adaptive',costBps:0});
assert.equal(timedOut.kind,'adaptive-context');
assert.equal(timedOut.contextIssue,'timeout');
assert.equal(timedOut.adaptiveRead,undefined);

const scopes=[];
const followed=await readTradeWatchStatuses([watched],async (symbol,interval,signal)=>{
  scopes.push([interval,signal]);
  return loader(symbol,interval);
},undefined,{now:()=>end+1,costBps:0});
assert.deepEqual(scopes.map(([i])=>i),['60','240']);
assert.notEqual(scopes[0][1],scopes[1][1],'higher timeframe must not inherit the main request deadline');
assert.equal(followed.get(watched.key).status,'waiting');

const ctrl=new AbortController();
await assert.rejects(scanTradeDesk('intraday',[scope.symbol],async(symbol,interval)=>{
  if(interval==='240')ctrl.abort();
  return loader(symbol,interval);
},ctrl.signal,{now:()=>end+1,levelMode:'adaptive',costBps:0}),{name:'AbortError'});
console.log('Higher-timeframe recovery: delayed valid fallback, separate watch deadlines, timeout reason and cancellation verified.');
