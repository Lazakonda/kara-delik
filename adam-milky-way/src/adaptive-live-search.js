import {closedWindow} from './closed-window.js?v=99113';
import {scenarioFor} from './market.js?v=99125';
import {inspectLiveAdaptiveRegime} from './adaptive-regime-live.js?v=99137';
import {adaptResearchLevels} from './adaptive-research-levels.js?v=99130';
import {pinnedTradeView,freezeTradePlan} from './trade-follow.js?v=99126';
import {adaptiveObservation} from './adaptive-observer.js?v=99137';

const modes=['breakout','pullback','range-up','range-down'];
export function findAdaptiveLiveSetup(bars,context,options){
  return inspectAdaptiveLiveSearch(bars,context,options).plan;
}

export function inspectAdaptiveLiveSearch(bars,context,{now,cost,horizon,mode,explicit,omit=()=>false}){
  const result=(kind,plan=null)=>({kind,plan});
  const step=Number(context.interval)*60;
  if(context.state!=='ready'||context.feedPaused||context.panned||context.replay||
    !['Kraken','biquote'].includes(context.source)||![300,3600,14400].includes(step)||!Number.isFinite(now))return result('unavailable');
  const recent=closedWindow(bars,step,now,27);
  if(recent.length<24||now-recent.at(-1)[0]-step>step+120)return result('unavailable');
  let pending=null, latestMissing=false, latestCoverage=null;
  const sorted=explicit?[mode]:[mode,...modes.filter(x=>x!==mode)];
  for(let age=Math.min(3,recent.length-24);age>=0;age--){
    const end=recent.length-age,window=recent.slice(end-24,end),closedAt=window.at(-1)[0]+step;
    const {kind,regime,coverage}=inspectLiveAdaptiveRegime(bars,context,closedAt);
    if(!age&&kind==='no-context'){latestMissing=true;latestCoverage=coverage;}
    if(!regime)continue;
    for(const name of sorted){
      if(!modes.includes(name))continue;
      const model=scenarioFor(window,name,{cadence:step});
      if(!adaptResearchLevels(model,regime))continue;
      const plan=freezeTradePlan(context.symbol,context.interval,{...model,source:context.source,closedAt},horizon);
      if(!plan||omit(plan))continue;
      const baseline=pinnedTradeView(plan,context,bars,{now});
      const trial=adaptiveObservation(plan,context,bars,{now,cost,baseline});
      if(trial?.levels)return result('found',plan);
      if(age===0&&!pending&&trial?.trial==='waiting')pending=plan;
    }
  }
  if(pending)return result('found',pending);
  const outcome=result(latestMissing?'no-context':'no-match');
  return latestCoverage?{...outcome,coverage:latestCoverage}:outcome;
}
