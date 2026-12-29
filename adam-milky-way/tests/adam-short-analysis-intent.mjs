import assert from 'node:assert/strict';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
const text={kind:'scan',symbol:null,interval:null,plot:false,focus:'read'};
const guided={...text,tour:true};
for(const prior of [false,true]){
  const read=s=>readScenarioRequest(s,()=>null,prior);
  for(const s of ['Bi analiz etsene','Grafiği bir analiz etsene','Şu grafiği analiz etsene','ADAM, grafiğe bi bakıp analiz et!'])
    assert.deepEqual(read(s),guided,s);
  for(const s of ['Bi analiz etsene ama çizme','Çizmeden grafiği bi analiz etsene','Analiz et sadece yaz','Analiz et ve sadece yaz',
    'İşlem önerme, sadece analiz et','Sadece analiz et','Analyze, just write it','Don’t suggest a trade, just analyze'])
    assert.deepEqual(read(s),text,s);
  for(const s of ['Analiz et, grafiğe dokunma','Grafiğe dokunmadan analiz et'])
    assert.deepEqual(read(s),{...text,lens:'visible'},s);
  for(const s of ["'Bi analiz etsene'",'“Grafiğe bi bakıp analiz et”','Bi analiz etsene ve emir aç',
    'Analiz etme','Sakın bi analiz etsene','Bi analiz etsene veya FX çiz','Grafiği bi analiz etsene ama çizme ve emir aç','İşlem önerme, sadece analiz et ve emir aç',
    'Analiz et sadece yaz ve FX çiz','Analiz et, grafiğe dokunma veya emir aç','“Analiz et sadece yaz”','Sadece analiz etme'])
    assert.equal(read(s),null,s);
}
console.log('Direct conversational analysis stays chart-only; text-only choices, quotes and combined commands are respected.');
