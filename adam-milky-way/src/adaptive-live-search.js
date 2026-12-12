import {closedWindow} from './closed-window.js?v=99113';
import {scenarioFor} from './market.js?v=99125';
import {inspectLiveAdaptiveRegime} from './adaptive-regime-live.js?v=99167';
import {adaptResearchLevels} from './adaptive-research-levels.js?v=99130';
import {pinnedTradeView,freezeTradePlan,matchingTradePlan} from './trade-follow.js?v=99172';
import {adaptiveObservation} from './adaptive-observer.js?v=99172';
import {scenarioExecutionMath} from './scenario-execution-math.js?v=99126';
import {contextualScenario} from './scenario-regime.js?v=99127';

// Scope: selection of a new chart reference, not management of a pinned plan.
export function rankFreshAdaptiveCandidates(candidates){
  return candidates.filter(({trial})=>trial?.trial==='active'&&trial.levels&&
    Number.isSafeInteger(trial.confirmationTime)&&Number.isFinite(trial.remainingRatio)&&trial.remainingRatio>=1)
    .sort((a,b)=>b.trial.confirmationTime-a.trial.confirmationTime||
      b.trial.remainingRatio-a.trial.remainingRatio||b.plan.closedAt-a.plan.closedAt||a.priority-b.priority);
}

// Compare provisional setups by current distance in ATRs, then the
// after-cost ceiling. Neither is a probability, and neither confirms entry.
export function rankAdaptiveWaiting(candidates){
  return candidates.slice().sort((a,b)=>a.distance-b.distance||b.ceiling-a.ceiling||
    b.plan.closedAt-a.plan.closedAt||a.priority-b.priority);
}

const modes=['breakout','pullback','range-up','range-down'];
export function findAdaptiveLiveSetup(bars,context,options){
  return inspectAdaptiveLiveSearch(bars,context,options).plan;
}

export function inspectAdaptiveLiveSearch(bars,context,{now,cost,horizon,mode,explicit,incumbent=null,omit=()=>false,allowedModes=modes}){
  const result=(kind,plan=null)=>({kind,plan});
  const step=Number(context.interval)*60;
  if(context.state!=='ready'||context.feedPaused||context.panned||context.replay||
    !['Kraken','biquote'].includes(context.source)||![300,3600,14400].includes(step)||!Number.isFinite(now))return result('unavailable');
  const recent=closedWindow(bars,step,now,27);
  if(recent.length<24||now-recent.at(-1)[0]-step>step+120)return result('unavailable');
  if(recent.slice(-24).some((bar,i,tail)=>i>0&&bar[0]-tail[i-1][0]!==step))
    return {...result('unavailable'),diagnosis:'candle-gap'};
  const latestAt=recent.at(-1)[0]+step;
  const latest=inspectLiveAdaptiveRegime(bars,context,latestAt);
  if(!latest.regime){
    const outcome=result(latest.kind==='no-context'?'no-context':'no-match');
    return latest.coverage?{...outcome,coverage:latest.coverage}:outcome;
  }
  let retested=null,blockedByCost=false,confirmationRisk=false,modelMismatch=false;
  const pending=[];
  const confirmed=[];
  const ordered=[mode,...modes.filter(x=>x!==mode)].filter(x=>modes.includes(x)&&allowedModes.includes(x));
  const sorted=explicit?ordered.filter(x=>x===mode):ordered;
  if(latest.regime.kind==='transition')return {...result('no-match'),diagnosis:'transition'};
  if(latest.regime.kind==='range'&&sorted.length&&!sorted.some(name=>name.startsWith('range-')))
    return {...result('no-match'),diagnosis:'range-style'};
  const priority=sorted.indexOf(incumbent?.mode);
  if(priority>=0&&matchingTradePlan(incumbent,context)&&incumbent.closedAt<latestAt-3*step&&
     !omit(incumbent)&&contextualScenario(incumbent,latest.regime)==='matches'){
    const baseline=pinnedTradeView(incumbent,context,bars,{now});
    const trial=adaptiveObservation(incumbent,context,bars,{now,cost,baseline,latestContext:latest});
    if(trial?.levels&&trial.trial==='active')confirmed.push({plan:incumbent,trial,priority});
  }
  for(let age=0;age<=Math.min(3,recent.length-24);age++){
    const end=recent.length-age,window=recent.slice(end-24,end),closedAt=window.at(-1)[0]+step;
    const {regime}=closedAt===latestAt?latest:inspectLiveAdaptiveRegime(bars,context,closedAt);
    if(!regime)continue;
    for(const [priority,name] of sorted.entries()){
      if(!modes.includes(name))continue;
      const model=scenarioFor(window,name,{cadence:step});
      // Freeze levels using only the anchor context; check the latest
      // direction separately, without retroactively moving those levels.
      if(contextualScenario(model,latest.regime)!=='matches'){
        if(model?.setup)modelMismatch=true;
        continue;
      }
      const adjusted=adaptResearchLevels(model,regime);
      if(!adjusted)continue;
      const plan=freezeTradePlan(context.symbol,context.interval,{...model,source:context.source,closedAt},horizon);
      if(!plan||omit(plan))continue;
      const baseline=pinnedTradeView(plan,context,bars,{now});
      const trial=adaptiveObservation(plan,context,bars,{now,cost,baseline,latestContext:latest});
      if(trial?.levels&&trial.trial==='active')confirmed.push({plan,trial,priority});
      if(trial?.trial==='active'&&['risk','reverted'].includes(trial.reason))confirmationRisk=true;
      if((age===0&&trial?.trial==='waiting')||(age>0&&!retested&&trial?.trial==='retested')){
        // Equality is not enough: a confirming close must actually cross
        // the trigger. Net reward minus risk then strictly declines for
        // every supported round-trip cost, in either direction.
        const ceiling=scenarioExecutionMath(adjusted,adjusted.entry,cost);
        if(ceiling&&ceiling.reward>ceiling.risk){
          // Do not replace an actual observed retest with a new untested
          // anchor on the next candle. Confirmation still wins over both.
          if(trial.trial==='retested')retested=plan;
          else{
            const atr=adjusted.atr;
            const distance=atr>0?Math.abs(adjusted.entry-window.at(-1)[4])/atr:Infinity;
            pending.push({plan,priority,distance,ceiling:ceiling.reward/ceiling.risk});
          }
        }
        else if(ceiling)blockedByCost=true;
      }
    }
  }
  const selected=rankFreshAdaptiveCandidates(confirmed)[0]?.plan??retested??rankAdaptiveWaiting(pending)[0]?.plan;
  if(selected)return result('found',selected);
  if(confirmationRisk)return {...result('no-match'),diagnosis:'confirmation-risk'};
  if(blockedByCost)return result('cost-impossible');
  return modelMismatch?{...result('no-match'),diagnosis:'regime-mismatch'}:result('no-match');
}
