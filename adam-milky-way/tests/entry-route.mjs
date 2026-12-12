import assert from 'node:assert/strict';
import {afterTerminalVisible,terminalEntryRoute,tradeDeskHash} from '../src/entry-route.js';
const drawers=['lab','history','journal'];
for(const h of ['', '#terminal','#old-section']) {
  assert.deepEqual(terminalEntryRoute(h,drawers),{desk:false,chart:true,drawer:null});
}
for(const h of ['#atlas','#mission-about']){
  assert.deepEqual(terminalEntryRoute(h,drawers),{desk:false,chart:false,drawer:null,atlas:true});
}
assert.deepEqual(terminalEntryRoute(tradeDeskHash,drawers),{desk:true,chart:true,drawer:null});
assert.deepEqual(terminalEntryRoute('#history',drawers),{desk:false,chart:false,drawer:'history'});
let cb,runs=0;
const doc={hidden:true,addEventListener:(name,f)=>{assert.equal(name,'visibilitychange');cb=f;},
  removeEventListener:(_name,f)=>{assert.equal(cb,f);cb=null;}};
afterTerminalVisible(doc,()=>runs++);cb();assert.equal(runs,0);
doc.hidden=false;cb();assert.equal(runs,1);assert.equal(cb,null);
afterTerminalVisible(doc,()=>runs++);assert.equal(runs,2);
console.log('Terminal entry: legacy anchors, exact drawer links, direct desk route and delayed visibility passed.');
