import assert from 'node:assert/strict';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
const btc='BTC/USD',gold='XAU/USD';
const resolve=token=>({'btc/usd':btc,btc,altin:gold,xauusd:gold})[token]??null;
const text={kind:'scan',symbol:null,interval:null,plot:false,focus:'read'},guided={...text,tour:true};
const guidedWords=['Grafiğin analizini yap','Mevcut grafiği analiz et','Grafiği analiz etmeni istiyorum','Grafiği inceleyip çiz','Chart analysis please'];
const casual=['Grafiğe bir bak','Grafiği bi incele','Şu grafiğe bi bak','Take a look at the chart'];
const restrictions=['Grafiğin analizini yap ama çizme','Mevcut grafiği analiz et, sadece yaz','Grafiği analiz etmeni istiyorum ama çizme','Grafiği bi incele ama çizme','Grafiğe bir bak ama çizme','Look at the chart without drawing'];
for(const context of [false,true]){
 const read=s=>readScenarioRequest(s,resolve,context);
 for(const s of guidedWords)assert.deepEqual(read(s),guided,s);
 for(const s of [...casual,...restrictions])assert.deepEqual(read(s),text,s);
 for(const [prefix,symbol,interval] of [['BTC/USD',btc,null],['Altın',gold,null],['BTC/USD 15 dk',btc,'15'],['4 saat',null,'240'],['H1',null,'60']]){
  for(const s of ['analiz et','grafiğin analizini yap','mevcut grafiği analiz et'])assert.deepEqual(read(prefix+' '+s),{...guided,symbol,interval},prefix+' '+s);
  for(const s of ['sadece analiz et','grafiğe bir bak','grafiği analiz etmeni istiyorum ama çizme'])assert.deepEqual(read(prefix+' '+s),{...text,symbol,interval},prefix+' '+s);
 }
 for(const s of ['Sakın analiz et','BTC/USD analiz etme','4 saat analiz et ve emir aç','BTC/USD analiz et ve emir aç','Grafiğin analizini yap ve alarm kur',
  'Grafiği inceleyip çiz ama çizme','Grafiğe bir bak ve FX çiz','BTC/USD sadece analiz et ve FX çiz','“Grafiği analiz etmeni istiyorum”',
  'BTC/USD ve XAUUSD analiz et','4 saat 1 sa analiz et','Grafiği analiz etmeni istemiyorum','Planın analizini yap','Analizini yap']){
  assert.notEqual(read(s)?.kind,'scan',s);
 }
 assert.deepEqual(read('BTC/USD 7 saat grafiğin analizini yap'),{kind:'period'});
 assert.deepEqual(read('ABC/USD analiz et'),{kind:'clarify'});
}
console.log('Explicit chart analysis language supports symbol-only, interval-only, both, and read-only limits without broad ambiguous dispatch.');
