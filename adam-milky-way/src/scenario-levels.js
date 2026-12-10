// Levels use a bounded window of closed candles. A projection is not an
// observed swing, and neither one is evidence of a future outcome.
export function wilderAtr(bars,period=14){
  if(bars.length<=period)return null;
  let average=0;
  for(let i=1;i<bars.length;i++){
    const [, ,high,low]=bars[i];
    const previous=bars[i-1][4];
    const tr=Math.max(high-low,Math.abs(high-previous),Math.abs(low-previous));
    average=i<=period?average+tr/period:average+(tr-average)/period;
  }
  return Number.isFinite(average)?average:null;
}

export function scenarioTrend(bars,atr){
  const recent=bars.slice(-20).reduce((sum,b)=>sum+b[4]/20,0);
  const prior=bars.slice(-24,-4).reduce((sum,b)=>sum+b[4]/20,0);
  const close=bars.at(-1)[4];
  return recent-prior>atr*.2&&close>recent?1:prior-recent>atr*.2&&close<recent?-1:0;
}

export function structuralExits(bars,{direction,mode,entry,atr}){
  const up=direction===1, pullback=mode==='pullback', range=mode.startsWith('range-');
  const stopField=up?3:2,targetField=up?2:3;
  const buffer=.15*atr;
  const candidates=(field,high)=>bars.slice(2,-2).flatMap((bar,idx)=>{
    const i=idx+2,price=bar[field], side=high?1:-1;
    return [-2,-1,1,2].every(offset=>side*(price-bars[i+offset][field])>0)?[{price,i}]:[];
  });
  const stops=candidates(stopField,!up).filter(({price,i})=>i>=bars.length-14&&
    direction*(entry-price)>=atr*.2&&(!range||direction*(entry-price)<=1.6*atr)&&bars.slice(i+1).every(b=>direction*(b[4]-price)>=0));
  // For a break, anchor near the breached range boundary when a recent
  // opposite swing is absent. A pullback uses its existing retest level.
  const floor=atr*(range?1:pullback?.9:1.1);
  const pivot=stops.sort((a,b)=>direction*(b.price-a.price))[0];
  const pivotRisk=pivot?direction*(entry-pivot.price)+buffer:0;
  const risk=Math.max(floor,pivotRisk);
  const stop=entry-direction*risk;
  const barriers=candidates(targetField,up).map(x=>x.price);
  if(pullback)barriers.push(bars.reduce((edge,b)=>direction*(b[targetField]-edge)>0?b[targetField]:edge,bars[0][targetField]));
  const targetBarrier=barriers.filter(price=>direction*(price-entry)>0)
    .sort((a,b)=>direction*(a-b))[0];
  const projection=range?1.8*atr:2*risk;
  const toBarrier=targetBarrier===undefined?Infinity:Math.max(0,direction*(targetBarrier-entry)-buffer);
  const reward=Math.min(projection,toBarrier);
  return {stop,target:entry+direction*reward,ratio:reward/risk,
    stopBasis:pivotRisk>=floor?'swing':'atr',targetBasis:toBarrier<=projection?'swing':'projection',
    stopTooWide:risk>2.25*atr};
}
