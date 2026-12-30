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

const stochastic={kind:'technical',keys:['stoch'],periods:{}};
for(const s of ['Stokastik kaç?', 'Stokastik çiz','Stochastic Oscillator','Stokastik osilatörü aç',
 'Stokastiği göster', 'Show stochastic','Stoch grafiğini göster','Stokastik değerini söyle',
 'ADAM stokastik çizer misin?','Stokastik ne diyor?','Stokastik grafikte göster']){
  assert.deepEqual(read(s),[stochastic],s);
}
for(const s of ['Stoch 14 göster','Stokastik14 oku','14 periyotluk stokastik çiz','Draw stochastic 14'])
  assert.deepEqual(read(s),[{...stochastic,periods:{stoch:14}}],s);
assert.deepEqual(read('RSI ve Stokastik oku')[0].keys,['rsi','stoch']);
assert.deepEqual(read('Stochastic 10 and RSI 14')[0].periods,{stoch:10,rsi:14});
assert.deepEqual(read('Stoch 8 ve Bollinger 20 oku')[0].keys,['stoch','bb']);
for(const s of ['Stokastik 1','Stoch 201 çiz','Stochastic 0'])assert.equal(readFive(s)?.issue,'period',s);
for(const s of ['Stokastik RSI','Stochastic RSI 14','StochRSI çiz','Stokastik 14 3 3','Stoch 3.5','Stoch -4',
 'FVG aç ve Stokastik RSI çiz','Stokastik 14 çizme','Stokastik çiz me','Stokastik 10 ve Stokastik 8 çiz',
 'Stoch ekle sonra pozisyon aç','Stokastik 14/7','Stoch 14.5 hesapla','“Stokastik çiz”','Stokastik nedir?',
 'Stoch 14 ve 21 çiz','Stokastik aç ve alarm kur','Stokastik değil RSI çiz','Stokastik RSI ve ATR oku',
 'FVG aç ve Stokastik 1 çiz','Stokastik 14:3:3 çiz','Stoch 14+7','Stoch 14 ve EMA 20 kur']){
  assert.ok(!read(s)&&!readFive(s)?.action,s);
}
assert.deepEqual(readFive('tekrar hesapla',{previous:stochastic})?.steps,[stochastic]);
const st=(rows,q=stochastic)=>technicalReport(rows,q,options);
const rise=st(sample);
assert.equal(rise.studies.length,1);
assert.match(rise.text,/%K 93\.75.*%D 93\.75/);
assert.match(rise.details,/20.*80/);
assert.doesNotMatch(rise.text,/BUY|SELL|LONG|SHORT|\bTP\b|\bSL\b/);
const [curve]=rise.studies;
assert.equal(curve.until,5460);
assert.equal(curve.points.length,60);assert.equal(curve.companion.length,60);
assert.ok([...curve.points,...curve.companion].every(x=>x===93.75));
assert.deepEqual(st(data),rise,'forming candle excluded');
assert.equal(st(data.slice(0,17)).verified,undefined);
assert.match(st(data.slice(0,17)).text,/18/);
assert.deepEqual(st(data.slice(0,18)).studies,[],'one valid pair, not a line');
assert.equal(st(data.slice(0,19)).studies[0].points.length,2);
assert.ok(!st([...data.slice(0,71),...data.slice(73)]).verified);
assert.ok(!st(invalid).verified);
const flat=data.map(b=>[b[0],10,10,10,10]);
assert.ok(!st(flat).verified);assert.match(st(flat).text,/aralığ/);
const reset=[...data.slice(0,45),...flat.slice(45,75),...data.slice(75)];
const afterFlat=st(reset).studies[0];
assert.equal(afterFlat.points.length,11);assert.equal(afterFlat.companion.length,11);
assert.equal(afterFlat.until,5460);
assert.ok(!st(reset.slice(0,79)).verified,'no interpolation across a flat window');
const askPair=read('RSI ve Stokastik oku')[0];
assert.match(st(flat,askPair).text,/RSI 14.*\n.*Stoch/);
assert.equal(st(data,askPair).studies.length,2);
const known=[10,25,15,20,0,20,40,100].map((c,i)=>[(i+1)*60,55,105,5,c+5]);
const knownLine=st(known,read('Stoch 2')[0]).studies[0];
// Final three raw values 20,40,100. %D uses the last 3 *smoothed* %K values.
assert.ok(Math.abs(knownLine.points.at(-1)-160/3)<1e-9);
assert.ok(Math.abs(knownLine.companion.at(-1)-260/9)<1e-9);
const dense=Array.from({length:225},(_,i)=>[(i+1)*60,15,25,5,i%2?25:5]);
const longStudy=technicalReport(dense,read('Stoch 200')[0],{...options,now:230*60,phrase:en=>en});
assert.equal(longStudy.studies[0].points.length,22);
assert.match(longStudy.text,/200/);
assert.match(longStudy.details,/closed candles/);
console.log('Stochastic · paired and time-aligned %K/%D, warm-up, flat ranges, gaps and chat guards passed.');

// Strict side switch between consecutive closed pairs; a tie isn't a cross.
const cross=values=>st(values.map((v,i)=>[(i+1)*60,55,105,5,v+5]),read('Stokastik 2 kesişim var mı?')[0]);
assert.match(cross([50,90,90,90,10,10,100,100]).text,/üstüne geçti/);
assert.match(cross([50,10,10,10,90,90,0,0]).text,/altına geçti/);
assert.match(cross([50,50,50,50,50,50,50,50]).text,/kesişim yok/);
assert.match(st(data.slice(0,18)).text,/kesişim.*belirlenemedi/);
assert.deepEqual(read('Stochastic crossover'),[stochastic]);
assert.equal(readFive('StochRSI çiz')?.issue,'stochRsi');
assert.equal(readFive('Stokastik RSI çiz')?.issue,'stochRsi');

// DMI: three aligned measurements, never a direction inferred from ADX alone.
const dm={kind:'technical',keys:['dmi'],periods:{}};
for(const text of ['ADX kaç?', 'DMI oku','ADX/DMI çiz','ADX ve DMI göster','DMI ve ADX oku',
  'Trend gücü ne?', 'Trendin gücünü göster','Trend ne kadar güçlü?', 'Show ADX', 'Draw DMI',
  'Yönlü hareket endeksi çiz','ADX grafiğini göster','ADAM ADX çizer misin?','ADX yükseliyor mu?'])
  assert.deepEqual(read(text),[dm],text);
for(const text of ['ADX 14','ADX14 çiz', 'DMI 14 oku','14 periyotluk ADX çiz','Draw ADX 14','DMI/ADX 14 göster'])
  assert.deepEqual(read(text),[{...dm,periods:{dmi:14}}],text);
assert.deepEqual(read('ADX 5 ve RSI 9 oku')[0],{kind:'technical',keys:['dmi','rsi'],periods:{dmi:5,rsi:9}});
assert.deepEqual(read('Stokastik ve DMI oku')[0].keys,['stoch','dmi']);
assert.deepEqual(readFive('tekrar hesapla',{previous:dm})?.steps,[dm]);
for(const text of ['ADX 1', 'DMI 201 çiz', 'ADX 0 oku'])assert.equal(readFive(text)?.issue,'period',text);
for(const text of ['ADX çizme','DMI çiz me','“ADX çiz”','ADX 3.5','DMI -4','ADX 5/8 çiz','ADX 2.4 çiz','DMI +2',
 'ADX 14 ve ADX 7 oku','DMI 4 ve ADX 18','DMI 14 çiz sonra pozisyon aç','FVG aç ve ADX çiz','ADX alarm kur',
 'ADX nedir?', 'ADXR oku', 'ADX RSI çizme','ADX 14 hesapla ve emir aç','Trend gücünü gösterme','ADX 2 ve 9',
 'DMI ve Stokastik RSI','ADX 14:3:3','ADX yerine EMA aç','ADX > 25 ise al']){
 const req=readFive(text);
 assert(!req?.steps&&!req?.action,text);
}
const dmi=(bars,q=dm,opts=options)=>technicalReport(bars,q,opts);
assert(!dmi(data.slice(0,27)).verified);
assert.match(dmi(data.slice(0,27)).text,/28.*27/);
assert.deepEqual(dmi(data.slice(0,28)).studies,[],'only one ADX point');
assert.equal(dmi(data.slice(0,29)).studies[0].points.length,2);
assert(!dmi(flat).verified);
assert(!dmi(dense.slice(0,90)).verified,'no directional movement even when close varies');
assert(!dmi(invalid).verified);
assert(!dmi([...data.slice(0,61),...data.slice(68)]).verified,'cannot bridge missing closes');
assert.deepEqual(dmi(sample),dmi(data),'ignore malformed still-open candle');
assert.deepEqual(dmi(data,tech),report,'do not alter the default five');
const ascent=dmi(data),descent=dmi(data.map(([t,o,h,l,c])=>[t,300-o,300-l,300-h,300-c]));
const upD=ascent.studies[0],dnD=descent.studies[0];
assert.equal(upD.until,5460);
assert.deepEqual(upD.points,dnD.points);
assert.deepEqual(upD.plusDI,dnD.minusDI);
assert.deepEqual(upD.minusDI,dnD.plusDI);
assert(upD.points.length===60&&upD.points.every(x=>Math.abs(x-100)<1e-9));
assert(upD.plusDI.every(x=>Math.abs(x-100/3)<1e-9)&&upD.minusDI.every(x=>x===0));
assert.match(ascent.text,/\+DI 33.33.*-DI 0.00/);
assert.match(descent.text,/\+DI 0.00.*-DI 33.33/);
assert.match(ascent.details,/Wilder/);
const movement=[[100,102,98,100],[106,108,105,107],[104,105,102,103],[100,101,99,100],[100,103,97,99]]
  .map((r,i)=>[(i+1)*60,...r]);
const small=read('DMI 2')[0],measured=dmi(movement,small);
const almost=(x,y)=>assert(Math.abs(x-y)<1e-9,x+' != '+y);
// TR: 8,5,4,6 (gaps included); final outside bar has equal high and low moves.
const lines=measured.studies[0];
almost(lines.points[0],80/3);almost(lines.plusDI[0],200/7);almost(lines.minusDI[0],300/7);
almost(lines.points[1],70/3);almost(lines.plusDI[1],40/3);almost(lines.minusDI[1],20);
assert.match(measured.text,/azaldı/);
assert.match(dmi(movement,small,{...options,phrase:en=>en}).text,/weakened/);
assert.equal(dmi(data.slice(0,50)).studies[0].points.at(-1),upD.points[19]);
const longInput=Array.from({length:420},(_,i)=>[60*(i+1),100+i,102+i,99+i,101+i]);
assert.equal(dmi(longInput,read('DMI 200')[0],{...options,now:421*60}).studies[0].points.length,21);
const noDm=dmi(dense.slice(0,90),read('RSI ve ADX oku')[0]);
assert.equal(noDm.studies.length,1);assert.match(noDm.text,/Eksik veri.*ADX/);
console.log('Wilder DMI: true range gaps, outside ties, warm-up, strict intent, immutable 3-line history and chart ownership.');
