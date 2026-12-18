import assert from 'node:assert/strict';
import {adamChartStudy,adamTermExplanations,pickAdamStudyMark} from '../src/adam-chart-action.js';
assert.equal(adamChartStudy('FVG'),'fvg');
assert.equal(adamChartStudy('kırılım'),'breaks');
assert.equal(adamChartStudy('BOS nerede?'),'breaks');
assert.equal(adamChartStudy('Bu nerede?','fvg'),'fvg');
assert.equal(adamChartStudy('Bu nerede?'),null);
assert.equal(adamChartStudy('FVG nedir?'),null);
assert.equal(adamChartStudy('FVG çizme'),null);
assert.equal(adamChartStudy('FVG ve BOS nerede?'),'ambiguous');
const bars=Array.from({length:5},(_,i)=>[i,0,1,0,1]);
const old=['breaks',5,'BOS',0,undefined,2],latest=['breaks',7,'BOS',1,undefined,4],future=['breaks',9,'BOS',3,undefined,5];
assert.equal(pickAdamStudyMark([latest,old,future],'breaks',bars),latest);
assert.equal(pickAdamStudyMark([latest,old,future],'breaks',bars.slice(0,4)),old);
assert.equal(pickAdamStudyMark([['fvg',3,'FVG',4,2]],'fvg',bars),null);
assert.equal(adamChartStudy('kırlım nerde'),'breaks');
assert.equal(adamChartStudy('O hangi mumda?','fvg'),'fvg');
assert.equal(adamChartStudy('FVG daha önce sormuştum'),null);
assert.equal(adamChartStudy('FVG çizmeni istemiyorum'),null);
assert.equal(adamChartStudy('FVG seviyorum'),null);
assert.deepEqual(adamTermExplanations('FVG ve CHoCH nedir?').map(x=>x.name),['FVG','CHoCH']);
assert.deepEqual(adamTermExplanations('SMA ne demek?').map(x=>x.name),['SMA']);
assert.deepEqual(adamTermExplanations('FVG nerede?'),[]);
assert.equal(adamChartStudy('XAUUSD FVG',null,{name:'XAU/USD',code:'XAUUSD'}),'fvg');
assert.equal(adamChartStudy('XAUUSD FVG seviyorum',null,{name:'XAU/USD',code:'XAUUSD'}),null);

const paraphrases=[
 ['Fiyat dengesizliği tam olarak ne?', 'FVG'], ['Üst bant neye denir?', 'Çatı / Zemin'],
 ['Karakter değişimi ne anlatıyor?', 'CHoCH'], ['Mum gölgesi nasıl okunur?', 'Mum fitili'],
 ['Yeniden test ne işe yarar?', 'Geri test'], ['Emir bloğunu basitçe tarif et', 'Order block'],
 ['EMA21 nasıl okunur?', 'EMA'], ['Göreceli güç endeksi ne işe yarar?', 'RSI'],
 ['ATR ne anlama geliyor?', 'ATR'], ['OHLC neye denir?', 'OHLC'],
 ['Fiyat makası tam olarak ne?', 'Spread'], ['R/R tam olarak ne?', 'Risk / getiri'],
 ['Sahte kırılım neye denir?', 'Banda dönüş'], ['Tetik seviyesi tam olarak ne?', 'Tetik']
];
for(const [query,name] of paraphrases){
 assert.equal(adamTermExplanations(query)[0]?.name,name,query);
 assert.equal(adamChartStudy(query),null,query);
}
for(const query of ['Çatıyı grafikte çiz','üst bant nerede','bu mum ne gösteriyor','tekrar test başlat'])
 assert.deepEqual(adamTermExplanations(query),[],query);

assert.deepEqual(adamTermExplanations('EMA ve SMA arasındaki fark ne?').map(x=>x.name),['SMA','EMA']);
for(const [query,name] of [
 ['Kırlım nedr?', 'Kırılım'], ['Mum gölegsi nasl okunur?', 'Mum fitili'],
 ['Zemni ne demek?', 'Çatı / Zemin'], ['Kırlım grafiğe çiz', null]
])assert.equal(adamTermExplanations(query)[0]?.name??null,name,query);
