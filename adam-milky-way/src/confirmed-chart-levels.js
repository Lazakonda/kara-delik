import {closedScenarioRules} from './market.js?v=99184';
import {scenarioExecutionMath} from './scenario-execution-math.js?v=99126';
import { allowsConditionalLevels, scenarioCandidateKey } from './scenario-selection.js?v=99184';

const finite=Number.isFinite;
const stamp=Number.isSafeInteger;
const publicSources=new Set(['Kraken','biquote']);

/** Technical reference points after a clean confirming close. These do not
 * certify execution prices, historical edge, or future results. */
function entryLimit(plan,reference,costBps){
  let safe=reference,unsafe=plan.target;
  for(let i=0;i<54;i++){
    const mid=safe+(unsafe-safe)/2;
    if(scenarioExecutionMath(plan,mid,costBps)?.passes)safe=mid;else unsafe=mid;
  }
  return safe;
}

export function confirmedEntryExpiresAt(plan,reading){
  const step=Number(plan?.interval)*60;
  const times=[plan?.closedAt,plan?.horizon,reading?.observed,reading?.triggerTime];
  if(![300,3600,14400].includes(step)||!times.every(stamp))return null;
  return Math.min(plan.closedAt+plan.horizon*step,reading.triggerTime+step*2+120,
    plan.closedAt+(reading.observed+1)*step+120);
}

export function confirmedChartDecision(plan,reading,report,costBps=0){
  const no=reason=>({reason,levels:null});
  if(reading?.status!=='active')return no('not-confirmed');
  if(reading.fresh!==true||reading.feedPaused||reading.feedStale||reading.offline||
    reading.marketClosed||reading.viewingHistory)return no('feed');
  if(!scenarioCandidateKey(plan)||typeof plan.symbol!=='string'||!plan.symbol)return no('invalid');

  if(!publicSources.has(plan.source)||
    ![1,-1].includes(plan.direction)||!['5','60','240'].includes(String(plan.interval))||
    ![6,12,24,48].includes(plan.horizon)||!closedScenarioRules.includes(plan.ruleVersion)||
    ![plan.entry,plan.stop,plan.target,reading.triggerPrice,reading.lastClose,costBps].every(finite)||
    costBps<0||costBps>3000)return no('invalid');
  const {triggerPrice:entry,lastClose,triggerTime,checkedAt,observed}=reading;
  const {direction,stop,target,closedAt,horizon}=plan,step=Number(plan.interval)*60;
  if(![triggerTime,checkedAt,closedAt,observed].every(stamp)||closedAt<=0||observed<1||observed>=horizon||
    triggerTime<closedAt||(triggerTime-closedAt)%step!==0||triggerTime>=closedAt+observed*step||
    checkedAt<closedAt+observed*step||checkedAt>=closedAt+horizon*step)return no('window');
  // Do not show an old snipe forever just because it hasn't hit an exit.
  if(checkedAt>=confirmedEntryExpiresAt(plan,reading))return no('window');
  if(direction*(plan.entry-stop)<=0||direction*(entry-plan.entry)<=0||direction*(target-entry)<=0)return no('invalid');
  if(direction*(lastClose-plan.entry)<=0)return no('reverted');
  if(direction*(target-lastClose)<=0)return no('finished');
  // Avoid chasing after a move: use the worse of confirmation/current close
  // on the same reference feed, and include the configured round-trip cost.
  const reference=direction*(lastClose-entry)>0?lastClose:entry;
  const math=scenarioExecutionMath(plan,reference,costBps);
  if(!math?.passes)return no('risk');
  const {reward,risk}=math;
  const supported=allowsConditionalLevels(report,plan,reading,costBps);
  return {reason:supported?'supported':'technical',levels:{entry,stop,target,supported},
    execution:{reference,trigger:plan.entry,limit:entryLimit(plan,reference,costBps),
      ratio:reward/risk,reward,risk,costBps}};
}

export function confirmedChartLevels(...args){return confirmedChartDecision(...args).levels;}
