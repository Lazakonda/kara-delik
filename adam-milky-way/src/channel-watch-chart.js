import {deriveChannelSeed,reviewChannelTransition} from './channel-transition-shadow.js?v=99433';
import {channelWatchGeometry} from './channel-watch-view.js?v=99433';

// Diagnostic overlay, not a signal. A short window after a discontinuity must
// qualify on its own. The tolerance is calibrated from the start of this window.
export function createChannelChartReader(){
  let previous=null;
  return ({bars,interval,symbol,source,ready,now}={})=>{
    const step=Number(interval)*60;
    if(!ready||!symbol||!source||source==='CSV'||!Array.isArray(bars)||
      ![300,3600,14400].includes(step)||!Number.isFinite(now)){previous=null;return null;}
    const identity=JSON.stringify([symbol,source,step]), boundary=Math.floor(now/step)*step;
    if(previous?.bars===bars&&previous.identity===identity&&previous.boundary===boundary)return previous.value;
    const closed=bars.slice(-720).filter(b=>Number.isSafeInteger(b?.[0])&&b[0]+step<=now);
    let start=closed.length-1;
    while(start>0&&closed[start][0]-closed[start-1][0]===step)start--;
    const run=closed.slice(Math.max(0,start)), cutoff=(run.at(-1)?.[0]??NaN)+step;
    const ranges=run.slice(0,7).map(b=>b[2]-b[3]).sort((a,b)=>a-b);
    const zone=ranges[3]*.08;
    let value=null;
    if(run.length>=7&&Number.isFinite(zone)&&zone>0){
      const input={bars:run,step,cutoff,zone},seed=deriveChannelSeed(input);
      if(seed){
        const snapshot=reviewChannelTransition({...input,seed});
        if(snapshot.active||snapshot.previous)value={identity,snapshot,cutoff};
      }
    }
    previous={bars,identity,boundary,value};
    return value;
  };
}

export function paintChannelWatch(context,value,plot){
  const g=channelWatchGeometry(value,plot);
  if(!g.lines.length&&!g.attempts.length)return g;
  context.save();
  const color=(role,muted)=>role==='roof'?(muted?'#ffcf8670':'#ffcf86b5'):(muted?'#8dbff870':'#8dbff8b5');
  for(const l of g.lines){
    context.lineWidth=1;context.strokeStyle=color(l.role,l.historical);
    context.setLineDash(l.historical?[3,4]:[]);
    context.beginPath();context.moveTo(l.x1,l.y);context.lineTo(l.x2,l.y);context.stroke();
  }
  for(const m of g.attempts){
    context.setLineDash([]);context.fillStyle=color(m.role,false);
    context.beginPath();context.arc(m.x,m.y,2.5,0,Math.PI*2);context.fill();
  }
  context.restore();
  return g;
}
