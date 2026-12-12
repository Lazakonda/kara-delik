import {measuredPatterns} from './scenario-structures.js?v=99184';
import { readScenarioEvidence } from './scenario-evidence.js?v=99184';

const modes=new Set(['breakout','pullback','range-up','range-down']);
const maxCandidates=6;
const tieTolerance=.005; // Half a percentage point in the earlier Wilson lower bound.
const finite=Number.isFinite;
const stamp=n=>Number.isSafeInteger(n)&&n>0&&n<=253402300799;
const horizons=new Set([6,12,24,48]);
export function scenarioCandidateKey(plan){
  if(!modes.has(plan?.mode)||![1,-1].includes(plan.direction)||
    plan.mode==='range-up'&&plan.direction!==1||plan.mode==='range-down'&&plan.direction!==-1)return null;
  return plan.mode+':'+plan.direction;
}
function readCandidate(plan){
  const key=scenarioCandidateKey(plan);
  if(!key||![plan.entry,plan.stop,plan.target].every(finite)||
    plan.direction*(plan.entry-plan.stop)<=0||plan.direction*(plan.target-plan.entry)<=0)return null;
  if(Object.hasOwn(plan,'pattern')&&(!Object.hasOwn(measuredPatterns,plan.pattern)||
    ![plan.minBody,plan.minClearance].every(n=>finite(n)&&n>0)))return null;
  return {key,mode:plan.mode,direction:plan.direction,entry:plan.entry,stop:plan.stop,target:plan.target,
    ...(Object.hasOwn(measuredPatterns,plan.pattern)?{pattern:plan.pattern,minBody:plan.minBody,minClearance:plan.minClearance}:{}),
    ...(plan.stopBasis&&plan.targetBasis?{stopBasis:plan.stopBasis,targetBasis:plan.targetBasis}:{})};
}
export function selectScenarioEvidence(series,candidates,options={}){
  const costBps=Number(options.costBps??0);
  const result={state:'invalid',selectedKey:null,rows:[],costBps,symbol:options.symbol,
    source:options.source,broker:options.broker??'',interval:Number(options.interval),cutoff:options.cutoff??Date.now()/1000,
    tieTolerance,rankBasis:'earlier-70%-wilson-lower-bound-positive-net'};
  if(!Array.isArray(candidates)||candidates.length>maxCandidates||!finite(costBps)||costBps<0||costBps>3000)return result;
  const seen=new Set();
  const normalized=[];
  for(const plan of candidates){
    const candidate=readCandidate(plan);
    if(!candidate||(plan.ruleVersion&&options.ruleVersion&&plan.ruleVersion!==options.ruleVersion)||seen.has(candidate.key))return result;
    seen.add(candidate.key);normalized.push(candidate);
  }
  if(!normalized.length)return {...result,state:'limited'};
  const rows=[];
  for(const plan of normalized){
    const {state,earlier,later,limitations,ruleVersion,horizon}=readScenarioEvidence(series,{...options,cutoff:result.cutoff,costBps,
      mode:plan.mode,direction:plan.direction,pattern:plan.pattern??'',matchChartGate:true});
    if(['invalid','unverified'].includes(state))return {...result,state};
    // Selection is determined on the earlier sample exclusively. The later
    // test cannot repair a missing early sample, break ties or move rank.
    const rankBound=earlier?.interval95?.[0]??null;
    const eligible=finite(rankBound)&&finite(earlier?.meanNet)&&earlier.meanNet>0;
    rows.push({...plan,earlier,later,limitations,ruleVersion,horizon,eligible,rankBound,
      reason:eligible?null:rankBound===null?'insufficient-earlier-evidence':'earlier-net-not-positive'});
  }
  rows.sort((a,b)=>Number(b.eligible)-Number(a.eligible)||(b.rankBound??-Infinity)-(a.rankBound??-Infinity)||a.key.localeCompare(b.key));
  const eligible=rows.filter(row=>row.eligible);
  const highest=eligible[0];
  if(!highest)return {...result,state:'limited',rows};
  const ties=eligible.filter(row=>highest.rankBound-row.rankBound<=tieTolerance);
  if(ties.length>1)return {...result,state:'tied',rows,tiedKeys:ties.map(x=>x.key)};
  return {...result,state:'selected',rows,selectedKey:highest.key};
}

/** Permit displaying conditional levels only. This does not assess execution
 * or decide whether to enter; market freshness is established by the caller. */
export function allowsConditionalLevels(report,plan,result,costBps=report?.costBps){
  if(report?.state!=='selected'||!Array.isArray(report.rows)||!finite(costBps)||costBps!==report.costBps||
    result?.status!=='active'||result.fresh!==true||result.feedStale===true||result.feedPaused===true||
    result.marketClosed===true||result.offline===true||result.viewingHistory===true)return false;
  const candidate=readCandidate(plan);
  const selected=report.rows.find(row=>row.key===report.selectedKey);
  const later=selected?.later;
  if(!candidate||!selected?.eligible||candidate.key!==selected.key||candidate.pattern!==selected.pattern||
    candidate.minBody!==selected.minBody||candidate.minClearance!==selected.minClearance||
    ['entry','stop','target'].some(key=>candidate[key]!==selected[key])||
    typeof plan.symbol!=='string'||!plan.symbol||plan.symbol!==report.symbol||
    typeof plan.source!=='string'||!plan.source||plan.source!==report.source||
    (plan.broker??'')!==(report.broker??'')||Number(plan.interval)!==report.interval||
    !stamp(plan.closedAt)||plan.closedAt!==report.cutoff||
    typeof plan.ruleVersion!=='string'||!plan.ruleVersion||plan.ruleVersion!==selected.ruleVersion||
    !horizons.has(plan.horizon)||selected.horizon!==plan.horizon||
    !stamp(later?.lastClose)||later.lastClose>plan.closedAt||
    !finite(later?.rate)||!finite(later?.meanNet)||later.meanNet<=0||!finite(later?.interval95?.[0]))return false;
  const step=report.interval*60,price=result.triggerPrice;
  const triggerIndex=(result.triggerTime-plan.closedAt)/step;
  // Active is possible only before the whole forward window has elapsed.
  // A forged or stale 'active' label cannot outlive closed replay evidence.
  if(!stamp(result.triggerTime)||!stamp(result.checkedAt)||!finite(step)||step<=0||
    !Number.isInteger(result.observed)||result.observed<1||result.observed>=plan.horizon||
    !Number.isInteger(triggerIndex)||triggerIndex<0||triggerIndex>=result.observed||
    plan.closedAt+result.observed*step>result.checkedAt||result.checkedAt>=plan.closedAt+plan.horizon*step||!finite(price)||
    candidate.direction*(price-candidate.entry)<=0||candidate.direction*(candidate.target-price)<=0)return false;
  const cost=Math.abs(price)*costBps/10000;
  const risk=Math.abs(price-candidate.stop);
  const reward=Math.abs(candidate.target-price);
  const breakEven=(risk+cost)/(risk+reward);
  return finite(breakEven)&&breakEven<1&&later.interval95[0]>breakEven;
}
