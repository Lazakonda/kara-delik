import { confirmedChartDecision } from './confirmed-chart-levels.js?v=99896';
import { scenarioFor } from './market.js?v=99896';
import { freezeTradePlan, pinnedTradeView } from './trade-follow.js?v=99896';
import { describeTradeFeedContext } from './trade-feed-context.js?v=99896';

const modes=['breakout','pullback','range-up','range-down'];

export function recentScanConfirmation(data,{symbol,interval,scanModes,horizon,now}){
  const {series,source,providerState}=data??{};
  const step=Number(interval)*60;
  if(!Array.isArray(series)||!scanModes?.length||
     describeTradeFeedContext({bars:series.slice(-24),symbol,interval,source,providerState,now}).kind!=='ready')return null;
  // Only reconstruct recent, contiguous setups. Build all of the models
  // using exactly the data that had closed when that setup was formed.
  const bars=series.slice(-27);
  const evidenceByAnchor=new Map(), all=[];
  for(let age=1;age<=3&&bars.length-age>=24;age++){
    const prior=bars.slice(-24-age,-age);
    if(describeTradeFeedContext({bars:prior,symbol,interval,source,now:prior.at(-1)[0]+step}).kind!=='ready')continue;
    const candidates=modes.map(mode=>scenarioFor(prior,mode,{cadence:step})).filter(candidate=>candidate?.setup);
    const matches=[];
    for(const candidate of candidates){
      if(!scanModes.includes(candidate.mode))continue;
      const plan=freezeTradePlan(symbol,interval,{...candidate,source,closedAt:prior.at(-1)[0]+step},horizon);
      if(!plan)continue;
      const read=pinnedTradeView(plan,{symbol,interval,source,state:'ready'},bars,{now});
      const close=bars.at(-1)[4], confirmedAt=read?.triggerTime+step;
      const expiresAt=Math.min(bars.at(-1)[0]+step*2,plan.closedAt+horizon*step,confirmedAt+step+120);
      if(read?.status!=='active'||!read.fresh||!(now<expiresAt)||
         plan.direction*(close-plan.entry)<=0||
         plan.direction*(plan.target-close)<Math.abs(close-plan.stop))continue;
      const zeroCost=confirmedChartDecision(plan,read,null,0);
      if(!zeroCost.execution)continue;
      matches.push({plan,read,close,atr:candidate.atr,confirmedAt,expiresAt,referenceRatio:zeroCost.execution.ratio});
    }
    if(matches.length)evidenceByAnchor.set(prior.at(-1)[0]+step,candidates);
    all.push(...matches);
  }
  all.sort((a,b)=>b.confirmedAt-a.confirmedAt||Number(Boolean(b.plan.pattern))-Number(Boolean(a.plan.pattern))||
    b.referenceRatio-a.referenceRatio||b.plan.closedAt-a.plan.closedAt);
  return all.length?{candidates:evidenceByAnchor.get(all[0].plan.closedAt),matches:all,evidenceByAnchor}:null;
}

export async function readScanConfirmation(data,options,study,signal){
  const setup=recentScanConfirmation(data,options);
  return setup?resolveScanConfirmation(setup,data.series,options,study,signal):null;
}

export async function resolveScanConfirmation(setup,series,options,study,signal){
  const currentTime=()=>Math.floor(options.clock?.()??options.now);
  const startedAt=currentTime();
  const current=setup.matches.filter(({expiresAt})=>startedAt<expiresAt);
  if(signal?.aborted||!current.length)return null;
  const {plan}=current[0];
  let outcome;
  try{
    outcome=typeof study==='function'?await study(plan,setup.evidenceByAnchor?.get(plan.closedAt)??setup.candidates,series,signal):null;
    signal?.throwIfAborted();
  }catch(error){if(signal?.aborted)throw error;}
  const cost=Number.isFinite(options.costBps)?options.costBps:outcome?.cost;
  const report=Number.isFinite(outcome?.cost)&&outcome.cost!==cost?null:outcome?.report;
  const checkedAt=currentTime();
  const ranked=current.filter(({expiresAt})=>checkedAt<expiresAt).map(match=>{
    const read={...match.read,checkedAt};
    const decision=confirmedChartDecision(match.plan,read,report,cost??0);
    return {match,read,decision};
  }).sort((a,b)=>Number(b.decision.reason==='supported')-Number(a.decision.reason==='supported')||
    Number(Boolean(b.decision.levels))-Number(Boolean(a.decision.levels))||
    b.match.confirmedAt-a.match.confirmedAt||
    Number(Boolean(b.match.plan.pattern))-Number(Boolean(a.match.plan.pattern))||
    (b.decision.execution?.ratio??-1)-(a.decision.execution?.ratio??-1));
  if(!ranked.length)return null;
  const {match:chosen,read:currentRead,decision}=ranked[0];
  return {...chosen,read:currentRead,reason:decision.reason, execution:Number.isFinite(cost)?decision.execution:undefined,
    levels:Number.isFinite(cost)?decision.levels:null,
    status:Number.isFinite(cost)&&decision.reason==='supported'?'eligible':'unproven',cost};
}
