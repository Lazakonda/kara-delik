import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {findObservedChartLines,projectObservedChartLines} from '../src/observed-chart-lines.js';
const candles=Array.from({length:30},(_,i)=>{
  const x=.01+i*.025,t=.24+Math.sin(i*.24)*.05;
  return {left:x,right:x+.008,upper:t-.02,bodyTop:t,bodyBottom:t+.02,lower:t+.12};
});
candles.at(-1).upper=.01;candles.at(-1).lower=.99;
const shapes={hasWickCoverage:true};
const levels=findObservedChartLines(candles,shapes);
assert.equal(levels.length,2);
assert.equal(levels[0].y,Math.min(...candles.slice(0,-1).map(c=>c.upper)));
assert.equal(levels[1].y,Math.max(...candles.slice(0,-1).map(c=>c.lower)));
assert.equal(findObservedChartLines(candles.slice(0,7),shapes).length,0);
assert.equal(findObservedChartLines(candles,{hasWickCoverage:false}).length,0);
const translated=(_,tr)=>tr;
const bounds=[-90,35,330,490],viewport=[360,500];
const lines=projectObservedChartLines(levels,bounds,viewport,{priceAt:()=>null,phrase:translated});
assert.equal(lines.length,2);
assert(lines.every(([start,y,right])=>start>=0&&y>0&&right<=360));
assert.equal(lines[0][4],'Görünen tepe');
assert.equal(lines[1][4],'Görünen dip');
const scaled=projectObservedChartLines(levels,bounds,viewport,{priceAt:y=>y<.2?120:null,phrase:translated});
assert.equal(scaled[0][4],'Görünen tepe ≈ 120');
assert.equal(scaled[1][4],'Görünen dip');
for(const [i,[,y,,,,endY,anchor]] of scaled.entries()){
  const wick=candles.find(c=>(i?c.lower:c.upper)===levels[i].y);
  assert(wick);
  const expected=bounds[0]+(wick.left+wick.right)/2*bounds[2];
  assert.equal(y,endY);
  assert.equal(anchor,expected<3?null:expected);
}
assert(projectObservedChartLines(levels,[0,0,330,320],[360,500]).every(l=>Number.isFinite(l[6])));
const tiny=projectObservedChartLines([{kind:'high',x:.10,end:.13,y:.3,wickX:.115}],[25,10,190,330],[360,480]);
assert.equal(tiny.length,1);
assert(tiny[0][2]-tiny[0][0]>=28);
assert.equal(tiny[0][6],46.85);
assert.deepEqual(projectObservedChartLines([{kind:'high',x:.1,end:.13,y:.3,wickX:.115}],[-45,10,190,330],[360,480]),[]);

assert.deepEqual(projectObservedChartLines(levels,[700,0,330,490],viewport),[]);
assert.deepEqual(projectObservedChartLines(levels,[0,700,330,490],viewport),[]);
const js=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
assert.match(js,/imageStructure = measureImageStructure\(result\.candles\);\s*observedImageLines = findObservedChartLines/);
assert.match(js,/imageDisplayMode === 'detected'\) \{[\s\S]*?tracePoints\.push\(\.\.\.lines\);/);
assert.match(js,/if \(action === 'levels'\) \{[\s\S]*?imageLinesVisible=!imageLinesVisible;/);
console.log('Observed lines use measured wicks, exclude the unfinished candle, clip during pan and avoid uncalibrated prices.');
