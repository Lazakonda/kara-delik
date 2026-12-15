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
// The vault and currently open CSV are both labelled with the same broker.
const otherAnchor=full.map((x,i)=>i>=16?[x[0],...x.slice(1).map(q=>q+50)]:x);
const pair=(a,b)=>[...job(a),...job(b)];
for(const feeds of [pair(disagree,otherAnchor),pair(otherAnchor,disagree),
  [{label:'short',sameSource:true,candles:[]},...pair(otherAnchor,disagree)]]){
  const candidate=matchImageSources(evidence.anchor,feeds,step);
  assert.equal(candidate.state,'match');
  assert.deepEqual(candidate.candles,full.slice(-16));
  const verified=checkCandidateContext(candidate,evidence,feeds,step);
  assert.equal(verified.state,'context-conflict','do not borrow earlier candles from a same-label feed');
  assert.equal(verified.start,undefined);
  assert.equal(verified.candles,undefined);
}
let feeds=pair(full.slice(-16),otherAnchor);
assert.equal(checkCandidateContext(matchImageSources(evidence.anchor,feeds,step),evidence,feeds,step).contextCheck,'context-unavailable');
feeds=pair(otherAnchor,full);
assert.equal(checkCandidateContext(matchImageSources(evidence.anchor,feeds,step),evidence,feeds,step).contextCheck,'consistent');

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
const fullyPriced=v=>200-160*v;
const original=calibrated.map((bar,i)=>({...bar,up:trueRow(i)[4]>trueRow(i)[1]}));
assert.equal(readImageEvidence(original.slice(0,16),fullyPriced).reason,'too-few-bodies');
const clipped=readImageEvidence(original,v=>v<.60&&v>.56?fullyPriced(v):null);
assert.equal(clipped.reason,'outside-scale');
assert.equal(clipped.anchor.length,0);
assert(clipped.unpriced>0);
const covered=original.map((bar,i)=>i%10===8?null:bar);
const gaps=readImageEvidence(covered,fullyPriced);
assert.equal(gaps.reason,'discontinuous');
assert(gaps.breaks>0);
const mute=readImageEvidence(original.map((bar,i)=>i%10===8?{...bar,up:null}:bar),fullyPriced);
assert.equal(mute.reason,'direction-unreadable');
const endCovered=readImageEvidence(original.map((bar,i)=>i===29?{...bar,up:null}:bar),fullyPriced);
assert.equal(endCovered.reason,null);
assert.equal(endCovered.olderAnchor,true);
assert.equal(endCovered.anchor.length,16);
assert.equal(endCovered.anchor.at(-1)[3],fullyPriced(original[28].up?original[28].bodyTop:original[28].bodyBottom));
// A cropped or half-detected active candle may be much closer to its neighbour.
// Its x coordinate must not choose a different cadence for the checkable candles.
const uneven=original.slice(0,31).map((bar,i)=>{
  const left=.07+Math.min(i,15)*.008+Math.max(0,i-15)*.022;
  return {...bar,left,right:left+.006};
});
const last=uneven.at(-1);
const tailAt=(distance)=>({...original[31],left:last.left+distance,right:last.right+distance});
const aligned=readImageEvidence([...uneven,tailAt(.022)],fullyPriced);
assert.equal(aligned.anchor.length,16);
assert.equal(aligned.olderAnchor,false);
assert.equal(aligned.anchor.at(-1)[3],fullyPriced(last.up?last.bodyTop:last.bodyBottom));
for(const gap of [.007,.012,.06]){
  const shifted=readImageEvidence([...uneven,tailAt(gap)],fullyPriced);
  assert.deepEqual(shifted,aligned,'active candle position cannot choose an older 16-candle anchor');
}
