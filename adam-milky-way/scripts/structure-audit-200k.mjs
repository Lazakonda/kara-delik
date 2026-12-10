import assert from 'node:assert/strict';
import {readSlopedChannel} from '../src/sloped-channel.js';
import {readPriorChannel,readHigherStructure,bandBreakDistance} from '../src/structure-context-view.js';
import {freezeTradePlan} from '../src/trade-follow.js';
import {chartEntryStatus} from '../src/chart-entry-status.js';

const count=Number(process.argv[2]??200000);
if(!Number.isSafeInteger(count)||count<1||count>200000)throw Error('case count');
const buckets={channel:{pass:0,fail:0},band:{pass:0,fail:0},higher:{pass:0,fail:0},entry:{pass:0,fail:0}};
const errors=new Map();
for(let i=0;i<count;i++){
 const id=i+1;
 let state=(id^0x732c87c5)>>>0;
 const rnd=()=>{state^=state<<13;state^=state>>>17;state^=state<<5;return (state>>>0)/2**32;};
 const minutes=[5,60,240][Math.floor(rnd()*3)], dt=minutes*60;
 const target={5:60,60:240,240:1440}[minutes], width=target*60;
 const t=Math.floor((1800000000+Math.floor(rnd()*1e6))/width)*width;
 const base=300+rnd()*300, sign=rnd()>.5?1:-1, unit=.3+rnd()*2, slope=sign*unit*.5;
 const make=(k,center,d=0,wick=0)=>[t+k*dt,center,Math.max(center,center+d)+unit+wick,Math.min(center,center+d)-unit-wick,center+d];
 const trend=(k,d=0,wick=0)=>make(k,base+slope*k,d,wick);
 const flat=(k,d=0,wick=0)=>make(k,base,d,wick);
 const addFuture=(list,maker,first,n)=>{for(let j=0;j<n;j++)list.push(maker(first+j,unit*(1+rnd()*8)));};
 const family=Object.keys(buckets)[i%4];
 const scenario=Math.floor(rnd()*6);
 try{
  if(family==='channel'){
   const rows=Array.from({length:20},(_,k)=>trend(k));
   rows.push(trend(20,scenario===2?0:sign*unit*3,scenario===2?unit*10:0));
   let end=21, expected=scenario===2?null:'outside';
   if(scenario===1||scenario===4){rows.push(trend(21,scenario===4?-sign*3*unit:0));end=22;expected=scenario===1?'returned':'opposite';}
   if(scenario===3){rows.push(trend(22));end=23;expected=null;}
   if(scenario===5){addFuture(rows,trend,21,115+Math.floor(rnd()*10));}
   assert.equal(readSlopedChannel(rows,minutes,t+end*dt)?.state??null,expected);
  }
  if(family==='band'){
   const rows=Array.from({length:20},(_,k)=>flat(k));
   rows.push(flat(20,scenario===1?0:sign*unit*3,scenario===1?unit*8:0));
   let expected=scenario===1?'inside':sign===1?'above':'below';
   let cut=t+21*dt;
   if(scenario===2){rows.splice(11,1);expected=null;}
   if(scenario===3){addFuture(rows,flat,21,22+Math.floor(rnd()*9));}
   if(scenario===5){cut--;expected=null;}
   const out=readPriorChannel(rows,minutes,cut);
   assert.equal(out?.relation??null,expected);
   const d=bandBreakDistance(rows,minutes,cut);
   if(expected==='above'||expected==='below')assert(d!==null&&Math.abs(d-1)<1e-9);
   else assert.equal(d,null);
  }
  if(family==='higher'){
   const n=21*width/dt, rows=Array.from({length:n},(_,k)=>trend(k-n));
   let expected=sign===1?'up':'down';
   if(scenario===0){addFuture(rows,trend,0,Math.ceil(width/dt)+15);}
   if(scenario===1){rows.splice(13,1);expected=null;}
   if(scenario===2){rows.push(trend(0,sign*1000));}
   if(scenario===3){rows.pop();expected=null;}
   assert.equal(readHigherStructure(rows,minutes,t)?.side??null,expected);
  }
  if(family==='entry'){
   const plan=freezeTradePlan('BTC/USD',String(minutes),{mode:'breakout',direction:sign,source:'Kraken',closedAt:t,entry:base,stop:base-sign*4*unit,target:base+sign*18*unit},12);
   assert(plan);
   const read={status:'active',fresh:true,triggerPrice:base+sign*unit,lastClose:base+sign*unit,triggerTime:t,checkedAt:t+dt+1,observed:1};
   const cost=scenario===5?Math.min(3000,200000*unit/base):0;
   let expected='technical';
   if(scenario===1){read.status='waiting';expected='waiting';}
   if(scenario===2){read.lastClose=base;expected='reverted';}
   if(scenario===3){read.fresh=false;expected='feed';}
   if(scenario===4){read.checkedAt=t+3*dt;expected='window';}
   if(scenario===5)expected='risk';
   const out=chartEntryStatus({plan,matching:true,read,cost,view:'bars',hasBars:true,state:'ready',online:true,follow:true,feedReady:true});
   assert.equal(out.reason,expected);
   assert.equal(Boolean(out.levels),expected==='technical');
  }
  buckets[family].pass++;
 }catch(error){
  buckets[family].fail++;
  const key=family+'/'+scenario;
  if(!errors.has(key))errors.set(key,{id,expected:error.expected,actual:error.actual,message:error.message.split('\n')[0]});
 }
}
console.log(JSON.stringify({count,buckets,firstFailures:Object.fromEntries(errors)},null,2));
if(errors.size)process.exitCode=1;
