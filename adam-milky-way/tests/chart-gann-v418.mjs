import assert from 'node:assert/strict';
import {calibrateGann,gannFanSegments,gannGridSegments} from '../src/chart-object-geometry.js';
import {readAdamChartObject,readAdamChartObjectRemoval} from '../src/chart-object-catalog.js';
import {createMarketDrawingState} from '../src/manual-market-drawings.js';
import {validatePresetObjects} from '../src/chart-drawing-presets.js';
const c=calibrateGann({bar:2,price:20},{bar:6,price:28});
assert.equal(c.pricePerBar,2);
assert.equal(gannFanSegments(c,6).length,9);
assert.equal(gannFanSegments(c,6).find(p=>p.label==='1×1').b.price,28);
assert.equal(gannFanSegments(c,6).find(p=>p.label==='2×1').b.price,36);
const inverse=calibrateGann({bar:6,price:28},{bar:2,price:20});
assert.equal(gannFanSegments(inverse,2).find(p=>p.label==='1×1').b.price,20);
assert.deepEqual(gannFanSegments(inverse,7),[]);
for(const view of [{left:-20,right:30,min:0,max:80},{left:1,right:9,min:1,max:40},{left:-1e6,right:1e6,min:-1e4,max:1e4}]){
 const lines=gannGridSegments(c,view);
 assert(lines.length>1&&lines.length<=96);
 for(const {a,b,sign} of lines)assert(Math.abs((b.price-a.price)/(b.bar-a.bar)-sign*2)<1e-8);
}
assert.equal(calibrateGann({bar:2,price:20},{bar:2,price:28}),null);
const state=createMarketDrawingState();state.setScope('fixture');
for(const [label,id] of [['Gann çizgisi','gannline'],['Gann yelpazesi','gannfan'],['Gann ızgarası','ganngrid']]){
 assert.equal(readAdamChartObject(label+' çiz').id,id);
 assert.equal(readAdamChartObjectRemoval(label+' grafikten kaldır').id,id);
 state.select(id);state.point({time:1797590000,price:20});
 assert.equal(state.point({time:1797590300,price:20}),false);
 assert.equal(state.point({time:1797590000,price:24}),false);
 assert.equal(state.point({time:1797590300,price:24}),true);
}
assert.deepEqual(validatePresetObjects(state.get().items),state.get().items);
assert.equal(validatePresetObjects([{kind:'gannline',a:{time:1797590000,price:20},b:{time:1797590300,price:20}}]),null);
console.log('Gann tools: calibrated price per candle, bounded independent grid slopes, scope and saved anchors passed.');
