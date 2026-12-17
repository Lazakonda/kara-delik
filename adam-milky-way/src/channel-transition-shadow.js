// Read-only research model. This module never creates orders or Entry/TP/SL.
const finite=Number.isFinite;
const bounded=[300,3600,14400];
const validBar=b=>Array.isArray(b)&&b.length>=5&&b.slice(0,5).every(finite)&&
  Number.isSafeInteger(b[0])&&b[0]>0&&b[3]>0&&b[2]>=Math.max(b[1],b[4],b[3])&&
  b[3]<=Math.min(b[1],b[4]);
const reply=(state,rest={})=>({state,active:null,previous:null,transition:null,history:[],...rest});
const newBand=(floor,roof,startsAt,knownAt)=>({floor,roof,startsAt,knownAt,roofTests:[],floorTests:[]});
const opposite=(side)=>side==='up'?'down':'up';
const rangeStatus=(bar,band,z)=>bar[4]>band.roof+z?'up':bar[4]<band.floor-z?'down':null;
function touch(band,bar,step,z,seen){
  for(const [key,list,keyIndex,dir] of [['roof','roofTests',2,1],['floor','floorTests',3,-1]]){
    const edge=band[key], t=bar[0]+step, price=bar[keyIndex], prior=band[list].at(-1);
    const intersects=bar[3]<=edge+z&&bar[2]>=edge-z;
    const closedBreak=dir*(bar[4]-edge)>z;
    if(!intersects){
      seen[key]=false;
      continue;
    }
    const outcome=closedBreak?'closed-break':dir*(edge-bar[4])>z?'rejected':'touched';
    if(seen[key]&&prior?.lastAt===t-step){
      prior.lastAt=t;
      if(dir*(price-prior.price)>0){prior.price=price;prior.extremeAt=t;}
      if(outcome==='closed-break'||outcome==='rejected'&&prior.outcome==='touched')prior.outcome=outcome;
    }else band[list].push({firstAt:t,lastAt:t,extremeAt:t,price,outcome});
    seen[key]=outcome!=='closed-break';
  }
}
function settledBand(bars,base,side,zone,step,startsAt=null){
  const highs=[],lows=[];
  for(let i=1;i<bars.length-1;i++){
    const x=bars[i],prev=bars[i-1],next=bars[i+1];
    if(x[2]>prev[2]&&x[2]>next[2])highs.push(x);
    if(x[3]<prev[3]&&x[3]<next[3])lows.push(x);
  }
  if(highs.length<2||lows.length<2)return null;
  const [h1,h2]=highs.slice(-2),[l1,l2]=lows.slice(-2);
  if(Math.abs(h2[2]-h1[2])>zone||Math.abs(l2[3]-l1[3])>zone)return null;
  if(!(h1[0]<l1[0]&&l1[0]<h2[0]&&h2[0]<l2[0]||l1[0]<h1[0]&&h1[0]<l2[0]&&l2[0]<h2[0]))return null;
  const roof=(h1[2]+h2[2])/2,floor=(l1[3]+l2[3])/2;
  if(roof-floor<4*zone||side==='up'&&floor<=base+zone||side==='down'&&roof>=base-zone)return null;
  const relevant=bars.filter(b=>b[0]>=Math.min(h1[0],l1[0]));
  if(relevant.some(b=>b[4]>roof+zone||b[4]<floor-zone))return null;
  return newBand(floor,roof,startsAt??Math.min(h1[0],l1[0]),bars.at(-1)[0]+step);
}
// Use the earliest confirmed seed after the last interruption in the caller's
// historical window. Callers must preserve the same window during a replay.
export function deriveChannelSeed({bars,step,cutoff,zone}={}){
  if(!bounded.includes(step)||!finite(zone)||zone<=0||!finite(cutoff)||
    !Array.isArray(bars)||bars.length>720)return null;
  let contiguous=[];
  for(const bar of bars){
    if(Number.isSafeInteger(bar?.[0])&&bar[0]+step>cutoff)continue;
    if(!validBar(bar))return null;
    if(contiguous.length&&bar[0]!==contiguous.at(-1)[0]+step)contiguous=[];
    contiguous.push(bar);
  }
  // Only closed neighbors in the prefix can create pivots, never a later candle.
  for(let n=7;n<=contiguous.length;n++){
    const band=settledBand(contiguous.slice(Math.max(0,n-48),n),null,null,zone,step);
    if(band){const {floor,roof,startsAt,knownAt}=band;return {floor,roof,startsAt,knownAt};}
  }
  return null;
}
export function reviewChannelTransition({seed,bars,step,cutoff,zone}={}){
  if(!bounded.includes(step)||!finite(zone)||zone<=0||!finite(cutoff)||!Array.isArray(bars)||bars.length>720||
    ![seed?.floor,seed?.roof,seed?.startsAt,seed?.knownAt].every(finite)||seed.floor<=0||
    seed.roof-seed.floor<4*zone||!Number.isSafeInteger(seed.startsAt)||!Number.isSafeInteger(seed.knownAt)||
    seed.startsAt>seed.knownAt||seed.knownAt>cutoff)return reply('unavailable',{reason:'unverified-window'});
  let active=newBand(seed.floor,seed.roof,seed.startsAt,seed.knownAt);
  let previous=null,pending=null,transition=null,seen={},state='active',history=[],post=[],last=null;
  for(const bar of bars){
    if(Number.isSafeInteger(bar?.[0])&&bar[0]+step>cutoff)continue;
    if(!validBar(bar))return reply('unavailable',{reason:'invalid-candle'});
    const [openTime,,high,low,close]=bar,t=openTime+step;
    if(openTime<seed.knownAt)continue;
    if((last===null?openTime!==seed.knownAt:openTime-last!==step))return reply('candle-gap',{reason:'candle-gap'});
    last=openTime;
    if(!active&&transition){
      const {side,edge,breakAt}=transition;
      if((side==='up'?1:-1)*(close-edge)<-zone){
        active={...previous};delete active.endsAt;previous=null;history.pop();
        state='returned-old';transition={...transition,returnedAt:t};seen={};continue;
      }
      post.push(bar);
      const next=settledBand(post,edge,side,zone,step,breakAt);
      if(next){active=next;state='active';seen={};transition={...transition,newBandKnownAt:t};}
      continue;
    }
    const side=rangeStatus(bar,active,zone);
    touch(active,bar,step,zone,seen);
    if(pending){
      if(side!==pending.side){
        if(!side)transition={...pending,returnedAt:t};
        state='returned-old';pending=null;
      }else{
        const retested=pending.side==='up'?low<=pending.edge+zone:high>=pending.edge-zone;
        if(pending.outside>=2&&retested){
          previous={...active,endsAt:pending.breakAt};
          history=[...history,previous].slice(-16);
          transition={...pending,confirmedAt:t,branches:[
            {id:'hold-new',side:pending.side},{id:'return-old',side:opposite(pending.side)}
          ]};
          active=null;pending=null;state='forming';post=[];continue;
        }
        pending.outside++;
      }
    }
    if(side&&!pending){
      pending={side,edge:side==='up'?active.roof:active.floor,breakAt:t,outside:1};
      state='watching-break';
    }
  }
  return reply(state,{active,previous,transition:pending??transition,history});
}
