// Read only the verified, contiguous suffix supplied by createScenarioScan.
// These measurements are descriptions, never a new entry gate or rank bonus.
import {scenarioTrend,wilderAtr} from './scenario-levels.js?v=99125';

function range(rows,end){
  const prior=rows.slice(end-20,end);
  const high=prior.reduce((a,b)=>a[2]>b[2]?a:b);
  const low=prior.reduce((a,b)=>a[3]<b[3]?a:b);
  return {high:high[2],low:low[3],highAt:high[0],lowAt:low[0],from:prior[0][0]};
}
function classify(b,band){
  const [,o,h,l,c]=b,{high,low}=band;
  if(c>high)return l>high?'gap-up':'break-up';
  if(c<low)return h<low?'gap-down':'break-down';
  if(high===low&&h===l)return 'flat';
  if(c===high||c===low)return 'edge';
  if(h>high&&l<low)return 'both';
  if(o>high||o<low)return 'back';
  if(h>high)return 'wick-up';
  if(l<low)return 'wick-down';
  return 'inside';
}

// Freeze the PRE-break edge. A later bar must actually span that price to
// count as a retest. A close through it cancels the original break.
function recentBreak(rows,step){
  let active=null,ended=null;
  for(let i=Math.max(20,rows.length-6);i<rows.length;i++){
    const b=rows[i],[at,open,high,low,close]=b;
    const band=range(rows,i);
    const side=close>band.high?1:close<band.low?-1:0;
    if(active){
      const {direction:d,level}=active;
      const relative=d*(close-level);
      if(relative>0){
        if(low<=level&&level<=high){
          active.phase=d*(open-level)>=0?'held':'reclaimed';
          active.tested=at+step;
        }
        continue;
      }
      // A later inside candle does not erase an earlier failed break.
      // Keep its original end time, superseded by any newer break.
      ended={...active,phase:relative===0?'edge':'lost',ended:at+step};
      active=null;
    }
    if(side)active={direction:side,level:side===1?band.high:band.low,
      anchor:side===1?band.highAt:band.lowAt,at:at+step,phase:'waiting',tested:null};
  }
  return active??ended;
}

// Construct an intermediate frame only from complete UTC-aligned blocks.
// Any unclosed tail is ignored, gaps were cut at readContext().run.
function intermediate(rows,step){
  const minutes=({5:15,15:30,30:60,60:120,120:240,240:480})[step/60];
  const span=minutes*60,n=span/step;
  if(!Number.isInteger(n)||n<=1)return null;
  const end=Math.floor((rows.at(-1)[0]+step)/span)*span;
  const start=rows.findIndex(b=>b[0]===end-24*span);
  if(start<0)return null;
  const tail=[];
  for(let j=0;j<24;j++){
    const k=start+j*n,chunk=rows.slice(k,k+n);
    if(chunk.length!==n||chunk[0][0]!==end-(24-j)*span)return null;
    tail.push([chunk[0][0],chunk[0][1],Math.max(...chunk.map(b=>b[2])),Math.min(...chunk.map(b=>b[3])),chunk.at(-1)[4]]);
  }
  const sma=tail.slice(-20).reduce((sum,b)=>sum+b[4]/20,0);
  return {minutes,at:end,sma,trend:scenarioTrend(tail,wilderAtr(tail))};
}

export function measureReading(data,step,ctx){
  if(!ctx||ctx.run<24||ctx.run>data.length||!(step>0))return null;
  const rows=data.slice(-ctx.run),i=rows.length-1;
  const [at,open,high,low,close]=rows[i],span=high-low;
  const band=range(rows,i);
  const priorAtr=wilderAtr(rows.slice(0,-1));
  const prior=rows[i-1][4],trueRange=Math.max(high,prior)-Math.min(low,prior);
  const last=rows.slice(-6);
  const move=close-last[0][4];
  const distance=last.slice(1).reduce((n,b,i)=>n+Math.abs(b[4]-last[i][4]),0);
  const ratio=(a,b)=>b>0&&Number.isFinite(a/b)?a/b:null;
  const local=rows.slice(-24);
  const trend=scenarioTrend(local,wilderAtr(local));
  const frames=[intermediate(rows,step),ctx.higher].filter(Boolean);
  const signs=[trend,ctx.structure,...frames.map(f=>f.trend)].filter(d=>d===1||d===-1);
  // A counter-break must be visible even when the local SMA slope was
  // neutralised by an unusually wide candle. It cannot establish bias alone.
  const counterBreak=ctx.breakSide!==0&&signs.includes(-ctx.breakSide);
  const conflict=counterBreak||(signs.includes(1)&&signs.includes(-1));
  const bias=conflict?'mixed':!signs.length?'neutral':signs.length<2?'limited':signs[0]>0?'up':'down';
  return {at:at+step,band,event:classify(rows[i],band),recent:recentBreak(rows,step),
    trend,frames,bias,counterBreak,move,travel:ratio(Math.abs(move),distance),moveAtr:ratio(move,priorAtr),
    candle:{open,high,low,close,body:ratio(Math.abs(close-open),span),
      upper:ratio(high-Math.max(open,close),span),lower:ratio(Math.min(open,close)-low,span),
      position:ratio(close-low,span),relative:ratio(trueRange,priorAtr)}};
}
