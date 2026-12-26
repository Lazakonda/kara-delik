// Closed-candle evidence shared by ADAM's chart reading, plan review and animation.
import {validBar,followScenario} from './market.js?v=99896';
import {fxPriceZones} from './fx-price-zones.js?v=99723';
import {wilderAtr,scenarioTrend} from './scenario-levels.js?v=99125';

const mean=(rows,n)=>rows.length<n?null:rows.slice(-n).reduce((sum,b)=>sum+b[4],0)/n;
function momentum(rows){
  let up=0,down=0;
  for(let i=1;i<rows.length;i++){
    const diff=rows[i][4]-rows[i-1][4];
    up=(i<=14?up:up*13/14)+Math.max(0,diff)/14;
    down=(i<=14?down:down*13/14)+Math.max(0,-diff)/14;
  }
  return up+down>0?100*up/(up+down):null;
}
function pivots(rows,d){
  const field=d===1?2:3,points=[];
  for(let i=2;i<rows.length-2;i++){
    const price=rows[i][field];
    if([-2,-1,1,2].every(k=>d*(price-rows[i+k][field])>0))points.push([rows[i][0],price]);
  }
  return points.slice(-2);
}
// Use complete UTC buckets only. Never carry a close across a gap or append
// a partially formed higher timeframe candle.
function higherFrame(rows,step){
  const span=({1:5,5:60,15:60,30:240,60:240,120:480,240:1440,480:1440,720:1440})[step/60]*60;
  if(!span)return null;
  const n=span/step,start=rows.findIndex(b=>b[0]%span===0),out=[];
  if(start<0)return null;
  for(let i=start;i+n<=rows.length;i+=n){
    const chunk=rows.slice(i,i+n);
    out.push([chunk[0][0],chunk[0][1],Math.max(...chunk.map(b=>b[2])),Math.min(...chunk.map(b=>b[3])),chunk.at(-1)[4]]);
  }
  if(out.length<24)return null;
  const tail=out.slice(-24);
  return {minutes:span/60,at:out.at(-1)[0]+span,trend:scenarioTrend(tail,wilderAtr(tail)),sma:mean(tail,20)};
}
export function readContext(data,step,now){
  if(!Array.isArray(data)||data.length<24||!Number.isSafeInteger(step)||step<=0||!Number.isFinite(now))return null;
  let i=data.length;
  while(i>0&&data.length-i<720){
    const b=data[i-1];
    if(!validBar(b)||b[3]<=0||b[0]+step>now||!Number.isSafeInteger(b[0]))return null;
    if(i<data.length&&data[i][0]-b[0]!==step)break;
    i--;
  }
  const rows=data.slice(i);
  if(rows.length<24)return null;
  const prior=rows.slice(-21,-1),last=rows.at(-1)[4],high=Math.max(...prior.map(b=>b[2])),low=Math.min(...prior.map(b=>b[3]));
  const highs=pivots(rows.slice(-60),1),lows=pivots(rows.slice(-60),-1);
  const move=p=>p.length===2?Math.sign(p[1][1]-p[0][1]):null;
  const structure=move(highs)===null||move(lows)===null?null:move(highs)===move(lows)?move(highs):0;
  const line=[];
  for(let j=Math.max(20,rows.length-23);j<=rows.length;j++)line.push([rows[j-1][0],mean(rows.slice(j-20,j),20)]);
  return {last,high,low,breakSide:last>high?1:last<low?-1:0,highs,lows,structure,line,
    sma20:mean(rows,20),sma50:mean(rows,50),rsi:momentum(rows),higher:higherFrame(rows,step),
    fx:fxPriceZones(rows,step/60,now,validBar,true),run:rows.length};
}

// Friction changes only the order of eligible research scenarios. It never
// turns a rejected idea into a signal or changes the chart's confirmed levels.
export function contextRisk(ctx,plan){
  if(!ctx||!plan)return {penalty:0};
  const d=plan.direction;
  const barrier=(ctx.fx?.levels??[]).filter(z=>z.confirmed&&z.role===(d===1?'roof':'floor')&&
    d*(z.price-plan.entry)>0&&d*(plan.target-z.inner)>0)
    .sort((a,b)=>d*(a.inner-b.inner))[0];
  const counter=ctx.higher?.trend===-d,mixed=ctx.structure===-d;
  const penalty=(barrier?.confirmed ? .20 : 0)+(counter ? .16 : 0)+(mixed ? .08 : 0);
  return {barrier,counter,mixed,penalty};
}


// Shared source validation: an explanation never asserts more than the
// outcome audit actually verified. Preserve its existing public statuses.
export function inspectPriorWindow(previous,bars,step,now){
  if(previous?.selection?.kind!=='conditional'||!previous.selection.levels)return {reason:'unavailable',audit:null};
  const anchor=previous.closeTime,horizon=previous.scan?.horizon;
  if(!Number.isSafeInteger(anchor)||![6,12,24,48].includes(horizon)||Number(previous.period)*60!==step)
    return {reason:'unavailable',audit:null};
  const idx=bars.findIndex(b=>b[0]===anchor);
  if(idx<0)return {reason:'anchor-missing',at:anchor,audit:'gap'};
  const original=previous.scan.window;
  if(original?.length){
    const changed=original.findIndex((b,k)=>b.some((v,j)=>v!==bars[idx-original.length+1+k]?.[j]));
    if(changed>=0){
      // Check the entire timestamp alignment before attributing anything
      // to changed values. The outcome is blocked in either case.
      const aligned=original.every((saved,k)=>{
        const loaded=bars[idx-original.length+1+k];
        return Number.isSafeInteger(saved[0])&&loaded?.[0]===saved[0]&&validBar(loaded);
      });
      if(!aligned)return {reason:'source-unmatched',audit:'revised'};
      return {reason:'source-changed',at:original[changed][0],audit:'revised'};
    }
  }
  const forward=bars.slice(idx+1,idx+1+horizon);
  if(!forward.length)return {reason:anchor+2*step>now?'not-closed':'no-forward',
    at:anchor+step,audit:null,sourceKnown:!!original?.length};
  for(let i=0;i<forward.length;i++){
    const b=forward[i],expected=anchor+step*(i+1);
    if(!validBar(b)||b[0]<expected)return {reason:'invalid-forward',audit:'gap'};
    if(b[0]!==expected)return {reason:'forward-gap',at:expected,later:b[0],audit:'gap'};
    if(b[0]+step>now)return {reason:'not-closed',at:expected,audit:'gap'};
  }
  return {reason:'ready',anchor,horizon,forward,sourceKnown:!!original?.length};
}
export function auditPrior(previous,bars,step,now){
  const check=inspectPriorWindow(previous,bars,step,now);
  if(check.audit==='revised')return {status:check.audit,sourceReason:check.reason,sourceAt:check.at??null};
  if(check.reason!=='ready')return check.audit?{status:check.audit}:null;
  return followScenario(previous.selection.levels,check.forward,check.horizon,{cadence:step,anchorTime:check.anchor});
}

// A readiness check of already loaded evidence, not a new study. Never
// project a closing time without verified cadence and a known open session.
export function inspectRecheckReadiness(study,bars,step,{now,ready,online,autoFollow,session,viewOffset}){
  if(!online)return {reason:'offline'};
  if(!autoFollow)return {reason:'paused'};
  if(session==='closed')return {reason:'closed'};
  if(viewOffset)return {reason:'historical-view'};
  const anchor=study?.closeTime,saved=study?.scan?.window;
  if(!Number.isSafeInteger(step)||step<=0||!Number.isSafeInteger(anchor)||anchor<=0||
     !Number.isFinite(now)||study?.scan?.at!==anchor+step||anchor+step>now||!saved?.length)
    return {reason:'unavailable'};
  const idx=bars.findIndex(b=>b?.[0]===anchor);
  if(idx<0)return {reason:'anchor-missing'};
  const from=idx-saved.length+1;
  if(saved.some((b,i)=>!validBar(b)||!validBar(bars[from+i])||bars[from+i][0]!==b[0]||
      b[0]!==anchor-step*(saved.length-1-i)))return {reason:'source-unmatched'};
  if(saved.some((b,i)=>b.some((v,k)=>v!==bars[from+i][k])))return {reason:'source-changed'};
  let lastClose=anchor+step,forming=false;
  const later=bars.slice(idx+1);
  for(let i=0;i<later.length;i++){
    const b=later[i],expected=anchor+(i+1)*step;
    if(!validBar(b)||b[0]!==expected||b[0]>now||forming)return {reason:'gap'};
    if(b[0]+step>now)forming=true;
    else lastClose=b[0]+step;
  }
  if(!ready){
    if(forming&&lastClose===anchor+step)return {reason:'forming',lastClose};
    return {reason:'not-ready'};
  }
  if(lastClose>anchor+step)return {reason:'new-close',lastClose};
  if(lastClose+step<=now)return {reason:'not-loaded',lastClose};
  return {reason:forming?'forming':'same-close',lastClose,next:session==='open'?lastClose+step:null};
}
