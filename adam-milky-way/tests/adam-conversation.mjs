import assert from 'node:assert/strict';
import {createLayerHistory,adamRequest as ask,verifiedBlock,averageSeries,crosses,wantsTradePlan,isChartSummary,shortSetup} from '../src/adam-conversation.js';
for(const phrase of ['çzidiklerini sil','ıct grafikten sil','grafikteki çizgileri kaldır','çizdiklerini sil','çizimlerini temizle','ADAM çizdiklerini kaldırır mısın'])assert.equal(ask(phrase)?.kind,'clear',phrase);
for(const phrase of ['çizdiklerini silme','benim çizimlerimi sil','kendi çizdiklerimi kaldır','SMC çizme','fiyat alarmını sil','pozisyon kapat','geçmişi sil','orderblock nedir','emir gönder','tüm göstergeleri açma'])assert.equal(ask(phrase),null,phrase);
for(const phrase of ['orderblock nerde','order block nerede','emir bloğunu göster','OB çiz','grafikte order block çiz'])assert.equal(ask(phrase)?.kind,'ob',phrase);
for(const phrase of ['bütün indikatörleri çiz','tüm göstergeleri aç','show all indicators'])assert.equal(ask(phrase)?.kind,'all',phrase);
assert.equal(ask('geri al').kind,'undo');
assert.equal(ask('yeni indikatör oluştur').kind,'chooseCustom');
assert.equal(ask('EMA 9 ve 21 kesişimlerini gösteren yeni bir indikatör oluştur').type,'EMA');
assert.deepEqual(ask('SMA 50 / 20 çiz').periods,[20,50]);
for(const phrase of ['EMA 0 çiz','EMA 201 çiz','SMA 5.5 çiz','EMA 20 ve RSI 14 çiz','SMA 20 ile EMA 5 çiz','EMA 20 + 30 + 40 çiz'])assert.equal(ask(phrase).kind,'chooseCustom',phrase);
assert(wantsTradePlan('işlem önerisi ver'));
assert(wantsTradePlan('Long mu short mu?'));
assert(!wantsTradePlan('işlem önerisi istemiyorum'));
assert(!isChartSummary('orderblock nerde'));
const bars=[[60,5,6,3,4],[120,4,9,4,8],[180,8,10,7,9],[240,9,10,5,6]];
const marks=[['ob',6,'OB candidate',0,3]];
const block=(b,first=0,now=300)=>verifiedBlock(marks,b,60,first,b.length,now);
assert.equal(block(bars).side,'up');
assert.equal(block(bars,1),null);
assert.equal(block(bars,0,179),null);
assert.equal(block([bars[0],bars[2]]),null);
assert.equal(block([[60,5,7,3,4],...bars.slice(1)]),null);
const average=(bs,type='SMA',now=300)=>averageSeries(bs,{type,period:2,cadence:60,now});
assert.deepEqual(average(bars),[null,6,8.5,7.5]);
assert.deepEqual(average(bars,'EMA').slice(0,3),[null,6,8]);
assert.deepEqual(average([bars[0],bars[2],bars[3]]),[null,null,7.5]);
assert.equal(average(bars,'EMA',299).at(-1),null);
assert.deepEqual(crosses([0,2,null,0,2,0],[1,1,1,1,1,1]),[[1,1],[4,1],[5,-1]]);
const say=(entry,decision)=>shortSetup({entry,decision,phrase:(_,tr)=>tr,priceText:String,original:'blocked'});
assert.match(say('regime-mismatch',{}),/Bekle.+Üst zaman/);
assert(!say('regime-mismatch',{}).includes('TP'));
assert.match(say('technical',{levels:{entry:4,stop:3,target:6}}),/1:2.00/);
assert(!say('window',{levels:{entry:4,stop:3,target:6}}).includes('TP'));
console.log('ADAM conversational actions, chart evidence, crossovers and setup summaries passed.');

for(const [id,name] of Object.entries({fib:'Fibonacci',fvg:'FVG',ob:'Emir bloğu',structure:'Yapı',breaks:'BOS / CHoCH',
 liquidity:'Likidite',levels:'Giriş / SL / TP',smt:'SMT',density:'Temaslar',channelWatch:'Kanallar',sma20:'SMA 20',sma50:'SMA 50',
 sweep:'Süpürme',mss:'MSS',gapLife:'FVG durumu',ote:'OTE',sessions:'Seanslar',gann:'Gann fanı',prior:'NY aralığı'})){
 for(const [verb,enabled] of [['kur',true],['kapat',false]])assert.deepEqual(ask(name+' '+verb),{kind:'toggle',id,enabled},name+verb);
}
assert.equal(ask('bütün indikatörleri kur').kind,'all');
assert.equal(ask('tüm indikatörleri kapat').kind,'none');
assert.equal(ask('yeniden yap').kind,'redo');
assert.equal(ask('EMA 9 ve 21 kur').kind,'custom');
for(const phrase of ['FVG kurma','tüm indikatörleri açma','Gann aç ama FVG kapat','tüm göstergeleri aç ama SMA kapat','alarm kur','sma 20 kapatma'])assert.equal(ask(phrase),null,phrase);
const hist=createLayerHistory(),one={key:'btc',ids:['a']},two={key:'btc',ids:['a','b']},three={key:'btc',ids:['b']};
assert(hist.record(one,two));
assert(hist.record(two,three));
assert.equal(hist.move('undo',{...three,key:'eth'}),null);
assert.deepEqual(hist.move('undo',three),two);
assert.deepEqual(hist.move('undo',two),one);
assert.equal(hist.move('undo',one),null);
assert.deepEqual(hist.move('redo',one),two);
assert(hist.record(two,one));
assert.equal(hist.move('redo',one),null);
console.log('All 19 controls and scoped multi-step undo and redo passed.');

assert.deepEqual(ask('FVG, Fibonacci ve SMA 20 kur'),{kind:'group',ids:['fvg','fib','sma20'],enabled:true});
assert.deepEqual(ask('Gann ile OB kapat'),{kind:'group',ids:['gann','ob'],enabled:false});
assert.equal(ask('FVG ve bilinmeyen kur').kind,'chooseGroup');
assert.equal(ask('FVG ve Fibonacci kurma'),null);
assert.deepEqual(ask('SMA 20 ve 50 çiz').periods,[20,50]);
assert.deepEqual(ask('EMA 9 ve 21 kur').periods,[9,21]);
assert.equal(ask('ICT ve SMC çiz'),null);
console.log('Grouped indicator requests require a complete match.');
