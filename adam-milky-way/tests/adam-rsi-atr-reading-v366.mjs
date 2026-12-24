import assert from 'node:assert/strict';
import {readAdamRsiAtrQuestion,adamRsiAtrEvidence,formatAdamRsiAtrReading} from '../src/adam-rsi-atr-reading.js';
const fixture=direction=>Array.from({length:18},(_,i)=>[(i+1)*300,30+direction*i,31+direction*i,29+direction*i,30+direction*i]);
const cfg={end:15,interval:5,verifiedClosedAt:4800,now:4800};
assert.deepEqual(readAdamRsiAtrQuestion('RSI 14 kaç?'),['rsi']);
assert.deepEqual(readAdamRsiAtrQuestion('ATR değeri'),['atr']);
assert.deepEqual(readAdamRsiAtrQuestion('RSI14 ve ATR14 kaç?'),['rsi','atr']);
for(const q of ['Bu ATR kaç?','Bu ATR(14) kaç?','What is the current ATR value?','What is the current ATR(14) value?'])assert.deepEqual(readAdamRsiAtrQuestion(q),['atr'],q);
for(const q of ['Bu ATR ne?','What is ATR?','Bu ATR kaç ve FX çiz','Do not read the current ATR value','RSI nedir?','ATR14 çiz','XAUUSD RSI14 kaç?','RSI21 kaç?'])assert.equal(readAdamRsiAtrQuestion(q),null);
for(const [direction,rsi] of [[0,50],[1,100],[-1,0]]){
 const readings=adamRsiAtrEvidence(fixture(direction),['rsi','atr'],cfg);
 assert.equal(readings.values[0][1].value,rsi);
 assert.ok(Math.abs(readings.values[1][1].value-2)<1e-12);
 const formatted=formatAdamRsiAtrReading(readings,{phrase:(_,tr)=>tr,price:p=>p.toFixed(2)});
 assert.match(formatted.join(' '),/ATR14: 2.00/);
 assert.match(formatted.join(' '),/Wilder yumuşatması kullanılmaz/);
}
const bars=fixture(1);
const exact=adamRsiAtrEvidence(bars,['rsi','atr'],cfg);
const future=bars.map(row=>[...row]);future[15][4]=89;
assert.deepEqual(adamRsiAtrEvidence(future,['rsi','atr'],cfg),exact);
const gap=fixture(1);gap[5][0]-=1;
assert.deepEqual(adamRsiAtrEvidence(gap,['rsi','atr'],cfg).values,[['rsi',null],['atr',null]]);
assert.deepEqual(adamRsiAtrEvidence(bars,['rsi'],{...cfg,end:14,verifiedClosedAt:4500}).values,[['rsi',null]]);
assert.equal(adamRsiAtrEvidence(bars,['rsi'],{...cfg,now:4799}),null);
const gapUp=fixture(1).map((row,i)=>i<14?row:[row[0],100,101,99,100]);
assert.ok(Math.abs(adamRsiAtrEvidence(gapUp,['atr'],cfg).values[0][1].value-(26+58)/14)<1e-12);
console.log('ADAM RSI/ATR: simple-window parity, closed replay evidence, sample gaps and no future data.');
