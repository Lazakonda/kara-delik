import assert from 'node:assert/strict';
import {readH4BreakoutGann,compareH4BreakoutGann,closedH4Rows,gannH4Windows,normalizeGannSettings,h4BreakoutThresholds,H4_SECONDS as step} from '../src/h4-breakout-gann.js';
const start=1700000000,bar=(i,o=100,h=102,l=98,c=100)=>[start+i*step,o,h,l,c];
const bars=Array.from({length:102},(_,i)=>bar(i));
bars[101]=bar(101,100,130,99,103);
let result=readH4BreakoutGann(bars,{now:start+102*step});
assert.equal(result.threshold,102);assert.equal(result.breakout,true);
assert.deepEqual(readH4BreakoutGann(bars,{now:start+101*step+1}),{kind:'short',count:101,minimum:102});
assert.equal(closedH4Rows([...bars,bars[100]],start+101*step),null);
assert.equal(closedH4Rows([...bars,bar(102,100,90,101,110)],start+103*step),null);
assert.equal(normalizeGannSettings({offsets:[0]}),null);
const rows=Array.from({length:16},(_,i)=>bar(i));rows[3]=bar(3,100,125,98,110);
const cfg=normalizeGannSettings({offsets:[1,5,5],left:2,right:2});
const windows=gannH4Windows(rows,cfg);
assert.deepEqual(Array.from(windows.active).flatMap((yes,i)=>yes?[i]:[]),[5,7,8,9]);
for(let length=1;length<=rows.length;length++){
 assert.deepEqual(gannH4Windows(rows.slice(0,length),cfg).active,windows.active.slice(0,length),'appending later candles cannot change an older entry window');
}
assert.equal(h4BreakoutThresholds(bars)[100],102);
const gap=closedH4Rows([bar(0),bar(2)],start+3*step);
assert.deepEqual(gap.lastGap,{from:start+step,to:start+2*step});
console.log('H4 confirmed closes, strict lookback, swing confirmation and append-only Gann windows passed.');

const live=[...bars,bar(102,103,110,99,105),bar(103,104,105,103,104)];
const report=compareH4BreakoutGann(live,{now:start+104*step,rules:{tickSize:0.01,pointValue:1,currency:'USD'}});
assert.equal(report.kind,'ready');
assert.equal(report.base.trades.length,1);
assert.equal(report.base.trades[0].why,'stop');
assert.equal(report.base.ambiguous,1);
assert.equal(report.filtered.trades.length,0);
assert.equal(report.base.drawdown,-report.base.net);
// A simulated entry cannot open before the candle that created it closes.
const retime=(delta,from=1)=>live.map(([at,...rest],i)=>[at+Math.max(0,i-from+1)*delta,...rest]);
const rejectOverlap=(input,now)=>{
 assert.equal(closedH4Rows(input,now)===null,true,'overlap must invalidate the entire sample');
 assert.deepEqual(readH4BreakoutGann(input,{now}),{kind:'unverified'});
 assert.deepEqual(compareH4BreakoutGann(input,{now,rules:report.rules}),{kind:'unverified'});
};
for(const stride of [3600,step-1])rejectOverlap(retime(stride-step),start+104*step);
const early=live.map(row=>row.slice());
early[102][0]--; // one late overlap, followed by a gap that must not cancel it out
rejectOverlap(early,start+104*step);
rejectOverlap(retime(-1,103),start+103*step+5); // overlapping forming row
const forming=closedH4Rows(live,start+103*step+5);
assert.equal(forming.forming,true);assert.equal(forming.rows.length,103);
assert.equal(closedH4Rows([[1,1,1,1,1]],step+1).rows.length,1);
assert.equal(closedH4Rows([[0,1,1,1,1]],step+1),null);
for(const extra of [0,1,step*12]){
 const later=live.map(([at,...rest],i)=>[at+(i>=102?extra:0),...rest]);
 const now=start+104*step+extra;
 const reading=readH4BreakoutGann(later,{now}),test=compareH4BreakoutGann(later,{now,rules:report.rules});
 assert.equal(reading.kind,'ready');assert.equal(reading.count,104);
 assert.equal(reading.gaps,Number(extra>0));assert.equal(test.gaps,reading.gaps);
 assert.equal(test.base.trades.length,1);
 const trade=test.base.trades[0];
 assert.equal(later[trade.entered][0]-later[trade.created][0],step+extra);
 assert.equal(test.base.net,report.base.net);
}
console.log('H4 reads and reports reject overlapping candles including forming rows; gaps remain unfilled.');
assert.equal(compareH4BreakoutGann(live,{now:start+104*step,rules:{pointValue:1,currency:'USD'}}).kind,'assumptions');
console.log('Comparable H4 replay: cost gate, next-open execution, resistance bracket and conservative ties passed.');
const isEntry=(i,b)=>{const rows=Array.from({length:103},(_,j)=>bar(j));rows[i]=b;
 return readH4BreakoutGann(rows,{now:start+(i+1)*step});};
assert.equal(isEntry(101,bar(101,100,104,99,103)).breakout,true);
const overshot=isEntry(101,bar(101,100,150,99,140));
assert.equal(overshot.crossed,true);assert.equal(overshot.breakout,false);
const timeBars=Array.from({length:129},(_,i)=>i<101?bar(i):i===101?bar(i,100,104,99,103):bar(i,103,104,102.5,103));
const timeReport=compareH4BreakoutGann(timeBars,{now:start+129*step,rules:{tickSize:0.01,pointValue:1,currency:'USD'}});
assert.deepEqual(timeReport.base.trades.map(t=>[t.created,t.entered,t.closed,t.why]),[[101,102,126,'time']]);
assert.ok(timeReport.base.trades[0].profit<0,'Round-trip costs are part of net results');
assert.ok(timeReport.base.curve[0].at===timeReport.filtered.curve[0].at);
console.log('H4 resistance target caps crossover, time exit keys off signal bar and base/filter share one period.');
