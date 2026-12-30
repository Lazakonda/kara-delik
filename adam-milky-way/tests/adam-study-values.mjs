import assert from 'node:assert/strict';
import {adamChatPhrase} from '../src/adam-chat-phrases.js';
import {readFive} from '../src/adam-five.js';
import {readIndicatorDialogue} from '../src/adam-indicator-dialogue.js';
import {technicalReport,studyValues,bandSeries} from '../src/adam-technical.js';
const ask=(q,context={})=>readFive(adamChatPhrase(q),context);
const questions=["Bollinger 20 değerini göster","BB 20 değeri kaç?","Bollinger bantlarının değeri ne?","MACD değerini göster","MACD değerlerini söyle","MACD sinyal çizgisi kaç?","MACD histogramı kaç?","Show MACD","Read MACD","What is the MACD value?","Read Bollinger Bands 20","BB üst bant kaç?","Bollinger alt bandı kaç?"];
for(const q of [...questions,'MACD çizgisi ne?','BB 35 orta bandı kaç?','Read the MACD signal line',
  'What is the upper Bollinger Band 12?','Adam Bollinger 50 değerini gösterir misin?']){
  assert.equal(readIndicatorDialogue(q,false),null,q);
  const r=ask(q);
  assert(!r.target&&!r.action&&r.steps.length===1,q);
  const s=r.steps[0];assert.equal(s.kind,'technical',q);
  assert.deepEqual(s.keys,[/macd/i.test(q)?'macd':'bb'],q);
  const number=q.match(/\d+/);
  assert.deepEqual(s.periods,number?{bb:Number(number[0])}:{},q);
  assert.deepEqual(ask('tekrar hesapla',{previous:s}).steps,[s],q);
}
const bb=ask('BB 20 değeri kaç?').steps[0],mac=ask('Show MACD').steps[0];
for(const q of ['“Bollinger 20 çiz”','“BB 20 kapat”','"Bollinger çiz"',"'Bollinger çiz'",'BB 20 çiz?',
 'Bollinger 20 çiz?', 'BB 20 kapat?', 'BB20 aç?', '«MACD oku»', '“MACD değerini göster”','BB 20\nçiz',
 'BTC/USD MACD histogramı kaç?', 'Read Bollinger Bands 0','BB 201 değeri kaç?','MACD 50 değerini göster',
 'Bollinger -20 değerini göster','Bollinger 12.5 değerini göster','BB değerini gösterme','MACD sinyal çizgisi kaç ve FX çiz',
 'BB 20 aç ve MACD histogramı kaç?','Show MACD and buy','MACD histogramı kaç? BTC sat','Bollinger 20 çizme',
 'MACD değerini göster ve FVG kaldır','bunu çiz?', '“bunu çiz”','MACD nedir?','What is MACD?']){
 const got=ask(q,{previous:bb});assert(!got?.action&&!got?.steps,q+': '+JSON.stringify(got));
}
assert.equal(ask('Bollinger 20 çiz').steps[0].type,'BB');
assert.equal(ask('Bollinger 20 çizer misin?').steps[0].type,'BB');
assert.equal(ask('BB 20 kapat').steps[0].spec.enabled,false);
assert.equal(ask('bunu çiz',{previous:bb}).steps[0].type,'BB');
assert.equal(ask('bunu çiz',{previous:mac}).issue,'studyPlot');
assert.deepEqual(ask('Bollinger 20 çiz ve teknik özet ver').steps.map(s=>s.kind),['custom','technical']);
const bars=Array.from({length:100},(_,i)=>{
 const c=20+.01*i+Math.sin(i/3);
 return [172800+300*i,c,c+.5,c-.5,c];
});
const cfg={now:202800,cadence:300,scope:'fixture',phrase:(en,tr)=>tr,priceText:String,timeLabel:t=>t+' UTC'};
const report=(q,data=bars,o={})=>technicalReport(data,q,{...cfg,...o});
const [hi,mid,lo]=bandSeries(bars,{period:20,...cfg});
const b=report(bb);
assert(b.text.includes('Alt: '+lo.at(-1)+' · Orta: '+mid.at(-1)+' · Üst: '+hi.at(-1)));
assert(b.text.endsWith('202800 UTC'));
const m=report(mac),v=studyValues(bars);
const fmt=x=>String(Number(x.toPrecision(5)));
assert(m.text.includes('Çizgi: '+fmt(v.macd.at(-1))+' · Sinyal: '+fmt(v.signal.at(-1))));
assert(m.text.includes('Histogram: '+fmt(v.hist.at(-1))));
assert(m.text.endsWith('202800 UTC'));
assert.match(report(mac,bars,{phrase:en=>en}).text,/Line: .+Signal: .+\nHistogram: .+\nCandle closed: 202800 UTC/);
assert.match(report(bb,bars,{phrase:en=>en}).text,/Lower: .+Middle: .+Upper: .+\nCandle closed: 202800 UTC/);
for(const req of [bb,mac]){
 const open=[202800,100,110,88,109];
 assert.deepEqual(report(req,[...bars,open]),report(req));
 const gap=bars.slice();gap.splice(-16,1);
 assert(!report(req,gap).verified);
 assert.doesNotMatch(report(req,gap).text,/NaN|Infinity|Sinyal:|Alt:/);
}
assert.match(report(mac,bars.slice(0,33)).text,/34.*33/);
assert(report(mac,bars.slice(0,34)).verified);
const flat=report(bb,bars.map(([t])=>[t,22,23,21,22]));
assert(!flat.verified&&!flat.studies?.length);assert.match(flat.text,/tanımsız.*\nAlt: 22 · Orta: 22 · Üst: 22/);
const narrow=report(bb,bars,{priceText:()=> '20'});
assert(!narrow.text.includes('Alt: 20 · Orta: 20'));
console.log('Bollinger/MACD value requests: isolated grammar, no quoted edits, thresholds, bands, MACD components and UTC closing times passed.');
