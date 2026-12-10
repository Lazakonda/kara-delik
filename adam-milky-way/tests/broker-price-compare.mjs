import assert from 'node:assert/strict';
import {compareBrokerBars} from '../src/broker-price-compare.js';
import {parseCandleCsv} from '../src/history.js';
const feed=[
  [100,100,103,99,102.1],
  [400,102.1,105,101,103.8],
  [700,103.8,107,103,106.2],
];
const own=[
  [100,100,103,99,102.1],
  [400,102.1,105,101,103.8],
  [700,103.8,107,103.1,106.2], // same close, different low
  [1000,106.2,108,105,107],
];
const result=compareBrokerBars(own,feed,{symbol:'XAU/USD',unitsConfirmed:true,interval:'5'});
assert.equal(result.kind,'ready');assert.equal(result.exact,2);
assert.deepEqual(result.rows.map(x=>x.closedAt),[400,700,1000]);
assert.equal(result.rows[2].difference,0);assert.equal(result.rows[2].exact,false);
assert.equal(compareBrokerBars(own,feed,{symbol:'XCU/USD',interval:5}).rows[0].difference,null);
assert.equal(compareBrokerBars(own,feed,{symbol:'XCU/USD',interval:5}).exact,null);
assert.equal(compareBrokerBars(own,feed,{symbol:'XAU/USD',unitsConfirmed:true,interval:1}).kind,'unsupported');
assert.equal(compareBrokerBars(own,[[370,1,2,1,1],[670,1,2,1,1]],{symbol:'EUR/USD',interval:5}).kind,'no-overlap');
assert.equal(compareBrokerBars(own,feed,{symbol:'XAU/USD',unitsConfirmed:true,interval:5,limit:1}).rows.length,1);
const csv='time,open,high,low,close\n2026-12-08T15:00:00+03:00,100,101,98,99';
const local=parseCandleCsv(csv,60), publicBars=[[Date.parse('2026-12-08T12:00:00Z')/1000,100,101.1,98,100]];
const aligned=compareBrokerBars(local,publicBars,{symbol:'XAU/USD',unitsConfirmed:true,interval:60});
assert.equal(aligned.rows[0].difference,-1);
assert.equal(aligned.rows[0].closedAt,Date.parse('2026-12-08T13:00:00Z')/1000);
console.log('Broker comparison: exact UTC open keys; closed-time display; OHLC vs close; unsupported intervals and unverified copper units.');

const mismatch=compareBrokerBars(own,feed,{symbol:'XAU/USD',interval:5});
assert.equal(mismatch.kind,'unverified-units');
assert.equal(mismatch.rows[0].difference,null);
assert.equal(mismatch.coverage.matched,3);
assert.equal(compareBrokerBars(own,feed,{symbol:'xcuusd',interval:5,unitsConfirmed:true}).kind,'unverified-scale');
assert.equal(compareBrokerBars(own,feed,{symbol:'copper/usdt',interval:5,unitsConfirmed:true}).kind,'unverified-scale');
assert.equal(compareBrokerBars(own,[[1700,1,2,1,1]],{symbol:'XAU/USD',interval:5}).kind,'disjoint');
assert.equal(compareBrokerBars(own,feed,{symbol:'XAU/USD',interval:5,now:699}).rows.length,1);
const complete=compareBrokerBars(own,feed,{symbol:'XAU/USD',interval:5,unitsConfirmed:true});
assert.equal(complete.closeEqual,3);assert.equal(complete.exact,2);
assert.equal(complete.rows[2].differences.close,0);
assert.ok(Math.abs(complete.rows[2].differences.low-.1)<1e-10);
const conflict=compareBrokerBars(own,[...feed,[700,100,103,99,102]],{symbol:'XAU/USD',interval:5,unitsConfirmed:true});
assert.equal(conflict.coverage.excluded,1);
assert.equal(conflict.coverage.matched,2);
assert.deepEqual(compareBrokerBars(own,[...feed].reverse(),{symbol:'XAU/USD',interval:5}).rows.map(x=>x.closedAt),[400,700,1000]);
