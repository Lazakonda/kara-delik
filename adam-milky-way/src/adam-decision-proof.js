// Freeze the exact chart evidence behind a displayed analysis. Does not generate levels or orders.
const allowed = new Set(['technical', 'supported', 'adaptive']);
export function adamScenarioProof({scope,status,decision,closedBar,validUntil,now}={}){
  if(typeof scope!=='string'||!scope||status?.data!=='ready'||!allowed.has(status.entry)||
     !Number.isFinite(validUntil)||!Number.isFinite(now)||now>=validUntil||
     !Array.isArray(closedBar)||closedBar.length<5||!closedBar.slice(0,5).every(Number.isFinite))return null;
  const {entry,stop,target,management}=decision?.levels??{};
  if(management||![entry,stop,target].every(x=>Number.isFinite(x)&&x>0)||
     !(stop<entry&&entry<target||target<entry&&entry<stop))return null;
  const bar=Object.freeze(closedBar.slice(0,5));
  return Object.freeze({scope,kind:status.entry,bar,entry,stop,target,validUntil});
}
export function adamScenarioProofResult(previous,current){
  if(!previous)return 'missing';
  if(!current)return 'unavailable';
  return previous.scope===current.scope&&previous.kind===current.kind&&
    previous.entry===current.entry&&previous.stop===current.stop&&previous.target===current.target&&
    previous.validUntil===current.validUntil&&previous.bar.every((value,i)=>value===current.bar[i])
    ?'same':'changed';
}
