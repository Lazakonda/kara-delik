import {closedWindow} from './closed-window.js?v=99113';
import {wilderAtr,scenarioTrend} from './scenario-levels.js?v=99125';

const supported={'5':3600,'60':14400,'240':86400};
const valid=b=>Array.isArray(b)&&b.length>=5&&b.slice(0,5).every(Number.isFinite)&&
  Number.isSafeInteger(b[0])&&b[0]>0&&b[2]>=Math.max(b[1],b[4])&&b[3]<=Math.min(b[1],b[4]);

// Derive the higher interval from the same lower-interval stream, not a
// different broker. Exactly 24 completed UTC buckets, with no inferred bars.
export function inspectScenarioRegime(bars,minutes,cutoff){
  const width=supported[String(minutes)], step=Number(minutes)*60;
  if(!width||!Number.isFinite(cutoff)||!Array.isArray(bars))return {kind:'unavailable',regime:null};
  const end=Math.floor(cutoff/width)*width,n=24*width/step;
  const recent=closedWindow(bars,step,end,n);
  if(recent.length!==n||!recent.every((b,i)=>valid(b)&&b[0]===end-24*width+i*step))return {kind:'no-context',regime:null};
  const higher=[];
  for(let i=0;i<n;){
    const open=recent[i];let high=open[2],low=open[3],c=open[4];
    for(let j=0;j<width/step;j++,i++){
      high=Math.max(high,recent[i][2]);low=Math.min(low,recent[i][3]);c=recent[i][4];
    }
    higher.push([open[0],open[1],high,low,c]);
  }
  const regime=regimeFromClosedHigher(higher,width);
  return {kind:regime?'ready':'unavailable',regime};
}

export function scenarioRegime(bars,minutes,cutoff){
  return inspectScenarioRegime(bars,minutes,cutoff).regime;
}

export function regimeFromClosedHigher(bars,width){
  if(![3600,14400,86400].includes(width)||!Array.isArray(bars)||bars.length!==24||
    !bars.every((b,i)=>valid(b)&&(!i||b[0]-bars[i-1][0]===width)))return null;
  const atr=wilderAtr(bars);
  if(!(atr>0))return null;
  const dir=scenarioTrend(bars,atr);
  const closes=bars.map(b=>b[4]), net=Math.abs(closes.at(-1)-closes[0]);
  const path=closes.slice(1).reduce((r,c,i)=>r+Math.abs(c-closes[i]),0), efficiency=path?net/path:0;
  const kind=dir&&efficiency>=.30?'trend':efficiency<=.20?'range':'transition';
  return {kind,dir,width,efficiency,asOf:bars.at(-1)[0]+width};
}

export function contextualScenario(plan,regime){
  if(!plan||![1,-1].includes(plan.direction)||!regime)return 'unavailable';
  if(regime.kind==='transition')return 'transition';
  const isRange=plan.mode==='range-up'||plan.mode==='range-down';
  if(regime.kind==='range')return isRange?'matches':'different-regime';
  if(regime.kind==='trend')return !isRange&&regime.dir===plan.direction?'matches':'different-regime';
  return 'unavailable';
}
