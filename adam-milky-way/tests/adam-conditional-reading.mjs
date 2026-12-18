import assert from 'node:assert/strict';
import {readAdamConditionalQuestion as read,hasUnsupportedAdamConditionalQuestion as unsupported,adamConditionalLevelRequest as request,
  formatAdamConditionalQuestion as format} from '../src/adam-conditional-reading.js';
for(const [kind,phrases] of Object.entries({
  roof:['çatı kırılırsa ne olur', 'ADAM, eğer kanalın üst sınırı üstünde kapanırsa?', 'fiyat çatıyı aşarsa','fiyat çatının üstüne çıkarsa', 'mum çatı üstünde kapatırsa ne anlama gelir?', 'çatı üstüne çıkarsa'],
  floor:['Peki ya ZEMİN altına inerse?','zemin kırılırsa ne değişir', 'fiyat zemini kırarsa','fiyat zeminin altına düşerse', 'mum zemin altında kapanırsa'],
  'no-confirmation':['teyit gelmezse ne olur', 'giriş teyidi olmazsa', 'Retest başarısız olursa ne demek?'],
  return:['fiyat önceki kanala geri dönerse', 'eski bantta kapanırsa ne olur?'],
  hold:['Yeni bant tutarsa?', 'Fiyat yeni kanalda kalırsa'],
  'fvg-touch':['Peki FVG’ye değerse?','Fitil FVGye temas ederse ne olur?', 'bu fvg test edilirse'],
  'fvg-fill':['FVG tamamen dolarsa', 'FVG kapanırsa ne olur', 'fitil FVG’nin uzak kenarına ulaşırsa'],
  both:['kanal geçişi olasılıkları neler?', 'Kanal için iki senaryoyu açıkla'],
}))for(const q of phrases)assert.equal(read(q),kind,q);
for(const q of [
  'çatı kırıldı mı?', 'çatı kırılırsa emir aç', 'teyit gelmezse stop değiştir', 'zemin altına inerse grafiğe çiz',
  'çatı kırılırsa ne olur? sonra alarm kur', 'XAU/USD çatı kırılırsa ne olur', '15dk çatı kırılırsa',
  'çatı kırılırsa ne olur ve %80 mi', 'hangi fiyattan alayım', 'eski kanala dönerse emir gönder', 'giriş 100 ise buy',
  'şifre veya yaz kodu', 'çatı kırılmazsa kapat', 'girmezse ne olur', 'a'.repeat(201),
])assert.equal(read(q),null,q);
for(const q of ['çatı kırılırsa emir aç','zemin altına inerse grafiğe çiz','çatı kırılırsa ne olur? sonra alarm kur',
  'BTC çatı kırılırsa grafiği aç','FVG’ye değerse alarm kur','FVG dolarsa çiz', 'teyit gelmezse TP değiştir','XAU/USD çatı kırılırsa ne olur'])assert.equal(unsupported(q),true,q);
for(const q of ['çatı kırılırsa ne olur?','grafiğe çatıyı çiz','teyit geldi mi?', 'çatı kırıldı mı?'])assert.equal(unsupported(q),false,q);
assert.deepEqual(request('roof'),{roles:['roof']});
assert.deepEqual(request('floor'),{roles:['floor']});
assert.deepEqual(request('both'),{roles:['roof','floor']});
assert.equal(request('no-confirmation'),null);
const proof={key:'XAU/USD|5|live',cutoff:6000,levels:[
  {role:'roof',historical:false,price:110},{role:'floor',historical:false,price:90}]};
const out=(kind,p=proof)=>format(kind,p,{phrase:(_,tr)=>tr,time:x=>'T'+x}).join('\n');
assert.match(out('roof'),/Üstte kapanış[\s\S]*ayrı bir teyit[\s\S]*Çatı 110 · Son kapanış: T6000/);
assert.doesNotMatch(out('roof'),/Zemin 90/);
assert.match(out('floor'),/Altta kapanış[\s\S]*Zemin 90/);
assert.doesNotMatch(out('floor'),/Çatı 110/);
assert.match(out('both'),/Çatı 110 · Zemin 90/);
for(const bad of [null,{...proof,cutoff:NaN},{...proof,levels:[{role:'roof',price:112,historical:true}]},
  {...proof,levels:[{role:'roof',price:NaN,historical:false}]}]){
  assert.match(out('roof',bad),/Güncel sınır doğrulanmadı/);
  assert.doesNotMatch(out('roof',bad),/Doğrulanmış referans/);
}
assert.match(out('no-confirmation'),/beklemede kalır/);
assert.doesNotMatch(out('no-confirmation'),/110|90|T6000/);
assert.equal(request('fvg-touch'),null);
assert.match(out('fvg-touch'),/Yakın kenara[\s\S]*kısmi test[\s\S]*tam dolum/);
assert.match(out('fvg-fill'),/Uzak kenara[\s\S]*eksikse/);
assert.doesNotMatch(out('fvg-touch'),/Doğrulanmış referans|110|90/);
assert.equal(format('toString',proof),null);
console.log('Conditional Turkish phrasing is read-only: chart reference checks, if/else branches and no guessed prices or odds.');
for(const [q,kind] of [['Çatı kırlırsa ne olur?','roof'],['Zemni altına inerse?','floor'],['Teyt gelmezse?','no-confirmation']])
 assert.equal(read(q),kind,q);
for(const q of ['Zemni altına inerse grafiğe çiz','Çatı kırlırsa emir aç','FVG dolrsa alarm kur']){
 assert.equal(read(q),null,q);assert.equal(unsupported(q),true,q);
}
