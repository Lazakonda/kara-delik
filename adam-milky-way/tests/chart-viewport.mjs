import assert from 'node:assert/strict';
import {chartDiscontinuities,drawSegmentedClose,candleIndexAt,candleZoomAnchor,anchoredChartOffset,panIntent,distinctTagY} from '../src/chart-viewport.js';
import {visibleOpenCandle,visibleLiveQuote} from '../src/live-market-view.js';
const c=(time,close)=>[time,close-1,close+2,close-2,close];
const series=[c(1100,10),c(1400,11),c(2300,15),c(2600,16),c(6200,12)];
assert.deepEqual(chartDiscontinuities(series,'5'),[2,4]);
assert.deepEqual(chartDiscontinuities([c(1100,10),c(1401,11)],5),[]);
assert.deepEqual(chartDiscontinuities([],NaN),[]);
const ink=[],pathOnly=['beginPath','stroke','closePath','fill','save','restore'],ctx={createLinearGradient:()=>({addColorStop(){}})};
for(const m of [...pathOnly,'moveTo','lineTo','arc'])ctx[m]=(...args)=>ink.push([m,...args]);
drawSegmentedClose(ctx,series,i=>10+20*i,y=>y,100,[2,4]);
assert(ink.some(v=>v[0]==='lineTo'&&v[1]===30&&v[2]===11));
assert(!ink.some(v=>v[0]==='lineTo'&&v[1]===50&&v[2]===15));
assert(ink.some(v=>v[0]==='moveTo'&&v[1]===50&&v[2]===15));
assert(ink.some(v=>v[0]==='arc'&&v[1]===90));
const frame={first:90,count:40,closedCount:39,left:16,right:416,top:14,bottom:300};
assert.equal(candleIndexAt(frame,15),-1);assert.equal(candleIndexAt(frame,417),-1);
assert.equal(candleIndexAt(frame,416),39);
assert.equal(candleZoomAnchor(frame,408,46),null,'not anchored to an unclosed candle');
assert.equal(candleZoomAnchor(frame,100,4),null);
assert.deepEqual(candleZoomAnchor(frame,144,50),{index:102,fraction:128/400});
assert.equal(anchoredChartOffset(candleZoomAnchor(frame,144,50),200,20),84);
for(const count of [8,18,36,48,96,180]){
  for(let i=0;i<count;i++){
    const ratio=(i+.5)/count,total=1000;
    const out=anchoredChartOffset({index:500,fraction:ratio},total,48);
    assert.equal(total-out-48+Math.floor(ratio*48),500);
  }
}
assert.equal(panIntent(4,15,true),'scroll');assert.equal(panIntent(13,4,true),'pan');
assert.equal(panIntent(10,10,true),'wait');assert.equal(panIntent(2,1,true),'wait');
assert.equal(panIntent(6,14,false),'pan');
assert.equal(distinctTagY(298,274,{top:10,bottom:280}),255);
assert.equal(distinctTagY(106,100,{top:10,bottom:200}),119);
assert.equal(distinctTagY(104,100,{top:90,bottom:108}),null);
const now=2680,closed=c(2300,11),ok={kind:'ready',receivedAt:2670,bar:c(2600,12)};
assert.deepEqual(visibleOpenCandle(ok,closed,5,now),ok.bar);
for(const receivedAt of [undefined,NaN,Infinity,0,-1])assert.equal(visibleOpenCandle({...ok,receivedAt},closed,5,now),null);
assert.equal(visibleOpenCandle({...ok,bar:[2600,5,3,1,4]},closed,5,now),null);
assert.equal(visibleLiveQuote({quote:{price:-5,timestamp:153}},153),null);
console.log('Disjoint close-line geometry, exact cursor anchors, mobile pan intent, price labels and open-candle integrity.');

import {chartPan,chartGestureZone} from '../src/chart-gestures.js';
const plot={left:10,right:410,top:10,bottom:210,min:90,max:110,count:40};
assert.deepEqual(chartPan(plot,0,0,50),{offset:0,slots:0,range:{min:95,max:115}});
assert.deepEqual(chartPan(plot,0,0,-50).range,{min:85,max:105});
assert.deepEqual(chartPan(plot,3,60,-10),{offset:9,slots:0,range:{min:89,max:109}});
assert.deepEqual(chartPan(plot,3,-60,10),{offset:0,slots:3,range:{min:91,max:111}});
assert.equal(chartPan(plot,0,-800,0).slots,14);
const padded={...plot,rightSlots:5,count:35,right:360,plotRight:410};
assert.equal(chartGestureZone(padded,389,50),'plot');
assert.equal(chartGestureZone(padded,412,50),'price');
assert.deepEqual(chartPan(padded,0,50,0),{offset:0,slots:0,range:{min:90,max:110}});
assert.equal(chartPan({...plot,bottom:10},0,3,8),null);
assert.equal(chartPan(plot,0,NaN,8),null);

// A pointer held across a chart change must never scale the replacement chart.
import {mountChartGestures,mountTouchPriceAxis} from '../src/chart-gestures.js';
const surface=()=>Object.assign(new EventTarget(),{style:{},getBoundingClientRect:()=>({left:0,top:0}),setPointerCapture(){}});
const canvas=surface(),rail=surface();
rail.setAttribute=()=>{};
canvas.ownerDocument={createElement:()=>rail};canvas.after=()=>{};
let gestureFrame=plot,gestureOwner='BTC/5',prices=[],times=[],resets=0;
const gestureOptions={getFrame:()=>gestureFrame,getScope:()=>gestureOwner,getWindow:()=>40,getAnchor:()=>null,
  onPrice:value=>prices.push(value),onTime:value=>times.push(value),onReset:()=>resets++};
mountChartGestures(canvas,gestureOptions);
const touchRail=mountTouchPriceAxis(canvas,gestureOptions);touchRail.sync();
const pointer=(target,type,fields={})=>{
  const event=new Event(type,{cancelable:true});
  Object.assign(event,{pointerId:1,pointerType:'mouse',button:0,isPrimary:true,clientX:415,clientY:100,...fields});
  target.dispatchEvent(event);
};
pointer(canvas,'pointerdown');
gestureOwner='ETH/60';gestureFrame={...plot,min:2000,max:2200};
pointer(canvas,'pointermove',{clientY:120});
assert.equal(prices.length,0,'old mouse axis drag cannot scale a replacement chart');
pointer(canvas,'pointerup');
pointer(canvas,'pointerdown');
pointer(canvas,'pointermove',{clientY:120});
assert.equal(prices.length,1,'fresh axis gesture still works');
gestureFrame=null;
pointer(canvas,'pointermove',{clientY:140});
assert.equal(prices.length,1,'no price mutation when the chart is unavailable');
pointer(canvas,'pointerup');
gestureFrame=plot;
pointer(rail,'pointerdown',{pointerType:'touch'});
gestureOwner='SOL/5';touchRail.sync();
pointer(rail,'pointermove',{pointerType:'touch',clientY:140});
assert.equal(prices.length,1,'old touch price rail cannot scale a replacement chart');
pointer(rail,'pointerup',{pointerType:'touch'});
pointer(rail,'pointerdown',{pointerType:'touch'});
pointer(rail,'pointermove',{pointerType:'touch',clientY:140});
assert.equal(prices.length,2,'fresh touch price drag still works');
pointer(rail,'pointerup',{pointerType:'touch'});
pointer(canvas,'pointerdown',{pointerType:'touch',clientX:100,pointerId:1});
pointer(canvas,'pointerdown',{pointerType:'touch',clientX:180,pointerId:2,isPrimary:false});
gestureOwner='BTC/60';
pointer(canvas,'pointermove',{pointerType:'touch',clientX:220,pointerId:2,isPrimary:false});
assert.equal(times.length,0,'old pinch cannot zoom a replacement chart');
pointer(canvas,'pointerup',{pointerType:'touch',pointerId:2,isPrimary:false});
pointer(canvas,'pointerup',{pointerType:'touch',pointerId:1});
pointer(canvas,'pointerdown',{pointerType:'touch',clientX:100,pointerId:1});
pointer(canvas,'pointerdown',{pointerType:'touch',clientX:180,pointerId:2,isPrimary:false});
pointer(canvas,'pointermove',{pointerType:'touch',clientX:220,pointerId:2,isPrimary:false});
assert.equal(times.length,1,'fresh pinch still zooms');
console.log('Gesture ownership prevents stale axis and pinch actions after chart changes.');

// Once claimed, the initial pair owns the gesture until either finger leaves.
// Additional contacts neither drive zoom nor take over the missing finger.
const contact=(type,id,x)=>pointer(canvas,type,{pointerType:'touch',pointerId:id,isPrimary:id===1,clientX:x});
const down=(id,x)=>contact('pointerdown',id,x),move=(id,x)=>contact('pointermove',id,x);
const lift=(id,type='pointerup')=>contact(type,id,100);
for(const end of ['pointerup','pointercancel','lostpointercapture']){
  const n=times.length;
  down(3,135);move(3,240);
  assert.equal(times.length,n,'extra motion cannot issue a zoom');
  lift(3,end);
  move(2,260);
  assert.equal(times.length,n+1,end+' of the extra finger preserves pinch');
  assert.equal(times.at(-1),20,'keep the initial 80px anchor distance');
  down(3,135);lift(1,end);
  move(2,200);move(3,110);down(4,170);move(4,195);
  assert.equal(times.length,n+1,'surviving touches cannot restart a broken pinch');
  lift(2);lift(4);lift(3);
  down(1,100);down(2,180);move(2,220);
  assert.equal(times.length,n+2,'a fresh two-finger gesture works');
}
const priorZooms=times.length;
down(3,130);
gestureOwner='XAU/5';lift(3);
gestureOwner='BTC/60';move(2,240);
assert.equal(times.length,priorZooms,'scope change during an extra release permanently invalidates the old pinch');
lift(2);lift(1);
console.log('Pinch ownership: extra contacts, original releases, full reset and chart switch passed.');
