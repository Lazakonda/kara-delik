import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
const root=process.argv[2]??fileURLToPath(new URL('..',import.meta.url));
const {pairFetchPolicy}=await import(pathToFileURL(resolve(root,'src/pair-refresh.js')));
const {refreshCandleVolumes}=await import(pathToFileURL(resolve(root,'src/adam-volume-profile.js')));
const {refreshDerivedVolume}=await import(pathToFileURL(resolve(root,'src/adam-volume-profile-derived.js')));
const {chartPeriodBaseMinutes}=await import(pathToFileURL(resolve(root,'src/chart-periods.js')));
const {compareFeedRevision}=await import(pathToFileURL(resolve(root,'src/quote-integrity.js')));
const app=await readFile(resolve(root,'src/observatory.js'),'utf8');
const volumeRefresh=app.slice(app.indexOf('function refreshVolumeMetadata('),app.indexOf('function currentVolumeProfile('));
const pairBody=app.slice(app.indexOf('function getCustomPair('),app.indexOf("byId('pair-compare').addEventListener('toggle'"));
const followBody=app.slice(app.indexOf('async function followCandles()'),app.indexOf("byId('auto-follow').addEventListener('click'"));
const symbol={name:'ETH/USD',group:0,symbol:1},other={name:'SOL/USD',group:0,symbol:2};
const lane=JSON.stringify(['ETH/USD','5',1]),row=t=>[t,100,105,95,101],prior=[row(1200)],newer=[row(1500)];
const fetches=[],currentTuple=['BTC/USD','XBTUSD'],peerTuple=['ETH/USD','ETHUSD'];
let clock=60000, opened=true,summaryRepaints=0;
const env={chartQuestion:null,renderChartAnswer(){summaryRepaints++;},AbortController,Date:{now:()=>clock},navigator:{onLine:true},document:{hidden:false},loadedInterval:'5',
  request:1,marketRevision:1,bars:newer,source:'Kraken',pairChoice:'ETH/USD',customPair:{lane,revision:1,series:prior,state:'ready',startedAt:1000,source:'Kraken'},
  comparisonBars:[],comparisonState:'error',comparisonLastStarted:0,autoFollow:true,refreshBusy:false,refreshDue:0,
  feedWarning:false,feedIssue:null,refreshFailures:0,marketFetchedAt:null,refreshConnectionRequest:null,marketRequest:new AbortController(),
  canRetryMarket:()=>false,canFollow:()=>true,probeLiveClosedBoundary(){},repaintClosedFeedState(){},
  currentSymbol:()=>currentTuple,byId:()=>({open:opened}),markets:[{symbols:[currentTuple,peerTuple,['SOL/USD','SOLUSD']]}],
  pairFetchPolicy,compareFeedRevision,refreshCandleVolumes,refreshDerivedVolume,chartPeriodBaseMinutes,withinRequestBudget:(parents,_timeout,run)=>run(parents.at(-1)),
  fetchBars(tuple,_interval,signal){
   if(tuple===currentTuple)return Promise.resolve({source:'Kraken',series:newer});
   return new Promise(done=>fetches.push({tuple,signal,done}));
  },scanFailureReason:e=>e.message,
  renderPairView(options){if(opened)env.getCustomPair(env.pairChoice===other.name?other:symbol,options);},
  updateDefaultComparison(){throw Error('custom comparison must not select the default');}
};
vm.createContext(env);vm.runInContext(volumeRefresh+'\n'+pairBody+'\n'+followBody,env);
await env.followCandles();
assert.equal(fetches.length,0,'keep cooldown');
clock=61000;env.refreshDue=0;
await env.followCandles();
assert.equal(fetches.length,1,'lagging selected peer refreshes even when the main close is unchanged');
assert.equal(env.customPair.series,prior,'keep the last comparison while the peer reads');
env.refreshDue=0;await env.followCandles();
assert.equal(fetches.length,1,'no duplicate request while already refreshing');
fetches[0].done({source:'Kraken',series:newer});await new Promise(setImmediate);
assert.equal(env.customPair.series,newer);
clock+=61000;env.refreshDue=0;await env.followCandles();
assert.equal(fetches.length,1,'caught up: no repeated requests for the same close');
env.customPair.series=prior;opened=false;env.refreshDue=0;await env.followCandles();
assert.equal(fetches.length,1,'a closed panel never downloads a companion');
opened=true;env.refreshDue=0;await env.followCandles();
assert.equal(fetches.length,2);
env.pairChoice=other.name;env.chartQuestion={marketCompare:true};env.getCustomPair(other);
assert.equal(fetches.length,3);assert.equal(fetches[1].signal.aborted,true);
fetches[1].done({source:'Kraken',series:newer});await new Promise(setImmediate);
assert.equal(env.customPair.series.length,0,'an old peer cannot repaint a new choice');
assert.equal(summaryRepaints,0,'stale response must not repaint chat');
fetches[2].done({source:'Kraken',series:newer});await new Promise(setImmediate);
assert.equal(env.customPair.series,newer);
assert.equal(summaryRepaints,1,'matching peer completion refreshes the waiting chat summary');
console.log('Custom paired market catches up to unchanged primary once per cooldown with retained data, no duplicate, closed-panel guard and old-scope fence.');
