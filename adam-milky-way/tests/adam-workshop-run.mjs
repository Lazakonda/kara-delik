import assert from 'node:assert/strict';
import {normalizeAdam} from '../src/adam-conversation.js';
import {readAdamWorkshopRun,adamWorkshopRunGate} from '../src/adam-workshop-run.js';
for(const [text,intent] of [
 ['Geçmiş testi başlat','prepare'],['bu geçmiş testi onayla','confirm'],['Confirmation',null],
 ['Geçmiş test özeti',null],['Evet',null],['BTC al ve geçmiş testi onayla',null]
])assert.equal(readAdamWorkshopRun(text,normalizeAdam),intent);
const facts={kind:'ready'},dataset=[[100]],current={key:'k',owner:'chart',dataset,facts};
const preview={...current,shown:true,shownAt:1000};
assert.equal(adamWorkshopRunGate(preview,current,1001),'ready');
assert.equal(adamWorkshopRunGate(preview,{...current,owner:'another'},1001),'changed');
assert.equal(adamWorkshopRunGate(preview,{...current,dataset:[[100]]},1001),'changed');
assert.equal(adamWorkshopRunGate(preview,current,181001),'changed');
assert.equal(adamWorkshopRunGate(preview,{...current,facts:{kind:'busy'}},1001),'busy');
assert.equal(adamWorkshopRunGate({...preview,shown:false},current,1001),'missing');
console.log('Workshop chat run checks exact rendered preview, single chart, dataset and expiry.');
