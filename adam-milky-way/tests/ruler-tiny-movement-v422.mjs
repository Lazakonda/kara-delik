import assert from 'node:assert/strict';
import {inspectRange,rulerCaption} from '../src/chart-inspection.js';
const frame={closedCount:2,times:[1200,1500]};
for(const [locale,t,plus,minus,zero] of [
 ['en-US',en=>en,'+<0.001%','−<0.001%','0%'],
 ['tr-TR',(_,tr)=>tr,'+<%0,001','−<%0,001','%0']
]){
 for(const [end,expected] of [[50000.001,plus],[49999.999,minus],[50000,zero]]){
  const result=inspectRange(frame,{start:{time:1200,price:50000},end:{time:1500,price:end}},300);
  const caption=rulerCaption(result,t);
  assert.equal(caption[0].split('  ·  ')[1],expected,locale+' '+end);
  assert.match(caption[1],/2 /);
 }
 const usual=rulerCaption({delta:1,percent:.01,count:2,seconds:600,gaps:0},t)[0].split('  ·  ')[1];
 assert.equal(usual,new Intl.NumberFormat(locale,{style:'percent',signDisplay:'exceptZero',maximumFractionDigits:3}).format(.01));
 const exact=rulerCaption({delta:1,percent:.00001,count:1,seconds:300,gaps:0},t)[0];
 assert(!exact.includes('<'));
}
console.log('Ruler: tiny upward/downward, exact zero and normal moves remain distinct in both languages.');
