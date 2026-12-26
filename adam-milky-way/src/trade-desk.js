import {measuredScenarioCopy} from './scenario-structures.js?v=99184';
import {autoScanBatch,autoScanPaceMs,autoScanPauseKey,autoSessionGroupPaceMs,autoSessionIntervalMs,autoReopenCandleDue,planAutoScan,planAutoSessions,canProbeScanSession,scanSessionRecoveryRow,windowRecoveryDue,reopenReadNeedsStatus} from './auto-scan-clock.js?v=99430';
import {marketStatusMaxAgeMs,visibleBiquoteMarketStatus} from './biquote-market-status.js?v=99408';
import {chartEntryLine} from './chart-entry-status.js?v=99895';
import {inspectAdaptiveLiveSearch} from './adaptive-live-search.js?v=99895';
import {nativeAdaptiveInterval} from './adaptive-regime-live.js?v=99584';
import {adaptiveObservation} from './adaptive-observer.js?v=99895';
import {pinnedTradeView} from './trade-follow.js?v=99895';
import {adaptiveDisplayMessage,adaptiveReferenceDisplay} from './chart-level-display.js?v=99185';
import { readScanConfirmation } from './trade-scan-confirmation.js?v=99895';
import {previewCandles,scenarioPreview} from './scenario-preview.js?v=99372';
import {scenarioBranch,tradingWindowText,pendingScenarioStep} from './scenario-plan-view.js?v=99342';
import { freezeTradePlan } from './trade-follow.js?v=99895';
import { mountTradeWatch } from './trade-watch.js?v=99895';
import { describeTradeFeedContext } from './trade-feed-context.js?v=99408';
import {scenarioFor} from './market.js?v=99895';

export const tradeProfiles=Object.freeze({
  fast:Object.freeze({interval:'5',modes:Object.freeze(['range-up','range-down','breakout','pullback']),
    labels:['Quick scan · Scalp','Kısa vadeli · Scalp'], detail:['5 min · breakout and pullback','5 dk · kırılım ve geri çekilme']}),
  intraday:Object.freeze({interval:'60',modes:Object.freeze(['breakout','pullback','range-up','range-down']),
    labels:['Intraday · Day Trade','Gün içi · Day Trade'],detail:['1 hour · breakout and pullback','1 sa · kırılım ve geri çekilme']}),
  swing:Object.freeze({interval:'240',modes:Object.freeze(['pullback','breakout','range-up','range-down']),
    labels:['Swing','Birkaç günlük · Swing'],detail:['4 hours · pullback and trend','4 sa · geri çekilme ve trend']}),
});
const publicSource=new Set(['Kraken','biquote']);
const sourceOf=r=>publicSource.has(r?.source)?r.source:'';
function validBar(row) {
  if(!Array.isArray(row)||row.length<5||!row.slice(0,5).every(Number.isFinite))return false;
  const [t,o,h,l,c]=row;
  return t>0&&Number.isSafeInteger(t)&&h>=Math.max(o,c,l)&&l<=Math.min(o,c,h);
}

export function scenarioEvidence(plan={},close) {
  const {direction,mode,entry,stop,target,atr}=plan;
  const risk=Math.abs(entry-stop),reward=Math.abs(target-entry),distance=Math.abs(entry-close);
  if(![entry,stop,target,atr,close,risk,reward,distance].every(Number.isFinite)||risk<=0||reward<=0||atr<=0)return null;
  return {direction,mode,entry,stop,target,close,ruleVersion:plan.ruleVersion,...(plan.pattern?{pattern:plan.pattern,quality:plan.quality,minBody:plan.minBody,minClearance:plan.minClearance}:{}),stopBasis:plan.stopBasis,targetBasis:plan.targetBasis,ratio:reward/risk,distance,
    distancePct:close!==0?distance/Math.abs(close)*100:null,distanceAtr:distance/atr};
}

export function scenarioRail({entry,stop,target,close}) {
  const values=[stop,entry,target,close];
  if(!values.every(Number.isFinite))return null;
  const low=Math.min(...values), span=Math.max(...values)-low;
  if(!(span>0)||!Number.isFinite(span))return null;
  const pos=value=>6+88*((value-low)/span);
  return {stop:pos(stop),entry:pos(entry),target:pos(target),close:pos(close)};
}
// Diagnostics describe the evaluated model and never expose Entry / TP / SL
// for a rejected candidate.
export function scanRejection(plan,mode){
  if(!plan||!Number.isFinite(plan.atr)||plan.atr<=0)return {mode,reason:'volatility'};
  if(plan.setup)return null;
  if(Object.hasOwn(rejectionCopy,plan.levelStatus))return {mode,reason:plan.levelStatus==='trigger-side'&&mode==='pullback'?'retest-side':plan.levelStatus};
  if(plan.levelStatus==='trend-conflict'||plan.levelStatus==='wide-stop')return {mode,reason:plan.levelStatus};
  if(mode==='range-up'||mode==='range-down'){
    if(!plan.rangeReady)return {mode,reason:'range'};
  }else if(!plan.direction)return {mode,reason:'trend'};
  if(!Number.isFinite(plan.distance))return {mode,reason:'conditions'};
  if(plan.distance<0)return {mode,reason:mode==='pullback'?'retest-side':'trigger-side'};
  if(!Number.isFinite(plan.ratio)||plan.ratio<1.5)return {mode,reason:'room'};
  if(plan.distance===0&&(mode==='range-up'||mode==='range-down'))return {mode,reason:'at-level'};
  return {mode,reason:'distance'};
}

export function nextScannedClose(closedAt,interval,checkedAt){
  const step=Number(interval)*60;
  if(![300,3600,14400].includes(step)||!Number.isSafeInteger(closedAt)||closedAt<=0||
    !Number.isFinite(checkedAt)||checkedAt<closedAt||checkedAt>=closedAt+step)return null;
  return closedAt+step;
}

// A fresh quote can verify the session without proving that OHLC is current.
function openScanObservation(status,now){
  if(status?.kind!=='open'||!visibleBiquoteMarketStatus({marketStatus:status},now)||
     !Number.isFinite(status.quoteAt)||status.quoteAt<=0||status.quoteAt>now||now-status.quoteAt>=180000)return null;
  return {checkedAt:status.checkedAt,quoteAt:status.quoteAt};
}

// A newer HTTP response may still contain older market data, for example
// after a provider fallback. An equal final quote can legitimately close.
function closureAfterOpen(status,prior){
  const open=prior?.openSession;
  return !open||(status.checkedAt>open.checkedAt&&status.quoteAt>=open.quoteAt);
}

function retainScanOpen(row,open){
  if(row.source!=='biquote'||row.kind==='closed'||!open)return row;
  if(row.openSession?.checkedAt>=open.checkedAt&&row.openSession?.quoteAt>=open.quoteAt)return row;
  return {...row,openSession:open};
}

export function assessTradeCandidate(result,style,now=Date.now()/1000,{evaluate=true}={}) {
  const profile=Object.hasOwn(tradeProfiles,style)?tradeProfiles[style]:null;
  const source=sourceOf(result);
  if(!profile||!source||!Array.isArray(result.series)||!Number.isFinite(now))return {kind:'unavailable'};
  const step=Number(profile.interval)*60;
  const bars=result.series.slice(-24);
  const closedAt=validBar(bars.at(-1))?bars.at(-1)[0]+step:null;
  if(closedAt===null||closedAt>now||bars.some((bar,i)=>
    !validBar(bar)||bar[0]+step>now||i>0&&bar[0]<=bars[i-1][0]))return {kind:'insufficient',source};
  const feed=describeTradeFeedContext({bars,interval:profile.interval,source,symbol:result.symbol,
    providerState:result.providerState,now});
  const common={source,closedAt,feed,candles:previewCandles(bars),nextCloseAt:nextScannedClose(closedAt,profile.interval,now)};
  if(feed.kind==='closed'){
    const {checkedAt,quoteAt}=result.providerState;
    return {kind:'closed',...common,sessionCheckedAt:checkedAt,
      ...(Number.isFinite(quoteAt)&&quoteAt>0&&quoteAt<=now*1000?{quoteAt}:{})};
  }
  // An old window with a gap still needs a session recheck. Keep the
  // original continuity evidence, but never schedule a fresh-gap estimate.
  if(now-closedAt>step+120){
    const openSession=source==='biquote'?openScanObservation(result.providerState,now*1000):null;
    return {kind:'stale',...common,...(openSession?{openSession}:{})};
  }
  // Both a short response and a valid gap can gain enough real closes.
  // Never run the trading model on fewer than 24 contiguous closed bars.
  if(feed.contiguous<24){
    const kind=feed.interruption?'gap':'insufficient';
    return {kind,...common,...((feed.interruption==='gap'||(!feed.interruption&&bars.length<24))&&feed.contiguous>0?
      {gapRecheckCloseAt:closedAt+(24-feed.contiguous)*step}:{})};
  }
  if(!evaluate)return {kind:'none',...common};
  const evaluated=profile.modes.map(mode=>({mode,plan:scenarioFor(bars,mode,{cadence:step})}));
  const plans=evaluated.map(({plan})=>plan).filter(plan=>plan?.setup&&
    [plan.entry,plan.stop,plan.target,plan.atr,plan.distance,plan.ratio].every(Number.isFinite)&&
    (plan.direction===1||plan.direction===-1)&&plan.atr>0&&
    (plan.target-plan.entry)*plan.direction>0&&(plan.entry-plan.stop)*plan.direction>0);
  const viable=plans.map(plan=>scenarioEvidence(plan,bars.at(-1)[4])).filter(Boolean)
    .sort((a,b)=>Number(Boolean(b.pattern))-Number(Boolean(a.pattern))||(b.quality??0)-(a.quality??0)||a.distanceAtr-b.distanceAtr||b.ratio-a.ratio);
  const [best,...alternatives]=viable;
  return best?{kind:'scenario',...common,...best,alternatives}:{kind:'none',...common,
    rejections:evaluated.map(({plan,mode})=>scanRejection(plan,mode)??{mode,reason:'conditions'})};
}

export const tradeScanPageSize=24;

export function tradeScanUniverse(symbols) {
  return [...new Set(symbols.filter(s=>typeof s==='string'&&s.length>0&&s.length<65))];
}

const delayForBatch=(ms,signal)=>new Promise((resolve,reject)=>{
  if(signal?.aborted){reject(signal.reason);return;}
  const abort=()=>{clearTimeout(id);signal.removeEventListener('abort',abort);reject(signal.reason);};
  const id=setTimeout(()=>{signal?.removeEventListener('abort',abort);resolve();},ms);
  signal?.addEventListener('abort',abort,{once:true});
});

export function scanFailureReason(error){
  const message=String(error?.message??'');
  if(error?.name==='TimeoutError')return 'timeout';
  if(/^HTTP 429\b/.test(message))return 'limited';
  if(/^HTTP (?:401|403)\b/.test(message))return 'forbidden';
  if(/^HTTP 5\d\d\b/.test(message))return 'server';
  if(message==='Older feed')return 'older';
  if(message==='Conflicting closed candles')return 'conflicting-candles';
  if(message==='Market response identity mismatch')return 'wrong-source';
  if(message==='No candles'||message==='No closed candles')return 'no-candles';
  if(/AbortSignal\.(?:any|timeout) is not a function/.test(message))return 'browser';
  if(error?.name==='TypeError')return 'network';
  return 'unavailable';
}

const scanRetryAfterAt=error=>Number.isSafeInteger(error?.retryAfterAt)&&error.retryAfterAt>0?error.retryAfterAt:0;

export function scanRetriableMarkets(rows,online=true){
  // A provider-confirmed reopen has no new closed candle yet. Leave its
  // scheduled first read alone; only a later genuine read failure is retryable.
  return online?tradeScanUniverse(rows.filter(row=>!isAssessed(row)&&!['closed','reopened-awaiting','session-expired','offline','scan-expired','scan-settings-changed','scan-cost-changed'].includes(row.kind)&&
    !['limited','limit-deferred','cancelled','connection-deferred','forbidden','browser'].includes(row.issue)).map(row=>row.symbol)):[];
}

export function expiredScanMarkets(rows,online=true){
  return online?tradeScanUniverse(rows.filter(row=>row.kind==='scan-expired'||
    row.kind==='session-expired'&&row.lastSessionState!=='open').map(row=>row.symbol)):[];
}

export function scanRenewalScope(rows,online=true){
  const expired=expiredScanMarkets(rows,online);
  const changed=online?tradeScanUniverse(rows.filter(row=>['scan-settings-changed','scan-cost-changed'].includes(row.kind)||
    (row.kind==='scenario'&&row.confirmation?.reason==='cost-changed')).map(row=>row.symbol)):[];
  return {scope:tradeScanUniverse([...expired,...changed]),changed:changed.length};
}

function scanDeadline(parent,ms){
  const controller=new AbortController();
  const abort=()=>controller.abort(parent.reason);
  if(parent?.aborted)abort();else parent?.addEventListener('abort',abort,{once:true});
  const timer=setTimeout(()=>controller.abort(new DOMException('Market data timeout','TimeoutError')),ms);
  return {signal:controller.signal,close(){clearTimeout(timer);parent?.removeEventListener('abort',abort);}};
}

function settledWithin(task,signal){
  return new Promise((resolve,reject)=>{
    const abort=()=>reject(signal.reason);
    if(signal.aborted){abort();return;}
    signal.addEventListener('abort',abort,{once:true});
    Promise.resolve().then(task).then(value=>{
      signal.removeEventListener('abort',abort);resolve(value);
    },error=>{
      signal.removeEventListener('abort',abort);reject(error);
    });
  });
}
const deferredCandleRead=Symbol('deferred candle read');
async function loadScanCandles(load,symbol,interval,signal,timeout,retryTransient,candleBlocked){
  let firstFailure;
  for(let n=0;;n++){
    signal?.throwIfAborted();
    const request=scanDeadline(signal,timeout);
    try {
      const value=await settledWithin(()=>{
        // A sibling can report 429 while preflight or retry backoff is
        // pending. Check at dispatch, not just at the start of the pair.
        if(candleBlocked()){
          if(n>0)throw firstFailure; // keep the actual transport failure
          return deferredCandleRead; // no candle request was made
        }
        return load(symbol,interval,request.signal,{scanRetry:n>0});
      },request.signal);
      request.signal.throwIfAborted();
      return value;
    } catch(error) {
      signal?.throwIfAborted();
      const actual=request.signal.aborted?request.signal.reason:error;
      const kind=scanFailureReason(actual);
      if(n>0||!retryTransient||candleBlocked()||!['timeout','network'].includes(kind))throw actual;
      firstFailure=actual;
    } finally {request.close();}
    await delayForBatch(550,signal);
  }
}

// Search and reconstruct the same fixed anchor the adaptive chart uses.
export function readAdaptiveScan(series,context,{now,cost,horizon,modes}){
  const result=inspectAdaptiveLiveSearch(series,context,{now,cost,horizon,mode:modes[0],allowedModes:modes});
  if(!result.plan)return result;
  const baseline=pinnedTradeView(result.plan,context,series,{now});
  const observation=adaptiveObservation(result.plan,context,series,{now,cost,baseline});
  return {...result,observation};
}

async function evaluateAdaptiveScan(row,assessed,symbol,style,load,signal,options,candleBlocked){
  const {interval,modes}=tradeProfiles[style];
  let context={symbol,source:row.source,interval,state:'ready',view:'bars'};
  let result=readAdaptiveScan(row.series,context,{...options,modes});
  const nativeInterval=nativeAdaptiveInterval(context);
  let contextIssue=result.kind==='no-context'&&!nativeInterval&&interval==='5'&&row.source==='biquote'?'native-hourly-not-configured':undefined,contextLimit;
  if(result.kind==='no-context'&&nativeInterval){
    // One request, with room for both same-provider hosts (3.8s + 5s).
    const deadline=scanDeadline(signal,9000);
    try{
      const hourly=await settledWithin(()=>candleBlocked()?deferredCandleRead:load(symbol,nativeInterval,deadline.signal),deadline.signal);
      if(hourly===deferredCandleRead)contextIssue='context-limit-deferred';
      else if(hourly?.source===row.source){
        context={...context,nativeAdaptive:{symbol,source:hourly.source,interval:nativeInterval,series:hourly.series}};
        result=readAdaptiveScan(row.series,context,{...options,modes});
      }else contextIssue='wrong-source';
    }catch(error){
      signal?.throwIfAborted();
      contextIssue=scanFailureReason(error);
      if(contextIssue==='limited')contextLimit={issue:'limited',limitStage:'context',retryAfterAt:scanRetryAfterAt(error)||undefined};
    }finally{deadline.close();}
  }
  const common={symbol,interval,source:row.source,closedAt:assessed.closedAt,candles:assessed.candles,feed:assessed.feed,adaptiveCost:options.cost};
  if(result.kind==='found'&&result.observation)
    return {...common,kind:'scenario',adaptivePlan:result.plan,adaptiveRead:result.observation};
  if(result.kind==='no-match')return {...common,kind:'none',adaptiveReason:result.diagnosis??'no-match'};
  if(result.kind==='cost-impossible')return {...common,kind:'none',adaptiveReason:'cost-impossible'};
  return {...common,kind:result.kind==='no-context'?'adaptive-context':'insufficient',adaptiveCoverage:result.coverage,...(contextLimit??(contextIssue?{contextIssue}:{}))};
}

export async function scanTradeDesk(style,symbols,load,signal,
  {now=()=>Date.now()/1000,timeout=12000,limit=4,allMarkets=false,pace=280,sourceFor,sessionLookup,sessionReference,onProgress,onBatch,onRow,study,followHorizon=12,costBps,retryTransient=true,levelMode='standard'}={}) {
  if(!Object.hasOwn(tradeProfiles,style))return [];
  const scanSettings={horizon:followHorizon,levelMode};
  const studyInputs=Object.freeze({costBps});
  const universe=tradeScanUniverse(symbols);
  const scope=allMarkets?universe:universe.slice(0,Math.max(1,Math.min(tradeScanPageSize,Number(limit)||4)));
  let done=0;
  const interval=tradeProfiles[style].interval;
  const rows=[];
  const expectedSource=new Map(scope.map(symbol=>[symbol,sourceOf({source:sourceFor?.(symbol)})]));
  const readSession=sessionLookup?.(scope,signal);
  const limitedSources=new Set();
  let stopUnknown=false,started=false;
  const isDeferred=symbol=>stopUnknown||
    (limitedSources.size>0&&(!expectedSource.get(symbol)||limitedSources.has(expectedSource.get(symbol))));
  const deferRow=symbol=>{
    const row={symbol,interval,kind:'unavailable',issue:'limit-deferred',source:expectedSource.get(symbol)||undefined,scanSettings};
    onRow?.(row);
    return row;
  };
  onProgress?.(done,scope.length);
  for(let i=0;i<scope.length;i+=2){
    signal?.throwIfAborted();
    const pair=scope.slice(i,i+2);
    if(pair.some(symbol=>!isDeferred(symbol))){
      if(started&&pace>0)await delayForBatch(pace,signal);
      started=true;
    }
    const group=await Promise.all(pair.map(async symbol=>{
      if(isDeferred(symbol))return deferRow(symbol);
      const knownOpen=expectedSource.get(symbol)==='biquote'?sessionReference?.(symbol):null;
      const trustedStatus=status=>status?.kind==='closed'&&!closureAfterOpen(status,{openSession:knownOpen})?null:status;
      let result,requestStage='session';
      try {
        signal?.throwIfAborted();
        const providerState=readSession&&expectedSource.get(symbol)==='biquote'?trustedStatus(await readSession(symbol)):null;
        const statusTime=providerState?now()*1000:0;
        signal?.throwIfAborted();
        if(providerState?.kind==='closed'&&visibleBiquoteMarketStatus({marketStatus:providerState},statusTime)){
          result={symbol,interval,kind:'closed',source:'biquote',quoteAt:providerState.quoteAt,sessionCheckedAt:providerState.checkedAt};
        }else{
          requestStage='candles';
          const row=await loadScanCandles(load,symbol,interval,signal,timeout,retryTransient,()=>isDeferred(symbol));
          requestStage=null;
          signal?.throwIfAborted();
          if(row===deferredCandleRead)return deferRow(symbol);
          const checkedAt=now();
          const chartStatus=visibleBiquoteMarketStatus({marketStatus:trustedStatus(row.providerState)},checkedAt*1000);
          const preflightStatus=visibleBiquoteMarketStatus({marketStatus:providerState},checkedAt*1000);
          // During a candle download the chart and the scan can see different
          // updates. A still-valid old closed mark must not beat a newer open one.
          const sessionState=preflightStatus&&(!chartStatus||preflightStatus.checkedAt>=chartStatus.checkedAt)?
            preflightStatus:chartStatus;
          const assessed=assessTradeCandidate({...row,symbol,providerState:sessionState},style,checkedAt,{evaluate:levelMode!=='adaptive'});
          if(levelMode==='adaptive'&&(assessed.kind==='scenario'||assessed.kind==='none')){
            result=await evaluateAdaptiveScan(row,assessed,symbol,style,load,signal,{now:checkedAt,cost:costBps,horizon:followHorizon},()=>isDeferred(symbol)||limitedSources.has(sourceOf(row)));
          }else{
            const confirmation=(assessed.kind==='scenario'||assessed.kind==='none')&&(study||Number.isFinite(costBps))?
              await readScanConfirmation(row,{symbol,interval,scanModes:tradeProfiles[style].modes,
                horizon:followHorizon,now:now(),clock:now,costBps},study?async(plan,candidates,series,activeSignal)=>{
                  const limit=scanDeadline(activeSignal,6000);
                  try{return await settledWithin(()=>study(plan,candidates,series,limit.signal,studyInputs),limit.signal);}finally{limit.close();}
                }:null,signal):null;
            signal?.throwIfAborted();
            result={symbol,interval,...assessed,...(confirmation?{kind:'scenario',confirmation}:{})};
          }
        }
        signal?.throwIfAborted();
      } catch(error) {
        if(signal?.aborted)throw error;
        const issue=scanFailureReason(error);
        const source=expectedSource.get(symbol);
        result={symbol,interval,kind:'unavailable',issue,...(source?{source}:{})};
        if(issue==='limited'){
          const retryAfterAt=scanRetryAfterAt(error);
          if(retryAfterAt)result.retryAfterAt=retryAfterAt;
          if(requestStage)result.limitStage=requestStage;
        }
      }
      if(result.issue==='limited'){
        const source=sourceOf(result)||expectedSource.get(symbol);
        if(source)limitedSources.add(source);
        else stopUnknown=true;
      }
      // A slow peer must not prevent an already assessed market from being retained.
      result={...retainScanOpen(result,knownOpen),scanSettings,scanCheck:recordScanCheck(result,now()*1000)};
      onRow?.(result);
      if(!signal?.aborted)onProgress?.(++done,scope.length);
      return result;
    }));
    rows.push(...group);
    onBatch?.(group);

  }
  return rows.sort((a,b)=>Number(b.kind==='scenario')-Number(a.kind==='scenario'));
}

// A failed preflight can make one whole Biquote batch look stale. Retry one
// status-only batch, not 24 candle downloads; only explicit closure can replace a row.
const scanSessionRecheckLimit=24;
async function reconcileStaleSessions(rows,sessionLookup,signal,{now,onRow,onSessionRecheck,sessionBudget}){
  if(!sessionLookup)return;
  const stale=[...rows.values()].filter(row=>row.kind==='stale'&&row.source==='biquote')
    .slice(0,scanSessionRecheckLimit);
  if(!stale.length)return;
  const deadline=scanDeadline(signal,sessionBudget);
  let limitAt=null;
  onSessionRecheck?.(stale.length);
  try{
    let read;
    try{read=sessionLookup(stale.map(row=>row.symbol),deadline.signal,{statusOnly:true});}
    catch(error){signal?.throwIfAborted();return scanFailureReason(error)==='limited'?scanRetryAfterAt(error):undefined;}
    if(!read)return;
    await Promise.all(stale.map(async prior=>{
      let status;
      try{status=await settledWithin(()=>read(prior.symbol),deadline.signal);}
      catch(error){
        signal?.throwIfAborted();
        if(scanFailureReason(error)==='limited')limitAt=Math.max(limitAt??0,scanRetryAfterAt(error));
        return;
      }
      const at=now()*1000;
      const openSession=openScanObservation(status,at);
      if(openSession&&openSession.checkedAt>(prior.openSession?.checkedAt??0)&&openSession.quoteAt>=(prior.openSession?.quoteAt??0)){
        // Do not overwrite the candle diagnostic or inflate assessed coverage.
        const row={...prior,openSession};
        rows.set(row.symbol,row);onRow?.(row);
        return;
      }
      if(status?.kind!=='closed'||!Number.isFinite(status.quoteAt)||status.quoteAt<=0||status.quoteAt>at||
        !visibleBiquoteMarketStatus({marketStatus:status},at)||!closureAfterOpen(status,prior))return;
      const closed={symbol:prior.symbol,interval:prior.interval,source:prior.source,kind:'closed',
        quoteAt:status.quoteAt,sessionCheckedAt:status.checkedAt,scanSettings:prior.scanSettings};
      const row=mergeScanCheck(prior,{...closed,scanCheck:recordScanCheck(closed,at)});
      rows.set(row.symbol,row);onRow?.(row);
    }));
    return limitAt;
  }finally{deadline.close();onSessionRecheck?.(0);}
}
export const scanRefreshLimit=8;
export async function scanTradeDeskFresh(style,symbols,load,signal,options={}){
  const {now=()=>Date.now()/1000,sourceFor,sessionLookup,onSessionRecheck,onFinishSessionLimit,onRefreshProgress,onRefreshRow,refreshBudget=12000,sessionBudget=11000}=options;
  const first=await scanTradeDesk(style,symbols,load,signal,{...options,now});
  signal?.throwIfAborted();
  const rows=new Map(first.map(row=>[row.symbol,row]));
  const blocked=first.filter(row=>row.issue==='limited');
  if(blocked.some(row=>!sourceOf(row)))return first;
  const limited=new Set(blocked.map(sourceOf));
  // The status and candle endpoints share the same provider limit.
  if(!limited.has('biquote')){
    const retryAfterAt=await reconcileStaleSessions(rows,sessionLookup,signal,
      {now,onRow:options.onRow,onSessionRecheck,sessionBudget});
    if(Number.isSafeInteger(retryAfterAt)){
      limited.add('biquote');onFinishSessionLimit?.(retryAfterAt);
    }
  }
  signal?.throwIfAborted();
  const evaluatedAt=now();
  const expired=tradeScanUniverse(symbols).filter(symbol=>{
    const row=rows.get(symbol),expected=sourceOf({source:sourceFor?.(symbol)})||sourceOf(row);
    return row&&expected&&!limited.has(expected)&&!limited.has(sourceOf(row))&&scanRowExpiry(row)<=evaluatedAt;
  }).slice(0,scanRefreshLimit);
  if(!expired.length)return [...rows.values()];
  const deadline=scanDeadline(signal,refreshBudget);
  try{
    // One bounded pass only: retain the original snapshot if no newer usable response arrives.
    await scanTradeDesk(style,expired,load,deadline.signal,{...options,now,allMarkets:true,retryTransient:false,
      onBatch:undefined,onProgress:onRefreshProgress,onRow:row=>{
        const prior=rows.get(row.symbol);
        const newer=row.source===prior.source&&row.closedAt>prior.closedAt;
        // A fresh closure is actionable as a status, never as a candle or entry.
        const verifiedClosure=row.source===prior.source&&row.source==='biquote'&&row.kind==='closed'&&
          visibleBiquoteMarketStatus({marketStatus:{kind:row.kind,checkedAt:row.sessionCheckedAt}},now()*1000);
        const peerContextDeferred=row.contextIssue==='context-limit-deferred';
        const finishLimited=peerContextDeferred||['limited','limit-deferred'].includes(row.issue);
        if(finishLimited&&row.issue==='limited'&&(!row.source||row.source==='biquote'))
          onFinishSessionLimit?.(row.retryAfterAt??0);
        if(!newer&&!verifiedClosure&&!finishLimited)return;
        // A skipped (or refused) optional refresh hasn't erased the earlier
        // check. Don't send it to the initial catalog backlog as unread.
        const finishWindow=newer&&(row.limitStage==='context'||peerContextDeferred)?scanClosedWindowEvidence(row):null;
        const merged=finishLimited?{...prior,finishRefreshIssue:row.issue??row.contextIssue,
          ...((row.issue==='limited'||peerContextDeferred)&&row.scanCheck?{finishRefreshCheck:{...row.scanCheck,
            ...(finishWindow?{baseCloseAt:row.closedAt,closedWindow:finishWindow}:{})}}:{})}:mergeScanCheck(prior,row);
        rows.set(row.symbol,merged);options.onRow?.(merged);
        if(newer&&!finishLimited)onRefreshRow?.(row);
      }});
  }catch(error){
    signal?.throwIfAborted();
    if(!deadline.signal.aborted)throw error;
  }finally{deadline.close();}
  return [...rows.values()].sort((a,b)=>Number(b.kind==='scenario')-Number(a.kind==='scenario'));
}

const rankConfirmation=c=>c?.status==='eligible'?0:c?.execution?1:c?3:2;

export function splitTradeCandidates(rows){
  return { candidates:rows.filter(r=>r.kind==='scenario')
    .sort((a,b)=>rankConfirmation(a.confirmation)-rankConfirmation(b.confirmation)||
      (b.confirmation?.execution?.ratio??-1)-(a.confirmation?.execution?.ratio??-1)||
      (a.distanceAtr??Infinity)-(b.distanceAtr??Infinity)), other:rows.filter(r=>r.kind!=='scenario') };
}

export function classifyScanResults(rows) {
  const {candidates,other}=splitTradeCandidates(rows);
  return {candidates,noSetup:other.filter(row=>row.kind==='none'),feedIssues:other.filter(row=>row.kind!=='none')};
}

const scanFilters=[
  ['all','All results','Tüm sonuçlar'],['confirmed','Confirmed, backed by history','Teyitli ve geçmiş test destekli'],
  ['technical','Technical reference only','Yalnız teknik referans'],['waiting','Waiting for a trigger','Tetik bekliyor'],
  ['blocked','No current entry','Güncel giriş yok'],['cost','Cost filter','Masraf filtresi'],['none','No scenario','Senaryo yok'],['data','Not assessed','Değerlendirilemeyenler'],
];
export function scanResultStage(row){
  if(row.kind!=='scenario')return row.kind==='none'?(['cost-impossible','confirmation-risk'].includes(row.adaptiveReason)?'cost':'none'):'data';
  if(row.adaptiveRead?.reason==='window'&&!row.adaptiveRead.levels)return 'blocked';
  if(row.adaptiveRead?.levels)return 'technical';
  if(row.confirmation?.status==='eligible')return 'confirmed';
  if(row.confirmation?.execution)return 'technical';
  return row.confirmation?'blocked':'waiting';
}

export const scanShortlistLimit=10;
export const scanDisplayBatch=20;
export function scanCoverage(rows,total=rows.length) {
  const unique=new Map(rows.map(row=>[row.symbol,row]));
  const completed=[...unique.values()].filter(row=>!scanRowDeferred(row));
  const assessed=completed.filter(row=>scanResultStage(row)!=='data').length;
  return {total,checked:completed.length,assessed,unavailable:completed.length-assessed,pending:Math.max(0,total-completed.length)};
}
// An expired valid assessment is not a provider read failure.
const expiredAssessment=row=>row.kind==='scan-expired'&&isAssessed({kind:row.scanCheck?.state});
export function scanCoverageBreakdown(rows,total=rows.length){
  const unique=[...new Map(rows.map(row=>[row.symbol,row])).values()];
  const coverage=scanCoverage(unique,total);
  const session=scanSessionCounts(unique);
  const deferred=unique.filter(row=>scanRowDeferred(row)).length;
  const notStarted=Math.max(0,coverage.pending-deferred);
  const expiredAssessments=unique.filter(expiredAssessment).length;
  return {...coverage,...session,expiredAssessments,
    issues:Math.max(0,coverage.unavailable-session.closed-session.awaitingClose-session.expiredSessions-expiredAssessments),deferred,notStarted};
}
// Use the same newest-per-symbol rule as coverage counters; do not count
// expired results or verified sessions again as underlying feed issues.
export function adamScanCoverageDataReasons(rows){
  const unique=[...new Map(rows.map(row=>[row.symbol,row])).values()];
  return Object.fromEntries(scanDataBreakdown(unique.filter(row=>!scanRowDeferred(row)&&
    !verifiedSessionRow(row)&&row.kind!=='session-expired'&&!expiredAssessment(row))));
}
function scanContextDetail(row){
  if(row.kind!=='adaptive-context')return null;
  if(row.contextIssue==='native-hourly-not-configured')return 'not-configured';
  if((row.issue==='limited'&&row.limitStage==='context')||row.contextIssue==='context-limit-deferred')return 'provider-limit';
  if(row.contextIssue==='wrong-source'||row.adaptiveCoverage?.issue==='conflict')return 'conflict';
  if(row.adaptiveCoverage?.issue==='overlap')return 'overlap';
  if(row.adaptiveCoverage?.issue==='gaps')return 'gaps';
  return ['network','timeout','browser'].includes(row.contextIssue)?'connection':null;
}
// Optional count evidence comes only from a verified native context check.
function scanContextEvidence(row,detail){
  const coverage=row.adaptiveCoverage;
  if((detail!=='gaps'&&detail!=='overlap')||coverage?.issue!==detail)return null;
  const interval=String(row.interval)==='5'&&coverage.interval==null?'H1':
    String(row.interval)==='60'&&coverage.interval==='240'?'H4':null;
  const required=detail==='gaps'?24:18,observed=detail==='gaps'?coverage.hours:coverage.matches;
  return interval&&coverage.required===required&&Number.isSafeInteger(observed)&&observed>=0&&observed<required?
    {interval,observed,required}:null;
}
export function adamScanSymbolStatus(rows,catalog){
  const newest=new Map(rows.map(row=>[row.symbol,row]));
  const symbols=tradeScanUniverse(catalog);
  return symbols.map(symbol=>{
    const row=newest.get(symbol);
    if(!row)return {symbol,code:'not-started'};
    const code=scanRowDeferred(row)?'deferred':
      expiredAssessment(row)?'expired':
      row.kind==='session-expired'?'session-expired':
      scanDataReason(row)||'checked';
    const source=sourceOf(row);
    const contextDetail=scanContextDetail(row);
    const contextEvidence=code==='context'?scanContextEvidence(row,contextDetail):null;
    return {symbol,code,...(source?{source}:{}),...(contextDetail?{contextDetail}:{}),...(contextEvidence?{contextEvidence}:{})};
  });
}
export function scanResultHeadline({assessed,pending},{hasShortlist},phrase){
  if(hasShortlist)return pending?
    phrase('Provisional shortlist','Geçici kısa liste'):phrase('Current shortlist','Güncel kısa liste');
  if(!assessed)return phrase('No assessment available yet','Henüz değerlendirme sonucu yok');
  if(pending)return phrase('No Top 10 result so far; checks pending','Henüz ilk 10 sonucu yok; tarama eksik');
  return phrase('No Top 10 result in assessed markets','Değerlendirilen piyasalarda ilk 10 sonucu yok');
}
export function scanCoverageCopy({total,assessed,pending,expiredAssessments=0},phrase){
  const missing=Math.max(0,total-assessed);
  const headline=expiredAssessments?phrase(
    assessed+'/'+total+' current assessments · '+expiredAssessments+' expired',
    assessed+'/'+total+' güncel değerlendirme · '+expiredAssessments+' değerlendirme eskidi'
  ):missing?phrase(
    assessed+' of '+total+' symbols could be assessed',
    total+' sembolden yalnızca '+assessed+' tanesi değerlendirildi'
  ):'';
  if(!assessed) {
    const empty=expiredAssessments?phrase('Earlier assessments expired; no current result until a refresh.',
      'Önceki değerlendirmelerin süresi doldu. Yenileme tamamlanana kadar güncel sonuç yok.'):phrase('There is no scenario result yet. No symbol could be assessed.',
      'Henüz senaryo sonucu yok. Hiçbir sembol değerlendirilemedi.');
    return {headline,emptyTop:empty,emptyAll:empty};
  }
  const scope=missing?phrase(
    ' No conclusion for the other '+missing+' symbols.'+(pending?' The scan is incomplete.':''),
    ' Kalan '+missing+' sembol için sonuç yok.'+(pending?' Tarama tamamlanmadı.':'')
  ):'';
  return {
    headline,
    emptyTop:phrase('No current setup qualified for the Top 10 among the '+assessed+' assessed symbols.',
      'Değerlendirilen '+assessed+' sembolde ilk 10’a girecek güncel senaryo bulunmadı.')+scope,
    emptyAll:phrase('No qualifying scenario among the '+assessed+' assessed symbols.',
      'Değerlendirilen '+assessed+' sembolde koşulları sağlayan senaryo bulunmadı.')+scope,
  };
}
export function scanShortlist(rows){
  const present=new Map();
  for(const row of rows){
    if(row?.kind!=='scenario'||!row.symbol)continue;
    const adaptive=row.adaptiveRead;
    const proof=row.confirmation;
    const levels=adaptive?(adaptive.trial==='active'&&adaptive.levels&&!adaptive.levels.management?adaptive.levels:null):proof?.levels;
    const ratio=adaptive?.remainingRatio??proof?.execution?.ratio;
    if(!levels||![levels.entry,levels.stop,levels.target,ratio].every(Number.isFinite)||ratio<=0||
      (levels.entry-levels.stop)*(levels.target-levels.entry)<=0)continue;
    const ranked={row,ratio,tier:adaptive||proof.status!=='eligible'?1:0};
    const old=present.get(row.symbol);
    if(!old||ranked.tier<old.tier||ranked.tier===old.tier&&ranked.ratio>old.ratio)present.set(row.symbol,ranked);
  }
  return [...present.values()].sort((a,b)=>a.tier-b.tier||b.ratio-a.ratio||
    (b.row.closedAt??0)-(a.row.closedAt??0)||a.row.symbol.localeCompare(b.row.symbol))
    .slice(0,scanShortlistLimit).map(item=>item.row);
}
const deferredScanIssues=new Set(['limited','limit-deferred','cancelled','connection-deferred']);
// The base scan completed when only the optional context request was rejected.
const scanRowDeferred=row=>row.limitStage!=='context'&&deferredScanIssues.has(row.issue);
export function deferredScanSymbols(rows){
  return tradeScanUniverse(rows.filter(row=>scanRowDeferred(row)).map(row=>row.symbol));
}
const isAssessed=row=>row.kind==='scenario'||row.kind==='none';
export function scanRowExpiry(row){
  const step=Number(row.interval)*60;
  if((!isAssessed(row)&&row.kind!=='adaptive-context')||![300,3600,14400].includes(step)||!Number.isSafeInteger(row.closedAt)||row.closedAt<=0)return Infinity;
  return row.closedAt+step+120;
}
const verifiedSessionRow=row=>row.kind==='closed'||row.kind==='reopened-awaiting';
const scanSessionExpiry=row=>verifiedSessionRow(row)&&Number.isFinite(row.sessionCheckedAt)?
  (row.sessionCheckedAt+marketStatusMaxAgeMs)/1000:Infinity;
const dataReasonLabels={
  stale:['Stale candles','Güncel olmayan mum'],
  closed:['Market closed (provider confirmed)','Piyasa kapalı (kaynak teyitli)'],
  'session-open':['Market reopened; waiting for a closed candle','Piyasa açıldı; mum kapanışı bekleniyor'],
  context:['Higher timeframe unavailable','Üst zaman dilimi eksik'],
  candles:['Missing or interrupted candle history','Eksik veya kesintili mum dizisi'],
  connection:['Connection or timeout','Bağlantı veya zaman aşımı'],
  provider:['Provider error or rejection','Kaynak hatası veya erişim reddi'],
  integrity:['Instrument or price did not match','Sembol veya fiyat uyuşmazlığı'],
  pending:['Scan not completed','Tarama tamamlanmadı'],
  refresh:['Scan needs refreshing','Tarama yenilenmeli'],
  unknown:['Other data issues','Diğer veri sorunları'],
};
export function scanDataReason(row){
  if(scanResultStage(row)!=='data')return null;
  if(scanRowDeferred(row))return 'pending';
  if(row.kind==='stale'||row.issue==='older')return 'stale';
  if(row.kind==='closed')return 'closed';
  if(row.kind==='reopened-awaiting')return 'session-open';
  if(row.kind==='adaptive-context')return 'context';
  if(['insufficient','gap'].includes(row.kind)||row.issue==='no-candles')return 'candles';
  if(row.kind==='offline'||['timeout','network','browser'].includes(row.issue))return 'connection';
  if(['server','forbidden'].includes(row.issue))return 'provider';
  if(['wrong-source','conflicting-candles'].includes(row.issue))return 'integrity';
  if(['scan-expired','session-expired','scan-settings-changed','scan-cost-changed'].includes(row.kind))return 'refresh';
  return 'unknown';
}
function scanLimitEvidence(row){
  return row.issue==='limited'&&['session','candles','context'].includes(row.limitStage)?
    {limitStage:row.limitStage,retryAfterAt:row.retryAfterAt}:{};
}
function recordScanCheck(row,at){
  if(!Number.isFinite(at)||at<=0||at>8640000000000000)return null;
  // Retain the first failed window even when a later read replaces its candles.
  // Keep this bounded and price-free; a status-only check has no window.
  const intervalMinutes=Number(row.interval);
  const window=['stale','gap','insufficient'].includes(row.kind)&&!row.contextIssue&&
    [5,60,240].includes(intervalMinutes)&&row.closedAt*1000<=at?scanClosedWindowEvidence(row):null;
  return {at,state:row.kind,reason:scanDataReason(row),issue:row.issue??row.contextIssue??null,
    ...scanLimitEvidence(row),...(window?{baseCloseAt:row.closedAt,closedWindow:window,intervalMinutes,source:sourceOf(row)}:{})};
}
// Export bounded time evidence, not prices. Anchor to the latest verified
// candle rather than wall clock: this is not a claim of missed market hours.
function scanMissingCloseEvidence(row){
  const step=Number(row.interval)*60,bars=row.candles;
  if(row.feed.interruption!=='gap'||![300,3600,14400].includes(step)||
    !Array.isArray(bars)||bars.length!==row.feed.count||bars.length<2||
    row.closedAt>8640000000000)return {};
  const opens=bars.map(bar=>bar?.[0]),latest=row.closedAt-step;
  if(opens.at(-1)!==latest||opens.some((open,i)=>!Number.isSafeInteger(open)||open<=0||
    (latest-open)%step!==0||(i>0&&open<=opens[i-1])))return {};
  const present=new Set(opens),missing=[];
  for(let open=Math.max(opens[0],latest-23*step);open<latest;open+=step)
    if(!present.has(open))missing.push(new Date((open+step)*1000).toISOString());
  // The aggregate spans the observed candles, which may stretch beyond
  // these 24 clock slots. Report an older count only if both spans agree
  // with the independently calculated feed diagnostic.
  const total=(latest-opens[0])/step+1-opens.length;
  const older=total===row.feed.missing?total-missing.length:0;
  return {...(missing.length?{missingCloseTimes:missing}:{}),
    ...(older>0?{missingOutsideRecentWindow:older}:{})};
}
function scanClosedWindowEvidence(row){
  const feed=row.feed;
  if(!sourceOf(row)||!Number.isSafeInteger(row.closedAt)||row.closedAt<=0||!feed||
    ![feed.count,feed.contiguous,feed.breaks,feed.missing].every(n=>Number.isSafeInteger(n)&&n>=0)||
    feed.count>24||feed.contiguous>feed.count)return null;
  return {closedCount:feed.count,consecutiveCount:feed.contiguous,requiredCount:24,
    breaks:feed.breaks,missing:feed.missing,interruption:['gap','invalid'].includes(feed.interruption)?feed.interruption:null,
    ...scanMissingCloseEvidence(row)};
}
function mergeScanCheck(prior,row){
  const first=prior?.firstScanCheck??prior?.scanCheck;
  let next=first?{...row,firstScanCheck:first,...(!row.scanCheck&&prior.scanCheck?{scanCheck:prior.scanCheck}:{})}:row;
  // An update that provides no candles must not make an older window
  // current. Keep its dated diagnostics across verified session updates
  // and actual failed reads, only for the same market/feed/interval.
  const source=sourceOf(row);
  const recordedAt=['closed','reopened-awaiting'].includes(row.kind)&&source==='biquote'?row.sessionCheckedAt:
    row.kind==='unavailable'?row.scanCheck?.at:undefined;
  if(prior&&!row.feed&&!row.closedAt&&Number.isFinite(recordedAt)&&
    prior.symbol===row.symbol&&prior.interval===row.interval&&sourceOf(prior)===source&&
    source&&[5,60,240].includes(Number(row.interval))){
    const checked=prior.scanCheck?.at;
    const window=scanClosedWindowEvidence(prior);
    const recorded=next.previousCandleObservation??(window&&Number.isFinite(checked)&&
      checked>=prior.closedAt*1000&&checked<=recordedAt?
      {observedAt:checked,closedAt:prior.closedAt,window}:prior.previousCandleObservation);
    if(recorded)next={...next,previousCandleObservation:recorded};
  }
  return prior&&prior.symbol===next.symbol&&prior.interval===next.interval&&prior.source===source?
    retainScanOpen(next,prior.openSession):next;
}
export function scanPreviousDiagnosis(row,phrase){
  const current=scanDataReason(row), previous=row.scanCheck;
  if(!current||!previous?.reason||current===previous.reason)return '';
  const reason=previous.reason==='context'&&previous.issue==='timeout'?
    phrase('Higher timeframe timed out','Üst zaman dilimi zaman aşımı'):
    phrase(...dataReasonLabels[previous.reason]);
  return phrase('At the last check: ','Son kontrolde: ')+reason+' · '+phrase('Now: ','Şimdi: ')+phrase(...dataReasonLabels[current]);
}
function scanSessionCounts(rows) {
  let closed=0,awaitingClose=0,expiredSessions=0;
  for(const row of rows){
    const reason=scanDataReason(row);
    if(reason==='closed')closed++;
    else if(reason==='session-open')awaitingClose++;
    else if(reason==='refresh'&&row.kind==='session-expired')expiredSessions++;
  }
  return {closed,awaitingClose,expiredSessions};
}
export function scanGapRecoveryText(row,now,phrase,formatTime){
  const count=row?.feed?.contiguous,close=row?.gapRecheckCloseAt;
  const short=row?.kind==='insufficient'&&row.feed?.kind==='short';
  if((!short&&(row?.kind!=='gap'||row.feed?.interruption!=='gap'))||!Number.isSafeInteger(count)||count<1||count>=24||
    !Number.isSafeInteger(close)||!Number.isFinite(now))return '';
  if(now>=close)return phrase('The earliest close has passed. Recheck the data; a complete window is not confirmed.',
    'En erken kapanış saati geçti. Veriyi yeniden kontrol et; pencerenin tamamlandığı teyit edilmedi.');
  const stamp=formatTime(close);
  if(short)return phrase((24-count)+' more closes are needed. Earliest full window close: '+stamp+' (data availability is not guaranteed).',
    (24-count)+' kapanış daha gerekli. En erken tam pencere kapanışı: '+stamp+' (veri gelişi garanti değil).');
  return phrase('If the gap remains, '+(24-count)+' more closes are needed. Earliest full window close: '+stamp+' (data availability is not guaranteed).',
    'Boşluk kalırsa '+(24-count)+' kapanış daha gerekli. En erken tam pencere kapanışı: '+stamp+' (veri gelişi garanti değil).');
}
export function scanDataBreakdown(rows) {
  const counts=new Map();
  for(const row of rows){
    const reason=scanDataReason(row);
    if(reason)counts.set(reason,(counts.get(reason)??0)+1);
  }
  return [...counts].sort(([a,x],[b,y])=>y-x||Object.keys(dataReasonLabels).indexOf(a)-Object.keys(dataReasonLabels).indexOf(b));
}
const adaptiveEntryExpiry=row=>row.adaptiveRead?.levels&&Number.isFinite(row.adaptiveRead.expiry)?row.adaptiveRead.expiry:Infinity;
export function refreshScanResult({confirmation,...row},{now,online=true,cost,horizon,levelMode}){
  if(verifiedSessionRow(row)&&(!online||!Number.isFinite(row.sessionCheckedAt)||
     now*1000<row.sessionCheckedAt||now>=scanSessionExpiry(row)))
    return {...row,kind:'session-expired',...(row.kind==='reopened-awaiting'?{lastSessionState:'open'}:{})};
  const identity={symbol:row.symbol,interval:row.interval,source:row.source,closedAt:row.closedAt,candles:row.candles,...(row.feed?{feed:row.feed}:{}),
    scanCheck:row.scanCheck,firstScanCheck:row.firstScanCheck,
    ...(row.finishRefreshIssue?{finishRefreshIssue:row.finishRefreshIssue}:{}),
    ...(row.finishRefreshCheck?{finishRefreshCheck:row.finishRefreshCheck}:{})};
  if((isAssessed(row)||row.kind==='adaptive-context')&&row.scanSettings&&
     ((horizon!==undefined&&horizon!==row.scanSettings.horizon)||(levelMode!==undefined&&levelMode!==row.scanSettings.levelMode)))
    return {...identity,kind:'scan-settings-changed'};
  if((isAssessed(row)||row.kind==='adaptive-context')&&!online)return {...identity,kind:'offline'};
  if(now>=scanRowExpiry(row))return {...identity,kind:'scan-expired'};
  if(Number.isFinite(row.adaptiveCost)&&Number.isFinite(cost)&&cost!==row.adaptiveCost)
    return {...identity,kind:'scan-cost-changed'};
  if(now>=adaptiveEntryExpiry(row))return {...row,adaptiveRead:{...row.adaptiveRead,levels:null,reason:'window',remainingRatio:undefined}};
  if(confirmation&&now<confirmation.expiresAt){
    return {...row,confirmation:typeof cost==='number'&&cost!==confirmation.cost?
      {...confirmation,status:'unproven',reason:'cost-changed',execution:undefined,levels:null}:confirmation};
  }
  if(confirmation&&row.kind==='scenario'&&!row.mode){
    return {...row,confirmation:{...confirmation,status:'unproven',reason:'window',execution:undefined,levels:null}};
  }
  return row;
}
// A retained historical confirmation can explain why levels disappeared,
// but it must not draw an apparently current trigger in the preview.
export function scanPreviewReference(row){
  if(row.adaptiveRead){
    const view=adaptiveReferenceDisplay(row.adaptiveRead);
    return {levels:view.levels,trigger:view.levels?row.adaptiveRead.trigger:view.trigger};
  }
  if(row.confirmation){
    const levels=row.confirmation.levels??null;
    return {levels,trigger:levels?row.confirmation.plan?.entry??null:null};
  }
  return {levels:null,trigger:row.kind==='scenario'&&row.mode?row.entry:null};
}
function matchingScanCandidate(current,drawn,plan){
  if(current?.kind!=='scenario'||!drawn||!plan||current.symbol!==drawn.symbol||
    current.interval!==drawn.interval||current.source!==drawn.source||current.closedAt!==drawn.closedAt)return null;
  const fields=['mode','direction','entry','stop','target','ruleVersion','pattern','minBody','minClearance','stopBasis','targetBasis'];
  return [current,...(current.alternatives??[])].find(candidate=>fields.every(key=>candidate[key]===plan[key]))??null;
}
export function sameWatchCandidate(current,drawn,plan){
  return Boolean(matchingScanCandidate(current,drawn,plan));
}
export function scanOverview(rows,filter='all'){
  const counts=Object.fromEntries(scanFilters.map(([key])=>[key,0]));
  counts.all=rows.length;
  for(const row of rows)counts[scanResultStage(row)]++;
  return {counts,visible:filter==='all'?rows:rows.filter(row=>scanResultStage(row)===filter)};
}

// Assign every known catalog member once. A configured route does not
// imply a request went out or that a candle was received.
function scanAuditCatalog(latest,catalog,total,sourceFor){
  if(!Array.isArray(catalog))return {};
  const names=new Set(tradeScanUniverse(catalog));
  if(names.size!==total||latest.some(row=>!names.has(row.symbol)))return {};
  const bySymbol=new Map(latest.map(row=>[row.symbol,row]));
  const groups=new Map(),notStartedSymbols=[];
  for(const symbol of names){
    const row=bySymbol.get(symbol);
    const expectedSource=sourceOf({source:sourceFor?.(symbol)})||null;
    const source=sourceOf(row)||expectedSource||'unknown';
    if(!groups.has(source))groups.set(source,{rows:[],total:0});
    const group=groups.get(source);
    group.total++;
    if(row)group.rows.push(row);
    else notStartedSymbols.push({symbol,expectedSource});
  }
  return {coverageBySource:Object.fromEntries([...groups].map(([name,group])=>
    [name,scanCoverageBreakdown(group.rows,group.total)])),notStartedSymbols};
}
// Portable diagnostics, not a trading signal or a raw price export.
export function scanAuditSnapshot(rows,{style,total=rows.length,catalog,sourceFor,now=Date.now(),biquoteNotBefore}={}){
  const iso=ms=>Number.isFinite(ms)&&ms>0&&ms<=8640000000000000?new Date(ms).toISOString():null;
  const windowEvidence=row=>{
    const window=scanClosedWindowEvidence(row);
    if(!window)return {};
    const earliest=Number.isFinite(windowRecoveryDue(row))?iso(row.gapRecheckCloseAt*1000):null;
    return {closedWindow:{...window,...(earliest?{earliestCompleteClose:earliest}:{})}};
  };
  const rateLimit=value=>value.limitStage?{stage:value.limitStage,retryAfter:iso(value.retryAfterAt)}:null;
  const check=value=>{
    if(!value)return null;
    const limit=rateLimit(scanLimitEvidence(value));
    return {checkedAt:iso(value.at),state:value.state,reason:value.reason,issue:value.issue,
      ...(limit?{rateLimit:limit}:{}),
      ...(value.source&&value.intervalMinutes?{source:value.source,intervalMinutes:value.intervalMinutes}:{}),
      ...(value.closedWindow?{lastCandleClose:iso(value.baseCloseAt*1000),closedWindow:{...value.closedWindow}}:{})};
  };
  const latest=[...new Map(rows.map(row=>[row.symbol,row])).values()];
  const groups=scanCoverageBreakdown(latest,total);
  const items=latest.map(row=>{
    const contextDetail=scanContextDetail(row),contextEvidence=scanContextEvidence(row,contextDetail);
    return {
    symbol:row.symbol,source:sourceOf(row)||null,
    status:scanResultStage(row),reason:scanDataReason(row),state:row.kind,
    issue:row.issue??row.contextIssue??null,
    ...(contextDetail?{contextDetail}:{}),...(contextEvidence?{contextEvidence}:{}),
    ...(row.finishRefreshIssue?{finishRefreshIssue:row.finishRefreshIssue}:{}),
    ...(row.finishRefreshCheck?{finishRefreshCheck:check(row.finishRefreshCheck)}:{}),
    lastCandleClose:iso(row.closedAt*1000),lastQuote:iso(row.quoteAt),
    sessionCheckedAt:iso(row.sessionCheckedAt),
    ...(row.lastSessionState==='open'?{lastSessionState:'open'}:{}),
    ...windowEvidence(row),
    ...(row.previousCandleObservation?{previousCandleObservation:{
      source:sourceOf(row),intervalMinutes:Number(row.interval),observedAt:iso(row.previousCandleObservation.observedAt),
      lastCandleClose:iso(row.previousCandleObservation.closedAt*1000),closedWindow:{...row.previousCandleObservation.window}
    }}:{}),
    ...(row.kind==='stale'&&row.openSession?{sessionObservation:{state:'open',checkedAt:iso(row.openSession.checkedAt),quoteAt:iso(row.openSession.quoteAt)}}:{}),
    firstCheck:check(row.firstScanCheck??row.scanCheck),latestRecordedCheck:check(row.scanCheck),
    };
  });
  // This is the scheduler's effective hold, not a guarantee the provider
  // will accept traffic at that time. Never present an expired hold as active.
  const activeWait=biquoteNotBefore>now?iso(biquoteNotBefore):null;
  return {schema:'adam-scan-audit-v2',exportedAt:iso(now),profile:style,
    ...(activeWait?{activeProviderCooldown:{source:'biquote',notBefore:activeWait}}:{}),
    intervalMinutes:Number(tradeProfiles[style]?.interval)||null,
    coverage:scanCoverage(latest,total),
    ...scanAuditCatalog(latest,catalog,total,sourceFor),
    coverageDetail:{closed:groups.closed,awaitingClose:groups.awaitingClose,dataIssues:groups.issues,deferred:groups.deferred,notStarted:groups.notStarted,
      ...(groups.expiredAssessments?{expiredAssessments:groups.expiredAssessments}:{}),
      ...(groups.expiredSessions?{expiredSessions:groups.expiredSessions}:{})},
    reasons:Object.fromEntries(scanDataBreakdown(latest)),items};
}
export function scanSummary(rows,phrase){
  const {counts}=scanOverview(rows);
  if(!counts.all)return '';
  const assessed=counts.all-counts.data;
  const {closed,awaitingClose,expiredSessions}=scanSessionCounts(rows);
  const pending=rows.filter(row=>scanResultStage(row)==='data'&&scanRowDeferred(row)).length;
  const expiredAssessments=rows.filter(expiredAssessment).length;
  const unavailable=counts.data-closed-awaitingClose-pending-expiredAssessments-expiredSessions;
  return [
    (expiredAssessments?phrase('Current assessments: ','Güncel değerlendirme: '):phrase('Assessed: ','Değerlendirilen: '))+assessed+'/'+counts.all,
    counts.confirmed?phrase('Confirmed: ','Teyitli: ')+counts.confirmed:null,
    counts.technical?phrase('Technical only: ','Yalnız teknik: ')+counts.technical:null,
    counts.waiting?phrase('Waiting for a close: ','Kapanış bekliyor: ')+counts.waiting:null,
    counts.blocked?phrase('No current entry: ','Güncel giriş yok: ')+counts.blocked:null,
    counts.none?phrase('No setup: ','Kurulum yok: ')+counts.none:null,
    counts.cost?phrase('Filtered by costs: ','Masraf nedeniyle elendi: ')+counts.cost:null,
    closed?phrase('Market closed: ','Piyasa kapalı: ')+closed:null,
    awaitingClose?phrase('Reopened; waiting for a candle close: ','Seans açıldı, mum kapanışı bekliyor: ')+awaitingClose:null,
    expiredSessions?phrase('Session needs rechecking: ','Seansı yeniden doğrulanacak: ')+expiredSessions:null,
    expiredAssessments?phrase('Expired assessments: ','Eskimiş değerlendirme: ')+expiredAssessments:null,
    unavailable?phrase('Data issues: ','Veri sorunu: ')+unavailable:null,
    pending?phrase('Awaiting scan: ','Tarama bekliyor: ')+pending:null,
  ].filter(Boolean).join(' · ');
}

export function scanLimitSummary(rows,phrase){
  const limiting=rows.filter(row=>row.issue==='limited');
  if(!limiting.length)return '';
  const sources=[...new Set(limiting.map(sourceOf).filter(Boolean))];
  return sources.length&&limiting.every(sourceOf)?
    phrase('Request limit: ','İstek sınırı: ')+sources.join(', '):
    phrase('The provider limited requests','Veri kaynağı istekleri sınırladı');
}
export function scanChartDestination(row,selected=row,{preferConfirmation=true}={}){
  if(!row)return null;
  const proof=row.confirmation;
  if(preferConfirmation&&row===selected&&proof?.levels&&proof.plan?.symbol===row.symbol&&
     String(proof.plan.interval)===String(row.interval)&&proof.plan.source===row.source){
    return {mode:proof.plan.mode,plan:proof.plan};
  }
  return {mode:selected?.mode,plan:row.kind==='scenario'&&selected?.mode?
    {...selected,closedAt:row.closedAt,source:row.source}:null};
}

export function scanCardChartDestination(current,drawn,plan){
  if(!drawn||!plan)return null;
  if(drawn.kind!=='scenario')return {mode:undefined,plan:null};
  const match=matchingScanCandidate(current,drawn,plan);
  return match?scanChartDestination(current,match,{preferConfirmation:false}):null;
}

function element(doc,tag,cls) {
  const el=doc.createElement(tag);if(cls)el.className=cls;return el;
}
const directions={
  'range-up':['Range break above','Bant üstü kırılım'],
  'range-down':['Range break below','Bant altı kırılım'],
  pullback:['Pullback','Geri çekilme'],
  breakout:['Trend breakout','Trend kırılımı'],
};
const rejectionCopy={
  'structural-tie':['Opposite structures have similarly close triggers; no direction is preferred.','Zıt iki yapının tetiği benzer uzaklıkta; model yön seçmedi.'],
  volatility:['Candle movement could not support a valid level calculation.','Mum hareketi geçerli seviye hesabı için yeterli değil.'],
  range:['The last 24 closes did not form a suitable range.','Son 24 mum uygun bir fiyat bandı oluşturmadı.'],
  trend:['Recent highs and lows did not confirm the same direction.','Son tepeler ve dipler aynı yönü doğrulamadı.'],
  'trigger-side':['The last close is already past the model trigger. A new setup is needed.','Son kapanış model tetiğini geçmiş. Yeni kurulum gerekiyor.'],
  'retest-side':['The last close is on the wrong side for a retest setup.','Son kapanış geri çekilme senaryosu için gereken tarafta değil.'],
  'trend-conflict':['The 20-candle average opposes the price structure.','20 mumluk ortalama fiyat yapısına ters.'],
  'wide-stop':['Price structure requires an unusually wide stop.','Fiyat yapısı, oynaklığa göre fazla geniş bir stop gerektiriyor.'],
  room:['There was not enough room to the model target relative to risk.','Model hedefine kalan mesafe riske göre yetersiz.'],
  'at-level':['The latest close is on the trigger, not beyond it.','Son kapanış tam tetik seviyesinde; seviyeyi aşmadı.'],
  distance:['The trigger or retest is too far relative to recent candle movement.','Tetik veya geri çekilme seviyesi mum hareketine göre fazla uzakta.'],
  conditions:['The calculation did not produce a valid setup.','Hesaplama geçerli bir senaryo üretmedi.'],
};
const scanIssueCopy={
  timeout:['The provider did not return the closed candles in time.','Veri kaynağı kapanmış mumları zamanında göndermedi.'],
  network:['The browser could not reach the price source.','Tarayıcı fiyat kaynağına ulaşamadı.'],
  cancelled:['This market was not read before the scan stopped.','Tarama durdurulmadan önce bu piyasa okunmadı.'],
  'connection-deferred':['Not checked: the connection went offline.','Kontrol edilmedi: bağlantı kesildi.'],
  'limit-deferred':['Not checked because of a provider request limit. Other sources can continue.','Kaynağın istek sınırı nedeniyle kontrol edilmedi. Diğer kaynaklar devam edebilir.'],
  'native-hourly-not-configured':['A complete H1 window could not be built from 5m candles; direct H1 is not configured for this market.','5 dk mumlardan tam H1 penceresi oluşmadı; bu sembolde doğrudan H1 okuması yapılandırılmamış.'],
  'context-limit-deferred':['Higher-timeframe candles were not requested because of a provider limit.','Kaynak sınırı nedeniyle üst zaman dilimi mumları istenmedi.'],
  limited:['The provider is temporarily limiting requests. Try later.','Veri kaynağı isteklere geçici sınır koydu. Bir süre sonra dene.'],
  forbidden:['The provider did not permit this browser request.','Veri kaynağı bu tarayıcı isteğine izin vermedi.'],
  server:['The provider reported a temporary service error.','Veri kaynağı geçici bir sunucu hatası bildirdi.'],
  older:['The provider returned older candles; the last accepted chart is kept.','Sağlayıcı daha eski mumlar gönderdi; son kabul edilen grafik korundu.'],
  'wrong-source':['The returned instrument or timeframe did not match.','Gelen veri seçilen ürünle veya zaman dilimiyle uyuşmadı.'],
  'conflicting-candles':['The source returned different prices for the same closed candle.','Kaynak aynı kapanmış mum için çelişen fiyatlar gönderdi.'],
  'no-candles':['The source returned no usable closed candles.','Kaynak kullanılabilir kapanmış mum göndermedi.'],
  browser:['This browser lacks a feature needed by the price source. Update the browser and try again.','Bu tarayıcıda fiyat kaynağının ihtiyaç duyduğu bir özellik yok. Tarayıcıyı güncelle ve tekrar dene.'],
};
export const scanIssueMessage=(kind,phrase)=>Object.hasOwn(scanIssueCopy,kind)?phrase(...scanIssueCopy[kind]):'';
const messages={
  closed:['Provider reported the market closed at the last check.','Sağlayıcı son kontrolde piyasayı kapalı bildirdi.'],
  'session-expired':['Previous check reported closed. Refresh to verify the current session.','Son kontrolde piyasa kapalıydı. Güncel durumu doğrulamak için yenile.'],
  stale:['Latest closed candle is too old','Son kapanmış mum eski'],
  'scan-expired':['A new candle window has passed. Scan again for an updated result.','Yeni mum penceresi geçti. Güncel sonuç için yeniden tara.'],
  'adaptive-context':['Higher-timeframe data is insufficient for adaptive analysis.','Uyarlamalı analiz için üst zaman dilimi verisi yetersiz.'],
  'scan-cost-changed':['Costs changed. Scan again for current levels.','Masraf ayarı değişti. Güncel seviyeler için yeniden tara.'],
  'scan-settings-changed':['Analysis settings changed. Scan again.','Analiz ayarı değişti. Yeniden tara.'],
  offline:['Offline. The last scan cannot verify a current setup.','Çevrimdışı. Son tarama güncel bir senaryoyu doğrulayamıyor.'],
  gap:['Recent candle history has gaps','Son mum dizisinde boşluk var'],
  insufficient:['Not enough confirmed closed candles','Yeterli kapanmış mum yok'],
  unavailable:['Public market data unavailable','Piyasa verisine ulaşılamadı'],
  'reopened-awaiting':['Market reopened; no fresh closed candle verified yet','Piyasa açıldı; yeni mum kapanışı henüz doğrulanmadı'],
  none:['No qualifying scenario yet','Şu an koşulları sağlayan senaryo yok'],
};
export function mountTradeDesk(doc,{anchor,watchAnchor,phrase,symbols,otherSymbols=()=>[],sourceFor,sessionLookup,load,openChart,formatPrice,formatTime,followHorizon=()=>12,study,currentCost,levelMode=()=> 'standard',online=()=>true,automatic=false,autoClock=()=>Date.now(),autoStartupDelay=1800,autoInitialStyle=()=> 'fast',onOpen,onClose}={}) {
  const dial=element(doc,'dialog','trade-desk');dial.id='trade-desk';
  const chrome=element(doc,'div','trade-desk-chrome');
  const top=element(doc,'header','trade-desk-header');
  const heading=element(doc,'h2');heading.id='trade-desk-title';dial.setAttribute('aria-labelledby',heading.id);
  const skip=element(doc,'button');skip.type='button';
  const openButton=element(doc,'button','trade-desk-launch');openButton.type='button';openButton.setAttribute('aria-haspopup','dialog');
  anchor?.after(openButton);
  const autoPanel=element(doc,'div','trade-auto-strip');
  const autoStatus=element(doc,'span','trade-auto-status');
  const autoPause=element(doc,'button','trade-auto-pause');
  autoPause.type='button';
  autoPanel.append(autoStatus,autoPause);autoPanel.hidden=true;
  openButton.after(autoPanel);
  const overviewBand=element(doc,'div','trade-desk-overview');
  const overviewCells=['confirmed','waiting','data'].map(kind=>{
    const cell=element(doc,'button','trade-desk-stat'), value=element(doc,'strong'), label=element(doc,'span');
    cell.type='button';cell.dataset.resultFilter=kind;
    cell.addEventListener('click',()=>{
      filter.value=filter.value===kind?'top':kind;
      if(kind==='data')selectedDataReason='all';
      displayLimits.fill(scanDisplayBatch);refresh();
      if(dial.open)filter.focus({preventScroll:true});
    });
    cell.append(value,label);overviewBand.append(cell);return {cell,kind,value,label};
  });
  overviewBand.hidden=true;
  const quickWatch=element(doc,'button','trade-watch-launch');
  const quickLabel=element(doc,'span'), quickCount=element(doc,'span','trade-watch-count');
  quickWatch.type='button';quickWatch.setAttribute('aria-haspopup','dialog');quickWatch.setAttribute('aria-controls',dial.id);
  quickWatch.append(quickLabel,quickCount);
  (watchAnchor??anchor?.parentElement)?.append(quickWatch);
  skip.autofocus=true;
  const intro=element(doc,'p','trade-desk-intro');
  const row=element(doc,'div','trade-desk-profiles');
  const profilePicker=element(doc,'details','trade-profile-picker'), profileLabel=element(doc,'summary');
  profilePicker.open=true;profilePicker.append(profileLabel,intro,row);
  const state=element(doc,'p','trade-desk-status');state.setAttribute('role','status');
  state.setAttribute('aria-live','polite');
  const handoffNote=element(doc,'p','trade-desk-note');
  handoffNote.setAttribute('role','status');handoffNote.hidden=true;
  const providerWaitNote=element(doc,'p','trade-desk-note');
  providerWaitNote.setAttribute('role','status');providerWaitNote.hidden=true;
  const scanHero=element(doc,'section','trade-desk-hero');
  const heroEyebrow=element(doc,'small','trade-desk-eyebrow');
  const heroTitle=element(doc,'h3','trade-desk-hero-title');
  const heroHelp=element(doc,'p','trade-desk-hero-help');
  const progressBar=element(doc,'progress','trade-desk-progress');
  progressBar.hidden=true;
  scanHero.append(heroEyebrow,heroTitle,heroHelp,progressBar);
  const toolbar=element(doc,'div','trade-desk-expand');
  const expand=element(doc,'button');expand.type='button';
  const renew=element(doc,'button');renew.type='button';renew.hidden=true;
  const retry=element(doc,'button','trade-retry-failed');retry.type='button';retry.hidden=true;
  const results=element(doc,'div','trade-desk-results');
  let confirmationTimer=null;
  const currentRows=()=>{
    const context={online:online(),now:Date.now()/1000,cost:currentCost?.(),horizon:followHorizon(),levelMode:levelMode()};
    return rows.map(row=>refreshScanResult(row,context));
  };
  const noCases=element(doc,'p','trade-desk-meta');
  const coverage=element(doc,'p','trade-desk-meta trade-coverage-quick');
  const coverageLead=element(doc,'h3','trade-desk-status trade-coverage-lead');
  const rankHelp=element(doc,'details','trade-desk-rejected'),rankLabel=element(doc,'summary'),rankCopy=element(doc,'p','trade-desk-meta');
  rankHelp.append(rankLabel,rankCopy);
  const displayLimits=[scanDisplayBatch,scanDisplayBatch,scanDisplayBatch];
  const makeMore=index=>{
    const button=element(doc,'button');button.type='button';button.hidden=true;
    button.addEventListener('click',()=>{
      const from=displayLimits[index];
      displayLimits[index]+=scanDisplayBatch;
      refresh();
      const first=[results,noSetupGroup.list,feedGroup.list][index].children[from];
      const title=first?.querySelector('h3');
      if(title){title.tabIndex=-1;title.focus();}
      else if(button.hidden)filter.focus({preventScroll:true});
    });
    return button;
  };
  const more=Array.from({length:3},(_,index)=>makeMore(index));
  const filterBar=element(doc,'div','trade-scan-filter'),filterLabel=element(doc,'label'),filter=element(doc,'select');
  filter.id='trade-scan-filter';filterLabel.htmlFor=filter.id;
  const topOption=element(doc,'option');topOption.value='top';filter.append(topOption);
  for(const [key] of scanFilters){const option=element(doc,'option');option.value=key;filter.append(option);}
  filter.value='top';
  filterBar.append(filterLabel,filter);
  filter.addEventListener('change',()=>{displayLimits.fill(scanDisplayBatch);refresh();});
  const makeGroup=()=>{
    const disclosure=element(doc,'details','trade-desk-rejected'),title=element(doc,'summary');
    const list=element(doc,'div','trade-desk-results');
    const group={disclosure,title,list,chosen:false};
    title.addEventListener('click',()=>{group.chosen=true;});
    disclosure.append(title,list);return group;
  };
  const noSetupGroup=makeGroup(),feedGroup=makeGroup();
  const dataReasonBar=element(doc,'div','trade-scan-filter'),dataReasonLabel=element(doc,'label'),dataReason=element(doc,'select');
  let selectedDataReason='all',disclosureFilter='';
  dataReason.id='trade-scan-data-reason';dataReasonLabel.htmlFor=dataReason.id;
  dataReasonBar.append(dataReasonLabel,dataReason);
  dataReason.addEventListener('change',()=>{selectedDataReason=dataReason.value;displayLimits[2]=scanDisplayBatch;refresh();});
  const reasonSummary=element(doc,'p','trade-desk-meta');
  feedGroup.disclosure.insertBefore(dataReasonBar,feedGroup.list);
  noSetupGroup.disclosure.append(more[1]);
  feedGroup.disclosure.append(more[2],retry);
  toolbar.append(expand,renew);
  const auditDetails=element(doc,'details','trade-desk-rejected'), auditTitle=element(doc,'summary');
  const auditHint=element(doc,'p','trade-desk-note'), auditSave=element(doc,'button');
  auditSave.type='button';
  auditDetails.hidden=true;
  auditDetails.append(auditTitle,auditHint,auditSave);
  const scanAuditAvailable=()=>phase==='ready'&&rows.length>0;
  function saveScanAudit(){
    if(!scanAuditAvailable())return false;
    const snapshot=scanAuditSnapshot(currentRows(),{style,total:scanCatalog.length,catalog:scanCatalog,sourceFor,now:autoClock(),biquoteNotBefore:biquoteCandleDue});
    const blob=new Blob([JSON.stringify(snapshot,null,2)],{type:'application/json'});
    const href=URL.createObjectURL(blob), link=element(doc,'a');
    link.href=href;link.download='adam-tarama-kaydi.json';link.click();
    setTimeout(()=>URL.revokeObjectURL(href),1000);
    return true;
  }
  auditSave.addEventListener('click',saveScanAudit);
  const foot=element(doc,'p','trade-desk-note');
  const tabs=element(doc,'div','trade-desk-tabs'), scanButton=element(doc,'button');scanButton.type='button';
  const scanHost=element(doc,'section','trade-desk-scan'),watchHost=element(doc,'section','trade-desk-watch');
  tabs.append(scanButton);
  let showingWatch=false;
  const scrollByTab={scan:0,watch:0};
  let returningTo=null, returningWatchKey=null;
  const deskTab=()=>showingWatch?'watch':'scan';
  const saveDeskPosition=()=>{if(dial.open)scrollByTab[deskTab()]=dial.scrollTop;};
  function focusDeskReturn(target){
    const chromeBounds=chrome.getBoundingClientRect();
    const edge=chromeBounds.height===0?top.getBoundingClientRect().bottom:chromeBounds.bottom;
    const r=target.getBoundingClientRect(),bounds=dial.getBoundingClientRect();
    if(r.top<edge+8||r.bottom>bounds.bottom)dial.scrollTop+=r.top-edge-12;
    target.focus({preventScroll:true});
  }
  function restoreDeskPosition(){
    if(!dial.open)return;
    const preferred=deskTab()==='scan'&&returningTo;
    dial.scrollTop=scrollByTab[deskTab()];
    if(showingWatch&&returningWatchKey){
      const selected=returningWatchKey;returningWatchKey=null;
      const card=Array.from(watchHost.querySelectorAll('h3[data-watch-action]')).find(
        node=>node.dataset.watchAction==='record:'+selected);
      focusDeskReturn(card??(watch.filter.disabled?skip:watch.filter));
      return;
    }
    if(!preferred)return;
    returningTo=null;
    const card=Array.from(scanHost.querySelectorAll('h3[data-scan-control]')).find(
      node=>node.dataset.scanControl===preferred&&!node.closest('[hidden]'));
    if(card){
      let parent=card.parentElement;
      while(parent&&parent!==scanHost){
        if(parent.tagName==='DETAILS')parent.open=true;
        parent=parent.parentElement;
      }
      if(card.getClientRects().length){focusDeskReturn(card);return;}
    }
    handoffNote.hidden=false;
    handoffNote.textContent=phrase('The previous result is not in this list now. Check the current filter or show all results.',
      'Önceki sonuç bu listede artık görünmüyor. Filtreyi kontrol et veya tüm sonuçları göster.');
    focusDeskReturn(filterBar.hidden?profileLabel:filter);
  }
  scanButton.addEventListener('click',()=>{
    if(automatic){selectWatch(false);return;}
    if(!showingWatch&&phase==='loading'){interruptScan('cancelled');refresh();}
    else if(!showingWatch&&style&&phase==='ready')void start(style);
    else selectWatch(false);
  });
  const controls=Object.entries(tradeProfiles).map(([id,profile])=>{
    const control=element(doc,'button');control.type='button';
    const title=element(doc,'strong'),detail=element(doc,'span');
    control.append(title,detail);row.append(control);
    control.addEventListener('click',()=>void start(id));
    return {id,profile,control,title,detail};
  });
  top.append(heading,skip);
  scanHost.append(scanHero,overviewBand,state,profilePicker,coverageLead,coverage,reasonSummary,filterBar,providerWaitNote,handoffNote,
    results,more[0],noCases,toolbar,rankHelp,noSetupGroup.disclosure,feedGroup.disclosure,foot,auditDetails);
  chrome.append(top,tabs);
  dial.append(chrome,scanHost,watchHost);doc.body.append(dial);
  const watch=mountTradeWatch(doc,{phrase,anchor:tabs,host:watchHost,load,formatPrice,formatTime,currentCost,
    openChart:(plan,mode,{finished=false,key=null}={})=>{
      returningWatchKey=key;closeDesk();
      // A settled Watch outcome is a record, not a new chart setup.
      if(finished)openChart(plan.symbol,plan.interval);
      else openChart(plan.symbol,plan.interval,plan.mode,plan,mode);
    },onChange:selectWatch,
    onCount:count=>{
      quickLabel.textContent=phrase('Watching','Takiptekiler');
      quickCount.textContent=String(count);quickCount.setAttribute('aria-hidden','true');
      quickWatch.setAttribute('aria-label',phrase('Watching','Takiptekiler')+' ('+count+')');
    }});
  let job=null, pendingScan=null, phase='select', style='', rows=[], progress=[0,0];
  let autoArmed=false,autoPaused=false,autoSeeded=false,backgroundJob=false,autoTimer=null,autoNext=Infinity;
  const autoAttempts=new Map(),autoAnchors=new Map(),sessionAttempts=new Map(),reopenPending=new Map(),reopenLimitRetry=new Map();
  const interruptedAutoMarkets=new Set(),heldInitialBiquote=new Set();
  const firstReadRecovery=new Map(),recoveryAttempted=new Set(),recoveryBlockedSources=new Set();
  const recoveryDelayMs=60000;
  let recoveryBlockedUnknown=false;
  function recordFirstReadRecovery(result,initial,recovers){
    const {symbol,source,issue}=result;
    if(issue==='limited'){
      if(source)recoveryBlockedSources.add(source);
      else recoveryBlockedUnknown=true;
      // Keep first-read candle retries blocked as before. A Biquote session
      // probe can resume after the existing 15-minute backoff, not never.
      if(!source||source==='biquote')deferAutomaticSessions(result.scanCheck?.at??autoClock(),result.retryAfterAt);
      for(const [name,mark] of firstReadRecovery)
        if(recoveryBlockedUnknown||!mark.source||mark.source===source)firstReadRecovery.delete(name);
    }
    if(recovers.has(symbol))recoveryAttempted.add(symbol);
    if(!initial||!['network','timeout'].includes(issue)){
      firstReadRecovery.delete(symbol);
      return;
    }
    // The first-read candle retry guard can survive the provider hold:
    // a previously untouched catalog market might fail only after resuming.
    // Keep that failure eligible for a paced status-only check as well.
    if(source==='biquote'&&(biquoteCandleDue>autoClock()||recoveryBlockedSources.has(source)||recoveryBlockedUnknown)){
      firstReadRecovery.delete(symbol);
      statusOnlyMarkets.add(symbol);
      return;
    }
    if(!recoveryAttempted.has(symbol)&&!firstReadRecovery.has(symbol)&&!recoveryBlockedUnknown&&
      !recoveryBlockedSources.has(source)&&!(recoveryBlockedSources.size&&!source))
      firstReadRecovery.set(symbol,{at:autoClock()+recoveryDelayMs,source});
  }
  const recoveryNext=()=>Math.min(...[...firstReadRecovery].map(([name,mark])=>candleDue(name,mark.at,mark.source)),Infinity);
  let autoSessionJob=null,autoSessionDue=0,peerBeforeStatus=false;
  let biquoteCandleDue=0,manualProviderWait=false;
  const deferAutomaticSessions=(at,retryAfterAt=0)=>{
    biquoteCandleDue=Math.max(biquoteCandleDue,at+autoSessionIntervalMs,retryAfterAt);
    autoSessionDue=Math.max(autoSessionDue,biquoteCandleDue);
    // Cancel parked short candle retries from this feed without forgetting
    // those symbols. The actual 429 lane was never in this recovery queue.
    for(const [name,mark] of firstReadRecovery)if(mark.source==='biquote'){
      firstReadRecovery.delete(name);
      statusOnlyMarkets.add(name);
    }
  };
  const providerCandleDue=(name,source)=>
    (sourceOf({source:sourceFor?.(name)})||sourceOf({source}))==='biquote'?biquoteCandleDue:0;
  const candleDue=(name,due,source)=>Math.max(due,providerCandleDue(name,source));
  const candlePlan=(now,onlyPeer=false)=>planAutoScan([...autoAnchors.values()].filter(row=>
    !onlyPeer||(sourceOf({source:sourceFor?.(row.symbol)})||sourceOf(row))==='Kraken'),
    autoAttempts,now,autoScanBatch,providerCandleDue);
  const reopenedCandleDue=(name,due)=>candleDue(name,due,'biquote');
  const interruptedCandleDue=(name,due)=>candleDue(name,due,autoAnchors.get(name)?.source??(reopenPending.has(name)?'biquote':undefined));
  const interruptedCandlePlans=now=>[...interruptedAutoMarkets]
    .filter(name=>autoAnchors.has(name)||reopenPending.has(name)).map(name=>[name,interruptedCandleDue(name,now)]);
  const statusOnlyMarkets=new Set();
  const sessionProbeRow=row=>{
    if(statusOnlyMarkets.has(row.symbol)){
      if(reopenReadNeedsStatus(row))return {...row,reopenStatusOnly:true};
      if(row.issue==='limit-deferred')return {...row,heldWindowStatusOnly:true};
    }
    return scanSessionRecoveryRow(row,autoAnchors.get(row.symbol));
  };
  const sessionProbePlan=now=>sessionLookup?planAutoSessions(
    rows.map(sessionProbeRow),
    sessionAttempts,now,autoSessionDue):{scope:[],next:Infinity};
  function stopAutoSessions(){
    autoSessionJob?.abort();autoSessionJob=null;
  }
  async function probeAutoSessions(scope,now){
    const controller=new AbortController();autoSessionJob=controller;
    const budget=scanDeadline(controller.signal,11000);
    const priorAttempts=new Map(scope.map(name=>[name,sessionAttempts.get(name)]));
    for(const name of scope)sessionAttempts.set(name,now);
    autoSessionDue=now+autoSessionGroupPaceMs;
    try{
      const read=sessionLookup(scope,budget.signal,{statusOnly:true});
      if(!read)return;
      const marks=await Promise.all(scope.map(async name=>{
        try{return [name,await settledWithin(()=>read(name),budget.signal)];}
        catch(error){
          // Preserve a received provider limit even if the user then leaves
          // while a sibling status is still in flight.
          if(autoSessionJob===controller&&!controller.signal.aborted&&scanFailureReason(error)==='limited')
            deferAutomaticSessions(autoClock(),scanRetryAfterAt(error));
          return [name,null];
        }
      }));
      if(autoSessionJob!==controller||controller.signal.aborted||doc.hidden||!online())return;
      const stamp=autoClock();
      const verified=new Map(marks.filter(([,m])=>['closed','open'].includes(m?.kind)&&
        Number.isFinite(m.quoteAt)&&m.quoteAt>0&&m.quoteAt<=stamp&&
        (m.kind!=='open'||stamp-m.quoteAt<180000)&&visibleBiquoteMarketStatus({marketStatus:m},stamp)));
      rows=rows.map(prior=>{
        const mark=verified.get(prior.symbol);
        if(!mark||!canProbeScanSession(sessionProbeRow(prior))||
          (mark.kind==='closed'&&!closureAfterOpen(mark,prior))||
          (mark.kind==='open'&&mark.quoteAt<(prior.openSession?.quoteAt??0)))return prior;
        autoAnchors.delete(prior.symbol);statusOnlyMarkets.delete(prior.symbol);
        const next={symbol:prior.symbol,interval:prior.interval,source:'biquote',scanSettings:prior.scanSettings,
          kind:mark.kind==='closed'?'closed':'reopened-awaiting',quoteAt:mark.quoteAt,sessionCheckedAt:mark.checkedAt};
        if(mark.kind==='open'){
          next.openSession={checkedAt:mark.checkedAt,quoteAt:mark.quoteAt};
          reopenPending.set(prior.symbol,autoReopenCandleDue(prior.interval,stamp));
          reopenLimitRetry.delete(prior.symbol);
        }
        return mergeScanCheck(prior,{...next,scanCheck:recordScanCheck(next,stamp)});
      });
    }catch(error){
      // Without a verified status preserve the existing diagnosis; a rate
      // limit still applies even if the lookup failed before returning a reader.
      if(autoSessionJob===controller&&!controller.signal.aborted&&scanFailureReason(error)==='limited')
        deferAutomaticSessions(autoClock(),scanRetryAfterAt(error));
    }
    finally{
      budget.close();
      // An explicitly cancelled probe gave no usable observations. Restore
      // prior per-symbol clocks; global group spacing and any 429 still hold.
      if(controller.signal.aborted)for(const [name,previous] of priorAttempts){
        if(sessionAttempts.get(name)!==now)continue;
        if(previous===undefined)sessionAttempts.delete(name);
        else sessionAttempts.set(name,previous);
      }
      if(autoSessionJob===controller)autoSessionJob=null;
    }
    if(dial.open)refresh();
  }
  if(automatic)try{autoPaused=doc.defaultView?.localStorage.getItem(autoScanPauseKey)==='true';}catch{}
  function paintAuto(){
    providerWaitNote.hidden=!manualProviderWait||biquoteCandleDue<=autoClock();
    if(!providerWaitNote.hidden){
      const message=phrase('Biquote scans are on hold until its request cooldown ends. Other sources can continue.',
        'Biquote bekleme süresini doldurana kadar bu kaynaktaki taramalar ertelendi. Diğer kaynaklar devam edebilir.');
      if(providerWaitNote.textContent!==message)providerWaitNote.textContent=message;
    }
    if(!automatic)return;
    autoPanel.hidden=!autoArmed;
    const mode=autoPaused?'paused':!online()?'offline':phase==='loading'?'loading':showingWatch?'watch':'ready';
    autoPanel.dataset.state=mode;
    const title=phrase('Auto scan','Otomatik tarama');
    const rateLimitWait=Number.isFinite(autoNext)&&[...reopenLimitRetry].some(([name,at])=>
      at===autoNext&&reopenPending.get(name)===at);
    const display=mode==='paused'?phrase('paused','duraklatıldı'):
      mode==='offline'?phrase('offline','bağlantı bekleniyor'):
      mode==='loading'?progress.join('/'):
      autoSessionJob?phrase('checking market sessions','seans durumları kontrol ediliyor'):
      mode==='watch'?phrase('new scans wait while Watching is open','Takiptekiler açık; yeni tarama bekliyor'):
      (rateLimitWait||autoNext===biquoteCandleDue&&biquoteCandleDue>autoClock())?phrase('waiting to retry after a provider limit','sağlayıcı sınırı sonrası yeniden deneme bekleniyor'):
      autoSeeded&&Number.isFinite(autoNext)&&sessionProbePlan(autoClock()).next===autoNext&&rows.some(row=>row.kind==='stale'&&row.source==='biquote'||statusOnlyMarkets.has(row.symbol))?
        phrase('waiting to recheck sessions without current candles','Güncel mumu olmayan piyasaların seans kontrolü bekleniyor'):
      autoSeeded&&!autoAnchors.size&&!reopenPending.size&&Number.isFinite(autoNext)&&recoveryNext()!==autoNext?
        phrase('waiting for market reopening','piyasanın açılması bekleniyor'):
      recoveryNext()===autoNext&&Number.isFinite(autoNext)?phrase('retrying unread markets after a short wait','okunamayan piyasalar için yeniden deneme bekleniyor'):
      Number.isFinite(autoNext)?phrase('waiting for next close','mum kapanışı bekleniyor'):
      autoSeeded&&rows.some(row=>scanRowDeferred(row))?
        phrase('some markets are still unchecked','bazı piyasalar hâlâ kontrol edilmedi'):
      autoSeeded&&rows.some(row=>!isAssessed(row)&&!verifiedSessionRow(row))?
        phrase('Current data could not be verified','Güncel veri doğrulanamadı'):
      autoSeeded?phrase('no automatic refresh scheduled','otomatik yenileme planlanmadı'):phrase('starting','başlıyor');
    const label=title+' · '+display;
    if(autoStatus.textContent!==label)autoStatus.textContent=label;
    autoPause.textContent=autoPaused?phrase('Resume','Sürdür'):phrase('Pause','Duraklat');
    autoPause.setAttribute('aria-label',autoPaused?phrase('Resume auto scan','Otomatik taramayı sürdür'):
      phrase('Pause auto scan','Otomatik taramayı duraklat'));
  }
  function queueAuto(delay){
    clearTimeout(autoTimer);autoTimer=null;
    if(!autoArmed||autoPaused||doc.hidden||showingWatch||!online()||!Number.isFinite(delay))return;
    autoTimer=setTimeout(()=>void pumpAuto(),Math.max(25,Math.min(delay,2147483000)));
  }
  async function pumpAuto(){
    autoTimer=null;
    if(!autoArmed||autoPaused||doc.hidden||showingWatch||!online()){paintAuto();return;}
    if(job||autoSessionJob){queueAuto(autoScanPaceMs);return;}
    const preferred=autoInitialStyle();
    const id=style||(Object.hasOwn(tradeProfiles,preferred)?preferred:'fast');
    const now=autoClock();
    if(!autoSeeded){
      const all=tradeScanUniverse([...symbols(),...otherSymbols()]);
      // If bootstrap was interrupted after a provider limit, do not turn
      // the rejected read into a new automatic attempt. Untouched lanes can wait.
      const noNewInitialRead=new Set(rows.filter(row=>row.issue==='limited'||!scanRowDeferred(row)).map(row=>row.symbol));
      const remainingInitial=all.filter(name=>!noNewInitialRead.has(name));
      const scope=remainingInitial.filter(name=>{
        if(providerCandleDue(name)<=now)return true;
        heldInitialBiquote.add(name);
        return false;
      });
      scanCatalog=all;
      if(scope.length)await start(id,false,'',scope);
      else autoSeeded=true;
    }else{
      const candles=candlePlan(now);
      const sessions=sessionProbePlan(now);
      const reopened=[...reopenPending].map(([name,t])=>[name,reopenedCandleDue(name,t)]).sort((a,b)=>a[1]-b[1]);
      const interrupted=interruptedCandlePlans(now);
      const heldDue=heldInitialBiquote.size?biquoteCandleDue:Infinity;
      autoNext=Math.min(candles.next,sessions.next,reopened[0]?.[1]??Infinity,...interrupted.map(([,t])=>t),recoveryNext(),heldDue);
      // At a shared deadline, let one ready independent candle batch go
      // first, then reserve the next turn for status. No overlapping jobs,
      // early Biquote requests or extra status batches.
      const peer=sessions.scope.length&&!peerBeforeStatus?candlePlan(now,true).scope:[];
      if(peer.length){
        peerBeforeStatus=true;
        for(const name of peer)autoAttempts.set(name,now);
        await start(id,false,'',peer);
      }else if(sessions.scope.length){
        peerBeforeStatus=false;
        const probe=probeAutoSessions(sessions.scope,now);paintAuto();await probe;
      }else{
        const newMarkets=reopened.filter(([,t])=>t<=now).map(([symbol])=>symbol);
        const recovering=[...firstReadRecovery].filter(([name,mark])=>candleDue(name,mark.at,mark.source)<=now).map(([symbol])=>symbol);
        const resumed=interrupted.filter(([,t])=>t<=now).map(([symbol])=>symbol);
        const held=heldDue<=now?[...heldInitialBiquote]:[];
        const scope=tradeScanUniverse([...resumed,...newMarkets,...recovering,...held,...candles.scope]).slice(0,autoScanBatch);
        if(!scope.length){paintAuto();queueAuto(autoNext-now);return;}
        for(const name of scope)autoAttempts.set(name,now);
        await start(id,false,'',scope);
      }
    }
    const after=autoClock();
    autoNext=Math.min(candlePlan(after).next,sessionProbePlan(after).next,
      ...[...reopenPending].map(([name,t])=>reopenedCandleDue(name,t)),
      ...interruptedCandlePlans(after).map(([,t])=>t),recoveryNext(),heldInitialBiquote.size?biquoteCandleDue:Infinity);
    paintAuto();
    queueAuto(autoScanPaceMs);
  }
  function beginAutoScan(){
    if(!automatic||autoArmed)return;
    autoArmed=true;paintAuto();queueAuto(autoStartupDelay);
  }
  function setAutoPaused(next,{persist=false}={}){
    if(next===autoPaused)return;
    autoPaused=next;
    if(persist)try{doc.defaultView?.localStorage.setItem(autoScanPauseKey,String(autoPaused));}catch{}
    if(autoPaused){stopAutoSessions();if(backgroundJob)interruptScan('cancelled');}
    paintAuto();queueAuto(250);
    if(dial.open)refresh();
  }
  autoPause.addEventListener('click',()=>setAutoPaused(!autoPaused,{persist:true}));
  let remaining=[], cancelledScan=false,progressPaint=null,scanCatalog=[],finishProgress=null,finishUpdated=0,sessionRechecking=0;
  expand.addEventListener('click',()=>{if(style&&remaining.length)void start(style,true);});
  retry.addEventListener('click',()=>{if(style&&phase==='ready')void start(style,false,'failed');});
  renew.addEventListener('click',()=>{if(style&&phase==='ready')void start(style,false,'refresh');});
  function clearJob(){clearTimeout(progressPaint);progressPaint=null;job?.abort();job=null;pendingScan=null;backgroundJob=false;}
  function selectWatch(yes,{fromOpen=false}={}) {
    const changedTab=yes!==showingWatch;
    if(!fromOpen&&changedTab)saveDeskPosition();
    showingWatch=yes;scanHost.hidden=yes;dial.dataset.deskView=yes?'watch':'results';
    // Do not poll the scheduler while parked on Watch. Returning to results
    // wakes it once; the normal due-time logic still decides what to read.
    if(automatic&&changedTab)queueAuto(yes?Infinity:750);
    heading.textContent=yes?phrase('Watching','Takiptekiler'):
      phrase('Scan for scenarios','Senaryo tara');
    scanButton.setAttribute('aria-pressed',String(!yes));
    watch.show(yes);
    if(dial.open)refresh();
    if(dial.open&&(fromOpen||changedTab))restoreDeskPosition();
  }
  function open(){
    if(dial.open||doc.querySelector('dialog[open]'))return false;
    dial.showModal();onOpen?.();if(automatic)chrome.append(autoPanel);selectWatch(false,{fromOpen:true});return true;
  }
  skip.addEventListener('click',closeDesk);
  dial.addEventListener('cancel',event=>{event.preventDefault();closeDesk();});
  openButton.addEventListener('click',open);
  quickWatch.addEventListener('click',()=>{
    if(dial.open||doc.querySelector('dialog[open]'))return;
    dial.showModal();onOpen?.();if(automatic)chrome.append(autoPanel);selectWatch(true,{fromOpen:true});
  });
  doc.defaultView?.addEventListener('storage',event=>{
    if(automatic&&(event.key===autoScanPauseKey||event.key===null)){
      // Read the latest persisted value instead of replaying queued changes.
      try{
        const storage=doc.defaultView.localStorage;
        if(!event.storageArea||event.storageArea===storage)setAutoPaused(storage.getItem(autoScanPauseKey)==='true');
      }catch{/* Keep the current local choice if storage is blocked. */}
    }
  });
  function suspendDesk(){
    if(phase==='loading'&&!backgroundJob)interruptScan('cancelled');
    else if(!backgroundJob)clearJob();
    selectWatch(false);
    // An automatic scan is independent of this results dialog.
    refresh();
  }
  function closeDesk(){
    if(!dial.open)return;
    handoffNote.hidden=true;handoffNote.textContent='';
    saveDeskPosition();dial.close();if(automatic)openButton.after(autoPanel);suspendDesk();onClose?.();
  }

  function refresh(){
    clearTimeout(confirmationTimer);
    const next=Math.min(...rows.flatMap(r=>[scanRowExpiry(r),scanSessionExpiry(r),adaptiveEntryExpiry(r),r.confirmation?.expiresAt??Infinity,r.gapRecheckCloseAt??Infinity]).filter(t=>t>Date.now()/1000));
    if(Number.isFinite(next)&&dial.open)confirmationTimer=setTimeout(refresh,Math.max(25,next*1000-Date.now()+25));
    openButton.textContent=phrase('Trade desk','İşlem masası');
    scanButton.textContent=automatic?phrase('Results','Sonuçlar'):showingWatch?phrase('New scan','Senaryo tara'):
      phase==='loading'?phrase('Stop scan','Taramayı durdur'):
      phase==='ready'?phrase('Scan again','Yeniden tara'):phrase('New scan','Senaryo tara');
    scanButton.setAttribute('aria-pressed',String(!showingWatch));
    watch.render();
    heading.textContent=showingWatch?phrase('Watching','Takiptekiler'):
      phase==='select'?phrase('What trading style do you want to explore today?','Bugün hangi işlem tarzını incelemek istiyorsun?'):
      phrase('Scan for scenarios','Senaryo tara');
    skip.textContent=phrase('Skip to chart','Grafiğe geç');
    profileLabel.textContent=style?phrase('Timeframe: ','Zaman dilimi: ')+
      phrase(...tradeProfiles[style].labels)+' · '+phrase('change','değiştir'):phrase('Choose a timeframe','Zaman dilimini seç');
    intro.textContent=phrase('All catalog markets are checked at the chosen timeframe, starting with the open chart and favourites.',
      'Seçilen zaman diliminde tüm grafik kataloğu taranır. Önce açık grafik ve favoriler kontrol edilir.');
    for(const {id,profile,control,title,detail} of controls){
      control.setAttribute('aria-pressed',String(id===style));title.textContent=phrase(...profile.labels);
      detail.textContent=phrase(...profile.detail);
    }
    foot.textContent=phase==='loading'?phrase(
      backgroundJob?'The ranking is provisional. You can return to the chart while scanning continues.':'The ranking is provisional while scanning. Close to stop this manual scan.',
      backgroundJob?'Sıralama geçici. Grafiğe dönsen de tarama devam eder.':'Sıralama geçici. Elle başlattığın taramayı kapatarak durdurabilirsin.'):
      phrase('Closed candles only. No orders are sent.','Yalnız kapanmış mumlar; emir gönderilmez.');
    auditDetails.hidden=phase!=='ready'||!rows.length;
    auditTitle.textContent=phrase('Scan record','Tarama kaydı');
    auditHint.textContent=phrase(
      'Download coverage by source, market checks, UTC times and data reasons. No screenshot, account data or scenario levels are included.',
      'Kaynak bazında kapsamı, piyasa kontrollerini, UTC saatlerini ve veri nedenlerini indir. Görsel, hesap bilgisi ve senaryo seviyeleri eklenmez.');
    auditSave.textContent=phrase('Download scan record (JSON)','Tarama kaydını indir (JSON)');
    const assessed=currentRows();
    const shortlist=scanShortlist(assessed);
    const scopeCoverage=scanCoverageBreakdown(assessed,scanCatalog.length);
    const {counts,visible}=scanOverview(assessed,filter.value);
    overviewBand.hidden=phase==='select';
    heroEyebrow.textContent=phrase('ADAM / MARKET SCAN','ADAM / PİYASA TARAMASI')+
      (style?'  ·  '+tradeProfiles[style].interval+phrase(' MIN',' DK'):'');
    heroTitle.textContent=phase==='loading'?phrase('Reading closed candles','Kapanışlar okunuyor'):
      phase==='select'?phrase('Choose your timeframe','Zaman dilimini seç'):
      scanResultHeadline(scopeCoverage,{hasShortlist:shortlist.length>0},phrase);
    heroHelp.textContent=phase==='loading'&&backgroundJob?
      phrase('Return to the chart any time. Results update here.','Grafiğe dönebilirsin. Sonuçlar burada güncellenir.'):
      phrase('Confirmed results, waiting triggers and unavailable markets stay separate.',
        'Teyitli sonuçlar, bekleyen tetikler ve değerlendirilemeyen piyasalar ayrı gösterilir.');
    progressBar.hidden=phase!=='loading'||progress[1]<1;
    progressBar.max=Math.max(1,progress[1]);
    progressBar.value=progress[0];
    progressBar.setAttribute('aria-label',phrase('Scan progress','Tarama ilerlemesi'));
    const metrics=[[counts.confirmed,phrase('Confirmed setups','Teyitli senaryolar')],
      [counts.waiting,phrase('Awaiting trigger','Tetik bekliyor')],
      [counts.data,phrase('Market & data status','Piyasa ve veri durumu')]];
    overviewCells.forEach(({cell,kind,value,label},i)=>{
      cell.setAttribute('aria-pressed',String(filter.value===kind));
      const next=String(metrics[i][0]);
      if(value.textContent!==next)value.textContent=next;
      if(label.textContent!==metrics[i][1])label.textContent=metrics[i][1];
    });
    const coverageCopy=scanCoverageCopy(scopeCoverage,phrase);
    coverageLead.hidden=phase!=='ready'||!coverageCopy.headline;
    coverageLead.textContent=coverageCopy.headline;
    coverage.hidden=phase==='select'||!scopeCoverage.total;
    const groupsCopy=[
      ['checked',phrase('Coverage: ','Kapsam: ')+scopeCoverage.checked+'/'+scopeCoverage.total+phrase(' checked',' kontrol edildi')],
      ['assessed',scopeCoverage.assessed+(scopeCoverage.expiredAssessments?phrase(' current assessments',' güncel değerlendirme'):phrase(' assessed',' değerlendirildi'))],
      ...(scopeCoverage.expiredAssessments?[['expired-assessments',scopeCoverage.expiredAssessments+phrase(' expired assessments',' değerlendirme eskidi')]]:[]),
      ...(scopeCoverage.deferred?[['deferred',scopeCoverage.deferred+phrase(' scans deferred',' tarama ertelendi')]]:[]),
      ...(scopeCoverage.notStarted?[['not-started',scopeCoverage.notStarted+(phase==='loading'?
        phrase(' queued or scanning',' sırada veya taranıyor'):phrase(' not yet scanned',' henüz taranmadı'))]]:[]),
      ...(scopeCoverage.unavailable?[
        ['closed',scopeCoverage.closed+phrase(' sessions closed',' seans kapalı')],
        ...(scopeCoverage.awaitingClose?[['awaiting-close',scopeCoverage.awaitingClose+phrase(' reopened; awaiting a candle close',' seans açıldı, mum kapanışı bekliyor')]]:[]),
        ...(scopeCoverage.expiredSessions?[['expired-sessions',scopeCoverage.expiredSessions+phrase(' sessions need rechecking',' seans yeniden doğrulanacak')]]:[]),
        ['issues',scopeCoverage.issues+phrase(' data issues',' veri sorunu')],
      ]:[]),
    ];
    const scopeKey=JSON.stringify(groupsCopy);
    if(coverage.dataset.scope!==scopeKey){
      coverage.dataset.scope=scopeKey;
      coverage.replaceChildren(...groupsCopy.flatMap(([kind,copy],i)=>{
        const pill=element(doc,'span');pill.dataset.metric=kind;pill.textContent=copy;
        return i?[doc.createTextNode(' · '),pill]:[pill];
      }));
    }
    rankHelp.hidden=filter.value!=='top'||!shortlist.length;
    rankLabel.textContent=phrase('How is the list ranked?','Liste neye göre sıralanıyor?');
    rankCopy.textContent=phrase(
      'Current confirmed setups with qualifying historical tests come first, then technical references. Within each group, higher reward/risk after costs ranks first. This is not a probability of success.',
      'Önce geçmiş test koşullarını karşılayan güncel teyitli senaryolar, sonra teknik referanslar gelir. Her grupta masraf sonrası getiri/risk oranı yüksek olan öne çıkar. Bu bir başarı olasılığı değildir.');
    const {candidates,noSetup,feedIssues:allIssues}=filter.value==='top'?
      {candidates:shortlist,noSetup:[],feedIssues:[]}:classifyScanResults(visible);
    const breakdown=scanDataBreakdown(assessed);
    reasonSummary.hidden=!counts.data||!['top','all','data'].includes(filter.value)||
      (automatic&&filter.value==='top'&&breakdown.every(([reason])=>reason==='closed'));
    reasonSummary.textContent=[
      ...breakdown.map(([reason,count])=>phrase(...dataReasonLabels[reason])+': '+count),
      breakdown.some(([reason])=>reason==='closed')?phrase(
        'Markets reported closed by the provider are skipped; this is not a data error.',
        'Sağlayıcının kapalı bildirdiği piyasalar atlanır; bu bir veri hatası değildir.'):null,
    ].filter(Boolean).join(' · ');
    const hadReasonFocus=dial.open&&!showingWatch&&doc.activeElement===dataReason;
    const wantedReason=selectedDataReason;
    const reasons=new Map(breakdown);
    if(wantedReason!=='all'&&!reasons.has(wantedReason))reasons.set(wantedReason,0);
    const labels=[['all',phrase('All data reasons','Tüm veri nedenleri'),counts.data],
      ...[...reasons].map(([reason,count])=>[reason,phrase(...dataReasonLabels[reason]),count])];
    const optionsKey=JSON.stringify(labels);
    if(dataReason.dataset.options!==optionsKey) {
      dataReason.replaceChildren(...labels.map(([key,label,count])=>{
        const option=element(doc,'option');option.value=key;option.textContent=label+' ('+count+')';return option;
      }));
      dataReason.dataset.options=optionsKey;
    }
    dataReason.value=wantedReason;
    dataReasonBar.hidden=filter.value!=='data'||(wantedReason==='all'&&breakdown.length<2);
    dataReasonLabel.textContent=phrase('Data reason','Veri nedeni');
    const feedIssues=filter.value==='data'&&wantedReason!=='all'?allIssues.filter(row=>scanDataReason(row)===wantedReason):allIssues;
    filterBar.hidden=counts.all===0;
    filterLabel.textContent=phrase('Show results','Sonuçları göster');
    topOption.textContent=phrase('Top 10 · current setups','En iyi 10 · güncel senaryolar')+' ('+shortlist.length+')';
    scanFilters.forEach(([key,en,tr],i)=>{filter.options[i+1].textContent=phrase(en,tr)+' ('+counts[key]+')';});
    const filterChanged=disclosureFilter!==filter.value;
    if(filterChanged)disclosureFilter=filter.value;
    const noCandidates=!candidates.length;
    const openByDefault=[
      [noSetupGroup,['none','cost'].includes(filter.value)||(filter.value==='all'&&noCandidates&&noSetup.length>0)],
      [feedGroup,filter.value==='data'||(filter.value==='all'&&noCandidates&&allIssues.length>0)],
    ];
    for(const [group,open] of openByDefault){
      if(filterChanged){group.chosen=false;group.disclosure.open=open;}
      else if(!group.chosen&&open)group.disclosure.open=true;
    }
    const renewal=scanRenewalScope(assessed,online());
    const renewCount=renewal.scope.length;
    renew.hidden=!renewCount;
    renew.disabled=phase==='loading';
    renew.textContent=(renewal.changed?phrase('Refresh results with current settings','Sonuçları güncel ayarlarla yenile'):
      phrase('Refresh expired results','Eskiyen sonuçları yenile'))+' ('+renewCount+')';
    expand.hidden=!remaining.length;
    toolbar.hidden=!style||(!remaining.length&&!renewCount);
    expand.disabled=phase==='loading'||!online();
    expand.textContent=phrase('Continue unchecked markets','Taranmayanlara devam et')+' · '+remaining.length;
    updateSummary();
    results.setAttribute('aria-busy',String(phase==='loading'));
    const lists=[results,noSetupGroup.list,feedGroup.list];
    const focused=doc.activeElement;
    const hadResultFocus=Boolean(dial.open&&!showingWatch&&lists.some(list=>list.contains(focused)));
    const focusKey=hadResultFocus?focused?.dataset.scanControl:null;
    const opened=new Set(lists.flatMap(list=>Array.from(list.querySelectorAll('details[open][data-scan-detail]'),el=>el.dataset.scanDetail)));
    for(const list of lists)list.replaceChildren();
    noSetupGroup.disclosure.hidden=!noSetup.length;
    feedGroup.disclosure.hidden=!allIssues.length&&!(filter.value==='data'&&wantedReason!=='all');
    const retryCount=scanRetriableMarkets(assessed,online()).length;
    retry.hidden=!retryCount||!allIssues.length;
    retry.disabled=phase==='loading';
    retry.textContent=phrase('Retry unread markets only','Yalnızca okunamayanları yeniden tara')+' ('+retryCount+')';
    noSetupGroup.title.textContent=phrase('No setup or filtered out','Senaryo yok veya masraf filtresine takıldı')+' ('+noSetup.length+')';
    feedGroup.title.textContent=phrase('Not assessed · reasons','Değerlendirilemedi · nedenler')+' ('+feedIssues.length+')';
    const matching=filter.value==='data'?feedIssues.length:visible.length;
    noCases.hidden=phase!=='ready'||(['all','top'].includes(filter.value)?Boolean(candidates.length):Boolean(matching));
    noCases.textContent=filter.value==='top'?coverageCopy.emptyTop:
      filter.value==='all'?coverageCopy.emptyAll:
      phrase('No results match this filter.','Bu filtreye uyan sonuç yok.');
    const groups=[candidates,noSetup,feedIssues];
    for(const [index,group] of groups.entries()){
      const left=Math.max(0,group.length-displayLimits[index]);
      more[index].hidden=!left;
      more[index].textContent=phrase('Show more','Daha fazla göster')+' ('+Math.min(scanDisplayBatch,left)+'/'+left+')';
    }
    for(const data of groups.flatMap((group,index)=>group.slice(0,displayLimits[index]))) {
      const item=element(doc,'article','trade-desk-card');
      item.dataset.kind=data.kind;
      const title=element(doc,'h3'),meta=element(doc,'p','trade-desk-meta');
      markScanControl(title,data,'result-heading');
      title.tabIndex=-1;title.textContent=data.symbol;
      const intervalName=({5:phrase('5 min','5 dk'),60:phrase('1 hour','1 sa'),240:phrase('4 hours','4 sa')})[data.interval]||data.interval;
      const shortcutRank=filter.value==='top'?shortlist.indexOf(data)+1:0;
      const ratio=data.adaptiveRead?.remainingRatio??data.confirmation?.execution?.ratio;
      const rank=shortcutRank&&Number.isFinite(ratio)?'#'+shortcutRank+' · '+phrase('Net reward/risk ','Masraf sonrası getiri/risk ')+
        new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumFractionDigits:2}).format(ratio)+'R':'';
      const diagnostic=data.kind!=='scenario'&&data.kind!=='none';
      const timestamp=data.closedAt&&formatTime(data.closedAt);
      const quoteTime=Number.isFinite(data.quoteAt)&&formatTime(data.quoteAt/1000);
      const sessionTime=Number.isFinite(data.sessionCheckedAt)&&formatTime(data.sessionCheckedAt/1000);
      meta.textContent=[rank,intervalName,data.source||(diagnostic?sourceFor?.(data.symbol):''),timestamp&&(diagnostic?
        phrase('Last candle close: ','Son mum kapanışı: ')+timestamp:timestamp),sessionTime&&phrase('Session checked: ','Seans kontrolü: ')+sessionTime,quoteTime&&phrase('Last quote: ','Son kotasyon: ')+quoteTime].filter(Boolean).join(' · ');
      if(data.symbol==='COPPERUSDT')title.textContent=phrase('Copper aggregate · COPPERUSDT','Bileşik bakır · COPPERUSDT');
    if(data.symbol==='XCU/USD')title.textContent=phrase('Copper OTC · XCU/USD','Bakır OTC · XCU/USD');
        item.append(title,meta);
      const {levels,trigger}=scanPreviewReference(data);
      const graphic=scenarioPreview(doc,data.candles,{phrase,levels,trigger,interval:data.interval});
      if(graphic)item.append(graphic);
      if(data.kind==='scenario') {
        if(data.adaptiveRead)item.append(adaptiveCard(data));
        if(data.confirmation)item.append(confirmationCard(data.confirmation));
        if(data.mode)item.append(planCard(data,data));
        if(data.alternatives?.length){
          const details=element(doc,'details','trade-alternatives'), summary=element(doc,'summary');
          summary.textContent=phrase('Other scenarios for this market','Bu piyasanın diğer senaryoları')+' ('+data.alternatives.length+')';
          scanDetail(details,summary,data,'alternatives');
          details.append(summary);
          for(const plan of data.alternatives)details.append(planCard(plan,data));
          item.append(details);
        }
      } else {
        const text=element(doc,'p');
        text.textContent=data.kind==='session-expired'&&data.lastSessionState==='open'?phrase(
          'The last check reported open. The current session is unverified, and no new candle has been confirmed.',
          'Son kontrolde piyasa açıktı. Güncel seans ve yeni kapanmış mum henüz doğrulanmadı.'):
          data.kind==='session-expired'&&!online()?
          phrase('Offline. The last check reported closed; the current session is unverified.','Çevrimdışı. Son kontrolde piyasa kapalıydı; güncel seans doğrulanamadı.'):
          phrase(...(scanIssueCopy[data.issue]||messages[data.kind]||messages.unavailable));
        if(data.issue==='limited'&&data.limitStage==='session')text.textContent+=' '+phrase(
          'The session check was limited before any candles were requested.','Mumlar istenmeden önce seans kontrolü istek sınırına takıldı.');
        if(data.issue==='limited'&&data.limitStage==='candles')text.textContent+=' '+phrase(
          'The candle request was limited.','Mum isteği istek sınırına takıldı.');
        if((data.kind==='gap'||data.kind==='insufficient'&&data.feed?.kind==='short'||data.kind==='stale'&&(data.feed?.interruption||data.feed?.kind==='short'))&&Number.isFinite(data.feed?.contiguous))text.textContent+=' · '+
          data.feed.contiguous+'/24'+phrase(' consecutive candles. This is not a market closure confirmation.',
            ' ardışık mum. Bu, piyasanın kapalı olduğunu göstermez.');
        if(data.adaptiveReason||data.kind==='adaptive-context')text.textContent=adaptiveDisplayMessage(
          {reason:data.adaptiveReason??'no-context',coverage:data.adaptiveCoverage},{phrase,price:n=>formatPrice(n,data.symbol,n)});
        if(data.issue==='limited'&&data.limitStage==='context')text.textContent+=' · '+phrase(
          'The main candle check completed; the higher-timeframe request was rate-limited.',
          'Ana mum kontrolü tamamlandı; üst zaman dilimi isteği sınıra takıldı.');
        const recovery=scanGapRecoveryText(data,Date.now()/1000,phrase,formatTime);
        if(recovery)text.textContent+=' '+recovery;
        if(data.contextIssue)text.textContent+=' · '+scanIssueMessage(data.contextIssue,phrase);
        if(data.kind==='stale'&&data.openSession)text.textContent+=' · '+phrase(
          'The provider reported the market open at ','Sağlayıcı piyasayı şu saatte açık bildirdi: ')+
          formatTime(data.openSession.checkedAt/1000)+phrase('; the closed candles were still stale.','; kapanmış mumlar yine de güncel değildi.');
        item.append(text);
        const diagnosis=scanPreviousDiagnosis(data,phrase);
        if(diagnosis){
          const prior=element(doc,'p','trade-desk-meta trade-scan-prior-reason');
          prior.textContent=diagnosis;item.append(prior);
        }
        if(data.kind==='none'&&data.rejections?.length){
          const explanation=element(doc,'details','trade-plan-more'),label=element(doc,'summary'),reasons=element(doc,'ul');
          label.textContent=phrase('Why no setup?','Neden senaryo yok?');
          for(const {mode,reason} of data.rejections){
            const li=element(doc,'li');
            li.textContent=phrase(...directions[mode])+': '+phrase(...rejectionCopy[reason]);
            reasons.append(li);
          }
          scanDetail(explanation,label,data,'no-setup');
          explanation.append(label,reasons);item.append(explanation);
        }
        item.append(chartLink(data));
      }
      (data.kind==='scenario'?results:data.kind==='none'?noSetupGroup.list:feedGroup.list).append(item);
    }
    const visibleControl=el=>!el.disabled&&!el.closest('[hidden]')&&el.getClientRects().length>0;
    for(const list of lists){
      for(const detail of list.querySelectorAll('details[data-scan-detail]')){
        if(opened.has(detail.dataset.scanDetail))detail.open=true;
      }
    }
    if(hadResultFocus){
      const replacement=lists.flatMap(list=>Array.from(list.querySelectorAll('[data-scan-control]')))
        .find(el=>el.dataset.scanControl===focusKey&&visibleControl(el));
      focusDeskReturn(replacement??(!dataReasonBar.hidden&&visibleControl(dataReason)?dataReason:filterBar.hidden?profileLabel:filter));
    }else if(hadReasonFocus&&!visibleControl(dataReason)&&
      (doc.activeElement===dataReason||doc.activeElement===doc.body)){
      focusDeskReturn(visibleControl(filter)?filter:profileLabel);
    }
  }
  function scanControlKey(data,action,mode='',entry=null){
    return JSON.stringify([data.symbol,data.interval,action,mode,entry]);
  }
  function markScanControl(el,data,action,mode='',entry=null){
    el.dataset.scanControl=scanControlKey(data,action,mode,entry);
  }
  function openScanChart(data,mode,plan,style){
    returningTo=scanControlKey(data,'result-heading');
    closeDesk();openChart(data.symbol,data.interval,mode,plan,style);
  }
  function scanDetail(el,summary,data,action,mode='',entry=null){
    markScanControl(summary,data,action,mode,entry);
    el.dataset.scanDetail=summary.dataset.scanControl;
  }
  function adaptiveCard(data){
    const card=element(doc,'section','trade-plan trade-adaptive-result');
    const reading=element(doc,'p','trade-plan-rule');
    const price=n=>formatPrice(n,data.symbol,n);
    const display=adaptiveReferenceDisplay(data.adaptiveRead);
    reading.textContent=[measuredScenarioCopy(data.adaptivePlan.pattern,phrase),adaptiveDisplayMessage(display,{phrase,price})].filter(Boolean).join(' · ');
    if(!display.levels&&Number.isFinite(display.trigger))
      reading.textContent+=' '+phrase('Trigger: ','Tetik: ')+price(display.trigger)+'.';
    const go=element(doc,'button');go.type='button';go.textContent=phrase('Open chart','Grafiği aç');
    go.setAttribute('aria-label',phrase('Open chart for ','Grafiği aç: ')+data.symbol);
    markScanControl(go,data,'adaptive',data.adaptivePlan.mode,data.adaptivePlan.entry);
    go.addEventListener('click',()=>{
      const current=currentRows().find(row=>row.symbol===data.symbol&&row.interval===data.interval);
      if(current?.adaptivePlan!==data.adaptivePlan){refresh();return;}
      openScanChart(data,data.adaptivePlan.mode,data.adaptivePlan,'adaptive');
    });
    const save=element(doc,'button','trade-watch-save'),saveNote=element(doc,'small','trade-watch-feedback');
    save.type='button';saveNote.setAttribute('role','status');
    markScanControl(save,data,'watch-adaptive',data.adaptivePlan.mode,data.adaptivePlan.entry);
    const renderSave=()=>{
      const status=watch.state(data.adaptivePlan,undefined,'adaptive');
      const exact=watch.exactSaved(data.adaptivePlan,'adaptive');
      save.textContent=exact?phrase('Open saved record','Takip kaydını aç'):
        status==='finished'?phrase('Finished','Sonuçlandı'):
        status==='watching'?phrase('Market already watched','Bu piyasa takipte'):phrase('Watch adaptive scenario','Uyarlamalı senaryoyu takibe al');
      save.disabled=!exact&&(data.adaptiveRead.reason==='window'||status==='finished'||status==='watching');
    };
    renderSave();
    save.addEventListener('click',()=>{
      if(watch.exactSaved(data.adaptivePlan,'adaptive')){
        selectWatch(true);watch.showSaved(data.adaptivePlan,'adaptive');return;
      }
      const current=currentRows().find(row=>row.symbol===data.symbol&&row.interval===data.interval);
      if(current?.adaptivePlan!==data.adaptivePlan||current.adaptiveRead?.reason==='window'){refresh();return;}
      const outcome=watch.add(data.adaptivePlan,'adaptive');
      const replies={
        'other-mode':phrase('This market already has a standard watch. Keep it or remove it in Watching.',
          'Bu piyasada zaten standart takip var. Takiptekiler’den kaldırmadan değişmez.'),
        full:phrase('Watching is full.','Takip listesi dolu.'),
        session:phrase('Saved for this session only.','Yalnız bu oturum için kaydedildi.'),
        invalid:phrase('This scenario could not be saved.','Bu senaryo kaydedilemedi.'),
      };
      saveNote.textContent=replies[outcome]??'';renderSave();
    });
    card.append(reading);
    if(display.levels&&Number.isFinite(data.adaptiveRead.trigger)){
      const trigger=element(doc,'small','trade-plan-context');
      trigger.textContent=phrase('Trigger threshold: ','Tetik seviyesi: ')+price(data.adaptiveRead.trigger);
      card.append(trigger);
    }
    card.append(go,save,saveNote);
    return card;
  }
  function confirmationCard({plan,read,confirmedAt,status,reason,execution,levels}){
    const card=element(doc,'section','trade-plan trade-scan-confirmation');
    card.dataset.confirmation=status;
    const title=element(doc,'strong');
    title.textContent=status==='eligible'?
      phrase('Confirmed scenario · plan ready to review','Teyitli senaryo · işlem planı incelenebilir'):
      levels?phrase('Confirmed close · technical levels','Teyitli kapanış · teknik seviyeler'):
        phrase('Trigger confirmed · levels unavailable','Tetik teyitli · seviyeler gösterilmiyor');
    const detail=element(doc,'p','trade-plan-rule');
    detail.textContent=(plan.direction>0?phrase('Upside','Yukarı'):phrase('Downside','Aşağı'))+
      ' · '+phrase('Trigger threshold: ','Tetik seviyesi: ')+formatPrice(plan.entry,plan.symbol,plan.entry)+
      ' · '+phrase('Trigger close ','Tetik kapanışı ')+formatPrice(read.triggerPrice,plan.symbol,read.triggerPrice)+
      ' · '+formatTime(confirmedAt)+'. '+(status==='eligible'?
        phrase('Open the chart to recheck the plan on current data.','Güncel veriyle planı yeniden kontrol etmek için grafiği aç.'):
        reason==='risk'?phrase('Remaining reward falls short of risk after costs.','Masraf sonrası kalan hedef mesafesi riski karşılamıyor.'):
        reason==='cost-changed'?phrase('Costs changed. Rescan or open the chart to recheck.','Masraf ayarı değişti. Yeniden tara veya grafikte kontrol et.'):
        reason==='window'?phrase('The entry window ended. Open the chart to review it as history.','Giriş süresi doldu. Grafikte geçmiş senaryo olarak incele.'):
        phrase('Historical evidence does not support this signal. Technical references are checked again on the chart.',
          'Geçmiş test desteği doğrulanmadı. Teknik seviyeler grafikte yeniden kontrol edilir.'));
    const go=element(doc,'button');
    go.type='button';
    markScanControl(go,plan,'confirmation',plan.mode,plan.entry);
    go.textContent=reason==='window'?phrase('Review past scenario','Geçmiş senaryoyu incele'):phrase('Review confirmed scenario','Teyitli senaryoyu incele');
    go.addEventListener('click',()=>{
      if(!currentRows().some(row=>row.confirmation?.plan===plan)){refresh();return;}
      openScanChart(plan,plan.mode,plan,'standard');
    });
    const ratio=element(doc,'small','trade-plan-context');
    if(execution){
      const value=new Intl.NumberFormat(phrase('en-US','tr-TR'),{minimumFractionDigits:2,maximumFractionDigits:2}).format(execution.ratio);
      ratio.textContent=phrase('Net reward / risk at the reference: ','Referansta masraf sonrası getiri / risk: ')+value+'R';
    }
    ratio.hidden=!execution;
    const levelText=element(doc,'p','trade-plan-rule');
    if(levels) {
      const p=n=>formatPrice(n,plan.symbol,n);
      levelText.textContent=chartEntryLine({levels},plan,{phrase,price:p});
    }
    levelText.hidden=!levels;
    card.append(title,detail,levelText,ratio,go);return card;
  }
  function chartLink(data,plan=data){
    const go=element(doc,'button');
    markScanControl(go,data,'chart',plan.mode,plan.entry);
    go.type='button';go.textContent=phrase('Open chart','Grafiği aç');
    go.setAttribute('aria-label',phrase('Open chart for ','Grafiği aç: ')+data.symbol);
    go.addEventListener('click',()=>{
      const current=currentRows().find(row=>row.symbol===data.symbol&&row.interval===data.interval);
      const destination=scanCardChartDestination(current,data,plan);
      if(!destination){
        refresh();
        handoffNote.hidden=false;
        handoffNote.textContent=phrase('This scenario changed. Review the refreshed card; the chart was not opened.',
          'Senaryo değişti. Güncellenen kartı kontrol et; grafik açılmadı.');
        return;
      }
      openScanChart(data,destination.mode,destination.plan,'standard');
    });
    return go;
  }
  function planCard(plan,data){
    const body=element(doc,'section','trade-plan');
    const direction=element(doc,'p','trade-plan-title'),condition=element(doc,'p','trade-plan-rule');
    direction.textContent=(plan.direction>0?phrase('Upside scenario','Yükseliş senaryosu'):phrase('Downside scenario','Düşüş senaryosu'))+
      ' · '+(measuredScenarioCopy(plan.pattern,phrase)||phrase(...directions[plan.mode]));
    const horizon=followHorizon();
    const branch=scenarioBranch({...plan,interval:data.interval,horizon},{},phrase);
    const scope=element(doc,'small','trade-plan-context');
    scope.textContent=phrase('24 consecutive closed candles · ','24 ardışık kapanmış mum · ')+
      phrase('Last close ','Son kapanış ')+formatPrice(plan.close,data.symbol,plan.close);
    const windowNote=element(doc,'small','trade-plan-context');
    windowNote.textContent=tradingWindowText(branch?.clock,phrase);
    const pullback=plan.mode==='pullback';
    const price=n=>formatPrice(n,data.symbol,n);
    const triggerRule=pullback?phrase('Wait for a retest around ','Önce şu bölgeye geri çekilme beklenir: ')+price(plan.entry)+
      phrase('. Then check whether a closed candle moves back in the scenario direction.','. Ardından kapanan mumun senaryo yönüne yeniden dönüp dönmediğine bak.'):
      (plan.direction>0?phrase('Watch for a closed candle above ','Şu seviyenin üstünde mum kapanışı beklenir: '):
        phrase('Watch for a closed candle below ','Şu seviyenin altında mum kapanışı beklenir: '))+price(plan.entry)+'.';
    condition.textContent=(plan.pattern?branch?.rule:triggerRule)+' '+phrase('This is a watch condition only. Entry, TP and SL require a confirmed close.',
      'Bu yalnızca izleme koşulu. Entry, TP ve SL için kapanış teyidi gerekli.');
    const marks=element(doc,'dl'), number=(value,digits=2)=>
      Number.isFinite(value)?new Intl.NumberFormat(phrase('en-US','tr-TR'),{maximumFractionDigits:digits}).format(value):'—';
    [
      [pullback?phrase('Retest area','Geri çekilme bölgesi'):phrase('Trigger level','Tetik seviyesi'),price(plan.entry)],
      [phrase('Last close','Son kapanış'),price(plan.close)],
      [pullback?phrase('Distance to retest','Bölgeye mesafe'):phrase('Distance to trigger','Tetiğe mesafe'),plan.distancePct===null?number(plan.distanceAtr)+' ATR':plan.distancePct>0&&plan.distancePct<.01?'< '+number(.01)+' %':number(plan.distancePct)+' %'],
    ].forEach(([name,value])=>{
      const box=element(doc,'div'),term=element(doc,'dt'),def=element(doc,'dd');
      term.textContent=name;def.textContent=value;box.append(term,def);marks.append(box);
    });
    const quick=element(doc,'div','trade-quick'), short=element(doc,'p');
    short.textContent=(pullback?phrase('Retest ','Geri çekilme '):phrase('Trigger ','Tetik '))+price(plan.entry)+
      ' · '+pendingScenarioStep({mode:plan.mode,direction:plan.direction},phrase);
    quick.append(short,chartLink(data,plan));
    const more=element(doc,'details','trade-plan-more'),summary=element(doc,'summary');
    scanDetail(more,summary,data,'conditions',plan.mode,plan.entry);
    summary.textContent=phrase('Conditions and distances','Koşullar ve mesafeler');
    const alternative=element(doc,'p','trade-plan-rule');
    alternative.textContent=branch?.next??'';
    more.append(summary,marks,condition);
    if(Number.isFinite(data.nextCloseAt)){
      const schedule=element(doc,'p','trade-plan-context');
      schedule.textContent=phrase('Next scheduled candle close at scan time: ','Tarama anındaki bir sonraki planlı mum kapanışı: ')+
        formatTime(data.nextCloseAt)+' · '+phrase('Not a trigger time forecast.','Tetik zamanı tahmini değil.');
      more.append(schedule);
    }
    more.append(alternative);
    const save=element(doc,'button','trade-watch-save'),saveNote=element(doc,'small','trade-watch-feedback');
    markScanControl(save,data,'watch',plan.mode,plan.entry);
    save.type='button';saveNote.setAttribute('role','status');
    const stored=()=>freezeTradePlan(data.symbol,data.interval,{...plan,closedAt:data.closedAt,source:data.source},horizon);
    const renderSave=()=>{
      const plan=stored(),state=watch.state(plan),exact=watch.exactSaved(plan);
      save.textContent=exact?phrase('Open saved record','Takip kaydını aç'):
        state==='finished'?phrase('Finished','Sonuçlandı'):
        state==='watching'?phrase('Market already watched','Bu piyasa takipte'):phrase('Watch','Takibe al');
      save.disabled=!exact&&(state==='watching'||state==='finished');
    };
    renderSave();
    save.addEventListener('click',()=>{
      const saved=stored();
      if(watch.exactSaved(saved)){selectWatch(true);watch.showSaved(saved);return;}
      const live=currentRows().find(row=>row.symbol===data.symbol&&row.interval===data.interval);
      if(!sameWatchCandidate(live,data,plan)){refresh();return;}
      const result=watch.add(stored());
      const messages={
        'other-mode':phrase('This market already has an adaptive watch.','Bu piyasada zaten uyarlamalı takip var.'),
        full:phrase('The list is full. Remove an old scenario first.','Liste dolu. Önce bir senaryoyu çıkar.'),
        session:phrase('Saved for this session only; browser storage is unavailable.','Tarayıcı depolayamadı; yalnız bu oturumda takipte.'),
        invalid:phrase('Could not save this scenario.','Bu senaryo kaydedilemedi.'),
      };
      saveNote.textContent=messages[result]||'';
      renderSave();
    });
    body.append(direction,quick,scope,windowNote,save,saveNote,more);
    return body;
  }
  function updateSummary(){
    const assessed=currentRows();
    const summary=phase==='loading'&&sessionRechecking?
      phrase('Rechecking market sessions: ','Piyasa seansları yeniden kontrol ediliyor: ')+sessionRechecking:
      phase==='loading'&&finishProgress?
      phrase('Refreshing results that aged during the scan','Tarama sırasında eskiyen sonuçlar yenileniyor')+' · '+finishProgress.join('/'):
      (!online()&&phase!=='loading')?phrase('Offline. Completed results are kept; unread markets can be retried online.','Çevrimdışı. Tamamlanan sonuçlar korunur; bağlantı gelince okunamayan piyasaları yeniden tarayabilirsin.'):phase==='loading'?phrase('Checking closed candles','Kapanmış mumlar taranıyor')+
      ' · '+progress[0]+'/'+progress[1]:
      phase==='ready'?[scanSummary(assessed,phrase),scanLimitSummary(rows,phrase),finishUpdated?
        phrase('Updated with new candles: ','Yeni mumla güncellenen: ')+finishUpdated:'',remaining.length?
        phrase('Unchecked: ','Henüz tamamlanmayan: ')+remaining.length:''].filter(Boolean).join(' · '):'';
    const label=cancelledScan&&online()?phrase('Scan stopped. ','Tarama durduruldu. ')+summary:summary;
    state.hidden=Boolean(automatic&&phase==='ready'&&online()&&!cancelledScan&&!sessionRechecking);
    if(state.textContent!==label)state.textContent=label;
    progressBar.value=progress[0];
    paintAuto();
  }
  async function start(id,additional=false,retryMode='',autoScope=null){
    const autoRun=Array.isArray(autoScope);
    if(!autoRun){handoffNote.hidden=true;handoffNote.textContent='';}
    if(!online()){refresh();return;}
    const retryScope=retryMode==='refresh'?scanRenewalScope(currentRows()).scope:
      retryMode==='failed'?scanRetriableMarkets(currentRows()):[];
    if(retryMode&&!retryScope.length)return;
    const requested=autoScope??(retryMode?retryScope:additional?remaining:tradeScanUniverse([...symbols(),...otherSymbols()]));
    const startAt=autoClock();
    const priorByName=new Map(rows.map(row=>[row.symbol,row]));
    // A manual timeframe or retry is not permission to call a rate-limited
    // provider early. Apply the gate before even starting session preflight.
    const held=autoRun?[]:requested.filter(name=>providerCandleDue(name,priorByName.get(name)?.source)>startAt);
    const blocked=new Set(held);
    const scope=requested.filter(name=>!blocked.has(name));
    if(!autoRun)manualProviderWait=held.length>0;
    if(held.length&&retryMode&&!scope.length){
      if(automatic)for(const name of held)if(priorByName.get(name)?.issue!=='limited')heldInitialBiquote.add(name);
      paintAuto();queueAuto(750);
      return;
    }
    stopAutoSessions();
    clearJob();
    const controller=job=new AbortController();
    backgroundJob=autoRun;
    if(autoRun&&!autoSeeded)profilePicker.open=false;
    if(style!==id||(!autoRun&&!additional&&!retryMode)){
      autoAttempts.clear();autoAnchors.clear();sessionAttempts.clear();reopenPending.clear();reopenLimitRetry.clear();statusOnlyMarkets.clear();interruptedAutoMarkets.clear();heldInitialBiquote.clear();autoSessionDue=biquoteCandleDue;peerBeforeStatus=false;
      firstReadRecovery.clear();recoveryAttempted.clear();recoveryBlockedSources.clear();recoveryBlockedUnknown=false;
    }
    style=id;
    if(!autoRun&&!additional&&!retryMode){
      scrollByTab.scan=0;returningTo=null;dial.scrollTop=0;
      profilePicker.open=false;
      profileLabel.focus({preventScroll:true});
      rows=[];filter.value='top';selectedDataReason='all';disclosureFilter='';displayLimits.fill(scanDisplayBatch);rankHelp.open=false;noSetupGroup.disclosure.open=false;feedGroup.disclosure.open=false;remaining=[];

    }
    if(!autoRun&&!additional&&!retryMode)scanCatalog=requested;
    const previous=autoRun||additional||retryMode?new Map(rows.map(row=>[row.symbol,row])):new Map();
    for(const name of held){
      if(automatic&&priorByName.get(name)?.issue!=='limited')heldInitialBiquote.add(name);
      if(!previous.has(name))previous.set(name,{symbol:name,interval:tradeProfiles[id].interval,
        kind:'unavailable',issue:'limit-deferred',source:'biquote'});
    }
    if(held.length)rows=[...previous.values()];
    const initialAutoRead=autoRun&&!autoSeeded;
    const catalogRead=initialAutoRead||!autoRun&&!additional&&!retryMode;
    const resumedInitial=new Set(autoRun?scope.filter(name=>heldInitialBiquote.has(name)):[]);
    let catalogRecoveryLimited=false;
    const recoveringThisRun=new Set(autoRun&&autoSeeded?scope.filter(name=>firstReadRecovery.has(name)):[]);
    const reopenRetries=new Set(scope.filter(name=>reopenLimitRetry.has(name)&&reopenLimitRetry.get(name)<=startAt));
    const merge=result=>{
      if(automatic){
        recordFirstReadRecovery(result,initialAutoRead||resumedInitial.has(result.symbol),recoveringThisRun);
        // A completed first scan can defer known Biquote markets without
        // ever touching them. Resume those after the shared provider wait,
        // but never automatically replay an actual refused request.
        if(resumedInitial.size&&(result.issue==='limited'||result.finishRefreshIssue==='limited')&&(!result.source||result.source==='biquote')){
          catalogRecoveryLimited=true;
          heldInitialBiquote.clear();
        }
        if(catalogRead&&!catalogRecoveryLimited&&result.source==='biquote'&&
          result.issue==='limit-deferred'&&biquoteCandleDue>startAt)heldInitialBiquote.add(result.symbol);
        else heldInitialBiquote.delete(result.symbol);
        interruptedAutoMarkets.delete(result.symbol);
        // An open market can still carry unchanged OHLC. Once the first
        // post-reopen read says stale, hand it back to bounded session probes
        // rather than loading the same history on every subsequent close.
        const staleReopen=result.kind==='stale'&&result.source==='biquote'&&reopenPending.has(result.symbol);
        const unreadReopen=reopenPending.has(result.symbol)&&reopenReadNeedsStatus(result);
        // An open-session flag cannot repair access denial, browser support
        // or an identity/integrity failure. Leave the diagnosis visible.
        const blockedReopen=reopenPending.has(result.symbol)&&result.kind==='unavailable'&&
          ['forbidden','browser','wrong-source','conflicting-candles'].includes(result.issue);
        if(blockedReopen){
          autoAnchors.delete(result.symbol);reopenPending.delete(result.symbol);reopenLimitRetry.delete(result.symbol);
        }
        // An empty response or a server error before any usable anchor
        // should not strand a Biquote symbol until someone scans manually.
        // Confirm the session first. Keep the regular candle cadence for an
        // already anchored market that only hit a transient server error.
        // Once an initial connection/timeout recovery also failed, switch
        // to lightweight status verification rather than dropping the lane.
        const exhaustedFirstRead=recoveringThisRun.has(result.symbol)&&['network','timeout'].includes(result.issue);
        const unreadBiquote=result.source==='biquote'&&result.kind==='unavailable'&&
          (result.issue==='no-candles'||exhaustedFirstRead||statusOnlyMarkets.has(result.symbol)&&reopenReadNeedsStatus(result)||
            result.issue==='server'&&!autoAnchors.has(result.symbol));
        // A peer limit can skip an already watched market before its OHLC
        // request starts. Recheck its session, not the refused peer's candles.
        const priorWindow=autoAnchors.get(result.symbol);
        const heldWindow=result.source==='biquote'&&result.issue==='limit-deferred'&&
          ((priorWindow?.source===result.source&&priorWindow.interval===result.interval&&
            (Number.isFinite(windowRecoveryDue(priorWindow))||Number.isSafeInteger(priorWindow.closedAt)&&
             priorWindow.closedAt>0&&(isAssessed(priorWindow)||priorWindow.kind==='adaptive-context')))||
           (statusOnlyMarkets.has(result.symbol)&&previous.get(result.symbol)?.issue==='limit-deferred'));
        if(unreadReopen||unreadBiquote||heldWindow)statusOnlyMarkets.add(result.symbol);
        else if(!reopenReadNeedsStatus(result))statusOnlyMarkets.delete(result.symbol);
        if(staleReopen||unreadReopen||unreadBiquote)autoAnchors.delete(result.symbol);
        const staleSpot=result.kind==='stale'&&result.source==='Kraken';
        if(staleReopen||unreadReopen||staleSpot||['scenario','none','adaptive-context','closed'].includes(result.kind)||
          Number.isFinite(windowRecoveryDue(result))){
          if(!staleReopen&&!unreadReopen&&result.kind!=='closed'){
            const prior=autoAnchors.get(result.symbol);
            // Only verified progress on the same feed clears its attempt guard.
            // An unchanged or failed read must retain the existing retry pace.
            if(isAssessed(result)&&prior&&result.source&&result.source===prior.source&&
              result.interval===prior.interval&&Number.isSafeInteger(result.closedAt)&&result.closedAt>prior.closedAt)
              autoAttempts.delete(result.symbol);
            autoAnchors.set(result.symbol,result);
          }
          reopenPending.delete(result.symbol);reopenLimitRetry.delete(result.symbol);
        }else if(reopenPending.has(result.symbol)){
          const limited=result.issue==='limited'||result.issue==='limit-deferred';
          if(limited&&reopenRetries.has(result.symbol)){
            reopenPending.delete(result.symbol);reopenLimitRetry.delete(result.symbol);
          }else if(limited){
            // Exactly one cooldown retry for a verified reopening. A scan can
            // report the same row during progress and final merge.
            if(!reopenLimitRetry.has(result.symbol)){
              const now=autoClock();
              reopenLimitRetry.set(result.symbol,Math.max(now+autoSessionIntervalMs,autoReopenCandleDue(result.interval,now)));
            }
            reopenPending.set(result.symbol,reopenLimitRetry.get(result.symbol));
          }else{
            reopenPending.set(result.symbol,autoReopenCandleDue(result.interval,autoClock()));
          }
        }
        const recoveryAnchor=autoAnchors.get(result.symbol);
        const spotRecovering=recoveryAnchor?.source==='Kraken'&&
          (recoveryAnchor.kind==='stale'||Number.isFinite(windowRecoveryDue(recoveryAnchor)));
        if(result.kind==='closed'||result.issue==='limited'||result.issue==='limit-deferred'||
          result.finishRefreshIssue==='limited'||(spotRecovering&&(result.feed?.interruption==='invalid'||
            ['forbidden','browser','wrong-source','conflicting-candles'].includes(result.issue))))autoAnchors.delete(result.symbol);
      }
      previous.set(result.symbol,mergeScanCheck(previous.get(result.symbol),result));rows=[...previous.values()];
    };
    pendingScan={scope,completed:new Map()};
    phase='loading';cancelledScan=false;progress=[0,scope.length];finishProgress=null;finishUpdated=0;sessionRechecking=0;refresh();
    let reply=[];
    try {
      reply=await scanTradeDeskFresh(id,scope,load,controller.signal,{allMarkets:true,sourceFor,sessionLookup,study,costBps:currentCost?.(),followHorizon:followHorizon(),levelMode:levelMode(),...(autoRun&&autoSeeded?{retryTransient:false}:{}),
        sessionReference:name=>{
          const prior=previous.get(name);
          return prior?.source==='biquote'&&prior.interval===tradeProfiles[id].interval?prior.openSession:null;
        },
        onFinishSessionLimit:retryAfterAt=>{if(job===controller)deferAutomaticSessions(autoClock(),retryAfterAt);},
        onSessionRecheck:count=>{if(job===controller){sessionRechecking=count;updateSummary();}},
        onRefreshProgress:(done,total)=>{if(job===controller){finishProgress=[done,total];updateSummary();}},
        onRefreshRow:()=>{if(job===controller)finishUpdated++;},
        onRow:row=>{
        if(job!==controller||!pendingScan)return;
        pendingScan.completed.set(row.symbol,row);merge(row);
        if(progressPaint===null)progressPaint=setTimeout(()=>{
          progressPaint=null;
          if(job===controller&&dial.open)refresh();
        },110);
      },onProgress:(done,total)=>{
        if(job!==controller)return;
        progress=[done,total];updateSummary();
      }});
    } catch {
      if(job!==controller||(!dial.open&&!autoRun)||controller.signal.aborted)return;
      reply=scope.map(symbol=>pendingScan?.completed.get(symbol)??{symbol,interval:tradeProfiles[id].interval,kind:'unavailable'});
    }
    if(job!==controller||(!dial.open&&!autoRun)||controller.signal.aborted)return;
    clearTimeout(progressPaint);progressPaint=null;
    reply.forEach(merge);remaining=deferredScanSymbols(rows);
    phase='ready';job=null;pendingScan=null;backgroundJob=false;
    if(automatic&&!additional&&!retryMode)autoSeeded=true;
    refresh();
    if(automatic&&!autoRun)queueAuto(autoScanPaceMs);
  }
  function interruptScan(issue){
    if(!pendingScan||!style)return;
    const {scope,completed}=pendingScan;
    // Avoid treating an aborted request as a complete candle's attempt.
    // Keep completed markets and provider backoff; retry only unfinished lanes.
    if(backgroundJob&&autoSeeded)for(const name of scope){
      if(!completed.has(name)&&(autoAnchors.has(name)||reopenPending.has(name)))interruptedAutoMarkets.add(name);
    }
    clearJob();
    const merged=new Map(rows.map(row=>[row.symbol,row]));
    for(const symbol of scope){
      const result=completed.get(symbol);
      if(result)merged.set(symbol,mergeScanCheck(merged.get(symbol),result));
      else if(!merged.has(symbol))merged.set(symbol,{symbol,interval:tradeProfiles[style].interval,kind:'unavailable',issue});
    }
    rows=[...merged.values()];remaining=deferredScanSymbols(rows);phase='ready';cancelledScan=issue==='cancelled';
  }
  doc.defaultView?.addEventListener('offline',()=>{
    stopAutoSessions();
    if(!dial.open&&!backgroundJob){paintAuto();return;}
    interruptScan('connection-deferred');refresh();
  });
  doc.defaultView?.addEventListener('online',()=>{if(dial.open)refresh();paintAuto();queueAuto(750);});
  doc.addEventListener('visibilitychange',()=>{
    if(doc.hidden){stopAutoSessions();if(backgroundJob)interruptScan('cancelled');}
    if(!doc.hidden&&dial.open)refresh();
    paintAuto();queueAuto(750);
  });
  doc.defaultView?.addEventListener('pagehide',()=>{stopAutoSessions();if(backgroundJob)interruptScan('cancelled');clearTimeout(autoTimer);autoTimer=null;});
  doc.defaultView?.addEventListener('pageshow',()=>{if(autoTimer===null&&!job)queueAuto(2500);});
  refresh();
  function adamScanSnapshot(){
    const current=currentRows(),total=scanCatalog.length;
    const coverage=scanCoverageBreakdown(current,total);
    const {counts}=scanOverview(current);
    const results=scanShortlist(current.filter(item=>scanResultStage(item)==='confirmed')).map(row=>{
      const levels=row.confirmation?.levels;
      return {symbol:row.symbol,entry:levels.entry,stop:levels.stop,target:levels.target};
    });
    return {total,interval:style?tradeProfiles[style].interval:null,coverage,canExportAudit:scanAuditAvailable(),
      confirmed:counts.confirmed,waiting:counts.waiting,technical:counts.technical,results,dataReasons:adamScanCoverageDataReasons(current),symbolStatus:adamScanSymbolStatus(current,scanCatalog)};
  }
  return {open,close:closeDesk,refresh,beginAutoScan,adamScanSnapshot,saveScanAudit,restoreWatch:watch.restore,watchSnapshot:watch.snapshot,watchBackupSnapshot:watch.backupSnapshot};
}
