import {closedWindow} from './closed-window.js?v=99113';
import {scenarioFor} from './market.js?v=99125';
import {inspectLiveAdaptiveRegime} from './adaptive-regime-live.js?v=99137';
import {adaptResearchLevels} from './adaptive-research-levels.js?v=99130';
import {pinnedTradeView,freezeTradePlan,matchingTradePlan} from './trade-follow.js?v=99126';
import {adaptiveObservation} from './adaptive-observer.js?v=99139';
import {scenarioExecutionMath} from './scenario-execution-math.js?v=99126';
import {contextualScenario} from './scenario-regime.js?v=99127';

// Scope: selection of a new chart reference, not management of a pinned plan.
export function rankFreshAdaptiveCandidates(candidates){
  return candidates.filter(({trial})=>trial?.trial==='active'&&trial.levels&&
    Number.isSafeInteger(trial.confirmationTime)&&Number.isFinite(trial.remainingRatio)&&trial.remainingRatio>=1)
    .sort((a,b)=>b.trial.confirmationTime-a.trial.confirmationTime||
      b.trial.remainingRatio-a.trial.remainingRatio||b.plan.closedAt-a.plan.closedAt||a.priority-b.priority);
}

const modes=['breakout','pullback','range-up','range-down'];
const horizons=new Set([6,12,24,48]);
export function findAdaptiveLiveSetup(bars,context,options){
  return inspectAdaptiveLiveSearch(bars,context,options).plan;
}

export function inspectAdaptiveLiveSearch(bars,context,{now,cost,horizon,mode,explicit,incumbent=null,omit=()=>false,allowedModes=modes}){
  const result=(kind,plan=null)=>({kind,plan});
  const step=Number(context.interval)*60;
  if(context.state!=='ready'||context.feedPaused||context.panned||context.replay||
    !horizons.has(horizon)||!['Kraken','biquote'].includes(context.source)||![300,3600,14400].includes(step)||!Number.isFinite(now))return result('unavailable');
  const recent=closedWindow(bars,step,now,24+horizon-1);
  if(recent.length<24||now-recent.at(-1)[0]-step>step+120)return result('unavailable');
  const latestAt=recent.at(-1)[0]+step;
  const latest=inspectLiveAdaptiveRegime(bars,context,latestAt);
  if(!latest.regime){
    const outcome=result(latest.kind==='no-context'?'no-context':'no-match');
    return latest.coverage?{...outcome,coverage:latest.coverage}:outcome;
  }
  let pending=null,blockedByCost=false;
  const confirmed=[];
  const ordered=[mode,...modes.filter(x=>x!==mode)].filter(x=>modes.includes(x)&&allowedModes.includes(x));
  const sorted=explicit?ordered.filter(x=>x===mode):ordered;
  const priority=sorted.indexOf(incumbent?.mode);
  if(priority>=0&&matchingTradePlan(incumbent,context)&&incumbent.horizon===horizon&&incumbent.closedAt<latestAt-3*step&&
     !omit(incumbent)&&contextualScenario(incumbent,latest.regime)==='matches'){
    const baseline=pinnedTradeView(incumbent,context,bars,{now});
    const trial=adaptiveObservation(incumbent,context,bars,{now,cost,baseline});
    if(trial?.levels&&trial.trial==='active')confirmed.push({plan:incumbent,trial,priority});
  }
  for(let age=0;age<=Math.min(horizon-1,recent.length-24);age++){
    const end=recent.length-age,window=recent.slice(end-24,end),closedAt=window.at(-1)[0]+step;
    const {regime}=closedAt===latestAt?latest:inspectLiveAdaptiveRegime(bars,context,closedAt);
    if(!regime)continue;
    for(const [priority,name] of sorted.entries()){
      if(!modes.includes(name))continue;
      const model=scenarioFor(window,name,{cadence:step});
      // Freeze levels using only the anchor context; check the latest
      // direction separately, without retroactively moving those levels.
      if(contextualScenario(model,latest.regime)!=='matches')continue;
      const adjusted=adaptResearchLevels(model,regime);
      if(!adjusted)continue;
      const plan=freezeTradePlan(context.symbol,context.interval,{...model,source:context.source,closedAt},horizon);
      if(!plan||omit(plan))continue;
      const baseline=pinnedTradeView(plan,context,bars,{now});
      const trial=adaptiveObservation(plan,context,bars,{now,cost,baseline});
      // The old four-anchor shortcut missed setups whose first confirmed
      // close arrived later. Older anchors may contribute only a fresh
      // confirmation (or a previously accepted incumbent), not a stale entry.
      if(trial?.levels&&trial.trial==='active'&&(age<=3||trial.confirmationTime===latestAt-step))confirmed.push({plan,trial,priority});
      if(age===0&&!pending&&trial?.trial==='waiting'){
        // Equality is not enough: a confirming close must actually cross
        // the trigger. Net reward minus risk then strictly declines for
        // every supported round-trip cost, in either direction.
        const ceiling=scenarioExecutionMath(adjusted,adjusted.entry,cost);
        if(ceiling&&ceiling.reward>ceiling.risk)pending=plan;
        else if(ceiling)blockedByCost=true;
      }
    }
  }
  const selected=rankFreshAdaptiveCandidates(confirmed)[0]?.plan??pending;
  return selected?result('found',selected):result(blockedByCost?'cost-impossible':'no-match');
}
