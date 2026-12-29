import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {pathToFileURL,fileURLToPath} from 'node:url';
import {resolve} from 'node:path';
import vm from 'node:vm';
const root=process.argv[2]??fileURLToPath(new URL('..',import.meta.url));
const src=await readFile(resolve(root,'src/observatory.js'),'utf8');
const volumeRefresh=src.slice(src.indexOf('function refreshVolumeMetadata('),src.indexOf('function currentVolumeProfile('));
const {refreshCandleVolumes}=await import(pathToFileURL(resolve(root,'src/adam-volume-profile.js')));
const {refreshDerivedVolume}=await import(pathToFileURL(resolve(root,'src/adam-volume-profile-derived.js')));
const {chartPeriodBaseMinutes}=await import(pathToFileURL(resolve(root,'src/chart-periods.js')));
const {compareFeedRevision,mergeFeedCandles}=await import(pathToFileURL(resolve(root,'src/quote-integrity.js')));
const {visibleOpenCandle}=await import(pathToFileURL(resolve(root,'src/live-market-view.js')));
const from=src.indexOf('async function followCandles()'), to=src.indexOf("byId('auto-follow').addEventListener('click'",from);
const marker='liveMarketView=createLiveMarketView', at=src.indexOf(marker), last=src.indexOf('},{loadStatus:loadBiquoteMarketStatus',at);
const helperBegin=src.indexOf('function probeLiveClosedBoundary()');
const helper=helperBegin<0?'':src.slice(helperBegin,from);
assert(from>=0&&to>from&&last>at);
const build=()=> {
 const reads=[],clock={value:1800000};
 let paint=0;
 const closed=[1200,100,110,96,103], missing=[1500,103,108,95,105], forming=[1800,105,110,100,107];
 const e={AbortController,Date:{now:()=>clock.value},navigator:{onLine:true},document:{hidden:false},canRetryMarket:()=>false,
  request:1,loadedInterval:'5',marketRequest:new AbortController(),autoFollow:true,refreshBusy:false,
  refreshConnectionRequest:null,refreshDue:0,feedWarning:false,feedIssue:null,refreshFailures:0,marketFetchedAt:null,
  bars:[closed],source:'Kraken',marketRevision:0,hovered:null,liveState:{},liveBoundaryProbe:null,livePaint:0,liveMarketView:null,
  canFollow(){return e.bars.length>0;},
  currentOpenCandle(){return e.liveState.key==='market-'+e.request?
   visibleOpenCandle(e.liveState,e.bars.at(-1),'5',clock.value/1000):null;},
  currentSymbol:()=>['BTC/USD','XBTUSD'], byId:()=>({open:false}),comparisonBars:[],pairChoice:null,
  repaintClosedFeedState(){},rememberPositionHistory(){},resetTrace(){},log(){},render(){},
  updateDefaultComparison(){},scanFailureReason:()=> 'transport',
  withinRequestBudget:(_signals,_budget,fn)=>fn(),
  fetchBars:()=>new Promise((res,rej)=>reads.push({res,rej})),
  compareFeedRevision,mergeFeedCandles,refreshCandleVolumes,refreshDerivedVolume,chartPeriodBaseMinutes,
  requestAnimationFrame(){return ++paint;},
  createLiveMarketView(_load,apply){e.publish=apply;return {};},
  loadBiquoteMarketStatus(){}};
 vm.createContext(e);
 // Run the actual boundary hook and closed-feed refresh bodies.
 vm.runInContext(volumeRefresh+'\n'+helper+'\n'+src.slice(from,to)+'\n'+src.slice(at,last)+'},{loadStatus:loadBiquoteMarketStatus});',e);
 return {e,reads,clock,closed,missing,forming,publish:(key='market-1')=>e.publish({key,kind:'ready',bar:forming,receivedAt:clock.value/1000})};
};
const flush=()=>new Promise(setImmediate);
{
 const {e,reads,closed,missing,publish}=build();
 const running=e.followCandles();
 publish();publish();
 assert.equal(reads.length,1,'never overlap closed-candle reads');
 reads[0].res({source:'Kraken',series:[closed]});await running;
 assert.equal(reads.length,2,'probe still-missing close immediately after old in-flight read settles');
 publish();
 assert.equal(reads.length,2,'one retry per forming boundary');
 reads[1].res({source:'Kraken',series:[closed,missing]});await flush();
 assert.equal(e.bars.at(-1),missing,'only the closed data response enters analysis');
 publish();assert.equal(reads.length,2);
 assert.equal(e.bars.length,2,'forming candle never enters closed series');
}
for(const mode of ['filled','failure','wrong-source','new chart','old forming observation']) {
 const {e,reads,closed,missing,publish,clock}=build();
 const running=e.followCandles();publish();
 if(mode==='failure')reads[0].rej(Error('network'));
 else {
   if(mode==='new chart')e.request++;
   if(mode==='old forming observation')clock.value+=31000;
   reads[0].res({source:mode==='wrong-source'?'CSV':'Kraken',series:mode==='filled'?[closed,missing]:[closed]});
 }
 await running;
 assert.equal(reads.length,1,'no retry after '+mode);
}
{
 const {e,reads,closed,publish}=build();
 e.refreshDue=1859000;
 publish();assert.equal(reads.length,1,'fresh open boundary can bypass normal delay once');
 reads[0].res({source:'Kraken',series:[closed]});await flush();
 publish();assert.equal(reads.length,1,'unchanged provider never loops for a single boundary');
}
console.log('Live boundary: no missed catch-up while a closed read was busy, one request at a time, no retry on rejected or stale data, analysis remains closed-only.');
