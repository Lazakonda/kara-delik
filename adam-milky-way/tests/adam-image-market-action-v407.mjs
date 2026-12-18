import assert from 'node:assert/strict';
import {readAdamImageMarketAction,describeAdamImageMarketTarget} from '../src/adam-image-market-action.js';
for(const prompt of ['Bu görseldeki grafiği aç ve TP/SL noktalarını ver','Görseldeki grafiği sitede açıp TP SL ver','Bu görselden grafiği bul ve aç','Open the chart in this screenshot and check the setup'])assert.deepEqual(readAdamImageMarketAction(prompt),{plot:false},prompt);
assert.deepEqual(readAdamImageMarketAction('Bu resimdeki grafiği aç ve grafikte çiz'),{plot:true});
for(const prompt of ['Bu resimdeki grafiği açma','Görseldeki grafiği aç, emir gönder','Bu görseli açıkla','BTC görseldeki grafiği aç'])assert.equal(readAdamImageMarketAction(prompt),null,prompt);
const eligible={symbol:'XAU/USD',interval:'5'};
const detected={kind:'ready',symbol:'XAU/USD',interval:5,symbolOrigin:'image',intervalOrigin:'image'};
assert.equal(describeAdamImageMarketTarget(detected,eligible).kind,'confirm');
assert.deepEqual(describeAdamImageMarketTarget({...detected,symbolOrigin:'manual',intervalOrigin:'manual'},eligible),
  {kind:'selected',target:{...eligible,symbolOrigin:'manual',intervalOrigin:'manual'}});
assert.equal(describeAdamImageMarketTarget({...detected,symbolOrigin:'manual'},eligible).kind,'confirm');
assert.equal(describeAdamImageMarketTarget({...detected,interval:null},eligible).kind,'selection');
assert.equal(describeAdamImageMarketTarget({...detected,symbolOrigin:'conflict'},eligible).kind,'selection');
assert.equal(describeAdamImageMarketTarget(detected,{...eligible,symbol:'BTC/USD'}).kind,'unsupported');
assert.equal(describeAdamImageMarketTarget(detected,{...eligible,interval:'60'}).kind,'unsupported');
assert.equal(describeAdamImageMarketTarget({kind:'busy'},eligible).kind,'busy');
assert.equal(describeAdamImageMarketTarget({kind:'none'},eligible).kind,'none');
console.log('Screenshot market handoff requires exact supported scope, honors manual picks and separates OCR confirmation.');
