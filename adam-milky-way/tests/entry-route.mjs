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

const {followWorkspaceRoute}=await import('../src/entry-route.js');
const actions=[], frames=[];
const windowFixture={
  document:doc,location:{hash:'#terminal'},listener:null,
  history:{replaceState(_state,_title,hash){windowFixture.location.hash=hash;}},
  requestAnimationFrame(run){frames.push(run);},
  addEventListener(type,run){assert.equal(type,'hashchange');this.listener=run;},
};
let deskOpen=false;
const desk={
  open(){deskOpen=true;actions.push('desk');},
  close(){if(!deskOpen)return;deskOpen=false;actions.push('close desk');route.deskClosed();},
};
const route=followWorkspaceRoute(windowFixture,{
  desk:()=>desk,closeDrawer:()=>actions.push('close drawer'),
  openDrawer(hash){if(hash!=='#journal')return false;actions.push('journal');return true;},
  showSection:hash=>actions.push(hash),
});
function go(hash){windowFixture.location.hash=hash;windowFixture.listener();}
go(tradeDeskHash);frames.shift()();assert(deskOpen);
go('#journal');assert(!deskOpen);assert.equal(windowFixture.location.hash,'#journal');
assert.deepEqual(actions,['close drawer','desk','close desk','journal']);
go(tradeDeskHash);frames.shift()();desk.close();
assert.equal(windowFixture.location.hash,'#terminal');
doc.hidden=true;go(tradeDeskHash);frames.shift()();
go('#atlas');doc.hidden=false;cb();assert(!deskOpen);
assert.equal(actions.at(-1),'#atlas');
go(tradeDeskHash);go('#terminal');frames.shift()();assert(!deskOpen);
