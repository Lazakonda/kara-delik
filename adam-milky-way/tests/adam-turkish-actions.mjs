import {readAdamExplicitChartPeriod} from '../src/adam-explicit-chart-period.js';
import assert from 'node:assert/strict';
import {correctChartText,interpretDialogue} from '../src/adam-dialogue.js';
import {isAdamClosedCandleReading} from '../src/adam-closed-candle-reading.js';
import {isAdamChartDataQuestion} from '../src/adam-chart-data-question.js';
import {isAdamChannelSummary} from '../src/adam-channel-summary.js';
import {isAdamEntryDiagnosis} from '../src/adam-entry-diagnosis.js';
import {readFive} from '../src/adam-five.js';

for(const [patterns,reader] of [
  [['son kapanan mumu oku','son bitmiş mumu göster','son kapanmış mumun açılış yüksek düşük kapanış değerleri','bana son kapanms mumun OHLC nedir'],isAdamClosedCandleReading],
  [['mumların veri kaynağı nedir','mumlar güncel mi','son mum kapanış saati ne','bu grafiğin verisi nereden geliyor'],isAdamChartDataQuestion],
  [['çatıyı ve zemini anlat','kanal gecislerini açıkla'],isAdamChannelSummary],
  [['niye giriş sinyali yok','kurulum için neyi bekliyoruz'],isAdamEntryDiagnosis],
  [['hangi göstergeler devrede','grafikteki indikatörler hangileri'],x=>readFive(x)?.steps[0]?.kind==='inventory']
])for(const text of patterns)assert.equal(reader(correctChartText(text)),true,text);

for(const q of ['Son mumun fiyatlarını söyle','Son kapanmış mumun OHLC’sini göster','Show the OHLC of the last closed candle','Bana son kapanms mumun fiyatlarını göster lütfen'])
 assert.equal(isAdamClosedCandleReading(correctChartText(q)),true,q);
for(const q of ['Oluşan mumun fiyatlarını söyle','Son mumun fiyatlarını söyle ve alarm kur','Son kapanmış mumun OHLC’sini gösterme'])
 assert.equal(isAdamClosedCandleReading(correctChartText(q)),false,q);

const resolve=part=>part.toLowerCase().startsWith('eur/usd')?{kind:'resolved',instrument:{name:'EUR/USD'},interval:'5'}:null;
const interpret=text=>interpretDialogue(text,{},resolve);
for(const [text,want] of [
  ['EUR/USD 5 dk aç, son FVG’yi bul',{kind:'chartStudy',study:'fvg',breakFilter:null,draw:false}],
  ['EUR/USD 5 dk aç ve grafikte FVG czi',{kind:'chartStudy',study:'fvg',breakFilter:null,draw:true}],
  ['EUR/USD 5 dk açıp CHOHC çiz',{kind:'chartStudy',study:'breaks',breakFilter:'CHoCH',draw:true}],
  ['EUR/USD 5 dk aç ve kırılmı değil FVG çiz',null],
  ['EUR/USD 5 dk aç ve kırlım işaretle',{kind:'chartStudy',study:'breaks',breakFilter:null,draw:true}],
  ['EUR/USD 5 dk aç ve son kapanan mumu oku',{kind:'closedCandle'}],
  ['EUR/USD 5 dk aç, ardından son kapanan mumu okur musun',{kind:'closedCandle'}],
  ['EUR/USD 5 dk aç, FVG ve BOS nerede',null],
  ['EUR/USD 5 dk aç, FVG çizme',null],
  ['EUR/USD 5 dk aç, alarm kur ve FVG çiz',null],
  ['EUR/USD 5 dk aç ve FVG çiz ve emir gönder',null],
  ['EUR/USD 5 dk açıp benim çizgilerimi sil',null],
]){
  const plan=interpret(text);
  assert.deepEqual(plan?.steps?.at(-1)??null,want,text);
  if(want)assert.equal(plan.target?.instrument.name,'EUR/USD',text);
}
for(const raw of ['FVG czi ama benim çizdiklerime dokunma','grefik açma','Çizgileri silme','alarmı kapat',
  'BTC-USD 5 dk aç','ATR 14 ve EMA 21','12,5 iken alarm kur','Pine kod yaz','EOS USD 1 sa aç','satış emri gonder']){
  assert.equal(correctChartText(raw),raw);
}
{
  assert.equal(interpret('grafkte FVG çizer misin').text,'grafikte fvg ciz');
  assert.equal(correctChartText('islemonerisi ver'),'islem onerisi ver');
  assert.equal(correctChartText('grafkte cizgleri kaldır'),'grafikte cizgileri kaldır');
}
console.log('Turkish phrases, safe typo correction, read-only aliases, and exact chart-to-study or closed-OHLC compound requests passed.');

const goldResolve=part=>readAdamExplicitChartPeriod(part,{liveIntervals:['5','240'],
 resolveSymbol:q=>q==='xau/usd ac'?{kind:'resolved',instrument:{name:'XAU/USD'}}:null});
const goldPlan={target:{kind:'period',interval:'240',instrument:{name:'XAU/USD'}},steps:[{kind:'closedCandle'}]};
for(const text of ['Altının 4 saatliğini aç, son mumun fiyatlarını söyle',
 'Open the 4-hour gold chart, then show the OHLC of the last closed candle']){
 assert.deepEqual(interpretDialogue(text,{},goldResolve),goldPlan,text);
 assert.equal(interpretDialogue(text,{},()=>null).issue,'market',text);
}
for(const text of ['Altının 3 saatliğini aç, son mumun fiyatlarını söyle',
 'Altının +4 saatliğini aç, son mumun fiyatlarını söyle',
 'Altının 4 saatliğini aç, oluşan mumun fiyatlarını söyle',
 'Altının 4 saatliğini aç, son mumun fiyatlarını gösterme',
 'Altının 4 saatliğini aç, son mumun fiyatlarını söyle ve alarm kur',
 'Open the 4-hour gold or silver chart, then show the OHLC of the last closed candle']){
 assert.equal(interpretDialogue(text,{},goldResolve).steps,undefined,text);
}
