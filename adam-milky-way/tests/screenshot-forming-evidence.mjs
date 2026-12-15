import assert from 'node:assert/strict';
import {detectCandles,measureImageStructure} from '../src/screenshot-candles.js';
import {summarizeVisibleChart} from '../src/auto-chart-reading.js';
import {screenshotScenarios} from '../src/market.js';
const older=Array.from({length:12},(_,i)=>{
  const left=.1+i*.05,y=.69-i*.02;
  return {left,right:left+.01,upper:y-(i<4?.015:0),lower:y+.02,bodyTop:y,bodyBottom:y+.02,up:true};
});
const last={left:.7,right:.71,upper:.43,lower:.45,bodyTop:.43,bodyBottom:.45,up:true};
for(const newest of [last,{...last,upper:.25,lower:.60,up:false}]){
  const candles=[...older,newest],structure=measureImageStructure(candles);
  assert(structure);
  assert.equal(summarizeVisibleChart(candles,structure).direction,'unknown');
}
const withFifthWick=older.map((c,i)=>i===4?{...c,upper:c.upper-.015}:c);
assert.equal(summarizeVisibleChart([...withFifthWick,last],measureImageStructure([...withFifthWick,last])).direction,'up');
const points=Array.from({length:20},(_,i)=>[.1+i*.039, .60-i*.010]);
const marks=[[.09,.91,.4],[.09,.91,.5],[.09,.91,.6]];
const first=screenshotScenarios([...points,[.89,.25]],marks),second=screenshotScenarios([...points,[.89,.80]],marks);
assert(first&&second);
assert.equal(first.count,20,'only the earlier traces count as screenshot scenario evidence');
assert.deepEqual(first,second);
const width=640,height=360;
function raster(lastCenter){
  const pixels=new Uint8ClampedArray(width*height*4);
  for(let i=3;i<pixels.length;i+=4)pixels[i]=255;
  for(let i=0;i<21;i++){
    const x=62+i*23,y=i===20?lastCenter:170-i*2;
    for(let k=-9;k<=9;k++)for(let d=-2;d<=2;d++){
      if(Math.abs(k)>4&&d!==0)continue;
      const p=((y+k)*width+x+d)*4;
      pixels[p]=i%2?220:25;pixels[p+1]=i%2?25:220;pixels[p+2]=35;
    }
  }
  return detectCandles(pixels,width,height);
}
const a=raster(112),b=raster(157);
assert.equal(a.points.length,21);
assert.equal(b.points.length,21);
assert.notEqual(a.points.at(-1)[1],b.points.at(-1)[1]);
assert.deepEqual(a.marks,b.marks,'forming rightmost body cannot move the actual plotted estimate band');
console.log('Screenshot evidence and estimated band are invariant to the rightmost candle; prior evidence stays separate.');
