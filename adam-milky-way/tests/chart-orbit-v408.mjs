import assert from 'node:assert/strict';
import {chartObjects,readAdamChartObject} from '../src/chart-object-catalog.js';
import {createMarketDrawingState,paintManualMarketDrawings} from '../src/manual-market-drawings.js';
import {orbitIntervals,orbitPosition} from '../src/chart-orbit-menu.js';

const s=createMarketDrawingState();
const frame={left:0,top:0,right:300,bottom:200,times:[60,120,180,240,300,360],max:200,min:0};
const seen=[];
const ctx=new Proxy({}, {get:(_,name)=>(...args)=>seen.push([name,...args])});
const points=[{time:60,price:80},{time:120,price:110},{time:180,price:92},{time:240,price:122},{time:300,price:101},{time:360,price:128}];
s.setScope('XAU/USD · test · 5m');
for(const object of chartObjects){
  assert.equal(readAdamChartObject('Grafiğe '+object.tr+' çiz.')?.id,object.id);
  s.select(object.id,'ICT çizgi');
  for(const point of points.slice(0,object.points))assert(s.point(point,()=>({a:points[0],b:points[1],width:10})),object.id);
  assert.equal(s.get().mode,'');
  assert.equal(s.get().items.at(-1).kind,object.id);
  const start=seen.length;
  paintManualMarketDrawings(ctx,{frame,getBarIndex:t=>frame.times.indexOf(t),first:0,priceY:p=>200-p,position:i=>(i+1)*60},{...s.get(),items:s.get().items.slice(-1)});
  assert(seen.slice(start).some(([name])=>['stroke','strokeRect','fillText'].includes(name)),object.id);
}
assert.equal(readAdamChartObject('fib çiz')?.id,'fib');
assert.equal(readAdamChartObject('fib çizme'),null);
assert.equal(readAdamChartObject('ok çiz ve emir ver'),null);
s.setScope('different market');assert(!s.get().items.length);
s.setScope('XAU/USD · test · 5m');assert.equal(s.get().items.length,Math.min(24,chartObjects.length));
assert.deepEqual(orbitPosition(2,350,320,400,260),{x:136,y:264});
assert.deepEqual(orbitIntervals([{value:'5'},{value:'15',disabled:true},{value:'120'}],'120').map(o=>o.value),['5','120']);
console.log('Orbit and ADAM share all released drawing definitions; scoped anchors, rendering, valid timeframes and narrow intent verified.');
