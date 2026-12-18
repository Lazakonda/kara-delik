import assert from 'node:assert/strict';
import {interpretDialogue} from '../src/adam-dialogue.js';
import {adamRequest,wantsTradePlan} from '../src/adam-conversation.js';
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
const custom={kind:'custom',type:'EMA',periods:[9,21]};
const chain=read('BTC/USD 5 dk aç ve EMA 9 ve 21 kur sonra bunu test et');
assert.equal(chain.target.instrument.name,'BTC/USD');
assert.equal(chain.target.interval,'5');
assert.deepEqual(read('BTC/USD 5 dk açıp EMA 9 ve 21 kurup bunu test et'),chain);
assert.deepEqual(read('işlem önerisi ver ve grafikte çiz').steps,[{kind:'levels',plot:true}]);
assert.equal(read('neden bekliyoruz',{plan:true}).steps[0].explain,true);
assert.deepEqual(chain.steps,[custom,{kind:'testAverage',bps:null}]);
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
assert.deepEqual(read('onu kaldır',{overlay:'ict',custom}).action,{kind:'clear',target:'ict'});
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
