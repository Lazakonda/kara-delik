import {validBar} from './market.js?v=99125';
import {scenarioExecutionMath} from './scenario-execution-math.js?v=99126';

// The experimental stop/target in effect at a candle's OPEN are tested
// before any update from that candle's close. No inferred intrabar path.
export function manageExperimentalPlan(plan,reading,bars,{now,cost}){
  const entry=reading.triggerPrice,t0=reading.triggerTime,step=Number(plan.interval)*60;
  const {direction:d}=plan;
  const initial=scenarioExecutionMath(plan,entry,cost);
  if(!initial?.passes||!Number.isInteger(t0)||t0<plan.closedAt||t0>=plan.closedAt+plan.horizon*step||
    !Number.isFinite(now)||now<t0+step)return null;
  const horizonEnd=plan.closedAt+plan.horizon*step;
  const risk=d*(entry-plan.stop),e=d*entry;
  let stop=d*plan.stop,target=d*plan.target,previous=t0,peak=0,changed=false;
  for(const bar of bars){
    const at=bar?.[0];
    if(at<=t0||at+step>now||at+step>horizonEnd)continue;
    if(!validBar(bar)||at!==previous+step)return {status:'gap',levels:null};
    previous=at;
    const open=d*bar[1],high=d*(d===1?bar[2]:bar[3]),low=d*(d===1?bar[3]:bar[2]),close=d*bar[4];
    const hitSL=low<=stop,hitTP=high>=target;
    if((hitSL&&hitTP)||open<stop||open>target)return {status:'ambiguous',levels:null};
    if(hitSL||hitTP)return {status:hitSL?'stop':'target',levels:null,outcomeTime:at};
    const progress=close-e;
    peak=Math.max(peak,progress);
    // Stop can only become more protective. It cannot be moved to the
    // wrong side of the close. A weakening move can bring TP nearer.
    if(progress>=.8*risk){
      const next=Math.max(stop,Math.min(close-.25*risk,Math.max(e+initial.cost,close-risk)));
      if(next>stop){stop=next;changed=true;}
    }
    if(peak>=.8*risk&&peak-progress>=.25*risk){
      const next=Math.min(target,Math.max(close+.45*risk,e+1.2*risk));
      if(next<target){target=next;changed=true;}
    }
  }
  if(now>=horizonEnd){
    return {status:previous+step<horizonEnd?'gap':'unresolved',levels:null};
  }
  if(!changed)return null;
  return {status:'managed',levels:{entry,stop:d*stop,target:d*target,management:true,supported:false}};
}
