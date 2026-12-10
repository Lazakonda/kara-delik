import assert from 'node:assert/strict';
import {bandBreakDistance,readHigherStructure} from '../src/structure-context-view.js';
const t=1800000000,s=300, base=Array.from({length:20},(_,i)=>[t+i*s,100,103,99,101]);
const bars=[...base,[t+20*s,102,120,90,105]],cut=t+21*s;
assert.equal(bandBreakDistance(bars,5,cut),.5,'exclude current candle from benchmark');
const lower=[...base,[t+20*s,100,101,80,97]];
assert.equal(bandBreakDistance(lower,5,cut),.5);
assert.equal(bandBreakDistance(bars,5,cut-1),null);
for(const [minutes,period] of [[5,60],[60,240],[240,1440]]){
 const width=period*60, step=minutes*60, end=Math.floor(t/width)*width;
 for(const side of [1,-1,0]){
  const n=21*period/minutes;
  const run=Array.from({length:n},(_,i)=>{
   const p=100+side*i*.1;
   return [end-21*width+i*step,p,p+1,p-1,p];
  });
  const expected={period,side:side>0?'up':side<0?'down':'mixed'};
  assert.deepEqual(readHigherStructure(run,minutes,end),expected);
  assert.deepEqual(readHigherStructure([...run,[end,90,92,88,91]],minutes,end+step-1),expected);
  assert.equal(readHigherStructure(run.filter((_,i)=>i!==7),minutes,end),null);
  assert.equal(readHigherStructure(run.slice(0,-1),minutes,end),null);
 }
}
console.log('Prior-band distance and same-feed SMA20 alignment exclude incomplete candles and reject gaps.');
