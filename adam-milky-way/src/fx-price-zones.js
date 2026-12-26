import {withinFxTipTolerance} from './kraken-fx-price-step.js?v=99897';

// Retrospective, horizontal FX studies. A price zone is a wick-to-body
// interval, not a trade signal. A second touch needs a separate swing.
const bigger=new Map([[1,5],[5,60],[15,60],[30,240],[60,240],[120,480],
  [240,1440],[480,1440],[720,1440],[1440,10080]]);

function recentRun(bars,step,now,valid){
  if(!Array.isArray(bars)||!Number.isFinite(now))return [];
  let end=bars.length;
  while(end&&bars[end-1]?.[0]+step>now)end--;
  let at=end;
  while(at>0&&end-at<720){
    const b=bars[at-1];
    if(!valid(b)||!Number.isSafeInteger(b[0])||b[3]<=0)return [];
    if(at<end){
      const delta=bars[at][0]-b[0];
      if(delta<step)return [];
      if(delta!==step)break;
    }
    at--;
  }
  return bars.slice(at,end);
}

function aggregate(data,step,span){
  const end=data.at(-1)[0]+step;
  const offset=span===604800?4*86400:0; // Mondays at midnight UTC
  const complete=Math.floor((end-offset)/span)*span+offset;
  const per=span/step;
  const count=Math.min(21,Math.floor((complete-data[0][0])/span));
  if(count<9)return null;
  const start=complete-count*span;
  const first=data.findIndex(bar=>bar[0]===start);
  if(first<0)return null;
  const rows=[];
  for(let i=0;i<count;i++){
    const chunk=data.slice(first+i*per,first+(i+1)*per);
    if(chunk.length!==per)return null;
    rows.push([chunk[0][0],chunk[0][1],Math.max(...chunk.map(b=>b[2])),
      Math.min(...chunk.map(b=>b[3])),chunk.at(-1)[4]]);
  }
  return {rows:rows.slice(0,-1),testFrom:complete-span};
}

function zone(rows,sign,low,high,typical,priceStep){
  const span=high-low;
  const tolerance=Math.min(span*.09,typical*.45);
  const points=rows.map((b,i)=>({i,time:b[0],tip:sign===1?b[2]:b[3],
    body:sign===1?Math.max(b[1],b[4]):Math.min(b[1],b[4])}));
  const extreme=sign===1?high:low;
  const peaks=points.filter(({tip,i})=>i>0&&i<points.length-1&&Math.abs(tip-extreme)<=span*.33&&
    (tip-points[i-1].tip)*sign>=0&&(tip-points[i+1].tip)*sign>=0&&
    (tip!==points[i-1].tip||tip!==points[i+1].tip));
  let hits=[];
  // Separate visits need a retreat into the channel. Multiple flat-topped
  // candles cannot confirm each other merely by being three bars apart.
  const retreat=Math.max(tolerance,Math.min(span*.16,typical*.6));
  for(const p of peaks){
    const group=[];
    for(const x of peaks){
      if(!withinFxTipTolerance(x.tip,p.tip,tolerance,priceStep))continue;
      const prev=group.at(-1);
      if(!prev){group.push(x);continue;}
      const away=x.i-prev.i>=3&&rows.slice(prev.i+1,x.i).some(b=>
        Math.min(sign*(prev.tip-b[4]),sign*(x.tip-b[4]))>=retreat);
      if(away)group.push(x);
      else if((x.tip-prev.tip)*sign>0)group[group.length-1]=x;
    }
    if(group.length<2)continue;
    // Never pool touches across a closing breach of the outer edge.
    const edge=Math.max(...group.map(x=>sign*x.tip));
    const crossed=rows.findLastIndex(b=>sign*b[4]>edge);
    const intact=group.filter(x=>x.i>crossed);
    if(intact.length>=2&&Math.max(...intact.map(x=>sign*x.tip))===edge&&
       (intact.length>hits.length||intact.length===hits.length&&intact.at(-1).i>hits.at(-1).i))hits=intact;
  }
  const confirmed=hits.length>=2;
  if(!confirmed)hits=[points.findLast(p=>p.tip===extreme)];
  const edge=hits.reduce((a,b)=>sign*(a.tip-b.tip)>0?a:b);
  const depth=Math.min(span*.10,typical*.6,Math.max(...hits.map(p=>Math.max(0,sign*(edge.tip-p.body)))));
  return {role:sign===1?'roof':'floor',price:edge.tip,inner:edge.tip-sign*depth,
    touches:hits.length,anchors:hits.map(p=>p.time),tips:hits.map(p=>p.tip),confirmed};
}

function channel(rows,scope,end,minutes,priceStep){
  const ranges=rows.map(b=>b[2]-b[3]).sort((a,b)=>a-b);
  const low=Math.min(...rows.map(b=>b[3])),high=Math.max(...rows.map(b=>b[2]));
  if(!(high>low))return null;
  const typical=ranges[Math.floor(ranges.length/2)];
  const levels=[-1,1].map(sign=>{
    const z=zone(rows,sign,low,high,typical,priceStep);
    return {...z,scope,start:rows[0][0],end,startPrice:z.price,minutes,count:rows.length};
  });
  if(levels[0].inner>=levels[1].inner)return null;
  return levels;
}

// For the local channel, preserve a confirmed boundary from BEFORE its
// first closing breach. Reconstruct it from the selected prefix so replay,
// panning and a cold reload see exactly the same event. No active carry
// across an intervening return, an opposite close or a missing candle.
function frozenLocal(run,end,interval,step,priceStep){
  for(let i=Math.max(12,run.length-12);i<run.length;i++){
    // Use exactly the local calibration window at the candidate close.
    // Earlier test wicks are not allowed to move the boundary.
    const stop=Math.max(12,i-2);
    const levels=channel(run.slice(Math.max(0,stop-20),stop),'sub',end,interval,priceStep);
    if(!levels)continue;
    const [floor,roof]=levels,close=run[i][4];
    const side=close>roof.price?1:close<floor.price?-1:0;
    if(!side||run.slice(Math.min(i-1,stop),i).some(b=>b[4]>roof.price||b[4]<floor.price))continue;
    const edge=side===1?roof:floor;
    if(!edge.confirmed||run.slice(i+1,-1).some(b=>side*(b[4]-edge.price)<=0))continue;
    if(side===1?run.at(-1)[4]<floor.price:run.at(-1)[4]>roof.price)continue;
    return {levels,event:{...classify(levels,run.slice(i),step),frozen:true}};
  }
  return null;
}

function classify(levels,rows,step){
  let phase='inside',side=null,breakAt=null,retestAt=null,returnAt=null;
  const [floor,roof]=levels;
  for(const [time,,high,low,close] of rows){
    const next=close>roof.price?'up':close<floor.price?'down':null;
    if(!next){
      if(side&&phase!=='returned'){phase='returned';returnAt=time+step;}
    }else if(next!==side||phase==='returned'){
      side=next;phase='broken';breakAt=time+step;retestAt=null;returnAt=null;
    }else if(next==='up'?low<=roof.price:high>=floor.price){
      if(!retestAt)retestAt=time+step;
      phase='held';
    }
  }
  const last=rows.at(-1),close=last[4];
  const wickUp=last[2]>roof.price&&close<=roof.price;
  const wickDown=last[3]<floor.price&&close>=floor.price;
  return {phase,side,breakAt,retestAt,returnAt,wickUp,wickDown,
    age:breakAt?(last[0]+step-breakAt)/step:null};
}

export function fxPriceZones(bars,minutes,now,valid,perChannel=false,priceStep=null){
  const interval=Number(minutes),higher=bigger.get(interval);
  if(!higher)return null;
  const step=interval*60,run=recentRun(bars,step,now,valid);
  if(run.length<13)return null;
  const end=run.at(-1)[0];
  // Reserve at least one close so that breaking a level does not move it.
  const reserve=Math.min(3,run.length-12);
  const frozen=frozenLocal(run,end,interval,step,priceStep);
  const local=frozen?.levels??channel(run.slice(-20-reserve,-reserve),'sub',end,interval,priceStep);
  const frame=aggregate(run,step,higher*60);
  let main=frame&&channel(frame.rows,'main',end,higher,priceStep);
  let testFrom=frame?.testFrom;
  if(!main&&run.length>=37){
    const window=run.slice(-100,-3);
    main=channel(window,'main',end,interval,priceStep);
    testFrom=run.at(-3)[0];
  }
  if(!main&&!local)return null;
  // Identical boundaries should not be counted or painted twice.
  const duplicate=main&&local&&main.every((l,i)=>l.price===local[i].price&&l.inner===local[i].inner);
  const levels=[...(main??[]),...(!duplicate&&local?local:[])];
  const primary=main?classify(main,run.filter(b=>b[0]>=testFrom),step):null;
  const secondary=frozen?.event??(local?classify(local,run.slice(-reserve),step):null);
  // Remember the exact lower-period wick that produced each pivot. Never
  // substitute a different child after zoom clips that wick off screen.
  for(const level of [...(main??[]),...(local??[])]){
    const field=level.role==='roof'?2:3;
    level.wicks=level.anchors.map((time,i)=>{
      const index=(time-run[0][0])/step;
      const b=run.slice(index,index+level.minutes/interval).find(row=>row[field]===level.tips[i]);
      return b?.[0]??null;
    });
  }
  const info=primary??secondary;
  return {levels,higher:main?.[0].minutes??null,interval,cutoff:end+step,runLength:run.length,
    close:run.at(-1)[4],...(perChannel&&duplicate?{localLevels:local}:{}),
    coincident:Boolean(duplicate),subLag:0,...info,...(perChannel?{channels:{main:primary,sub:secondary}}:{})};
}
