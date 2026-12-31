import {candlePriceLabels} from '../src/candle-data-view.js';
import assert from 'node:assert/strict';
import {liquidityZones,liquidityZoneMarks} from '../src/liquidity-zones.js';
const prices=[95,96,100,96,95,94,96,100.1,96,95];
const rows=prices.map((h,i)=>[(i+1)*60,h-1,h,h-3,h-1]);
const high=r=>liquidityZones(r,60).find(z=>z.side==='high');
assert.equal(high(rows.slice(0,9)),undefined);
const formed=high(rows);
assert(formed);assert.equal(formed.formed,9);assert.deepEqual([formed.first,formed.second],[2,7]);
assert.equal(formed.state,'formed');assert.equal(formed.end,null);
const bar=(i,o,h,l,c)=>[(i+1)*60,o,h,l,c];
const visit=bar(10,98,100,97,98);
const v=high([...rows,visit]);
assert.equal(v.state,'retested');assert.deepEqual(v.visits,[10]);
const contiguous=high([...rows,visit,bar(11,98,100,97,98)]);
assert.deepEqual(contiguous.visits,[10]);
const separated=high([...rows,visit,bar(11,95,96,94,95),bar(12,98,100,97,98)]);
assert.deepEqual(separated.visits,[10,12]);
const sweep=bar(11,99,102,97,98);
const swept=high([...rows,visit,sweep]);assert.equal(swept.state,'swept');assert.equal(swept.end,11);
const after=high([...rows,visit,sweep,bar(12,103,105,102,104)]);
assert.deepEqual(after,swept);
const broken=high([...rows,bar(10,99,103,98,102)]);assert.equal(broken.state,'broken');
for(const z of [v,contiguous,separated,swept,broken])for(const k of ['first','second','formed','top','bottom'])assert.equal(z[k],formed[k]);
assert.equal(high(rows.map((r,i)=>i<5?r:[r[0]+60,...r.slice(1)])),undefined);
assert.equal(high([...rows,[660,99,98,97,99]]),undefined);
assert.deepEqual(liquidityZones(rows,0),[]);
const reflect=r=>[r[0],200-r[1],200-r[3],200-r[2],200-r[4]];
const low=liquidityZones([...rows,visit,sweep].map(reflect),60).find(z=>z.side==='low');
assert.equal(low.state,'swept');assert.equal(low.formed,9);assert.equal(low.end,11);
assert.equal(low.bottom,200-formed.top);assert.equal(low.top,200-formed.bottom);
const mark=liquidityZoneMarks([...rows,visit,sweep],60).find(m=>m[2].startsWith('EQH'));
assert.deepEqual(mark.slice(0,6),['liquidity',formed.top,'EQH · Sweep',9,formed.bottom,11]);
console.log('Equal pivots: confirmation timing, frozen geometry, distinct retests, sweep vs breakout, both directions and gaps passed.');

// The same two extremes cannot span a confirmed close through their outer
// edge. A wick alone is not a close; on the boundary is still inside.
for(const mirror of [false,true]){
  const side=mirror?'low':'high',tag=mirror?'EQL':'EQH';
  const candles=[95,96,100,95,94,98,106,105,96,95,100.1,95,94].map((h,i)=>bar(i,h-1,h,h-3,h-1));
  candles[6]=bar(6,99,106,98,99);
  candles[7]=bar(7,99,105,96,97); // contains all tested closes, so true range is constant
  const chart=r=>mirror?r.map(reflect):r;
  const find=sample=>liquidityZones(sample,60).find(z=>z.side===side);
  const marked=sample=>liquidityZoneMarks(sample,60).filter(m=>m[2].startsWith(tag));
  const wick=chart(candles),zone=find(wick);
  assert.deepEqual([zone.first,zone.second,zone.formed],[2,10,12]);
  assert.equal(find(wick.slice(0,-1)),undefined,'second pivot is not confirmed yet');
  const touch=structuredClone(wick);
  touch[6][4]=mirror?zone.bottom:zone.top;
  assert.deepEqual(find(touch),zone,'touching the edge does not break a pair');
  const beyond=structuredClone(touch);
  beyond[6][4]+=mirror?-1e-6:1e-6;
  assert.equal(find(beyond),undefined,tag+' must not bridge a closing break');
  assert.deepEqual(marked(beyond),[]);
  const later=[...beyond,...chart([95,96,100.1,96,95].map((h,i)=>bar(i+13,h-1,h,h-3,h-1)))];
  assert.equal(find(later.slice(0,-1)),undefined);
  const fresh=find(later);
  assert.deepEqual([fresh.first,fresh.second,fresh.formed],[10,15,17],'reuse the new pivot, not the old one');
  assert.equal(marked(later).length,1);
}
console.log('Equal pivot continuity: strict intervening closes, wick-only, equality and fresh pairs passed.');

// A 180-bar display cutoff must not recreate a historical pair that never
// formed. The higher 2/30 pivot pair consumed the tentative pivot at 20.
// Forgetting bar 2 later must not promote 20/40 and backdate a return at 164.
for(const mirror of [false,true]){
 const bars=Array.from({length:190},(_,i)=>[1801000000+i*300,94,95,93,94]);
 for(const [i,h] of [[2,110],[20,100],[30,110.1],[40,100.1]])bars[i][2]=h;
 bars[163].splice(1,4,99,103,97,98);
 bars[164].splice(1,4,98,99,94,96);
 const sample=mirror?bars.map(reflect):bars;
 for(const size of [43,164,165,180,181,182,188]){
   const data=sample.slice(0,size);
   const list=liquidityZones(data,300);
   assert(!list.some(z=>z.first===20&&z.second===40),'recreated a discarded pivot after '+size+' candles');
   assert.equal(list.some(z=>z.first===2&&z.second===30),size<=180);
   assert(!liquidityZoneMarks(data,300).some(m=>m[2].includes('Sweep')));
 }
 // With the competing earlier pair removed the historical return is valid.
 const control=structuredClone(sample);
 control[2]=[control[2][0],...control[1].slice(1)];
 assert(liquidityZones(control,300).some(z=>z.first===20&&z.second===40&&z.end===163));
}

// When a sweep crosses both sides on one close, that fact must still be
// available on the newer zone after the older zone ages off the display.
for(const mirror of [false,true]){
 const data=Array.from({length:184},(_,i)=>[1801000000+i*60,95,96,94,95]);
 for(const i of [61,67])data[i][2]=100;
 for(const i of [2,8])data[i][3]=90;
 data[163].splice(1,4,95,102,88,94);
 const sample=mirror?data.map(reflect):data;
 const before=liquidityZones(sample.slice(0,164),60);
 assert.equal(before.length,2);
 assert(before.every(z=>z.end===163&&z.state==='swept'&&z.twoSided===true));
 const later=liquidityZones(sample,60);
 assert.deepEqual(later,[before.find(z=>z.first===61)]);
 const control=structuredClone(sample);
 control[2]=[control[2][0],...control[1].slice(1)];
 const single=liquidityZones(control,60);
 assert.equal(single.length,1);
 assert.equal(single[0].state,'swept');
 assert(!single[0].twoSided);
}

// The native chart must use the visible prefix, not the current outcome.
// Exercise the actual selector on both sides, including the CSV index offset.
{
 const {readFileSync}=await import('node:fs');
 const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
 const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i);assert(i>=0&&j>i);return source.slice(i,j);};
 const core=take('function historicalLiquidityMarks(', 'function greyViewportKey(');
 const select=take('    const visibleMarks = chartOffset','    const queryMark=');
 const shape=new Function('liquidityZoneMarks',core+'return {historicalLiquidityMarks,liquidityMarkupInView}')(liquidityZoneMarks);
 const draw=new Function('liquidityZoneMarks','data','chartOffset','showLayer','size','marks',core+
   'const loadedInterval=5,ending=data.length-chartOffset,firstVisible=ending-size,fixed=true;'+select+';return visibleMarks;');
 const on=k=>k==='liquidity';
 for(const leading of [40,950])for(const mirrored of [false,true])for(const swept of [false,true]){
   const data=[...Array(leading).fill(91),95,96,100,96,95,94,96,100.1,96,95,93,91,90,91,93,94,95,94,94,94,94,94,94,102,98,98]
     .map((h,i)=>[(i+1)*300,h-1,h,h-3,h-1]);
   if(swept)data.at(-3).splice(1,4,99,102,97,98);
   if(mirrored)for(const b of data)b.splice(1,4,200-b[1],200-b[3],200-b[2],200-b[4]);
   const prefix=mirrored?'EQL':'EQH',name=prefix+(swept?' · Sweep':' · Breakout');
   const now=liquidityZoneMarks(data,300),all=[...now,['levels',200,'ENTRY'],['fvg',199,'FVG']];
   const before=structuredClone(data);
   const view=(off,width=30,show=on)=>draw(liquidityZoneMarks,data,off,show,width,all);
   for(const off of [1,2,3,5,10,16,17,18]){
     const result=view(off);
     assert.deepEqual(result,liquidityZoneMarks(data.slice(0,-off),300));
     assert.deepEqual(result.map(m=>m[2]),off>=17?[]:[off>=3?prefix:name]);
     assert.deepEqual(view(off,30,()=>false),[],'disabled or hidden');
     assert.deepEqual(view(off,30,k=>k==='fvg'),[],'other focus');
     assert.deepEqual(view(off,30,()=>true),result,'no levels or other current overlays');
     if(result.length){
       assert.equal(result[0][3],leading+9);
       assert.equal(result[0][5],off>=3?undefined:leading+23);
     }
   }
   assert.deepEqual(view(1,1),[],'terminal event now left of view');
   assert.deepEqual(view(1,2),now,'last event still on left edge');
   const retained={items:[{id:prefix.toLowerCase(),end:data.at(-3)[0],tagAt:data.at(-3)[0]},{id:'fx-floor'}]};
   const snap=structuredClone(retained),visible=shape.liquidityMarkupInView;
   assert.deepEqual(visible(retained,3,false,data.at(-4)[0]).items,[retained.items[1]]);
   assert.deepEqual(visible(retained,1,true,data.at(-2)[0]).items,[retained.items[1]]);
   assert.equal(visible(retained,1,false,data.at(-2)[0]),retained);
   assert.equal(visible(retained,0,true,data.at(-1)[0]),retained);
   assert.deepEqual(retained,snap);
   assert.deepEqual(data,before);
   data.at(-3)[4]=101.8;
   assert.equal(view(3)[0][2],prefix,'future revision does not change the historical state');
   data[leading+6][0]+=1;
   assert.deepEqual(view(3),[],'cannot pair across a gap');
 }
 for(const bad of [0,-1,10,12.1,Infinity,99])assert.deepEqual(shape.historicalLiquidityMarks(rows,bad,5),[]);
 console.log('Panned EQH/EQL: confirmed prefix, mirrored sweep and close, absolute CSV indices, focus, gap and retained-overlay isolation passed.');
}

// Read the same native bands as the renderer, ending at its rightmost
// revealed, closed candle. Both languages use close times, not pivot times.
{
 const {readFileSync}=await import('node:fs');
 const src=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
 const code=src.slice(src.indexOf('function greyZoneDetails('),src.indexOf('function activeAdamLayerControl('));
 const details=(tr=false,format=v=>v.toFixed(2))=>new Function('liquidityZones','phrase','timeLabel','priceText','candlePriceLabels',
   code+'return greyZoneDetails')(liquidityZones,(en,t)=>tr?t:en,t=>t+' UTC',format,candlePriceLabels);
 const show=details(),turkish=details(true);
 for(const n of [40,950])for(const mirror of [false,true])for(const wick of [false,true]){
   const sample=[...Array.from({length:n},(_,i)=>bar(i-n,93,95,91,93)),...rows,visit,
     bar(11,99,100,97,99),bar(12,94,95,93,94),bar(13,99,100,98,99),
     bar(14,99,102,97,wick?98:101),bar(15,98,101,97,100),bar(16,99,102,97,98)]
     .map(b=>[b[0]+60000,...b.slice(1)]).map(r=>mirror?reflect(r):r);
   const tag=mirror?'EQL':'EQH',snap=structuredClone(sample);
   const at=end=>liquidityZoneMarks(sample.slice(0,n+end),60).filter(m=>m[2].startsWith(tag));
   const read=(len,fmt=show)=>fmt(sample,n+len,1,at(len));
   assert.equal(read(9),null);
   for(const [len,count] of [[10,0],[11,1],[12,1],[13,1],[14,2]]){
     const msg=read(len);
     assert(msg.startsWith('Through close: '+(60000+(len+1)*60)+' UTC'));
     assert.match(msg,/Active\nConfirmed: 60660 UTC/);
     assert(msg.includes('Since confirmation: '+(len-10)+' bar'));
     assert(msg.includes('Retests: '+count));
     if(count)assert(msg.includes('Last retest: '+(count===2?60900:60720)+' UTC'));
     assert.doesNotMatch(msg,/Breakout|Sweep|Ended/);
   }
   for(const len of [15,16,17]){
     const msg=read(len);
     assert(msg.includes(wick?'Sweep':'Breakout'));
     assert.match(msg,/Duration: 5 bars · Retests: 2\nEnded: 60960 UTC/);
     assert.match(read(len,turkish),/Ömrü: 5 mum · Tekrar test: 2\nBitiş: 60960 UTC/);
   }
   assert.deepEqual(sample,snap);
   const a=at(14);
   assert.equal(show(sample,n+14,1,at(17)),null,'no leaking a future mark');
   assert.equal(show(sample,n+14,1,a.concat(a)),null,'no duplicates');
   const narrow=details(false,()=> '0.00')(sample,n+14,1,a);
   assert(!narrow.includes('0.00 – 0.00'));
   const past=read(14);
   sample[n+14][4]=99;
   assert.equal(read(14),past);
   sample[n+6][0]+=1;
   assert.equal(show(sample,n+14,1,a),null,'no stale message after data gap');
 }
 const both=Array.from({length:20},(_,i)=>bar(i,95,[2,7].includes(i)?100:96,[4,11].includes(i)?90:94,95));
 both[16]=bar(16,95,102,88,95);
 const marks=liquidityZoneMarks(both,60);
 assert.equal(marks.length,2);
 const msg=show(both,both.length,1,marks);
 assert.match(msg,/EQL .* · Newest · Two-sided sweep/);
 assert.equal((msg.match(/Two-sided sweep/g)||[]).length,2);
 assert(msg.indexOf('EQL')<msg.indexOf('EQH'));
 assert.equal(show(both,both.length,1,marks.slice(0,1)).includes('EQL'),false);
 console.log('Grey zone details: matching marks, visible cutoff, terminal age, separated retests, mirror and history passed.');
}
