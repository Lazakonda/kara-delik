import assert from 'node:assert/strict';
import {fibonacciArcFrame} from '../src/chart-object-geometry.js';
import {readAdamChartObject,readAdamChartObjectRemoval} from '../src/chart-object-catalog.js';
import {createMarketDrawingState} from '../src/manual-market-drawings.js';
import {validatePresetObjects} from '../src/chart-drawing-presets.js';
for(const [x,y] of [[240,-10],[-80,30],[-10,-120],[3,25]]){
  const arcs=fibonacciArcFrame(x,y);
  assert.deepEqual(arcs.map(x=>x.ratio),[.382,.5,.618]);
  for(const {ratio,rx,ry,bearing} of arcs){
    assert.ok(Math.abs(rx*Math.cos(bearing)-x*ratio)<1e-10);
    assert.ok(Math.abs(ry*Math.sin(bearing)-y*ratio)<1e-10);
  }
}
for(const [x,y] of [[0,4],[3,0],[Infinity,1],[1,NaN]])assert.deepEqual(fibonacciArcFrame(x,y),[]);
assert.equal(readAdamChartObject('Fibonacci yayları çiz')?.id,'fibarcs');
assert.equal(readAdamChartObjectRemoval('Fib yayları grafikten kaldır')?.id,'fibarcs');
assert.equal(readAdamChartObject('Fib çiz')?.id,'fib');
const state=createMarketDrawingState();
const a={time:1797590000,price:2800},b={time:1797590300,price:2810};
state.setScope('gold/5/local');state.select('fibarcs');
assert.equal(state.point(a),true);
assert.equal(state.point({...b,time:a.time}),false);
assert.equal(state.point({...b,price:a.price}),false);
assert.equal(state.point(b),true);
assert.deepEqual(validatePresetObjects(state.get().items),[{kind:'fibarcs',a,b}]);
assert.equal(validatePresetObjects([{kind:'fibarcs',a,b:{...b,time:a.time}}]),null);
assert.equal(validatePresetObjects([{kind:'fibarcs',a,b:{...b,price:a.price}}]),null);
console.log('Fibonacci arcs keep their three baseline intersections across projection, and persist only valid anchor pairs.');
