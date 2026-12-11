// Experimental setup; no live decisions, no orders. All timestamps are
// candle-open UTC seconds, and all rows supplied are closed.
export function replayRetest(adjusted,after,anchor,step,atr){
  if(![1,-1].includes(adjusted?.direction)||!Number.isFinite(atr)||atr<=0||after.length<2||after.length>6||
      ![adjusted.entry,adjusted.stop,adjusted.target].every(Number.isFinite))return null;
  const {direction:d,entry,stop,target}=adjusted;
  if(d*(entry-stop)<=0||d*(target-entry)<=0)return null;
  let breakout=false;
  for(let i=0;i<after.length;i++){
    const b=after[i];
    if(!Array.isArray(b)||b.length<5||!b.slice(0,5).every(Number.isFinite)||b[0]!==anchor+i*step)return null;
    const [,o,h,l,c]=b;
    if(h<Math.max(o,c)||l>Math.min(o,c)||d*((d===1?l:h)-stop)<=0||d*(target-(d===1?h:l))<=0)return null;
    if(!breakout){
      if(d*(c-entry)>0&&d*(c-o)>0)breakout=true;
      continue;
    }
    // An invalidating close cannot be treated as a clean retest.
    if(d*(c-entry)<-.15*atr)return null;
    const touched=d*((d===1?l:h)-entry)<=.10*atr;
    if(touched&&d*(c-entry)>0&&d*(c-o)>0)
      return i===after.length-1?{confirmationTime:b[0],reference:c}:null;
  }
  return null;
}

export function makeRetestEngine({inspectLiveAdaptiveRegime,contextualScenario,scenarioFor,adaptResearchLevels,scenarioExecutionMath}){
  const search=(bars,scope,{now,cost,horizon})=>{
    const step=Number(scope.interval)*60,n=bars.length,latest=bars.at(-1)?.[0]+step;
    if(!Number.isFinite(now)||latest!==now||![300,3600].includes(step))return {plan:null};
    const live=inspectLiveAdaptiveRegime(bars,scope,now).regime;
    if(live?.kind!=='trend')return {plan:null};
    let winner=null;
    for(let age=2;age<=6;age++){
      const edge=n-age, closedAt=bars[edge]?.[0],window=bars.slice(edge-24,edge);
      if(window.length!==24||bars[edge-1][0]+step!==closedAt)continue;
      const original=scenarioFor(window,'breakout',{cadence:step});
      if(contextualScenario(original,live)!=='matches')continue;
      const anchor=inspectLiveAdaptiveRegime(bars,scope,closedAt).regime;
      const adjusted=adaptResearchLevels(original,anchor);
      if(!adjusted)continue;
      const hit=replayRetest(adjusted,bars.slice(edge),closedAt,step,original.atr);
      if(!hit)continue;
      const net=scenarioExecutionMath(adjusted,hit.reference,cost);
      if(!net?.passes)continue;
      const remaining=net.reward/net.risk;
      if(winner&&(winner.remainingRatio>remaining||winner.remainingRatio===remaining&&winner.closedAt>closedAt))continue;
      winner={symbol:scope.symbol,source:scope.source,interval:scope.interval,mode:'breakout-retest',direction:adjusted.direction,
        closedAt,horizon,remainingRatio:remaining,triggerTime:hit.confirmationTime,trigger:adjusted.entry,
        levels:{entry:hit.reference,stop:adjusted.stop,target:adjusted.target}};
    }
    return {plan:winner};
  };
  return {search,pinned:()=>null,read:plan=>({trial:'active',levels:plan.levels,trigger:plan.trigger})};
}
