import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {readAdamSymbolSwitch,adamSymbolSwitchReceipt,readAdamMetalCatalog} from '../src/adam-symbol-intent.js';
import {correctChartText} from '../src/adam-dialogue.js';
import {metalSymbols,symbolCode} from '../src/instruments.js';
import {resolveChartQuestion} from '../src/market-search.js';
const code=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
const i=code.indexOf('const adamChartSymbolShortcuts='),j=code.indexOf('function adamSymbolSwitchContext(',i);
const instruments=[
 {name:'EUR/USD',code:'EURUSD',aliases:[]},{name:'BTC/USD',code:'XBTUSD',aliases:[]},
 {name:'XAU/USD',code:'XAUUSD',aliases:['altın']},{name:'XAU/EUR',code:'XAUEUR',aliases:['altın']},
 {name:'ETH/USD',code:'ETHUSD',aliases:[]},{name:'EUR/GBP',code:'EURGBP',aliases:[]},{name:'WTI',code:'WTI',aliases:[]},{name:'Brent',code:'BRENT',aliases:[]},{name:'SOL/USD',code:'SOLUSD',aliases:[]},
 {name:'COPPERUSDT',code:'COPPERUSDT',aliases:['bakır']},{name:'XCU/USD',code:'XCUUSD',aliases:['OTC bakır']},
 ...metalSymbols.filter(row=>/^(?:XAU\/(?:GBP|AUD)$|XAG\/)/.test(row[0])).map(row=>({name:row[0],code:symbolCode(row),aliases:row[4]}))];
const instrumentsByName=new Map(instruments.map(item=>[item.name,item]));
const read=new Function('readAdamSymbolSwitch','resolveChartQuestion','instruments','instrumentsByName',code.slice(i,j)+'\nreturn readAdamMarketSwitch;')(readAdamSymbolSwitch,resolveChartQuestion,instruments,instrumentsByName);
for(const [input,name] of [['EURUSD’ye geç','EUR/USD'],['EURUSDye geç','EUR/USD'],['bana grafikte BTC aç','BTC/USD'],['open BTC chart','BTC/USD'],['XAU/USD grafiğini aç','XAU/USD'],['ethereum grafiğine geç','ETH/USD'],['altına geç','XAU/USD'],['eurgbp','EUR/GBP'],['wtı geç','WTI'],['brent geç','Brent']])
 assert.equal(read(input)?.instrument?.name,name,input);
assert.equal(read('altın grafiğini aç').instrument.name,'XAU/USD');
for(const [input,name] of [
 ["Bitcoin'i aç",'BTC/USD'],['Ethereum’u göster','ETH/USD'],["Solana'yı aç",'SOL/USD'],
 ["BTC'yi aç",'BTC/USD'],['BTC’Yİ AÇ','BTC/USD'],['XAU/USD’yi aç','XAU/USD'],["EURUSD'yi göster",'EUR/USD'],
 ['Adam, lütfen ETH’yi gösterir misin','ETH/USD'],["WTI'yı aç",'WTI']
]){
 assert.equal(read(input)?.instrument?.name,name,input);
 assert.equal(read(correctChartText(input))?.instrument?.name,name,input);
}
assert.deepEqual(read("Bakır’ı göster").choices,['COPPERUSDT','XCU/USD']);
for(const input of ["BTC'yi açma","BTC'yi ve ETH'yi aç","BTC'yi al","BTC'yi işlem aç",
 "BTC/USDT'yi aç","NQ'yu aç","MNQ'yu göster","BTC'yi alarm aç","ABC/USD'yi aç",
 "BTCYI aç","EURUSDye’yi aç","BTCEUR'i aç","BTC'yi geç","open BTC'yi","BTC;yi aç","ETH'yi değil BTC'yi aç"])
 assert.notEqual(read(input)?.kind,'resolved',input);
for(const [input,name] of [
 ['Altının euro grafiğini aç','XAU/EUR'],['Euro cinsinden altın grafiğine geç','XAU/EUR'],
 ['Altının dolar grafiğini aç','XAU/USD'],['USD cinsinden altın grafiğine geç','XAU/USD']
]){
 assert.equal(read(input)?.instrument?.name,name,input);
 assert.equal(read(correctChartText(input))?.instrument?.name,name,input);
}
for(const input of ['Altının euro grafiğini açma','Euro cinsinden altın işlem aç','Altının euro ve dolar grafiğini aç',
 'Altının yen grafiğine geç','Euro cinsinden altın'])assert.notEqual(read(input)?.kind,'resolved',input);
const euro=instrumentsByName.get('XAU/EUR');
instrumentsByName.delete('XAU/EUR');
assert.equal(read('Euro cinsinden altın grafiğine geç')?.kind,'unknown');
instrumentsByName.set('XAU/EUR',euro);
const silverChoices=instruments.filter(item=>item.name.startsWith('XAG/')).map(item=>item.name);
assert.deepEqual(new Set(read('Gümüş grafiğini aç').choices),new Set(silverChoices));
for(const [input,name] of [['Gümüşün euro grafiğini aç','XAG/EUR'],['Dolar cinsinden gümüş grafiğine geç','XAG/USD'],
 ['EUR cinsinden gümüş grafiğini aç','XAG/EUR'],['Gümüşün USD grafiğini aç','XAG/USD']]){
 assert.equal(read(input)?.instrument?.name,name,input);
 assert.equal(read(correctChartText(input))?.instrument?.name,name,input);
}
for(const input of ['Gümüşün euro grafiğini açma','Dolar cinsinden gümüş işlem aç','Gümüşün euro ve dolar grafiğini aç',
 'Gümüşün frank grafiğine geç','Dolar cinsinden gümüş'])assert.notEqual(read(input)?.kind,'resolved',input);
const silverEuro=instrumentsByName.get('XAG/EUR');
instrumentsByName.delete('XAG/EUR');
assert.equal(read('Euro cinsinden gümüş grafiğine geç')?.kind,'unknown');
instrumentsByName.set('XAG/EUR',silverEuro);

const additionalQuotes=[
 ['Altının sterlin grafiğini aç','XAU/GBP'],['GBP cinsinden altın grafiğine geç','XAU/GBP'],
 ['Altının Avustralya doları grafiğini aç','XAU/AUD'],['Avustralya doları cinsinden altın grafiğine geç','XAU/AUD'],
 ['Gümüşün sterlin grafiğini aç','XAG/GBP'],['AUD cinsinden gümüş grafiğine geç','XAG/AUD'],
 ['Avustralya doları cinsinden gümüş grafiğini aç','XAG/AUD'],
 ['Gümüşün yen grafiğini aç','XAG/JPY'],['Japon yeni cinsinden gümüş grafiğine geç','XAG/JPY']
];
for(const [input,name] of additionalQuotes){
 assert.equal(read(input)?.instrument?.name,name,input);
 assert.equal(read(correctChartText(input))?.instrument?.name,name,input);
 const item=instrumentsByName.get(name);
 instrumentsByName.delete(name);
 assert.notEqual(read(input)?.kind,'resolved',input);
 instrumentsByName.set(name,item);
}
for(const input of ['Japon yeni cinsinden altın grafiğine geç','Altının TL grafiğini aç',
 'Gümüşün sterlin grafiğini açma','Gümüşün yen ve sterlin grafiğini aç','AUD cinsinden gümüş işlem aç',
 'Avustralya doları cinsinden BTC grafiğini aç','Avustralya doları cinsinden gümüş','Japon yeni cinsinden gümüş al'])
 assert.notEqual(read(input)?.kind,'resolved',input);

assert.deepEqual(read('bakır grafiğini aç').choices,['COPPERUSDT','XCU/USD']);
assert.equal(read('ZZZUSD’ye geç').kind,'unknown');
for(const x of ['EURUSD’ye geçme','BTC açma','BTC işlem aç','EURUSD aç ve BTC aç','FVG göster','Pine editörünü aç'])assert.equal(read(x),null,x);
for(const [request,base] of [
 ['Altının hangi para birimlerinde grafiği var?','XAU'],['Katalogda altın için hangi pariteler var?','XAU'],
 ['altın paritelerini listele','XAU'],['Gümüşün hangi pariteleri var?','XAG'],
 ['Adam, gümüşün grafiklerini listele lütfen','XAG'],['Which silver charts are available?','XAG']
])assert.equal(readAdamMetalCatalog(request),base,request);
for(const request of [
 'Gümüş grafiğini aç','Altının sterlin grafiğine geç','Altın paritelerini listeleme',
 'Altın paritelerini listele ve emir aç','Altın fiyatı ne?','XAU/JPY grafiği var mı?',
 'Which gold pairs should I buy?','Altın ve gümüş paritelerini listele'
])assert.equal(readAdamMetalCatalog(request),null,request);
const readCatalogAnswer=new Function('instrumentsByName','phrase',code.slice(i,j)+'\nreturn adamMetalCatalogAnswer;')(
 instrumentsByName,(en,tr)=>tr);
assert.match(readCatalogAnswer('XAU'),/XAU\/USD · XAU\/EUR · XAU\/GBP · XAU\/AUD\./);
assert.match(readCatalogAnswer('XAG'),/XAG\/JPY\. Veri durumunu kontrol etmedim\./);
for(const name of silverChoices)instrumentsByName.delete(name);
assert.equal(readCatalogAnswer('XAG'),'Grafik kataloğunda gümüş paritesi yok.');
const plan={symbol:'EUR/USD',interval:'15',type:'line',layerKey:'["sessions","sma20"]'};
const state={...plan,view:'bars',replay:null,state:'ready',source:'biquote',candles:188};
assert.equal(adamSymbolSwitchReceipt(plan,state),'ready');
assert.equal(adamSymbolSwitchReceipt(plan,{...state,state:'loading',candles:0}),'working');
for(const patch of [{symbol:'XAU/USD'},{interval:'60'},{type:'candles'},{layerKey:'[]'},{replay:1},{view:'image'}])assert.equal(adamSymbolSwitchReceipt(plan,{...state,...patch}),'changed');
for(const patch of [{state:'error'},{source:'CSV'},{candles:0}])assert.equal(adamSymbolSwitchReceipt(plan,{...state,...patch}),'unavailable');
console.log('ADAM symbol intent, installed catalog aliases and closed-candle readiness checks passed.');
