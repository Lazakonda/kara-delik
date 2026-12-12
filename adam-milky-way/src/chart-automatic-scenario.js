import {closedWindow} from './closed-window.js?v=99113';
import {scenarioFor} from './market.js?v=99125';
import {freezeTradePlan,matchingTradePlan,pinnedTradeView} from './trade-follow.js?v=99183';
import {confirmedChartDecision} from './confirmed-chart-levels.js?v=99172';
import {scenarioExecutionMath} from './scenario-execution-math.js?v=99126';

const pending=new Set(['waiting','retested']);
const intervals=new Set(['5','60','240']);
const sources=new Set(['Kraken','biquote']);
const modes=new Set(['breakout','pullback','range-up','range-down']);
const setupFields=['entry','stop','target','direction'];
function allowed(context,now){
  return context?.view==='bars'&&context.state==='ready'&&!context.replay&&!context.panned&&!context.feedPaused&&
    sources.has(context.source)&&intervals.has(String(context.interval))&&Number.isFinite(now);
}
function fitCost(plan,cost){
  const math=scenarioExecutionMath(plan,plan.entry,cost);
  // Equality at the threshold is insufficient. A confirming close must cross it.
  return Boolean(math&&math.reward>math.risk);
}
function latestSetup(bars,step,at,name,ruleVersion){
  const recent=closedWindow(bars,step,at,24);
  if(recent.length!==24||recent.at(-1)[0]+step!==at)return null;
  const plan=scenarioFor(recent,name,{cadence:step,ruleVersion});
  return plan?.setup?plan:null;
}
export function standardPendingChartPlan(bars,context,{mode,horizon,cost,now,omit=()=>false}={}){
  if(!Array.isArray(bars)||!allowed(context,now)||!modes.has(mode))return null;
  const step=Number(context.interval)*60;
  const tail=closedWindow(bars,step,now,1),closedAt=tail.at(-1)?.[0]+step;
  if(!Number.isSafeInteger(closedAt)||closedAt<=0||now-closedAt>step+120)return null;
  const model=latestSetup(bars,step,closedAt,mode);
  if(!model||!fitCost(model,cost))return null;
  const plan=freezeTradePlan(context.symbol,context.interval,{...model,source:context.source,closedAt},horizon);
  if(!plan||omit(plan))return null;
  const read=pinnedTradeView(plan,context,bars,{now});
  return read?.fresh&&pending.has(read.status)?plan:null;
}
export function retainStandardChartPlan(plan,bars,context,{cost,horizon,now}={}){
  if(!Array.isArray(bars)||!allowed(context,now)||!matchingTradePlan(plan,context)||plan.horizon!==horizon)return false;
  const step=Number(plan.interval)*60;
  const newest=closedWindow(bars,step,now,1).at(-1)?.[0];
  if(!Number.isSafeInteger(newest)||now-newest-step>step+120||now>=plan.closedAt+step*horizon)return false;
  const original=latestSetup(bars,step,plan.closedAt,plan.mode,plan.ruleVersion);
  if(!original||setupFields.some(field=>plan[field]!==original[field]))return false;
  const read=pinnedTradeView(plan,context,bars,{now});
  if(!read?.fresh)return false;
  if(pending.has(read.status))return fitCost(plan,cost);
  return Boolean(confirmedChartDecision(plan,read,null,cost).levels);
}
export function retainAdaptiveChartPlan(observation){
  if(observation?.kind!=='observed')return false;
  if(pending.has(observation.trial))return observation.pendingCostFit===true&&Number.isFinite(observation.trigger);
  return ['active','managed'].includes(observation.trial)&&Boolean(observation.levels);
}
