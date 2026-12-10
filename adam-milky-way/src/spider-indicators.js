// Educational reading of closed provider / imported OHLC. The caller owns the
// provenance gate; a shape reconstructed from screenshot pixels is not OHLC.
export const spiderDefaults = Object.freeze({
  smaFast:20, smaSlow:50, rsiPeriod:14, atrPeriod:14, sweepLookback:12, sweepRecency:6, structureLookback:24,
});

const finite = Number.isFinite;
const pivotRadius = 2;
const limits = ['ohlc-no-intrabar-order','ict-price-proxy-not-observed-orders','rsi-simple-window','atr-simple-window','no-performance-estimate'];
const maxEpoch = 253402300799;
const integer = (value, fallback, min, max) =>
  Number.isInteger(value) && value >= min && value <= max ? value : fallback;
const mean = values => values.reduce((total, value) => total + value / values.length, 0);
const valid = bar => Array.isArray(bar) && bar.length===5 && [0,1,2,3,4].every(i=>finite(bar[i])) &&
  Number.isInteger(bar[0]) && bar[0]>0 && bar[0]<=maxEpoch &&
  bar[2]>=Math.max(bar[1],bar[4]) && bar[3]<=Math.min(bar[1],bar[4]);
const directional = side => side === 'up' || side === 'down';

function structureEvidence(bars, settings) {
  const { sweepLookback, sweepRecency, structureLookback } = settings;
  if (bars.length < Math.max(sweepLookback+1,pivotRadius*2+2)) return null;
  let high=null, low=null, sweep=null, structure=null;
  const start=Math.max(1,bars.length-sweepRecency);
  for(let i=1; i<bars.length; i++){
    // Pivot at i-3 has two CLOSED confirming candles strictly before i.
    const at=i-pivotRadius-1;
    if(at>=pivotRadius){
      const candidate=bars[at];
      const adjacent=bars.slice(at-pivotRadius,at+pivotRadius+1).filter((_,j)=>j!==pivotRadius);
      if(adjacent.every(b=>b[2]<candidate[2])) high={time:candidate[0],index:at,level:candidate[2]};
      if(adjacent.every(b=>b[3]>candidate[3])) low={time:candidate[0],index:at,level:candidate[3]};
    }
    const [time,,h,l,close]=bars[i];
    if(sweep && directional(sweep.side) && (sweep.side==='up' ? close<=sweep.level : close>=sweep.level)) sweep=null;
    if(i>=start && i>=sweepLookback){
      const range=bars.slice(i-sweepLookback,i);
      const top=Math.max(...range.map(b=>b[2]));
      const bottom=Math.min(...range.map(b=>b[3]));
      const sweptLow=l<bottom && close>bottom;
      const sweptHigh=h>top && close<top;
      if(sweptLow && sweptHigh) sweep={side:'mixed',time,level:null,wick:null,close};
      else if(sweptLow) sweep={side:'up',time,level:bottom,wick:l,close};
      else if(sweptHigh) sweep={side:'down',time,level:top,wick:h,close};
    }
    if(high && i-high.index<=structureLookback && bars[i-1][4]<=high.level && close>high.level){
      if(i>=start) structure={side:'up',time,level:high.level,swingTime:high.time};
      high=null;
    }
    if(low && i-low.index<=structureLookback && bars[i-1][4]>=low.level && close<low.level){
      if(i>=start) structure={side:'down',time,level:low.level,swingTime:low.time};
      low=null;
    }
  }
  const confirmed=Boolean(sweep && directional(sweep.side) && structure?.side===sweep.side && structure.time>sweep.time);
  const bias=sweep?.side==='mixed' || (sweep && structure && sweep.side!==structure.side) ? 'mixed' :
    sweep?.side || structure?.side || 'neutral';
  return { bias, sweep, structure, confirmed };
}

export function readSpiderIndicators(bars, options={}){
  const o=options ?? {};
  const d=spiderDefaults;
  const settings={
    smaFast:integer(o.smaFast,d.smaFast,2,240),smaSlow:integer(o.smaSlow,d.smaSlow,3,250),
    rsiPeriod:integer(o.rsiPeriod,d.rsiPeriod,2,100),atrPeriod:integer(o.atrPeriod,d.atrPeriod,2,100),
    sweepLookback:integer(o.sweepLookback,d.sweepLookback,3,60),sweepRecency:integer(o.sweepRecency,d.sweepRecency,2,20),
    structureLookback:integer(o.structureLookback,d.structureLookback,6,80),
  };
  if(settings.smaFast>=settings.smaSlow){
    settings.smaFast=d.smaFast; settings.smaSlow=d.smaSlow;
  }
  const {smaFast,smaSlow,rsiPeriod,atrPeriod,sweepLookback,sweepRecency,structureLookback}=settings;
  const needed=Math.max(smaSlow+1,rsiPeriod+1,atrPeriod+1,sweepLookback+sweepRecency,structureLookback+sweepRecency+pivotRadius+1);
  const cadence=integer(Number(o.intervalMinutes),null,1,1440)*60;
  let output={state:'unverified',sample:0,needed,source:typeof o.source==='string'?o.source:'',
    lastOpen:null,direction:'neutral',confluence:'none',sma:null,ict:null,rsi:null,atr:null,limitations:[...limits]};
  if(o.verified!==true) return {...output,limitations:['closed-provenance-required',...limits]};
  const now = finite(o.now) ? o.now : Date.now()/1000;
  if(!Array.isArray(bars) || Array.from(bars).some((b,i)=>!valid(b) ||
    (i>0 && b[0]<=bars[i-1]?.[0]) || b[0]>now || (cadence && b[0]+cadence>now))){
    return {...output,state:'invalid',limitations:['invalid-or-open-bars',...limits]};
  }
  const sample=bars.length;
  if(!cadence) output.limitations.push('cadence-unverified');
  output={...output,state:sample>=needed?'ready':'short',sample,lastOpen:bars.at(-1)?.[0]??null};
  const window=bars.slice(-needed);
  const last=window.at(-1)?.[4];
  if(sample>smaSlow){
    const closes=window.map(b=>b[4]);
    const fast=mean(closes.slice(-smaFast)), previousFast=mean(closes.slice(-smaFast-1,-1));
    const slow=mean(closes.slice(-smaSlow)), previousSlow=mean(closes.slice(-smaSlow-1,-1));
    const bias=fast>slow && last>fast && fast>previousFast?'up':
      fast<slow && last<fast && fast<previousFast?'down':'neutral';
    output.sma={fastPeriod:smaFast,slowPeriod:smaSlow,fast,slow,previousFast,previousSlow,bias};
  }
  if(sample>rsiPeriod){
    const prices=window.slice(-rsiPeriod-1);
    const changes=prices.slice(1).map((b,i)=>b[4]-prices[i][4]);
    const gain=mean(changes.map(v=>Math.max(0,v))), loss=mean(changes.map(v=>Math.max(0,-v)));
    const value=!gain&&!loss?50:!loss?100:100-100/(1+gain/loss);
    if(finite(value)) output.rsi={period:rsiPeriod,value,zone:value>=70?'upper':value<=30?'lower':'middle'};
  }
  if(sample>atrPeriod){
    const prices=window.slice(-atrPeriod-1);
    const value=mean(prices.slice(1).map((b,i)=>Math.max(b[2]-b[3],Math.abs(b[2]-prices[i][4]),Math.abs(b[3]-prices[i][4]))));
    const percent=last!==0?100*(value/Math.abs(last)):null;
    if(finite(value)) output.atr={period:atrPeriod,value,percent:finite(percent)?percent:null};
  }
  let contiguous=0;
  if(cadence){
    for(let i=1;i<window.length;i++) if(window[i][0]-window[i-1][0]!==cadence) contiguous=i;
    if(contiguous) output.limitations.push('gap-ict-contiguous-only-sma-rsi-atr-use-observed-bars');
    output.ict=structureEvidence(window.slice(contiguous),settings);
  }
  const sma=output.sma?.bias, ict=output.ict?.bias;
  const opposed=ict==='mixed'||(directional(sma)&&directional(ict)&&sma!==ict);
  if(opposed){output.direction='mixed';output.confluence='conflict';}
  else if(directional(sma)&&sma===ict&&output.ict.confirmed){
    output.direction=sma;output.confluence=output.state==='ready'?'aligned':'partial';
  } else if(directional(sma)||directional(ict)){
    output.direction=directional(sma)?sma:ict;output.confluence='partial';
  }
  return output;
}
