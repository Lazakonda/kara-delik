import assert from 'node:assert/strict';
import {interpretContextual} from '../src/contextual-intents.js';
const universe=['XAU/USD','BTC/USD','ETH/USD'].map(name=>({name,code:name.replace('/','')}));
const p=(value)=>interpretContextual(value,{symbol:'XAU/USD',interval:'60'},universe);
for (const [prompt,interval] of [['Bunu 4 saate al','240'],['Lütfen grafiği 5 dakikalığa çevir','5'],['İkisini de bir saate al','60'],['H4','240'],['M1’e al','unsupported'],['1 dakikaya geç','unsupported']]) {
  assert.deepEqual(p(prompt),{type:'set-context-interval',interval},prompt);
}
assert.equal(p('Bunu Bitcoin ile kıyasla').other.name,'BTC/USD');
assert.equal(p('Bunu ETH’yle karşılaştır').other.name,'ETH/USD');
assert.equal(p('ETH’yle kıyasla').other.name,'ETH/USD');
assert.equal(p('BTC ile ETH’yi kıyasla'),null);
assert.equal(p('Grafikleri kıyasla'),null);
assert.equal(p('Bunu ETH ile H4 kıyasla').interval,'240');
assert.equal(p('Bu grafiği yenile').type,'refresh-context');
assert.equal(p('Bu resmi bir daha oku').type,'rescan-image');
assert.equal(p('Bir önceki mumu göster').move,-1);
assert.equal(p('Son muma dön').move,0);
assert.equal(p('Bunu kaydet').type,'clarify-save');
assert.equal(p('Grafiği kapatma').type,'no-action');
assert.equal(p('Bunu 4 saat yapma').type,'no-action');
assert.equal(p('BTC long pozisyon aç').type,'blocked-trade');
assert.equal(p('Bitcoin sat').type,'blocked-trade');
assert.equal(p('Satış baskısı var mı?'),null);
assert.equal(p('Emir vermek ne demek?'),null);
assert.equal(p('Kıyaslama ayarlarını aç'),null);
assert.equal(p('Altın H4 son mum ne yaptı?'),null);
console.log('Contextual intents cover follow-up controls, precision, unsupported timeframe, and harmless questions.');
