import assert from 'node:assert/strict';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
const text={kind:'scan',symbol:null,interval:null,plot:false,focus:'read'};
const guided={...text,tour:true};
const natural=['Grafiği analiz et','Bu grafiği analiz et','Şu grafiği analiz et','Bir analiz et',
  'Analiz yap','Grafik analizi yap','Grafiği analiz eder misin?','Teknik analiz yap','Grafiği bi analiz et'];
for(const prior of [false,true]){
  const read=s=>readScenarioRequest(s,()=>null,prior);
  for(const s of ['Bi analiz etsene','Grafiği bir analiz etsene','Şu grafiği analiz etsene','ADAM, grafiğe bi bakıp analiz et!',...natural])
    assert.deepEqual(read(s),guided,s);
  for(const s of ['Bi analiz etsene ama çizme','Çizmeden grafiği bi analiz etsene','Analiz et sadece yaz','Analiz et ve sadece yaz',
    'İşlem önerme, sadece analiz et','Analiz et, işlem önerme','Sadece analiz et, sakın çizme','Bu grafiği çizmeden analiz et','Sadece analiz et','Analyze, just write it','Don’t suggest a trade, just analyze','Grafiği analiz et ama çizme','Grafiği analiz et sadece yaz','Grafiği analiz et işlem önerme'])
    assert.deepEqual(read(s),text,s);
  for(const s of ['Analiz et, grafiğe dokunma','Grafiğe dokunmadan analiz et'])
    assert.deepEqual(read(s),{...text,lens:'visible'},s);
  for(const s of ["'Bi analiz etsene'",'“Grafiğe bi bakıp analiz et”','Bi analiz etsene ve emir aç',
    'Analiz etme','Sakın bi analiz etsene','Bi analiz etsene veya FX çiz','Grafiği bi analiz etsene ama çizme ve emir aç','İşlem önerme, sadece analiz et ve emir aç',
    'Analiz et sadece yaz ve FX çiz','Analiz et, grafiğe dokunma veya emir aç','“Analiz et sadece yaz”','Sadece analiz etme','Analiz et, işlem önerme ama emir aç','Sadece analiz et, sakın çizme ve FX çiz','Grafiği analiz et ve emir aç','Grafiği analiz etme','Grafik analizi yap ve alarm kur','“Grafiği analiz et”'])
    assert.equal(read(s),null,s);
}
const market=['BTC/USD','XBTUSD'];
const scoped=s=>readScenarioRequest(s,token=>token==='btc/usd'?market:null);
for(const s of ['BTC/USD 4 saat analiz et sadece yaz','BTC/USD 4 saat sadece analiz et','BTC/USD 4 saat analiz et, işlem önerme'])
  assert.deepEqual(scoped(s),{...text,symbol:market,interval:'240'},s);
for(const s of natural)assert.deepEqual(scoped('BTC/USD 4 saat '+s),{...guided,symbol:market,interval:'240'},s);
assert.deepEqual(scoped('BTC/USD 4 saat grafiği analiz et ama çizme'),{...text,symbol:market,interval:'240'});
assert.deepEqual(scoped('BTC/USD 7 saat analiz et sadece yaz'),{kind:'period'});
assert.deepEqual(scoped('ABC/USD 4 saat analiz et sadece yaz'),{kind:'clarify'});
assert.equal(scoped('BTC/USD 4 saat analiz et sadece yaz ve emir aç'),null);
console.log('Direct conversational analysis stays chart-only; text-only choices, quotes and combined commands are respected.');
