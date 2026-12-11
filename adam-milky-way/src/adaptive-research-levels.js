import {contextualScenario} from './scenario-regime.js?v=99127';

// Fixed research policy. It can only use the base plan and the mode observed
// at the anchor. Do not route these price levels into live plans or orders.
export const adaptiveLevelRule='adam-adaptive-levels-1';
export function adaptResearchLevels(plan,regime){
  if(!plan?.setup||contextualScenario(plan,regime)!=='matches')return null;
  const {entry,stop,target,direction,mode,atr,distance,targetBasis}=plan;
  if(![entry,stop,target,atr,distance,regime.efficiency].every(Number.isFinite)||
    !(atr>0)||regime.efficiency<0||regime.efficiency>1||
    direction*(entry-stop)<=0||direction*(target-entry)<=0)return null;
  const trend=regime.kind==='trend',pullback=mode==='pullback';
  const extra=atr*(trend?(pullback?.05:.10)*(1+regime.efficiency):.05);
  const trigger=entry+direction*extra;
  const newDistance=distance+(pullback?-extra:extra);
  const cutoff=atr*(trend?(pullback?2.8:1.2):3.5);
  if(newDistance<0||newDistance>cutoff)return null;
  const invalidation=stop-direction*.10*atr;
  const risk=direction*(trigger-invalidation);
  const observedRoom=direction*(target-trigger);
  // Only an explicitly projected trend target may move farther than the
  // original target. Never chase past a known barrier; cap the extension.
  const room=trend&&targetBasis==='projection'?Math.min(observedRoom+.5*atr,2.25*risk):
    Math.min(observedRoom,trend?2.25*risk:1.65*risk);
  const ratio=room/risk, take=trigger+direction*room;
  if(![trigger,invalidation,take,risk,ratio].every(Number.isFinite)||risk<=0||risk>2.4*atr||ratio<1.5||
    direction*(take-trigger)<=0||direction*(trigger-invalidation)<=0)return null;
  return {...plan,entry:trigger,stop:invalidation,target:take,distance:newDistance,ratio,experimentalRule:adaptiveLevelRule};
}
