import assert from 'node:assert/strict';
import {readFive} from '../src/adam-five.js';
import {technicalReport,studyValues,bandSeries,closedTail,streakEvidence} from '../src/adam-technical.js';

const sample=Array.from({length:91},(_,i)=>[60*(i+1),100+i,102+i,99+i,101+i]);
const options={cadence:60,now:60*91+1,phrase:(_,tr)=>tr,scope:'DEMO · 1 dk',timeLabel:String,priceText:String};
const data=closedTail(sample,60,options.now);
assert.equal(data.length,90);
assert.deepEqual(closedTail([...sample.slice(0,20),...sample.slice(21)],60,options.now),data.slice(21));
const invalid=sample.map(b=>b.slice());
invalid[86][4]=0;
assert.deepEqual(closedTail(invalid,60,options.now),data.slice(87));
assert.deepEqual(closedTail(sample,60,0),[]);
const v=studyValues(data);
assert.equal(v.rsi[13],null);assert.equal(v.rsi[14],100);
assert.equal(v.atr.at(-1),3);assert.equal(v.hist[32],null);
assert.ok(Math.abs(v.macd.at(-1)-7)<1e-7);
assert.ok(Math.abs(v.hist.at(-1))<1e-7);
assert.equal(studyValues(data.map(b=>[b[0],10,10,10,10])).rsi.at(-1),50);
assert.equal(studyValues(data.map((b,i)=>[b[0],101-i,102-i,99-i,100-i])).rsi.at(-1),0);
const [high,mid,low]=bandSeries(sample,{...options,period:2});
assert.deepEqual([high[1],mid[1],low[1]],[102.5,101.5,100.5]);
assert.equal(high.at(-1),null);
assert.equal(bandSeries(invalid,{...options,period:4})[0].at(-2),null);
const tech=readFive('Teknik özet ver').steps[0];
const report=technicalReport(sample,tech,options);
assert.equal(report.studies.length,5);
assert.deepEqual(report.studies.map(s=>s.points.length),[41,60,57,60,60]);
assert.ok(report.studies.every(s=>s.until===5460));
assert.ok(!technicalReport(sample.slice(-5),tech,options).verified);
sample.at(-1)[4]=654321;
assert.deepEqual(technicalReport(sample,tech,options),report);
const read=s=>readFive(s)?.steps;
assert.deepEqual(read('RSI 9, MACD ve ATR 21 ne söylüyor?')[0],
  {kind:'technical',keys:['rsi','macd','atr'],periods:{rsi:9,atr:21}});
assert.equal(read('hangi göstergeler açık?')[0].kind,'inventory');
assert.equal(read('Bollinger bantlarını çiz')[0].type,'BB');
assert.equal(readFive('Bollinger 201 aç').issue,'period');
assert.equal(read('Bollinger 20 kapat')[0].spec.enabled,false);
assert.deepEqual(read('FVG ve Fibonacci aç, likiditeyi kapat ve teknik özet ver')[0].layers,[
  {id:'fvg',enabled:true},{id:'fib',enabled:true},{id:'liquidity',enabled:false}
]);
assert.equal(read('EMA 9 ve 21 kur, FVG aç ve bunu test et').at(-1).kind,'testAverage');
assert.equal(read('FVG kurup Fibonacci aç ve likidite kapat')[0].layers.length,3);
assert.equal(readFive('bunu kaldır',{canUndo:true}).action.kind,'undo');
assert.equal(readFive('bunu kaldır'),null);
for(const s of ['FVG aç ve alarm kur','FVG ekle sonra satış emri gönder','EMA 9 kur ve EMA 21 kur',
  'Bollinger 20 kur ve bunu test et','FVG aç ve FVG kapat','FVG aç ve MEÇHUL kapat','FVG aç ve Fibonacci kapatma',
  'BTC aç ve takip listesine ekle','Bollinger 20 açma','MACD çizme','Bollinger -12 kur','EMA 9 kurup emir gönder',
  'FVG aç, pozisyon kapat','Bollinger 20 kur ve uyarı ekle','Bollinger aç sonra javascript çalıştır']){
  const cmd=readFive(s);
  assert.ok(!cmd?.steps&&!cmd?.action,s);
}
const target={kind:'period',interval:'5',instrument:{name:'BTC/USD'}};
const resolved=readFive('BTC 5 dk aç, FVG aç, Fibonacci kapat ve teknik özet ver',{resolveMarket:()=>target});
assert.deepEqual(resolved.target,target);
assert.equal(resolved.steps.at(-1).kind,'technical');
const streak=read('3 kırmızı mumdan sonra ne sıklıkla yeşil kapanır?')[0];
assert.deepEqual(streak,read('3 red candles then green')[0]);
assert.deepEqual(streakEvidence([-1,-1,-1,-1,1,-1,-1,-1,0].map(i=>[0,10,11,9,10+i]),streak),{matches:3,hits:1,flat:1});
assert.equal(readFive('tersini hesapla',{previous:streak}).steps[0].after,-1);
assert.equal(readFive('peki 5 mum',{previous:streak}).steps[0].length,5);
assert.equal(readFive('tersini hesapla'),null);
console.log('ADAM 5 · closed studies, grouped requests, scope, streaks and safeguards passed.');
const animated=readFive('Bollinger 20 kur ve işlem önerisi ver ve grafikte çiz');
assert.deepEqual(animated?.steps,[{kind:'custom',type:'BB',periods:[20]},{kind:'levels',plot:true}]);
const animatedShow=readFive('Bollinger 20 kur ve giriş TP SL göster ve grafiğe işaretle');
assert.deepEqual(animatedShow?.steps.at(-1),{kind:'levels',plot:true});
assert.notEqual(readFive('Bollinger 20 kur ve giriş TP SL göster ve grafiğe çizme')?.steps?.at(-1)?.plot,true);
