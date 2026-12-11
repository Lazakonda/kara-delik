// Use the same cost and risk gate for an observed confirmation and for a
// historical one. This is a closing-price reference, never a simulated fill.
export function scenarioExecutionMath(plan,price,costBps){
  const {direction,entry,stop,target}=plan??{};
  if(![1,-1].includes(direction)||![entry,stop,target,price,costBps].every(Number.isFinite)||
    costBps<0||costBps>3000)return null;
  const grossRisk=direction*(price-stop),grossReward=direction*(target-price);
  const cost=Math.abs(price)*costBps/10000,risk=grossRisk+cost,reward=grossReward-cost;
  if(![risk,reward,cost].every(Number.isFinite)||grossRisk<=0||grossReward<0)return null;
  return {risk,reward,cost,passes:direction*(price-entry)>0&&reward>=risk};
}
