import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {resolveChartQuestion} from '../src/market-search.js';
import {readAdamExplicitChartPeriod} from '../src/adam-explicit-chart-period.js';
import {readMarketTask,historyIntent,historicEvidence,historicReport} from '../src/adam-market-requests.js';
import {matchesCatalog} from '../src/chart-indicator-toolbar.js';
const markets=['BTC/USD','USD/JPY','EUR/USD','XAU/USD','XAU/EUR','COPPERUSDT','XCU/USD'].map(name=>({
  name,code:name.replace('/',''),aliases:name.startsWith('XAU')?['altın','gold']:[]
}));
const resolve=input=>resolveChartQuestion(input,markets);
const options={resolve,scope:{symbol:'XAU/USD',interval:'5'},shortcut:q=>q==='btc ac'?{instrument:markets[0]}:null,
  period:input=>readAdamExplicitChartPeriod(input,{liveIntervals:['5','15','60','240']})};
const task=input=>readMarketTask(input,options);
for(const q of ['Bana EUR/USD için işlem önerisi sun','Lütfen EUR USD işlem senaryosu ver','EURUSD trade scenario','EUR/USD 1 saat için işlem planı çiz'])
  assert.equal(task(q).target.instrument.name,'EUR/USD',q);
assert.equal(task('EUR/USD 1 saat için işlem planı çiz').target.interval,'60');
assert.equal(task('EUR/USD 5 dk için işlem senaryosu ver ve grafikte çiz').steps[0].plot,true);
assert.equal(task('BTC için işlem önerisi sun').target.instrument.name,'BTC/USD');
assert.equal(task('XAU/USD için işlem senaryosu ver').target,null);
assert.equal(task('EUR/USD 15 dk işlem önerisi').issue,'scenarioPeriod');
assert.equal(task('EUR/USD 5 dk 1 saat işlem önerisi').issue,'interval');
for(const q of ['BTC ve EUR/USD için işlem önerisi','XAU/USD ve EUR/USD için işlem senaryosu ver','ZZZZUSD işlem önerisi ver',
  'XAUUSD ve ZZZZ/USD trade scenario','ZZZZ için işlem planı çiz','ZZZZ USD işlem önerisi','XAU/USD işlem önerisi ver ama grafiği değiştirme'])
  assert.ok(task(q).issue&&!task(q).steps,q);
for(const q of ['XAU/USD emir gönder','alarm kur','dünkü tepeyi çizme','XAU/USD işlem senaryosu ile pozisyon aç','dünkü en yüksek fiyatı kaç kere aştı'])
  assert.ok(!task(q)?.steps,q);
assert.equal(resolve('Bana EUR/USD için işlem planı').instrument.name,'EUR/USD');
assert.equal(resolve('yeni USD/JPY grafiği').instrument.name,'USD/JPY');
assert.equal(resolve('ABC/USDT').unknown,true);
assert.equal(resolve('SMA/EMA').unknown,undefined);
assert.equal(resolve('BTC/USD ve ZZZZUSD').unknown,true);
const start=Date.parse('2026-12-07T00:00:00Z')/1000;
const bars=Array.from({length:24*9+1},(_,i)=>[start+i*3600,20,21,19,20]);
bars[70][2]=25;bars[71][3]=16;bars[200][2]=23;bars[201][3]=18;
const d=task('Dünün tepe ve dibini çiz').steps[0],w=task('Geçen haftanın aralığı ne?').steps[0];
assert.equal(d.plot,true);assert.equal(w.plot,false);
assert.equal(historyIntent('Dünün ve geçen haftanın tepelerini çiz').issue,'window');
assert.equal(task('PDH çiz').steps[0].side,'high');
assert.equal(task('PWL çiz').steps[0].side,'low');
assert.equal(task('BTC/USD için dünkü en düşük seviye').target.instrument.name,'BTC/USD');
assert.deepEqual(historicEvidence(bars,60,d).levels.map(x=>[x.name,x.price]),[['PDH',23],['PDL',18]]);
assert.deepEqual(historicEvidence(bars,60,w).levels.map(x=>[x.name,x.price]),[['PWH',25],['PWL',16]]);
assert.equal(historicEvidence(bars.filter((_,i)=>i!==71),60,w),null);
const optionsTr={symbol:'DEMO',interval:60,source:'test',request:d,phrase:(_,tr)=>tr,priceText:String};
assert.match(historicReport(historicEvidence(bars,60,d),optionsTr).text,/PDH · Tepe 23\nPDL · Dip 18/);
bars[201][4]=35;
assert.equal(historicEvidence(bars,60,d),null);
assert.match(historicReport(null,optionsTr).text,/eksik/);
for(const [id,label,group,term] of [['ob','Emir bloğu','structure','order block'],['sma20','SMA 20','trend','SMA20'],
  ['liquidity','Liquidity','structure','likidite'],['channelWatch','Kanallar','trend','çatı'],['fvg','FVG','all','fair value gap']]){
  assert.equal(matchesCatalog(id,label,group,term),true,term);
  assert.equal(matchesCatalog(id,label,'other',term),false);
}
assert.equal(matchesCatalog('fib','Fibonacci','trend','fib'),false);
// Run both display languages against the terminal's complete catalog.
const terminal=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const from=terminal.indexOf('const layerNames ='),to=terminal.indexOf('const lessonKeys =',from);
assert.ok(from>=0&&to>from);
const catalog=Object.entries(new Function(terminal.slice(from,to)+';return layerNames;')());
assert.equal(catalog.length,19);
for(const lang of [0,1]){
  const find=(q,category='all')=>catalog.filter(([id,names])=>matchesCatalog(id,names[lang],category,q)).map(([id])=>id);
  for(const q of ['EMA','ema 20','ema50','BB','Bollinger','!!!','?','🔥','2','SMA 2','SMA200','SMA 20 / EMA']){
    assert.deepEqual(find(q),[],q);
  }
  for(const [q,hits] of [
    ['SMA',['sma20','sma50']],['sma 20',['sma20']],['SMA50',['sma50']],['20',['sma20']],
    ['SL',['levels']],['SL/TP',['levels']],['BOS',['breaks']],['CHoCH',['breaks']],
    ['FVG',['fvg','gapLife']],['FVG durumu',['gapLife']],['OB',['ob']],['MSS',['mss']],
    ['SMT',['smt']],['ny',['sessions','prior']],['EQH / EQL',['liquidity']],
    ['ote',['ote']],['fibo',['fib']],['temas',['density']],['çatı',['channelWatch']],
    ['orderblock',['ob']],['adil değer boşluğu',['fvg']],['fair value gap',['fvg','gapLife']]
  ])assert.deepEqual(find(q),hits,q);
  assert.equal(find('   ').length,19);
  assert.deepEqual(find('SMA','structure'),[]);
  assert.deepEqual(find('BOS','structure'),['breaks']);
  assert.deepEqual(find('','trend'),['channelWatch','sma20','sma50']);
}
console.log('Named scenario scope, historical UTC levels, incomplete data, Turkish and English indicator filters passed.');
