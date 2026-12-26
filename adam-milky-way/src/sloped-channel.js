import { closedWindow } from './closed-window.js?v=99113';
import { validBar } from './market.js?v=99896';

import {fxPriceZones} from './fx-price-zones.js?v=99897';

const lookback=20,horizon=8;
const finite=Number.isFinite;
function fit(window,allowFlat=false){
  const mean=window.reduce((v,b)=>v+b[4],0)/lookback;
  const middle=(lookback-1)/2;
  let xy=0,xx=0;
  window.forEach((b,i)=>{const x=i-middle;xy+=x*(b[4]-mean);xx+=x*x;});
  let slope=xy/xx;
  if(allowFlat){
    const span=Math.max(...window.map(b=>b[2]))-Math.min(...window.map(b=>b[3]));
    if(Math.abs(slope)*(lookback-1)<span*.3)slope=0;
  }
  const center=i=>mean+slope*(i-middle);
  const top=Math.max(...window.map((b,i)=>b[2]-center(i)));
  const bottom=Math.min(...window.map((b,i)=>b[3]-center(i)));
  const width=top-bottom;
  if(![mean,slope,top,bottom,width].every(finite)||width<=0||(!allowFlat&&Math.abs(slope)*(lookback-1)<width/2))return null;
  const near=(col,edge)=>window.map((b,i)=>[Math.abs(b[col]-center(i)-edge),i])
    .filter(([d])=>d<=width*.2).map(([,i])=>i);
  const topTouches=near(2,top),bottomTouches=near(3,bottom);
  if(topTouches.at(-1)-topTouches[0]<3||bottomTouches.at(-1)-bottomTouches[0]<3||
     topTouches.length<2||bottomTouches.length<2)return null;
  return {slope,band:i=>[center(i)+bottom,center(i)+top],touches:{roof:topTouches.length,floor:bottomTouches.length}};
}

// Independent retrospective channel drawing. The final closed bar is the
// endpoint; it does not enter the fit used to position the two boundaries.
export function readSlopedChannelDrawing(bars,minutes,cutoff){
  if(!Array.isArray(bars)||![5,60,240].includes(Number(minutes))||!finite(cutoff))return null;
  const step=Number(minutes)*60,closed=closedWindow(bars,step,cutoff,lookback+1);
  if(closed.length!==lookback+1||!closed.every((b,i)=>validBar(b)&&
    Number.isSafeInteger(b[0])&&b[0]>0&&(!i||b[0]-closed[i-1][0]===step)))return null;
  const model=fit(closed.slice(0,-1));
  if(!model)return null;
  const first=model.band(0),last=model.band(lookback);
  if([...first,...last].some(p=>!finite(p)||p<=0)||first[1]<=first[0]||last[1]<=last[0])return null;
  const start=closed[0][0],end=closed.at(-1)[0];
  const levels=['floor','roof'].map((role,i)=>({role,start,end,startPrice:first[i],price:last[i],touches:model.touches[role]}));
  return {levels,direction:model.slope>0?'up':'down',cutoff:end+step};
}

// Restrict a drawn segment to the candle window, with no forward extension.
export function slopedChannelPlotItems(levels,closedBars,{position,priceY,title,clipEndpoint=false}){
  if(levels?.length!==2||new Set(levels.map(l=>l.role)).size!==2||!closedBars?.length)return [];
  const from=closedBars[0][0], items=[];
  for(const {role,start,end,startPrice,price} of levels){
    if(!['roof','floor'].includes(role)||![from,start,end,startPrice,price].every(finite)||end<=start)return [];
    const visible=Math.max(from,start),through=clipEndpoint?Math.min(end,closedBars.at(-1)[0]):end;
    const a=closedBars.findIndex(b=>b[0]===visible),b=closedBars.findIndex(row=>row[0]===through);
    if(a<0||b<=a)return [];
    const x=position(a),tip=position(b),y=priceY(startPrice+(price-startPrice)*(visible-start)/(end-start)),base=priceY(startPrice+(price-startPrice)*(through-start)/(end-start));
    if(![x,tip,y,base].every(finite)||tip<=x)return [];
    items.push({x,end:tip,y,base,channelRole:role,diagonal:true,title:title(role,price)});
  }
  return items;
}

// Build both bands using only consecutive closed candles from the current
// source. A missing child candle invalidates the whole required higher window.
export function readFxChannelDrawing(bars,minutes,cutoff,{zones=false,events=false,priceStep=null}={}){
  if(zones){
    const zones=fxPriceZones(bars,minutes,cutoff,validBar,true,priceStep);
    if(!zones||!events)return zones;
    return {...zones,...(priceStep?{priceStep}:{}),fxEvents:captureFxCandleEvents(bars,zones)};
  }
  const interval=Number(minutes),higher=({5:60,60:240,240:1440})[interval];
  if(!higher||!Array.isArray(bars)||!finite(cutoff))return null;
  const step=interval*60,big=higher*60,ratio=big/step;
  const closed=closedWindow(bars,step,cutoff,(lookback+2)*ratio);
  const end=closed.at(-1)?.[0],complete=Math.floor((end+step)/big)*big;
  const start=complete-(lookback+1)*big;
  const rows=closed.filter(b=>b[0]>=start);
  if(!Number.isSafeInteger(start)||rows.length<(lookback+1)*ratio||
    !rows.every((b,i)=>validBar(b)&&b[0]===start+i*step))return null;
  const byGroup=Array.from({length:lookback+1},(_,i)=>{
    const group=rows.slice(i*ratio,(i+1)*ratio);
    return [group[0][0],group[0][1],Math.max(...group.map(b=>b[2])),
      Math.min(...group.map(b=>b[3])),group.at(-1)[4]];
  });
  const make=(scope,selected,spacing,endAt)=>{
    const model=fit(selected.slice(0,lookback),true);
    if(!model)return null;
    const anchor=selected[0][0]+spacing-step;
    const value=t=>model.band((t-anchor)/spacing);
    const ends=value(endAt),first=value(anchor);
    if([...ends,...first].some(p=>!finite(p)||p<=0)||ends[0]>=ends[1])return null;
    return {value,levels:['floor','roof'].map((role,i)=>({scope,role,start:anchor,end:endAt,
      startPrice:first[i],price:ends[i],touches:model.touches[role]}))};
  };
  const main=make('main',byGroup,big,end);
  let sub=null,subLag=0;
  for(;subLag<=3&&!sub;subLag++){
    const last=rows.length-subLag;
    sub=make('sub',rows.slice(last-lookback-1,last),step,end);
    if(sub)break;
  }
  if(!main||!sub)return null;
  let phase='inside',side=null,breakAt=null;
  // The last fully closed bigger candle and any newer closed child candles
  // may supply evidence; the candle which sets the fitted boundary may not.
  for(const bar of rows.filter(b=>b[0]>=complete-big)){
    const [low,high]=main.value(bar[0]),close=bar[4];
    if(close>=low&&close<=high){if(side)phase='returned';continue;}
    const direction=close>high?'up':'down';
    if(!side||phase==='returned'||side!==direction){side=direction;phase='broken';breakAt=bar[0]+step;continue;}
    const touched=side==='up'?bar[3]<=high:bar[2]>=low;
    if(touched)phase='held';
  }
  return {levels:[...main.levels,...sub.levels],higher,interval,cutoff:end+step,phase,side,breakAt,subLag};
}

// Supplemental price-action markers use the same finite, closed sample as
// FX. A measured target is an observation, not an executable order.
export function fxBreakoutCandles(rows,step,cutoff){
  if(!Array.isArray(rows)||!Number.isSafeInteger(step)||step<=0||!Number.isSafeInteger(cutoff))return [];
  const end=rows.length;
  if(end<101||rows.at(-1)?.[0]+step!==cutoff)return [];
  let first=end-1;
  while(first>0&&end-first<113&&rows[first]?.[0]-rows[first-1]?.[0]===step)first--;
  const run=rows.slice(first);
  if(run.length<101||run.some(b=>!validBar(b)||b[3]<=0))return [];
  for(let i=run.length-1;i>=Math.max(100,run.length-13);i--){
    const past=run.slice(i-100,i),b=run[i];
    const high=Math.max(...past.map(k=>k[2])),low=Math.min(...past.map(k=>k[3]));
    const side=b[4]>high?1:b[4]<low?-1:0;
    if(!side||high===low)continue;
    const boundary=side>0?high:low,target=boundary+side*(high-low);
    const events=[{time:b[0],price:b[4],kind:side>0?'break-high':'break-low',
      label:side>0?'100-bar High Breakout':'100-bar Low Breakout',side}];
    for(const c of run.slice(i+1)){
      const failure=side*(c[4]-boundary)<=0;
      const reach=target>0&&side*(c[side>0?2:3]-target)>=0;
      if(!failure&&!reach)continue;
      events.push({time:c[0],price:failure?c[4]:target,side:failure?-side:side,breakoutSide:side,
        kind:failure?'return':'target',label:reach&&failure?'Both Levels Touched':failure?'Failed Breakout':'Target Reached'});
      break;
    }
    return events;
  }
  return [];
}

// Facts belong to the verified FX sample, not to the canvas window.
function captureFxCandleEvents(bars,proof){
  const step=proof.interval*60,cutoff=proof.cutoff;
  const rows=bars.filter(row=>validBar(row)&&row[0]+step<=cutoff);
  const byTime=new Map(rows.map(row=>[row[0],row]));
  const facts=[];
  const record=(event,scope,role)=>{
    const row=byTime.get(event.time);
    if(row)facts.push({...event,scope,role,sourceCandle:row.slice(0,5)});
  };
  for(const scope of ['main','sub']){
    const proofEvent=proof.channels?.[scope];
    if(!proofEvent?.side)continue;
    const role=proofEvent.side==='up'?'roof':'floor';
    // The explicit local-channel selection can expose a coincident local band.
    const level=[...proof.levels,...(proof.localLevels??[])].find(l=>l.scope===scope&&l.role===role);
    if(!level)continue;
    for(const [kind,at] of [['break',proofEvent.breakAt],['retest',proofEvent.retestAt],['return',proofEvent.returnAt]]){
      if(!Number.isSafeInteger(at))continue;
      const time=at-step,price=byTime.get(time)?.[4];
      if(!finite(price))continue;
      record({time,price,kind,side:role==='roof'?1:-1,label:level.confirmed?(kind==='break'?'Confirmed Breakout':
        kind==='return'?'Failed Breakout':role==='roof'?'Resistance Tested':'Support Tested'):''},scope,role);
    }
  }
  for(const event of fxBreakoutCandles(rows,step,cutoff))record(event,'market',null);
  return facts;
}

export function fxChannelPlotItems(levels,closedBars,projection){
  if(![2,4].includes(levels?.length)||levels.length===2&&!levels.every(l=>finite(l.inner)))return [];
  const scopes=['main','sub'].filter(scope=>levels.some(l=>l.scope===scope));
  if(scopes.length*2!==levels.length)return [];
  const frozen=Array.isArray(projection.fxEvents);
  const project=event=>{
    const i=closedBars.findIndex(row=>row[0]===event.time&&
      event.sourceCandle?.every((value,index)=>value===row[index]));
    if(i<0)return [];
    const x=projection.position(i),y=projection.priceY(event.price);
    if(!finite(x)||!finite(y))return [];
    const {sourceCandle,...item}=event;
    return [{...item,x,y}];
  };
  const groups=scopes.map(scope=>slopedChannelPlotItems(levels.filter(l=>l.scope===scope),closedBars,{
    ...projection,title:(role,price)=>projection.title(role,price,scope)
  }).map(item=>{
    const level=levels.find(l=>l.scope===scope&&l.role===item.channelRole);
    if(!finite(level.inner))return {...item,channelScope:scope};
    const inside=projection.priceY(level.inner);
    const anchors=[],points=[],events=[];
    const field=level.role==='roof'?2:3;
    for(let j=0;j<level.anchors.length;j++){
      // Check the actual producing wick, not the highest visible remnant
      // of an aggregate candle or the outer line of a multi-price zone.
      const time=level.wicks?.[j]??level.anchors[j];
      const i=closedBars.findIndex(b=>b[0]===time);
      if(i<0||closedBars[i][field]!==level.tips?.[j])continue;
      const x=projection.position(i),y=projection.priceY(level.tips[j]);
      if(Number.isFinite(x)&&Number.isFinite(y)){anchors.push(x);points.push({x,y});}
    }
    const ev=projection.channels?.[scope];
    const side=level.role==='roof'?'up':'down';
    if(frozen){
      for(const event of projection.fxEvents.filter(e=>e.scope===scope&&e.role===level.role))
        events.push(...project({...event,label:projection.annotated?event.label:''}));
    }else if(ev?.side===side&&projection.step>0){
      for(const [kind,at] of [['break',ev.breakAt],['retest',ev.retestAt],['return',ev.returnAt]]){
        if(!at)continue;
        const i=closedBars.findIndex(b=>b[0]+projection.step===at);
        if(i<0)continue;
        const x=projection.position(i),y=projection.priceY(closedBars[i][4]);
        if(Number.isFinite(x)&&Number.isFinite(y))events.push({kind,x,y,
          ...(projection.annotated&&level.confirmed?{label:kind==='break'?'Confirmed Breakout':
            kind==='return'?'Failed Breakout':level.role==='roof'?'Resistance Tested':'Support Tested'}:{})});
      }
    }
    return {...item,inside,anchors,points,events,channelScope:scope,confirmed:level.confirmed};
  }));
  if(!projection.clipEndpoint&&!groups.every(g=>g.length===2))return [];
  const items=groups.flat();
  if(projection.annotated&&items.length){
    // A drawing without a verified snapshot must not infer events from its viewport.
    items[0].marketEvents=frozen?projection.fxEvents.filter(event=>event.scope==='market').flatMap(project):[];
  }
  return items;
}

// Fit to prior bars only. Freeze the chosen boundaries when a closed candle
// breaks out; later candles cannot move the line that they are evaluated against.
function findSlopedBreak(bars,minutes,cutoff,historical=false){
  if(!Array.isArray(bars)||![5,60,240].includes(Number(minutes))||!finite(cutoff))return null;
  const step=Number(minutes)*60;
  const closed=closedWindow(bars,step,cutoff,historical?300:100);
  if(!closed.every((b,i)=>validBar(b)&&Number.isSafeInteger(b[0])&&b[0]>0&&(!i||b[0]>closed[i-1][0])))return null;
  let active=null,previous=null,start=0;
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
    if(close>high||close<low){
      active={model,i,side:close>high?'up':'down',state:'outside',breakAt:bar[0]+step,outcomeAt:null,
        start:closed[i-lookback][0],end:bar[0]};
      previous=active;
    }
  }
  return historical?previous:active;
}

export function readPreviousSlopedChannelDrawing(bars,minutes,cutoff){
  const old=findSlopedBreak(bars,minutes,cutoff,true);
  if(!old)return null;
  const {model,start,end,breakAt,state}=old,first=model.band(0),last=model.band(lookback);
  if([...first,...last].some(p=>!finite(p)||p<=0)||first[1]<=first[0]||last[1]<=last[0])return null;
  const levels=['floor','roof'].map((role,i)=>({role,start,end,startPrice:first[i],price:last[i],touches:model.touches[role]}));
  return {levels,direction:model.slope>0?'up':'down',cutoff:breakAt,history:true,breakState:state};
}

export function readSlopedChannel(bars,minutes,cutoff){
  const active=findSlopedBreak(bars,minutes,cutoff);
  if(!active)return null;
  const {model,side,state,breakAt,outcomeAt}=active;
  return {slope:model.slope>0?'up':'down',side,state,breakAt,outcomeAt};
}
