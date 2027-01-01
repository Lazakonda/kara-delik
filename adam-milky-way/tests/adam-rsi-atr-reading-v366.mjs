import assert from 'node:assert/strict';
import {formatMarketPrice} from '../src/quote-integrity.js';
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
// One small range among flat candles can make a positive ATR smaller
// than the market display step, even for a valid closed OHLC series.
for(const tr of [false,true]){
 const locale=tr?'tr-TR':'en-US',phrase=(en,t)=>tr?t:en;
 const number=x=>x.toLocaleString(locale,{maximumFractionDigits:6});
 const parse=s=>Number(s.replace(',','.'));
 for(const [symbol,base,tick] of [
  ['BTC/USD',50000,1],['USD/JPY',150,.001],['XAU/USD',2600,.001],
  ['EUR/USD',1.112,.000001],['BTC/USD',50000,.001],['BTC/USD',50000,1e-10]
 ]){
  const data=Array.from({length:16},(_,i)=>[(i+1)*300,base,base+(i===15?tick:0),base,base]);
  const price=x=>formatMarketPrice(x,symbol,x,locale);
  const opts={source:'CSV',now:5100,cadence:300,scope:symbol,phrase,priceText:price,timeLabel:String};
  const reading=direct(data,16,['atr']),atr=(data.at(-1)[2]-base)/14;
  const percent=100*(atr/base);
  const short=formatAdamRsiAtrReading(reading,{phrase,price,number})[1].split(' · ');
  const report=technicalReport(data,{keys:['atr']},opts);
  const amount=short[0].slice('ATR14: '.length);
  const relative=short[1].split(': ')[1].replace(/^%/,'');
  const technical=report.text.split('\n')[0].split(' · ')[1].slice(0,-1);
  for(const [label,value,original] of [[amount,atr,price(atr)],[relative,percent,number(percent)],[technical,percent,percent.toFixed(2)]]){
   assert(parse(label)>0,symbol+' '+locale+' lost a positive reading: '+label);
   if(parse(original)===0){
    assert(Math.abs(parse(label)/value-1)<.00006,label);
    assert(!label.includes(tr?'.':','),locale+' '+label);
   }else assert.equal(label,original);
  }
  assert.deepEqual(report.studies[0].points,[0,atr]);
  assert.equal(reading.values[0][1].value,atr);
  assert.deepEqual(direct([...data,[5100,base,base*2,base,base]],16,['atr']),reading);
 }
 const flat=Array.from({length:15},(_,i)=>[(i+1)*300,100,100,100,100]);
 const opts={now:4800,cadence:300,scope:'flat',phrase,priceText:String,timeLabel:String};
 const half=flat.map(([t])=>[t,20000,20007,20000,20000]);
 assert.match(technicalReport(half,{keys:['atr']},opts).text,/ATR 14  7 · 0\.04%/);
 assert.match(technicalReport(flat,{keys:['atr']},opts).text,/ATR 14  0 · 0\.00%/);
 assert.match(formatAdamRsiAtrReading(direct(flat,15,['atr']),{phrase,price:number,number})[1],/^ATR14: 0 · .*: %?0 · ATR:/);
 assert.match(technicalReport(fixture(0),{keys:['atr']},{...opts,now:5700}).text,/ATR 14  2 · 6\.67%/);
}
console.log('ADAM RSI/ATR: shared Wilder RSI, simple ATR, corrected history and replay bounds.');
