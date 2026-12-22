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
