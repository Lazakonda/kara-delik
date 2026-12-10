import { confirmedChartDecision } from './confirmed-chart-levels.js?v=99';
import { scenarioFor } from './market.js?v=86';
import { freezeTradePlan, pinnedTradeView } from './trade-follow.js?v=99';
import { scenarioCandidateKey } from './scenario-selection.js?v=95';
import { describeTradeFeedContext } from './trade-feed-context.js?v=86';

const modes=['breakout','pullback','range-up','range-down'];

export function recentScanConfirmation(data,{symbol,interval,scanModes,horizon,now}){
  const {series,source,providerState}=data??{};
  const step=Number(interval)*60;
  if(!Array.isArray(series)||!scanModes?.length||
     describeTradeFeedContext({bars:series.slice(-24),symbol,interval,source,providerState,now}).kind!=='ready')return null;
  // Only reconstruct recent, contiguous setups. Build all of the models
  // using exactly the data that had closed when that setup was formed.
  const bars=series.slice(-27);
  for(let age=1;age<=3&&bars.length-age>=24;age++){
    const prior=bars.slice(-24-age,-age);
    if(describeTradeFeedContext({bars:prior,symbol,interval,source,now:prior.at(-1)[0]+step}).kind!=='ready')continue;
    const candidates=modes.map(mode=>scenarioFor(prior,mode)).filter(candidate=>candidate?.setup);
    const matches=[];
    for(const candidate of candidates){
      if(!scanModes.includes(candidate.mode))continue;
      const plan=freezeTradePlan(symbol,interval,{...candidate,source,closedAt:prior.at(-1)[0]+step},horizon);
      if(!plan)continue;
      const read=pinnedTradeView(plan,{symbol,interval,source,state:'ready'},bars,{now});
      const close=bars.at(-1)[4], confirmedAt=read?.triggerTime+step;
      if(read?.status!=='active'||!read.fresh||now>=plan.closedAt+horizon*step||
         now-confirmedAt>step+120||plan.direction*(close-plan.entry)<=0||
         plan.direction*(plan.target-close)<Math.abs(close-plan.stop))continue;
      matches.push({plan,read,close,atr:candidate.atr,confirmedAt});
    }
    if(matches.length)return {candidates,matches,expiresAt:Math.min(
      bars.at(-1)[0]+step*2, ...matches.map(({plan,confirmedAt})=>Math.min(plan.closedAt+horizon*step,confirmedAt+step+120)))};
  }
  return null;
}

export async function readScanConfirmation(data,options,study,signal){
  const setup=recentScanConfirmation(data,options);
  if(!setup)return null;
  const {plan}=setup.matches[0];
  const readyNow=()=>!signal?.aborted&&Math.floor(options.clock?.()??options.now)<setup.expiresAt;
  if(!readyNow())return null;
  let outcome;
  try{
    outcome=typeof study==='function'?await study(plan,setup.candidates,data.series,signal):null;
    signal?.throwIfAborted();
  }catch(error){if(signal?.aborted)throw error;}
  if(!readyNow())return null;
  const {report,cost}=outcome??{};
  const best=setup.matches.find(match=>scenarioCandidateKey(match.plan)===report?.selectedKey);
  const chosen=best??setup.matches[0];
  const currentRead={...chosen.read,checkedAt:Math.floor(options.clock?.()??options.now)};
  const decision=confirmedChartDecision(chosen.plan,currentRead,best?report:null,cost??0);
  return {...chosen,read:currentRead,expiresAt:setup.expiresAt,reason:decision.reason,
    status:Number.isFinite(cost)&&decision.reason==='supported'?'eligible':'unproven',cost};
}
