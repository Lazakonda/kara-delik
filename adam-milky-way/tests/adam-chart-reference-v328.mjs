import assert from 'node:assert/strict';
import {previousAdamChartTopic,refersToAdamChartTopic,adamChartDrawingProof} from '../src/adam-chart-reference.js';
for(const input of ['Bunu grafikte göster','Onu işaretle.','Şunu grafiğe çiz','Bu grafikte göster','Adam, bunu grafikte gösterir misin?','Bu nerede?','hangi mumda olmuş?'])assert(refersToAdamChartTopic(input),input);
for(const input of ['göster','bunu çizme','FVG nerede?','Bunu kaydet','emir gönder','grafik','Bu grafiği aç','bunu grafikte göster ve emir ver'])assert(!refersToAdamChartTopic(input),input);
const scope={symbol:'XAU/USD',interval:'15',source:'biquote',replayEnd:null};
const a={name:'XAU/USD',interval:15,pinnedSource:'biquote',pinnedReplay:null,study:'fvg'};
assert.equal(previousAdamChartTopic(a,scope),'fvg');
for(const next of [{symbol:'BTC/USD'},{interval:'5'},{source:'Kraken'},{replayEnd:40}])assert.equal(previousAdamChartTopic(a,{...scope,...next}),null);
assert.equal(previousAdamChartTopic({...a,pinnedReplay:40},{...scope,replayEnd:41}),null);
assert.equal(previousAdamChartTopic({...a,pinnedReplay:40},{...scope,replayEnd:40}),'fvg');
assert.equal(previousAdamChartTopic({...a,study:'ambiguous'},scope),null);
console.log('ADAM reference intents and topic safety.');

const evidence={scope:'btc-window',last:[1800,110,120,105,115],mark:['fvg',120,'FVG',0,110],confirmed:true};
const stamp=adamChartDrawingProof(evidence);
assert.ok(stamp);
assert.equal(adamChartDrawingProof({...evidence,last:[...evidence.last,123]}),stamp);
for(const change of [{scope:''},{last:[1800,110,120,105]},{last:[1800,110,120,105,NaN]},{mark:null},{confirmed:false}]){
 assert.equal(adamChartDrawingProof({...evidence,...change}),null);
}
for(const change of [{scope:'other-window'},{last:[2100,115,125,109,124]},
 {last:[1800,110,120,105,117]},{mark:['fvg',125,'FVG',1,115]}]){
 assert.notEqual(adamChartDrawingProof({...evidence,...change}),stamp);
}
