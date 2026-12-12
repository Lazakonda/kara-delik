import {measuredPatterns} from './scenario-structures.js?v=99184';
import {scenarioExecutionMath} from './scenario-execution-math.js?v=99126';
import { resolveReviewHorizon, scenarioRuleVersion, closedScenarioRules, validBar, scenarioOutcomeR } from './market.js?v=99188';
import { collectResearchCases, lookbackCandles } from './research-review.js?v=99188';

export const maxEvidenceCandles=12000;
export const minEvidenceResolved=30;
export const minEvidenceTiming=20;
const uncertaintyLimit=.25;
const intervalScope=new Set([1,5,15,30,60,240,1440]);
const modes=new Set(['breakout','pullback','range-up','range-down']);
const outcomes=['target','stop','untriggered','open','ambiguous','gap'];
const methodology=[
  'fixed-rules-no-fitting','latest-30-percent-independent-review','nonoverlapping-outcome-windows-within-mode',
  'descriptive-not-predictive','conditional-on-resolved-cases','wilson-binomial-dependence-not-modeled',
  'durations-for-observed-events-only','ohlc-not-an-execution-model','round-trip-bps-confirmation-close',
];
const safeLabel=x=>typeof x==='string'?x.trim().slice(0,80):'';
const safeEpoch=x=>Number.isFinite(x)&&x>0&&x<=253402300799;

export function evidenceWilson95(successes,total) {
  if(!Number.isSafeInteger(successes)||!Number.isSafeInteger(total)||total<1||successes<0||successes>total)return null;
  const z=1.959963984540054,z2=z*z,p=successes/total,denom=1+z2/total;
  const center=(p+z2/(2*total))/denom;
  const margin=z*Math.sqrt((p*(1-p)+z2/(4*total))/total)/denom;
  return [successes===0?0:Math.max(0,center-margin),successes===total?1:Math.min(1,center+margin)];
}
function durationSummary(values) {
  if(values.length<minEvidenceTiming)return null;
  const sorted=values.sort((a,b)=>a-b);
  const q=p=>{const at=(sorted.length-1)*p,i=Math.floor(at);return sorted[i]+(at-i)*((sorted[i+1]??sorted[i])-sorted[i]);};
  return {n:sorted.length,medianCandles:q(.5),p25Candles:q(.25),p75Candles:q(.75)};
}
function period(bars,settings) {
  const {cadence,horizon,mode,direction,costBps,ruleVersion,matchChartGate,pattern}=settings;
  const {cases,skippedLookbacks}=collectResearchCases(bars,{cadence,horizon,mode,ruleVersion,
    ...(pattern!==null?{acceptPlan:plan=>(plan.pattern??'')===pattern}:{})});
  const counts=Object.fromEntries(outcomes.map(k=>[k,0]));
  const triggerDurations=[],targetDurations=[];
  let excludedCostRisk=0,confirmedAmbiguous=0,confirmedGap=0,net=0,resolvedNet=0;
  for(const row of cases){
    if(row.direction!==direction)continue;
    // Use only the information that existed at the trigger. Do not turn
    // a later win into an eligible historical setup (or selectively drop a loss).
    if(matchChartGate&&Number.isFinite(row.triggerPrice)&&!scenarioExecutionMath(row,row.triggerPrice,costBps)?.passes){
      excludedCostRisk++;
      continue;
    }
    counts[row.outcome]++;
    const score=scenarioOutcomeR(row,row.outcome,row.triggerPrice,costBps);
    if(score!==null){resolvedNet++;net+=score;}
    if(Number.isFinite(row.triggerTime)){
      const duration=(row.triggerTime-row.anchor)/cadence;
      if(Number.isInteger(duration)&&duration>0&&duration<=horizon)triggerDurations.push(duration);
      if(row.outcome==='ambiguous')confirmedAmbiguous++;
      if(row.outcome==='gap')confirmedGap++;
      if(row.outcome==='target'&&Number.isFinite(row.outcomeTime)){
        const after=(row.outcomeTime-row.triggerTime)/cadence;
        if(Number.isInteger(after)&&after>0&&after<horizon)targetDurations.push(after);
      }
    }
  }
  const resolved=counts.target+counts.stop;
  const uncertain=counts.open+counts.ambiguous+counts.gap;
  const uncertainShare=resolved+uncertain?uncertain/(resolved+uncertain):null;
  const reportable=resolved>=minEvidenceResolved&&uncertainShare<uncertaintyLimit;
  return {candles:bars.length,firstClose:bars.length?bars[0][0]+cadence:null,
    lastClose:bars.length?bars.at(-1)[0]+cadence:null,
    ceiling:Math.max(0,Math.floor((bars.length-lookbackCandles)/horizon)),
    counts,cases:resolved+uncertain+counts.untriggered,triggered:triggerDurations.length,resolved,denominator:resolved,
    excludedCostRisk,confirmedAmbiguous,confirmedGap,uncertain,uncertainShare,skippedLookbacks,
    rate:reportable?counts.target/resolved:null,interval95:reportable?evidenceWilson95(counts.target,resolved):null,
    resolvedNet,meanNet:reportable&&resolvedNet>=minEvidenceResolved&&Number.isFinite(net)?net/resolvedNet:null,
    timeToTrigger:durationSummary(triggerDurations),timeToTarget:durationSummary(targetDurations)};
}

/** Caller must verify provenance, timeframe and that the chart belongs to the
 * named source. Screenshot estimates must never be marked verified.
 * The cutoff is a CLOSE timestamp, not an opening timestamp. */
export function readScenarioEvidence(series,{verified=false,symbol='',source='',broker='',interval,
  horizon:rawHorizon=12,mode='breakout',direction,cutoff=Date.now()/1000,costBps:rawCostBps=0,ruleVersion=scenarioRuleVersion,matchChartGate=false,pattern=null}={}) {
  const timeframe=Number(interval),horizon=resolveReviewHorizon(rawHorizon);
  const costBps=Number(rawCostBps);
  const labels={symbol:safeLabel(symbol),source:safeLabel(source),broker:safeLabel(broker)};
  const base={state:'unverified',ruleVersion,pattern,...labels,interval:timeframe,horizon,mode,direction,
    cutoff,candles:0,earlier:null,later:null,limitations:[...methodology,...(matchChartGate?['matched-chart-cost-risk-gate']:[]),...(pattern?['same-pattern-only']:[])],sampleCap:maxEvidenceCandles,
    minResolved:minEvidenceResolved,minTiming:minEvidenceTiming,maxUncertainShare:uncertaintyLimit,costBps};
  if(verified!==true||!labels.symbol||!labels.source||/screenshot|görsel/i.test(labels.source)){
    return {...base,limitations:['verified-source-required',...methodology]};
  }
  const invalid=()=>({...base,state:'invalid',limitations:['invalid-evidence-input',...methodology]});
  if(pattern!==null&&pattern!==''&&(!Object.hasOwn(measuredPatterns,pattern)||ruleVersion!==scenarioRuleVersion))return invalid();
  if(!closedScenarioRules.includes(ruleVersion)||!Array.isArray(series)||!intervalScope.has(timeframe)||!modes.has(mode)||![1,-1].includes(direction)||
    (mode==='range-up'&&direction!==1)||(mode==='range-down'&&direction!==-1)||!safeEpoch(cutoff)||
    !Number.isFinite(costBps)||costBps<0||costBps>3000)return invalid();
  const cadence=timeframe*60;
  // Chronological trusted source; search by timestamps only, never future OHLC.
  let low=0,high=series.length;
  while(low<high){
    const mid=Math.floor((low+high)/2),t=series[mid]?.[0];
    if(!safeEpoch(t))return invalid();
    if(t+cadence<=cutoff)low=mid+1;else high=mid;
  }
  const verifiedSeries=series.slice(Math.max(0,low-maxEvidenceCandles),low);
  for(let i=0;i<verifiedSeries.length;i++){
    const bar=verifiedSeries[i];
    if(!validBar(bar)||bar[0]+cadence>cutoff||(i&&bar[0]<=verifiedSeries[i-1][0]))return invalid();
  }
  const split=Math.floor(verifiedSeries.length*.7);
  const settings={cadence,horizon,mode,direction,costBps,ruleVersion,matchChartGate,pattern};
  const earlier=period(verifiedSeries.slice(0,split),settings);
  const later=period(verifiedSeries.slice(split),settings);
  const state=later.candles<lookbackCandles+horizon?'short':later.rate===null?'limited':'ready';
  return {...base,state,candles:verifiedSeries.length,earlier,later,limitations:[
    ...(low>verifiedSeries.length?['recent-window-cap']:[]),
    ...(later.resolved<minEvidenceResolved?['too-few-resolved']:[]),
    ...(later.uncertainShare!==null&&later.uncertainShare>=uncertaintyLimit?['too-many-uncertain']:[]),
    ...base.limitations,
  ]};
}
