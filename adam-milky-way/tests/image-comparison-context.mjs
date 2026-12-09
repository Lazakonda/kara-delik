import assert from 'node:assert/strict';
import {checkCandidateContext,matchImageSources,readImageEvidence,readImageSequence} from '../src/screenshot-match.js';
const step=3600,t0=1750000000;
const trueRow=i=>{
  const tilt=i*.64, zig=Math.sin(i*1.72)*2.4;
  const open=115+tilt+zig, close=open+(i%3===0?1.5:-.85);
  return [t0+i*step,open,Math.max(open,close)+.9,Math.min(open,close)-.75,close];
};
const full=Array.from({length:32},(_,i)=>trueRow(i));
const evidence={anchor:full.slice(-16).map(c=>c.slice(1)),context:full.slice(0,16).map(c=>c.slice(1))};
const job=series=>[{label:'fixture-broker',candles:series,sameSource:true}];
const run=series=>checkCandidateContext(matchImageSources(evidence.anchor,job(series),step),evidence,job(series),step);
const verified=run(full);
assert.equal(verified.state,'match');
assert.equal(verified.contextCheck,'consistent');
assert.equal(verified.contextCount,16);
const disagree=full.map((x,i)=>i<16?[x[0],...x.slice(1).map(q=>q+15)]:x);
const conflict=run(disagree);
assert.equal(conflict.state,'context-conflict');
assert.equal(conflict.candles,undefined);
assert.equal(conflict.start,undefined);
const archiveShort=run(full.slice(-16));
assert.equal(archiveShort.state,'match');
assert.equal(archiveShort.contextCheck,'context-unavailable');
const missing=run(full.filter((_,i)=>i!==15));
assert.equal(missing.contextCheck,'context-unavailable');
assert.equal(checkCandidateContext(verified,{...evidence,context:[]},job(full),step).contextCheck,'single-window');
const y=price=>(200-price)/160;
const calibrated=Array.from({length:34},(_,i)=>{
 const [time,open,high,low,close]=trueRow(i);
 return {left:.1+i*.021,right:.107+i*.021,upper:y(high),lower:y(low),bodyTop:y(Math.max(open,close)),bodyBottom:y(Math.min(open,close)),up:close>open};
});
const infer=readImageEvidence(calibrated,p=>200-160*p);
assert.equal(infer.anchor.length,16);
assert.equal(infer.context.length,16);
assert.deepEqual(readImageSequence(calibrated,p=>200-160*p),infer.anchor);
assert(Math.abs(infer.anchor.at(-1)[3]-trueRow(32)[4])<1e-7); // rightmost forming candle was skipped
// A geometry break means no claim of preceding continuous context.
calibrated[20].up=null;
assert.equal(readImageEvidence(calibrated,p=>200-160*p).context.length,0);
console.log('Earlier candle agreement, short archive, intervening gap, and false short-pattern match verified.');
