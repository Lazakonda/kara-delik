import { closedWindow } from './closed-window.js?v=99113';
import { validBar } from './market.js?v=99184';

const lookback=20,horizon=8;
const finite=Number.isFinite;
function fit(window){
  const mean=window.reduce((v,b)=>v+b[4],0)/lookback;
  const middle=(lookback-1)/2;
  let xy=0,xx=0;
  window.forEach((b,i)=>{const x=i-middle;xy+=x*(b[4]-mean);xx+=x*x;});
  const slope=xy/xx;
  const center=i=>mean+slope*(i-middle);
  const top=Math.max(...window.map((b,i)=>b[2]-center(i)));
  const bottom=Math.min(...window.map((b,i)=>b[3]-center(i)));
  const width=top-bottom;
  if(![mean,slope,top,bottom,width].every(finite)||width<=0||Math.abs(slope)*(lookback-1)<width/2)return null;
  const near=(col,edge)=>window.map((b,i)=>[Math.abs(b[col]-center(i)-edge),i])
    .filter(([d])=>d<=width*.2).map(([,i])=>i);
  const topTouches=near(2,top),bottomTouches=near(3,bottom);
  if(topTouches.at(-1)-topTouches[0]<3||bottomTouches.at(-1)-bottomTouches[0]<3||
     topTouches.length<2||bottomTouches.length<2)return null;
  return {slope,band:i=>[center(i)+bottom,center(i)+top]};
}

// Fit to prior bars only. Freeze the chosen boundaries when a closed candle
// breaks out; later candles cannot move the line that they are evaluated against.
export function readSlopedChannel(bars,minutes,cutoff){
  if(!Array.isArray(bars)||![5,60,240].includes(Number(minutes))||!finite(cutoff))return null;
  const step=Number(minutes)*60;
  const closed=closedWindow(bars,step,cutoff,100);
  if(!closed.every((b,i)=>validBar(b)&&Number.isSafeInteger(b[0])&&b[0]>0&&(!i||b[0]>closed[i-1][0])))return null;
  let active=null,start=0;
  for(let i=1;i<closed.length;i++){
    const bar=closed[i];
    if(bar[0]-closed[i-1][0]!==step){active=null;start=i;continue;}
    if(active&&i-active.i<=horizon){
      if(active.state==='outside'){
        const [low,high]=active.model.band(lookback+i-active.i);
        const inside=active.side==='up'?bar[4]<=high:bar[4]>=low;
        if(inside){
          active.state=bar[4]>=low&&bar[4]<=high?'returned':'opposite';
          active.outcomeAt=bar[0]+step;
        }
      }
      continue;
    }
    active=null;
    if(i-start<lookback)continue;
    const model=fit(closed.slice(i-lookback,i));
    if(!model)continue;
    const [low,high]=model.band(lookback),close=bar[4];
    if(close>high||close<low)active={model,i,side:close>high?'up':'down',state:'outside',breakAt:bar[0]+step,outcomeAt:null};
  }
  if(!active)return null;
  const {model,side,state,breakAt,outcomeAt}=active;
  return {slope:model.slope>0?'up':'down',side,state,breakAt,outcomeAt};
}
