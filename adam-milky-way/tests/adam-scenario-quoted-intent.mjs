import assert from 'node:assert/strict';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
const resolve=token=>token==='btc/usd'?'BTC/USD':null;
const reading={kind:'scan',symbol:null,interval:null,plot:false,focus:'read',tour:true};
const textOnly={kind:'scan',symbol:null,interval:null,plot:false,focus:'read'};
const plan={kind:'scan',symbol:null,interval:null,plot:true};
for(const context of [false,true]){
  for(const input of ["'Analiz et'","’İşlem sun’","Adam, 'Analiz et'","BTC/USD 5 dk 'Grafiği oku'",
    '‘Analiz et’','“İşlem sun”','`Analiz et`',"Analiz et'","'İşlem sun","Analiz 'et'","'Çizmeden analiz et'"])
    assert.equal(readScenarioRequest(input,resolve,context),null,input);
  assert.deepEqual(readScenarioRequest('Analiz et',resolve,context),reading);
  assert.deepEqual(readScenarioRequest('İşlem sun',resolve,context),plan);
  assert.deepEqual(readScenarioRequest('Analyze it but don’t animate',resolve,context),textOnly);
  assert.deepEqual(readScenarioRequest("Analyze it but don't animate",resolve,context),textOnly);
}
console.log('Quoted chart and plan phrases never trigger scans; direct commands and contractions still work.');
