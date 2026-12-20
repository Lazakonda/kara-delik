import assert from 'node:assert/strict';
import {interpretDialogue,averageComparison} from '../src/adam-dialogue.js';
import {adamRequest,wantsTradePlan,hasSplitAdamNegation,readAdamCommandExplanation,readAdamRemovalQualifier} from '../src/adam-conversation.js';
import {readAdamExplicitChartPeriod} from '../src/adam-explicit-chart-period.js';
import {readAdamSymbolSwitch} from '../src/adam-symbol-intent.js';
import {chartFromHeading,readLocalHeading} from '../src/adam-image-route.js';

const markets=[{name:'BTC/USD',code:'BTCUSD',aliases:['btc']},{name:'XAU/USD',code:'XAUUSD',aliases:['altin']}];
const intervals=['1','5','60','240'];
const resolveSymbol=s=>readAdamSymbolSwitch(s,()=>({choices:markets}));
const read=(text,context={})=>interpretDialogue(text,context,part=>
  readAdamExplicitChartPeriod(part,{resolveSymbol,liveIntervals:intervals})??resolveSymbol(part));
const ask=t=>adamRequest(read(t).text);
for(const s of ['çzidiklerini sil','grafikteki çizglieri kaldır','çizdiklernii sil'])assert.equal(ask(s)?.kind,'clear',s);
assert.equal(ask('orderblcok nerde').kind,'ob');
assert.equal(ask('bütün indkatörleri kur').kind,'all');
assert.ok(wantsTradePlan(read('işelm önerisi ver').text));
assert.equal(read('XAUUSD 5 dk aç').text,'XAUUSD 5 dk aç');
for(const [q,issue] of [
  ['Çizdiklerini sil eğer yeni FVG yoksa','removal-conditional'],
  ['Eğer FVG oluşursa çizgileri sil','removal-conditional'],
  ['Çizdiklerini sil sadece ben tekrar söylersem','removal-conditional'],
  ['Delete your drawings only if the candle closes','removal-conditional'],
  ['Bu alarmı kaldır eğer tetiklenmediyse','removal-conditional'],
  ['Çizgileri sil, yok vazgeçtim','removal-withdrawn'],
  ['Remove your marks, never mind','removal-withdrawn'],
]){
  assert.equal(readAdamRemovalQualifier(q),issue);
  assert.deepEqual(read(q),{issue});
  assert.equal(adamRequest(q),null);
}
assert.equal(readAdamRemovalQualifier('Çizdiklerini sil'),null);
assert.equal(adamRequest('Çizdiklerini sil').kind,'clear');
assert.equal(readAdamRemovalQualifier('FVG oluşursa grafiğe çiz'),null);
for(const q of ['FVG aç, sonra son kapanan mum önceki mumdan büyük mü?', 'FVG aç, sonra son iki mumun aralığını karşılaştır'])
 assert.deepEqual(read(q),{issue:'chain'},q);
const custom={kind:'custom',type:'EMA',periods:[9,21]};
const chain=read('BTC/USD 5 dk aç ve EMA 9 ve 21 kur sonra bunu test et');
assert.equal(chain.target.instrument.name,'BTC/USD');
assert.equal(chain.target.interval,'5');
assert.deepEqual(read('BTC/USD 5 dk açıp EMA 9 ve 21 kurup bunu test et'),chain);
assert.deepEqual(read('işlem önerisi ver ve grafikte çiz').steps,[{kind:'levels',plot:true}]);
assert.equal(read('neden bekliyoruz',{plan:true}).steps[0].explain,true);
assert.deepEqual(chain.steps,[custom,{kind:'testAverage',bps:null}]);
assert.deepEqual(read('FVG aç, sonra son kapanan mum yeşil mi?').steps,
 [{kind:'toggle',id:'fvg',enabled:true},{kind:'closedCandle',detail:'direction'}]);
const closeChain=read('BTC/USD 5 dk aç, sonra son kapanış kaç?');
assert.equal(closeChain.target?.instrument.name,'BTC/USD');
assert.deepEqual(closeChain.steps,[{kind:'closedCandle',detail:'close'}]);
assert.deepEqual(read('EMA 9 ve 21 kur, ardından 5 baz puan masrafla bunu test et').steps.at(-1),{kind:'testAverage',bps:5});
assert.deepEqual(read('Altın 1 saat aç ve ICT ile SMC çiz').steps,[{kind:'structure',mode:'both'}]);
assert.equal(read('FVG ve Fibonacci kur, sonra işlem önerisi ver').steps.at(-1).kind,'levels');
assert.deepEqual(read('FVG kur ve Fibonacci kur').steps,[{kind:'group',ids:['fvg','fib'],enabled:true}]);
assert.equal(read('FVG ve Fibonacci kur').steps,undefined);
for(const text of ['EMA 9 kur ve alarm kur','BTC 5 dk aç ve emir gönder','EMA 9 ekle, sonra nerede yemek yeriz',
  'EMA 9 kur ve EMA 21 kur','EMA 9 kur ve SMA 21 test et','EMA 9 kur ve takip listesine ekle',
  'BTC 9 dk aç ve ICT çiz','FVG kur, sonra pozisyon aç','EMA 9 kur ve bunu test etme','Bilinmeyen 5 dk aç ve ICT çiz',
  'BTC aç ve bunu test et','EMA 9 kur ve bunu test et ve sil']){
  const plan=read(text);
  assert.ok(plan.issue&&!plan.steps&&!plan.action,text);
}
for(const text of ['bunu kaldırma','bunu silme','bunu -12 yap','bunu 1.5 yap','bunu 21 yapma'])
  assert.equal(read(text,{custom}).action,undefined,text);
assert.equal(read('bunu 9 ve 9 yap',{custom}).issue,'period');
assert.equal(read('bunu kaldır').issue,'context');
assert.equal(read('aynısını SMA yap',{custom}).action.type,'SMA');
assert.deepEqual(read('bunu 12 ve 26 yap',{custom}).action.periods,[12,26]);
assert.deepEqual(read('onu kaldır',{custom}).action,{kind:'clearCustom',type:'EMA'});
assert.deepEqual(read('onu kaldır',{overlay:'ict'}).action,{kind:'clear',target:'ict'});
for(const [context,choices] of [
  [{overlay:'ict',custom},['drawing','custom']],
  [{lastEdit:{kind:'toggle',id:'fvg',enabled:true},custom},['layer','custom']],
  [{plan:true,overlay:'smc'},['plan','drawing']],
  [{plan:true,lastEdit:{kind:'group',ids:['fvg'],enabled:true},custom},['plan','layer','custom']]
]){
 for(const prompt of ['onu kaldır','bunu grafikten sil','sonuncuyu kapat']){
   assert.deepEqual(read(prompt,context),{issue:'context',referenceChoices:choices});
 }
}
assert.equal(read('onu kaldırma',{overlay:'ict',custom}).action,undefined);
for(const text of ['ADAM çizdiklerini sil me','Çizgileri kaldır ma','EMA 9 çiz me','FVG grafikte çiz-me',
 'EMA 9 kur, sonra çizgileri sil me','do n t clear your drawings','Bunu test et me','Uyarıyı kur ma','Alarmı iptal et me']){
 assert.equal(hasSplitAdamNegation(text),true,text);
 assert.equal(adamRequest(text),null,text);
 assert.deepEqual(read(text,{overlay:'ict',custom}),{issue:'negated'},text);
}
for(const text of ['ADAM çizdiklerini sil','Çizgileri kaldır','EMA 9 çiz','SMA 20 hakkında bilgi ver','EMA 9 ile SMA 9 karşılaştır']){
 assert.equal(hasSplitAdamNegation(text),false,text);
}
assert.equal(ask('ADAM çizdiklerini sil')?.kind,'clear');
assert.equal(ask('EMA 9 çiz')?.kind,'custom');
for(const text of ['“çizdiklerini sil” ne demek?','ADAM çizgileri kaldır nasıl çalışır?',
 '“çizimleri kaldır” komutu ne yapar?', 'What does “clear your drawings” do?']){
 assert.equal(readAdamCommandExplanation(text),'remove-drawing',text);
 assert.equal(adamRequest(text),null,text);
 assert.deepEqual(read(text,{overlay:'ict',custom}),{issue:'explain-command',explanation:'remove-drawing'});
}
assert.deepEqual(read('“Bu alarmı kaldır” ne işe yarar?'),{issue:'explain-command',explanation:'other'});
assert.equal(readAdamCommandExplanation('FVG nedir?'),null);
assert.equal(readAdamCommandExplanation('Bana çizdiklerini siler misin?'),null);
assert.equal(adamRequest('Bana çizdiklerini siler misin?')?.kind,'clear');
assert.equal(readAdamCommandExplanation('BTC/USD 5 dk aç'),null);
assert.equal(read('ICT çiz',{overlay:'ict',custom}).referenceChoices,undefined);
assert.equal(read('bunu çiz',{plan:true}).steps[0].plot,true);
assert.deepEqual(read('bunu kaldır',{lastEdit:{kind:'group',ids:['fvg','fib'],enabled:true}}).action,
  {kind:'group',ids:['fvg','fib'],enabled:false});

const image=text=>chartFromHeading(text,markets,intervals);
assert.deepEqual(image('BTC/USD · 5m'),{symbol:'BTC/USD',interval:'5',auto:true});
assert.deepEqual(image('XAUUSD M5'),{symbol:'XAU/USD',interval:'5',auto:true});
for(const title of ['BTC/USD','M5','BTCUSD\nM5','BTCUSD M5\nXAUUSD H1','BTCUSD M5 H1','XAUUSD 99m','???','Gold vs US Dollar H1'])
  assert.equal(image(title).auto,false,title);
assert.equal(chartFromHeading('BTC/USD M5',markets,['60']).auto,false);
await assert.rejects(readLocalHeading({size:12000001,type:'image/png'},null,()=>assert.fail()),/file/);
console.log('ADAM chart dialogue, reversible edits, strict sequences and screenshot evidence passed.');

assert.deepEqual(ask('Grafiğe 9 ve 21 EMA ekler misin?'),custom);
assert.equal(ask('ADAM bana fibonacci kurar mısın?').id,'fib');
assert.equal(read('Bir işlem önerir misin?').text,'işlem önerisi ver');
assert.equal(read('EMA 9 ve 21 kurup 5 baz puan maliyetle test et').steps.at(-1).bps,5);
const comparison={periods:[9,21],bps:5};
const compareStep={kind:'compareAverage',...comparison};
assert.deepEqual(read('EMA 9 ve 21 ile SMA 9 ve 21 karşılaştır 5 baz puan').steps,[compareStep]);
assert.equal(read('EMA mı SMA mı daha iyi?').issue,'compare');
assert.deepEqual(read('EMA mı SMA mı daha iyi?',{custom}).steps,[{...compareStep,bps:null}]);
assert.deepEqual(read('5 baz puanla tekrar hesapla',{comparison}).steps,[compareStep]);
assert.deepEqual(read('EMA çiz',{comparison}).action,custom);
for(const text of ['EMA 9 ile SMA 50 karşılaştır','EMA 9 vs SMA 9 -4 baz puan','EMA 9 vs SMA 9 501 baz puan',
  'EMA 9 ile SMA 9 ve RSI karşılaştır','EMA 9 vs SMA 9 1.5 baz puan'])assert.equal(read(text).issue,'compare',text);
for(const text of ['EMA ve SMA karşılaştırma','EMA 9 kurma','bunu kaldırma','SMA çizme','EMA çizme lütfen'])
  assert.ok(!read(text,{comparison}).steps&&!read(text,{comparison}).action,text);
const bars=Array.from({length:401},(_,i)=>[300+i*300,110+9*Math.sin((i-1)/6),122,98,110+9*Math.sin(i/6)]);
const settings={...comparison,cadence:300,now:120301,scope:'TEST',phrase:(_,tr)=>tr,timeLabel:String};
const report=averageComparison(bars,settings);
assert.deepEqual(report.comparison,comparison);
assert.match(report.text,/Son %30 · net\nEMA .+\nSMA /);
assert.match(report.details,/400 kapanmış mum/);
assert.match(report.details,/5 baz puan/);
assert.equal(averageComparison(bars.slice(-8),settings).comparison,undefined);
bars.at(-1)[4]=200;
assert.deepEqual(averageComparison(bars,settings),report);
console.log('Matched EMA/SMA experiments, follow-ups, fees and closed-only evidence passed.');
