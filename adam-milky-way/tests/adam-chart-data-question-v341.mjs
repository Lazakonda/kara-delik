import {describeMarketReadiness} from '../src/market-readiness.js';
import assert from 'node:assert/strict';
import {isAdamChartDataQuestion,adamChartDataRows,isAdamLiveQuoteQuestion,adamLiveQuoteRows,isAdamChartIdentityQuestion,adamChartIdentityText,readAdamDataTimingQuestion,adamDataTimingRows} from '../src/adam-chart-data-question.js';
import {adamPreviousUtcRanges as ranges} from '../src/adam-chart-data-question.js';
const tr=(_,label)=>label;
for(const question of [
  'Bu grafik canlı mı?', 'GRAFİK VERİSİ NEREDEN GELİYOR?', 'Bu mum verisi ne kadar güncel?',
  'Son mum ne zaman kapandı?', 'is this chart live?',
])assert(isAdamChartDataQuestion(question),question);
for(const message of [
  'Grafik', 'canlı al', 'Grafik canlı mı? XAUUSD al', 'SMA ne demek?',
  'XAUUSD grafik veri kaynağı', 'Grafik veri kaynağı ve bana SL ver',
])assert(!isAdamChartDataQuestion(message),message);
for(const q of ['Şu an fiyat kaç?', 'Canlı fiyat nedir?', 'Fiyat kaç?', 'Anlık fiyatı göster', 'suanki fiyat ne kadar', 'What is the current price?'])
 assert(isAdamLiveQuoteQuestion(q),q);
for(const q of ['Son kapanış kaç?', 'Yarın fiyat kaç olur?', 'Şu an fiyat kaç ve al', 'Altın şu an kaç?', 'Canlı fiyat alarmı kur', 'Fiyat kaçtı?'])
 assert(!isAdamLiveQuoteQuestion(q),q);
assert.deepEqual(adamLiveQuoteRows({symbol:'XAU/USD',feed:'biquote',quote:{price:123,timestamp:600000}},tr,String,String),
 ['XAU/USD · biquote','Son canlı orta fiyat: 123 · Kotasyon zamanı: 600']);
assert.deepEqual(adamLiveQuoteRows({symbol:'XAU/USD',feed:'Kraken',quote:null},tr,String,String),
 ['XAU/USD · Kraken','Bu grafik için doğrulanmış canlı kotasyon yok. Mum kapanışını canlı fiyat olarak kullanmıyorum.']);
for(const q of ['Hangi paritedeyiz?', 'Şu an hangi zaman dilimindeyiz?', 'Grafik kaç dakikalık?', 'Bu hangi grafik?', 'Which symbol is open?'])
 assert(isAdamChartIdentityQuestion(q),q);
for(const q of ['EUR/USD aç', '5 dk yap', 'Hangi grafiği açalım?', 'Hangi paritedeyiz, BTC aç', 'Hangi zaman diliminde alayım?', 'Bu grafik canlı mı?'])
 assert(!isAdamChartIdentityQuestion(q),q);
assert.equal(adamChartIdentityText({kind:'chart',symbol:'XAU/USD',interval:'240',feed:'CSV',replay:true},tr),
 'Açık grafik: XAU/USD · 4 sa · Yerel CSV · Mum tekrarı');
assert.match(adamChartIdentityText({kind:'unavailable'},tr),/doğrulayamıyorum/);
assert.match(adamChartIdentityText({kind:'paired'},tr),/iki grafik açık/);
for(const [q,kind] of [['Bu grafik gecikmeli mi?','delay'],['Veri kaç dakika gecikiyor?','delay'],
 ['When was the last data received?','received'],['Son veri ne zaman geldi?','received'],['Canlı kotasyon ne zaman geldi?','received'],['When did the quote arrive?','received']])
 assert.equal(readAdamDataTimingQuestion(q),kind,q);
for(const q of ['Şu an fiyat kaç?', 'Grafik canlı mı?', 'Grafik gecikmeli mi ve BTC aç', 'Canlı kotasyon ne zaman geldi ve al', 'Veriyi yenile'])
 assert.equal(readAdamDataTimingQuestion(q),null,q);
const timing=describeMarketReadiness({symbol:'BTC/USD',source:'biquote',view:'bars',state:'ready',
 interval:5,lastOpen:300,fetchedAt:606,now:610},tr,{timeLabel:String});
const details=adamDataTimingRows({symbol:'BTC/USD',interval:'5',readiness:timing,quoteTime:608,checkedAt:'610'},tr,String).join(' ');
assert.match(details,/Son mum kapanışı: 600.*Verinin alındığı saat: 606.*canlı kotasyon: 608.*Kontrol: 610/);
assert.match(details,/Sağlayıcı gecikmesi ölçülmedi/);
const receipt={symbol:'BTC/USD',interval:'5',readiness:timing,quoteTime:608,quoteReceivedAt:609,checkedTime:610,checkedAt:'610'};
const stamped=adamDataTimingRows(receipt,tr,String).join(' ');
assert.match(stamped,/kapanışı: 600.*alındığı saat: 606.*canlı kotasyon: 608.*sağlayıcının fiyat olay saati.*geliş saati: 609.*Kontrol: 610/);
assert.doesNotMatch(stamped,/gecikme: [0-9]/);
for(const patch of [{quoteReceivedAt:null},{quoteReceivedAt:611},{quoteTime:null},{checkedTime:null}]){
  assert.doesNotMatch(adamDataTimingRows({...receipt,...patch},tr,String).join(' '),/kotasyonun tarayıcıya geliş saati/);
}
const gap=adamDataTimingRows({...receipt,closedWindowGap:true},tr,String).join(' ');
assert.match(gap,/dizisinde boşluk var.*Sebebi doğrulanmadı.*kapalı olduğunu göstermez/);
assert.match(gap,/canlı kotasyon: 608/);

const offline=describeMarketReadiness({source:'biquote',view:'bars',interval:5,lastOpen:300,now:2000,online:false},tr,{timeLabel:String});
assert.match(adamDataTimingRows({symbol:'BTC/USD',interval:'5',readiness:offline,quoteTime:null},tr,String).join(' '),/Çevrimdışı.*doğrulanmış canlı kotasyon yok/);
const base={symbol:'XAU/USD',interval:'5',readiness:{
  visible:true,kind:'latest',headline:'Eldeki son kapanmış mumlar',
  detail:'biquote · Son mum kapanışı: 2026-12-18 05:15:00 UTC',lastClosed:12345}};
assert.match(adamChartDataRows(base,tr).join(' '),/canlı fiyat kotasyonu değildir/);
assert.match(adamChartDataRows({...base,streaming:true},tr).join(' '),/Ayrı bir canlı kotasyon var/);
for(const kind of ['closed','stale','offline','archive','history','replay','paused','refreshing']){
  const rows=adamChartDataRows({...base,streaming:true,readiness:{...base.readiness,kind,headline:kind}},tr);
  assert(rows.includes(kind));
  assert(!rows.join(' ').includes('Ayrı bir canlı kotasyon var'));
}
assert.match(adamChartDataRows({...base,readiness:{visible:false}},tr).join(' '),/mum grafiği aç/);
const loading=adamChartDataRows({...base,readiness:{visible:true,kind:'loading',headline:'Yükleniyor',lastClosed:null}},tr).join(' ');
assert.doesNotMatch(loading,/biquote|kotasyon|UTC/);
console.log('ADAM chart data draft: narrow intent, real readiness rows, no false live status.');
const t=s=>Date.parse(s+'T00:00:00Z')/1000;
const start=t('2026-12-07'),current=t('2026-12-16');
const bars=Array.from({length:(current-start)/3600+13},(_,i)=>[start+i*3600,100,110,90,100]);
const w=(t('2026-12-08')-start)/3600,d=(t('2026-12-15')-start)/3600+8;
bars[w][2]=140;bars[w][3]=80;bars[d][2]=150;bars[d][3]=70;
const r=ranges(bars,60),missing=bars.filter((_,i)=>i!==d);
const duplicate=bars.slice();duplicate.splice(d,0,bars[d]);
const bad=bars.map(b=>[...b]);bad[d][2]=NaN;
const replay=bars.filter(b=>b[0]<=t('2026-12-14')+12*3600);
const tests=[
['day range',r.day?.start===t('2026-12-15')&&r.day.high===150&&r.day.low===70],
['week range',r.week?.start===t('2026-12-07')&&r.week.high===140&&r.week.low===80],
['missing candle',ranges(missing,60).day===null&&ranges(missing,60).week?.high===140],
['duplicate candle',ranges(duplicate,60).day===null],
['invalid price',ranges(bad,60).day===null],
['replay cutoff',ranges(replay,60).day?.start===t('2026-12-13')&&ranges(replay,60).day?.high===110],
['missing week',ranges(bars.slice(d),60).week===null],
['unsupported step',ranges(bars,7).day===null&&ranges([],60).week===null]
];
for(const [name,ok] of tests) assert.ok(ok,name);
