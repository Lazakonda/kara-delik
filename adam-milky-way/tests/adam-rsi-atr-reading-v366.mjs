import assert from 'node:assert/strict';
import {technicalReport} from '../src/adam-technical.js';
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

// The short question and technical snapshot must agree on the same closed tail.
const mixed=Array.from({length:721},(_,i)=>{
 const close=110+(i*19%41)+Math.sin(i*.7)*4;
 return [(i+1)*300,close,close+2,close-2,close];
});
const options=end=>({end,interval:'5',verifiedClosedAt:(end+1)*300,now:(end+1)*300});
const direct=(data,end,types=['rsi'])=>adamRsiAtrEvidence(data,types,options(end));
const snapshot=(data,end)=>technicalReport(data.slice(0,end),{keys:['rsi','atr']},
 {now:options(end).now,cadence:300,scope:'test',phrase:en=>en,priceText:String,timeLabel:String});
// Independent Wilder reference using a 14-change seed followed by a recursive mean.
function reference(data){
 let gain=0,loss=0;
 for(let i=1;i<data.length;i++){
  const delta=data[i][4]-data[i-1][4],up=Math.max(0,delta),down=Math.max(0,-delta);
  if(i<=14){gain+=up;loss+=down;if(i===14){gain/=14;loss/=14;}}
  else{gain=(13*gain+up)/14;loss=(13*loss+down)/14;}
 }
 return loss===0?gain===0?50:100:100-100/(1+gain/loss);
}
for(const end of [15,16,30,50,180,720]){
 const output=direct(mixed,end,['rsi','atr']),value=output.values[0][1].value;
 const report=snapshot(mixed,end);
 assert.ok(Math.abs(value-reference(mixed.slice(0,end)))<1e-10,'Wilder RSI at '+end);
 assert.match(report.text,new RegExp('RSI 14  '+value.toFixed(1).replace('.', '[.]')));
 assert.equal(output.values[0][1].zone,value>=70?'upper':value<=30?'lower':'middle');
 if(end>15){
  assert.equal(report.studies[0].points.at(-1),value);
  assert.ok(Math.abs(report.studies[1].points.at(-1)-output.values[1][1].value)<1e-10);
 }
 assert.deepEqual(direct(mixed.slice(0,end),end,['rsi','atr']),output);
}
const correction=mixed.map(row=>[...row]);correction[33][4]+=1;
assert.notEqual(direct(mixed,50).signature,direct(correction,50).signature);
assert.notEqual(direct(mixed,50).values[0][1].value,direct(correction,50).values[0][1].value);
assert.deepEqual(direct(mixed,50,['atr']),direct(correction,50,['atr']));
const hole=mixed.map(row=>[...row]);hole[34][0]--;
assert.equal(direct(hole,49).values[0][1],null);
assert.deepEqual(direct(hole,50),adamRsiAtrEvidence(hole.slice(35,50),['rsi'],{...options(50),end:15}));
const invalid=mixed.map(row=>[...row]);invalid[42][2]=invalid[42][4]-1;
assert.deepEqual(direct(invalid,50,['rsi','atr']).values,[['rsi',null],['atr',null]]);
const onlyRsi=formatAdamRsiAtrReading(direct(mixed,50),{phrase:(_,tr)=>tr}).join(' ');
assert.match(onlyRsi,/Wilder RSI/);
assert.doesNotMatch(onlyRsi,/kullanılmaz|ATR/);
const en=formatAdamRsiAtrReading(direct(mixed,50,['rsi','atr'])).join(' ');
assert.match(en,/Wilder RSI/);
assert.match(en,/ATR14: .*simple average/);
console.log('ADAM RSI/ATR: shared Wilder RSI, simple ATR, corrected history and replay bounds.');
