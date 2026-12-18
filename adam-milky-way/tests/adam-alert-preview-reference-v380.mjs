import assert from 'node:assert/strict';
import {closedAlarmReference as ref,formatClosedAlarmReference as fmt} from '../src/adam-alert-preview-reference.js';
const scope={symbol:'BTC/USD',interval:'5',source:'Kraken'},preview={...scope,kind:'preview',mode:'close',level:100};
const reading={...scope,kind:'closed',basis:'provider-close',accepted:true,verified:true,discontinuous:false,price:101,at:300000};
const time={now:360000};
assert.deepEqual(ref(scope,preview,reading,time),{closedAt:300000,relation:'above'});
assert.equal(ref(scope,preview,{...reading,price:99},time).relation,'below');
assert.equal(ref(scope,preview,{...reading,price:100},time).relation,'equal');
assert.equal(ref(scope,{...preview,mode:'touch'},reading,time),null);
for(const patch of [{accepted:false},{discontinuous:true},{verified:false},{basis:'mid'},{symbol:'XAU/USD'},
 {source:'biquote'},{kind:'quote'},{interval:'60'},{at:370000}])assert.equal(ref(scope,preview,{...reading,...patch},time),null);
assert.equal(ref(scope,preview,reading,{now:730001}),null);
const text=fmt(ref(scope,preview,reading,time),{phrase:(_,tr)=>tr,time:()=> '10:00 UTC'}).join(' ');
assert.match(text,/eşiğin üstünde.*10:00 UTC.*yeni bir geçiş gerekir/);
assert.doesNotMatch(text,/101/);
console.log('Close-only alarm context: exact verified baseline, equality, freshness, no touch substitution.');
