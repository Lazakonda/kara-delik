import { validBar } from './market.js?v=99896';

const radius=2, maxCandles=120;
const phases=new Set(['awaiting-retest','retested']);
const duration=value=>Number.isSafeInteger(value)&&value>0&&value<=1440;
const time=value=>Number.isSafeInteger(value)&&value>0&&value<253402300799;
const empty=(state,sample=0)=>({state,side:null,level:null,pivotAt:null,breakAt:null,retestAt:null,outcomeAt:null,sample});

/**
 * Educational price structure from caller-verified OHLC; never submit an
 * image's approximated candles. All returned times identify CLOSED candles
 * (Unix UTC seconds). No fills, orders, confidence, or intrabar path inferred.
 */
export function readSpiderStructure(series,{intervalMinutes,verified=false,now=Date.now()/1000,cutoff=now,
  windowCandles=12,pivotLookback=36}={}){
  if(verified!==true)return empty('unverified');
  const minutes=Number(intervalMinutes);
  if(!Array.isArray(series)||!duration(minutes)||!Number.isFinite(now)||!Number.isFinite(cutoff))return empty('invalid');
  const cadence=minutes*60,boundary=Math.min(now,cutoff);
  const horizon=Number.isSafeInteger(windowCandles)&&windowCandles>=2&&windowCandles<=30?windowCandles:12;
  const maxPivotAge=Number.isSafeInteger(pivotLookback)&&pivotLookback>=radius*2+2&&pivotLookback<=80?pivotLookback:36;
  // The feed is ordered; its unrevealed prices are outside the evidence.
  let lo=0,hi=series.length;
  while(lo<hi){
    const mid=Math.floor((lo+hi)/2), t=series[mid]?.[0];
    if(!time(t))return empty('invalid');
    if(t+cadence<=boundary)lo=mid+1;else hi=mid;
  }
  const bars=series.slice(Math.max(0,lo-maxCandles),lo);
  const sample=bars.length;
  for(let i=0;i<sample;i++){
    const b=bars[i];
    if(!validBar(b)||!time(b[0])||b[0]+cadence>boundary||(i>0&&b[0]<=bars[i-1][0]))return empty('invalid',sample);
  }
  if(sample<radius*2+2)return empty('short',sample);
  let high=null,low=null,sequence=null,runStart=0;
  for(let i=1;i<sample;i++){
    const bar=bars[i],previous=bars[i-1],at=bar[0]+cadence;
    if(bar[0]-previous[0]!==cadence){
      if(sequence&&phases.has(sequence.state))sequence={...sequence,state:'gap',outcomeAt:null};
      high=null;low=null;runStart=i;
      continue;
    }
    // The pivot needs two neighbors either side, with both right-hand
    // candles already closed BEFORE the breakout candidate.
    const j=i-radius-1;
    if(j-radius>=runStart){
      const pivot=bars[j];
      const neighbors=bars.slice(j-radius,j+radius+1).filter((_,k)=>k!==radius);
      if(neighbors.every(b=>b[2]<pivot[2]))high={level:pivot[2],index:j,at:pivot[0]+cadence};
      if(neighbors.every(b=>b[3]>pivot[3]))low={level:pivot[3],index:j,at:pivot[0]+cadence};
    }
    const tracking=sequence&&phases.has(sequence.state);
    if(tracking){
      const up=sequence.side==='up',level=sequence.level;
      const beyond=up?bar[4]>level:bar[4]<level;
      const through=up?bar[4]<level:bar[4]>level;
      const wick=up?bar[3]<=level:bar[2]>=level;
      if(through)sequence={...sequence,state:'failed',outcomeAt:at};
      else if(sequence.state==='retested'&&beyond)sequence={...sequence,state:'held',outcomeAt:at};
      else if(sequence.state==='awaiting-retest'&&wick&&beyond)sequence={...sequence,state:'retested',retestAt:at};
      if(phases.has(sequence.state)&&at-sequence.breakAt>=horizon*cadence)sequence={...sequence,state:'expired',outcomeAt:at};
    }
    const crossedUp=high&&i-high.index<=maxPivotAge&&previous[4]<=high.level&&bar[4]>high.level;
    const crossedDown=low&&i-low.index<=maxPivotAge&&previous[4]>=low.level&&bar[4]<low.level;
    // Breaks are tracked only while no earlier chain is awaiting resolution;
    // its hold/fail cannot be replaced by an unrelated move on that same bar.
    if(!tracking&&(crossedUp||crossedDown)){
      const pivot=crossedUp?high:low;
      sequence={...empty('awaiting-retest',sample),side:crossedUp?'up':'down',level:pivot.level,pivotAt:pivot.at,breakAt:at};
    }
    if(crossedUp)high=null;
    if(crossedDown)low=null;
  }
  return sequence??empty('none',sample);
}
