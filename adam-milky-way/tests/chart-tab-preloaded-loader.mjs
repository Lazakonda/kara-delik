import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';
const source=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
const first=source.indexOf('async function loadMarket(');
const last=source.indexOf('function canFollow()',first);
assert(first>=0&&last>first);
const fixture=`
const navigator={onLine:true},activeChartCsvTab=()=>null;let marketConnectionEpoch=0;
let feedIssue,feedWarning,uploadMessage,request=1,chartUpload=0,refreshDue,refreshFailures=0,pairChoice='',state='ready',
 frozenTradePlan,frozenReport,chartLevelOrigin,autoPin,frozenAutoMode,dismissedConfirmation,chartGestureMarket,manualPriceRange,
 loadedInterval='5',chartBroker,comparisonBars=[],comparisonSource='',comparisonScope='',comparisonState,customPair,
 view='bars',bars=[[300,1,2,1,2]],marketFetchedAt,historyResult,historyMatch,historyMessage,replayEnd=null,chartOffset,
 hovered,keyboardCandle,marketRevision=1, reads=0,readPeer=0, paints=0, traces=0, source='Kraken';
let remembered=[];
const series=[[900,5,7,4,6]],marketRequest={signal:{aborted:false}},currentSymbol=()=>['XAU/USD',''];
const byId=()=>({value:'15'}),archiveKey=()=>'',archiveBroker=()=>'Prior local broker',restoreArchive=async()=>[],
 stopReplay=()=>{},stopHistorySearch=()=>{},resetTrace=()=>{},rememberWorkspace=(...entry)=>remembered.push(entry),releaseScreenshot=()=>{},
 rememberPositionHistory=()=>{},log=()=>{},trace=()=>traces++,render=()=>paints++,isLiveInterval=()=>false,isChartMarketPeriod=()=>true,
 updateDefaultComparison=()=>readPeer++,renewMarketRequest=()=>++request,compareFeedRevision=()=> 'new',
 withinRequestBudget=async(_,__,active)=>active({}),fetchBars=async()=>{reads++;return {series,source:'biquote'};},
 scanFailureReason=()=>'',retryDelay=()=>100;
${source.slice(first,last)}
(async()=>{
 const completion=loadMarket({verifiedTabBars:{series,source:'biquote'}});
 const sync=[state,loadedInterval,bars[0][4],source,reads,readPeer,paints,traces];
 await completion;
 const old=[state,reads,paints];
 await loadMarket();
 return {sync,old,remembered,without:[state,reads,readPeer,paints,traces]};
})();
`;
const result=await runInNewContext(fixture);
assert.deepEqual(Array.from(result.sync),['ready','15',6,'biquote',0,1,1,1]);
assert.deepEqual(Array.from(result.old),['ready',0,1]);
assert.deepEqual(Array.from(result.without),['ready',1,2,3,2]);
assert.deepEqual(JSON.parse(JSON.stringify(result.remembered)),[['XAU/USD','15',''],['XAU/USD','15','']],'market periods never inherit a local archive broker');
console.log('Real market loader exactly accepts preverified tab candles synchronously: no duplicate fetch, no empty render, normal loader still works.');
