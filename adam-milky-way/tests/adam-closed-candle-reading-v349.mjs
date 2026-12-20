import assert from 'node:assert/strict';
import {isAdamClosedCandleReading,readAdamClosedCandleIntent,readAdamCandleComparisonChoice,readAdamClosedCandle,formatAdamClosedCandle,compareAdamClosedCandles,formatAdamClosedCandleComparison,isAdamCandleStateQuestion,formatAdamCandleState} from '../src/adam-closed-candle-reading.js';
const phrase=(_,tr)=>tr;
for(const q of ['Son kapanmış mumu oku','Son mumun OHLC’si','Read the last closed candle'])assert(isAdamClosedCandleReading(q));
assert(!isAdamClosedCandleReading('Son kapanmış mumu oku ve al'));
for(const q of ['Son kapanan mum yeşil mi?','Son mum hangi renk?','Son kapanmış mum yukarı mı kapandı?','Was the last closed candle red?'])
 assert.equal(readAdamClosedCandleIntent(q),'direction',q);
for(const q of ['Son kapanış kaç?', 'Kapanış kaç?', 'Son kapanan mum kaçtan kapandı?', 'Son mumun kapanış fiyatı nedir?', 'What was the last candle close?', 'Son kapanis kactan oldu?'])
 assert.equal(readAdamClosedCandleIntent(q),'close',q);
for(const q of ['Şu an fiyat kaç?', 'Son fiyat kaç?', 'Canlı fiyat nedir?', 'Kapanış kaç olur?', 'Seans kapanışı kaç?', 'Son kapanış kaç ve al', 'EUR/USD son kapanış kaç?', 'Last price now?'])
 assert.equal(readAdamClosedCandleIntent(q),null,q);
for(const q of ['Son mum kırmızı mı kapanır?','Bir sonraki mum yeşil mi?','Son mum yeşil mi ve al','Fiyat trendi nedir?'])
 assert.equal(readAdamClosedCandleIntent(q),null,q);

for(const q of ['Son kapanan mumun hacmi kaç?','Kapanmış son mumun hacmi ne?','What was the volume of the last closed candle?'])
 assert.equal(readAdamClosedCandleIntent(q),'volume',q);
for(const q of ['Son kapanmış mumun hacmi kaç ve al','Açık mumun hacmi kaç?','Bir sonraki mumun hacmi ne?','EUR/USD son mumun hacmi kaç?'])
 assert.equal(readAdamClosedCandleIntent(q),null,q);

for(const [q,kind] of [
 ['Son kapanan mumun açılış fiyatı kaç?','open'],
 ['Son kapanan mumun en yüksek fiyatı kaç?','high'],
 ['Son kapanmış mumun en düşük fiyatı nedir?','low'],
 ['Son kapanan mumun en yüksek ve en düşük fiyatları kaç?','bounds'],
 ['What was the low of the last closed candle?','low'],
])assert.equal(readAdamClosedCandleIntent(q),kind,q);
for(const q of ['Son kapanan mumun en yüksek fiyatı kaç ve al','Açık mumun en yüksek fiyatı kaç?',
 'EUR/USD son kapanmış mumun açılışı kaç?','Bir sonraki mumun açılış fiyatı ne?'])
 assert.equal(readAdamClosedCandleIntent(q),null,q);

for(const [q,kind] of [
 ['Son kapanan mumun üst fitili kaç?','upper-wick'],
 ['Son kapanmış mumun üst ve alt fitili ne kadar?','both-wicks'],
 ['Son kapanmış mumun alt fitilinin boyu kaç?','lower-wick'],
 ['What was the lower wick length of the last closed candle?','lower-wick'],
 ['Bir sonraki mumun üst fitili kaç? ',null],
 ['Son kapanmış mumun alt fitili kaç ve al',null],
])assert.equal(readAdamClosedCandleIntent(q),kind,q);
for(const [q,kind] of [
 ['Son kapanan mumun gövdesi kaç?','single-body'],
 ['Son kapanmış mumun fitiller dahil tam aralığı ne kadar?','single-range'],
 ['What was the full range of the last closed candle including wicks?','single-range'],
 ['Last closed candle body size','single-body'],
 ['Last closed candle body including wicks',null],
 ['Son kapanan mumun gövdesi önceki mumdan daha büyük mü?','body'],
 ['Son kapanmış mumun gövdesi kaç ve al',null],
 ['EUR/USD son kapanan mumun gövdesi kaç?',null],
 ['Açık mumun aralığı kaç?',null],
 ['Bir sonraki mumun gövdesi ne kadar?',null],
])assert.equal(readAdamClosedCandleIntent(q),kind,q);
const tuple=[300,4,6,3,5], context={interval:5,verifiedClosedAt:600,now:600};
const candle=readAdamClosedCandle(tuple,context);
assert.deepEqual(candle,{openedAt:300,closedAt:600,open:4,high:6,low:3,close:5});
for(const [row,detail,label] of [
 [candle,'single-body','Gövde (mutlak açılış–kapanış farkı): 1'],
 [{...candle,open:5,close:4},'single-body','Gövde (mutlak açılış–kapanış farkı): 1'],
 [{...candle,close:4},'single-body','Gövde (mutlak açılış–kapanış farkı): 0'],
 [candle,'single-range','Tam aralık (en yüksek − en düşük): 3'],
])assert.deepEqual(formatAdamClosedCandle(row,{phrase,detail}),[label,'Mum kapanış zamanı: 600']);
assert.equal(formatAdamClosedCandle({...candle,high:Infinity},{phrase,detail:'single-range'}),null);
for(const [detail,label] of [['upper-wick','Üst fitil: 1'],['lower-wick','Alt fitil: 1'],['both-wicks','Üst fitil: 1 · Alt fitil: 1']]){
 const rows=formatAdamClosedCandle(candle,{phrase,detail});
 assert.deepEqual(rows,[label,'Fitil boyu fiyat farkıdır. Mum kapanış zamanı: 600']);
}
assert.equal(formatAdamClosedCandle({...candle,high:5,low:1},{phrase,detail:'both-wicks'})[0],'Üst fitil: 0 · Alt fitil: 3');
assert.equal(formatAdamClosedCandle({...candle,high:4},{phrase,detail:'upper-wick'}),null);
assert.equal(formatAdamClosedCandle(null,{phrase,detail:'lower-wick'}),null);

for(const [detail,label] of [['open','Açılış: 4'],['high','En yüksek: 6'],['low','En düşük: 3'],['bounds','En yüksek: 6 · En düşük: 3']]){
 assert.deepEqual(formatAdamClosedCandle(candle,{phrase,detail}),[
  label,'Mum kapanış zamanı: 600','Kapanmış mumdur; canlı kotasyon değildir.'
 ]);
}

assert.match(formatAdamClosedCandle(candle,{phrase,detail:'volume'}).join(' '),/doğrulanmış hacim değeri yok.*sıfır olduğu anlamına gelmez.*kapanış zamanı: 600/);
assert.equal(formatAdamClosedCandle(null,{phrase,detail:'volume'}),null);

assert.match(formatAdamClosedCandle(candle,{phrase}).join(' '),/Açılış: 4 · En yüksek: 6 · En düşük: 3 · Kapanış: 5/);
for(const [close,label] of [[5,/Yukarı.*yeşil/],[3,/Aşağı.*kırmızı/],[4,/Yatay.*eşit/]]){
 const rows=formatAdamClosedCandle({...candle,close},{phrase,detail:'direction'});
 assert.match(rows[0],label);
 assert.match(rows[1],new RegExp('Açılış: 4.*Kapanış: '+close));
 assert.match(rows[2],/trend veya canlı kotasyon değil/);
}
assert.deepEqual(formatAdamClosedCandle(candle,{phrase,detail:'close'}),[
 'Son kapanış: 5 · Mum kapanış zamanı: 600','Kapanmış mumdur; canlı kotasyon değildir.',
]);
assert.equal(formatAdamClosedCandle(null,{detail:'direction'}),null);
assert.equal(readAdamClosedCandle(tuple,{...context,now:599}),null);
assert.equal(readAdamClosedCandle(tuple,{...context,verifiedClosedAt:900}),null);
assert.equal(readAdamClosedCandle([300,4,4,3,5],context),null);
assert.equal(readAdamClosedCandle([300,4,6,5,5],context),null);
assert.equal(readAdamClosedCandle([300,4,6,3,NaN],context),null);
assert.equal(readAdamClosedCandle([300,-4,-2,-5,-3],context)?.low,-5);
console.log('Exact local OHLC: verified closed time, no future/open candle, valid high-low bounds.');

for(const [q,kind] of [
 ['Son kapanan mum önceki mumdan büyük mü?','measure'],
 ['Son mumun gövdesi önceki mumdan büyük mü?','body'],
 ['Son iki mumun aralığını karşılaştır','range'],
 ['Compare the body of the last two closed candles.','body'],
])assert.equal(readAdamClosedCandleIntent(q),kind,q);
for(const q of ['Son mumun gövdesi önceki mumdan büyük olursa al','Bir sonraki mum daha büyük mü?','Son iki mumun aralığını karşılaştır ve çiz'])
 assert.equal(readAdamClosedCandleIntent(q),null,q);
for(const q of ['Son kapanan mum önceki kapanışa göre boşluklu mu açıldı?',
 'Son kapanmış mumun önceki kapanışa göre açılış farkı ne kadar?',
 'Did the last closed candle open above the previous close?'])
 assert.equal(readAdamClosedCandleIntent(q),'opening-gap',q);
for(const q of ['Açık mum önceki kapanışa göre boşluklu mu açıldı?',
 'ETH/USD son kapanan mum önceki kapanışa göre boşluklu mu açıldı?',
 'Son kapanan mum önceki kapanışa göre boşluklu mu açıldı ve al'])
 assert.equal(readAdamClosedCandleIntent(q),null,q);
const comparisonContext={interval:5,verifiedClosedAt:900,now:900};
const prior=[300,4,10,1,5],last=[600,4,8,3,7];
const pair=compareAdamClosedCandles(last,prior,comparisonContext);
assert.match(formatAdamClosedCandleComparison(pair,{detail:'body',phrase}).join(' '),/mum: 3.*mum: 1.*daha büyük/);
assert.match(formatAdamClosedCandleComparison(pair,{detail:'range',phrase}).join(' '),/mum: 5.*mum: 9.*daha küçük/);
assert.equal(compareAdamClosedCandles(last,[120,...prior.slice(1)],comparisonContext),null);
assert.equal(compareAdamClosedCandles(last,[300,4,-1,1,5],comparisonContext),null);
assert.equal(compareAdamClosedCandles(last,prior,{...comparisonContext,now:899}),null);
assert.match(formatAdamClosedCandleComparison({current:pair.current,prior:pair.current},{detail:'range',phrase}).join(' '),/hassasiyette eşit/);

for(const [open,direction,amount] of [[4,'altında','−1'],[5,'aynı fiyattan','0'],[6,'üzerinde','+1']]){
 const sample=compareAdamClosedCandles([600,open,8,3,7],prior,comparisonContext);
 const rows=formatAdamClosedCandleComparison(sample,{detail:'opening-gap',phrase});
 assert(rows[0].includes(direction));
 assert.equal(rows[1],'Önceki kapanış: 5 · Son mumun açılışı: '+open);
 assert.equal(rows[2],'Açılış farkı: '+amount);
}
const tinyGap=compareAdamClosedCandles([600,5.001,8,3,7],prior,comparisonContext);
assert.match(formatAdamClosedCandleComparison(tinyGap,{detail:'opening-gap',phrase,price:n=>n.toFixed(2)})[2],/hassasiyetinden küçük/);
assert.equal(formatAdamClosedCandleComparison(null,{detail:'opening-gap',phrase}),null);
for(const q of ['Gövde','Mum gövdesi','body'])assert.equal(readAdamCandleComparisonChoice(q),'body',q);
for(const q of ['Aralık','Fitiller dahil','Tam aralık','including wicks'])assert.equal(readAdamCandleComparisonChoice(q),'range',q);
for(const q of ['Aralık değiştir','Gövde değil','Aralık ve çiz','Son mum','FVG aç'])assert.equal(readAdamCandleComparisonChoice(q),null,q);

for(const q of ['Bu mum kapandı mı?','Son mum hâlâ açık mı?','Mum hâlâ oluşuyor mu?','Has the current candle closed?'])
 assert(isAdamCandleStateQuestion(q),q);
for(const q of ['Son mum ne zaman kapandı?','Mum kapanır mı?','Piyasa kapandı mı?','Mum kapandı mı ve al'])
 assert(!isAdamCandleStateQuestion(q),q);
const readiness={visible:true,kind:'latest',headline:'Eldeki son kapanmış mumlar',lastClosed:600};
assert.match(formatAdamCandleState({readiness,openAt:600,expectedClose:900},phrase,String).join(' '),/henüz oluşuyordu.*Planlanan kapanış: 900/);
assert.match(formatAdamCandleState({readiness},phrase,String).join(' '),/söyleyemiyorum.*doğrulanmış son kapanış: 600/);
assert.match(formatAdamCandleState({readiness:{...readiness,kind:'replay'}},phrase,String).join(' '),/geçmiş görünüm/);
