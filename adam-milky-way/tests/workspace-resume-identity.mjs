import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {withinRequestBudget} from '../src/request-budget.js';
import {brokerArchiveKey} from '../src/broker-data.js';
const s=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const fn=s.slice(s.indexOf('function restoreWorkspace()'),s.indexOf('let marketFilter'));
const row=[1732579200,4,7,2,5];
async function exercise(result,supersede=false,broker='Demo'){
 const controls={lens:{value:'5'},'broker-archive-name':{value:'prior'},'symbol-title':{textContent:'BTC/USD'},terminal:{scrollIntoView(){}}};
 let release,fail,keyRequested,mounted,fallback,status;
 const context={groupIndex:0,symbolIndex:0,request:0,lastWorkspace:{symbol:'XAU/USD',interval:'60',broker},reduced:{matches:true},byId:id=>controls[id],
   instrumentsByName:new Map([['XAU/USD',{group:2,symbol:3}]]),archives:new Map(),brokerArchiveKey,phrase:(_en,tr)=>tr,
   AbortController,withinRequestBudget,updateWorkspaceShortcuts:{setStatus:s=>{status=s;}},renewMarketRequest(){return ++context.request;},
   loadArchive:k=>{keyRequested=k;return new Promise((resolve,reject)=>{release=resolve;fail=reject;});},
   refreshLabels(){},showBrokerChart:(...x)=>{mounted=x;},loadMarket:x=>{fallback=x;},selectInstrument:x=>{fallback=x;}};
 vm.runInNewContext(fn+';restoreWorkspace();',context);
 const state=()=>[context.groupIndex,context.symbolIndex,controls.lens.value,controls['broker-archive-name'].value];
 const pending=state();
 if(supersede){context.request++;context.groupIndex=4;controls.lens.value='240';}
 if(release){if(result instanceof Error)fail(result);else release(result);await new Promise(setImmediate);}
 return {pending,after:state(),mounted,fallback,keyRequested,status};
}
const after=await exercise([row]);
assert.deepEqual(after.pending,[0,0,'5','prior']);
assert.deepEqual(after.after,[2,3,'60','Demo']);
assert.equal(after.keyRequested,brokerArchiveKey('XAU/USD','60','Demo'));
assert.equal(after.mounted[0][0],row);
const missing=await exercise(null);
assert.equal(missing.fallback.remember,false);
assert.deepEqual(missing.after,[2,3,'60','Demo']);
const failed=await exercise(Error('local store unavailable'));
assert.deepEqual(failed.after,[0,0,'5','prior']);
assert.equal(failed.fallback,undefined);assert.match(failed.status,/Açık grafik değişmedi/);
const late=await exercise([row],true);
assert.deepEqual(late.after,[4,0,'240','prior']);
assert.equal(late.mounted,undefined);
const publicOnly=await exercise(null,false,'');
assert.equal(publicOnly.fallback.group,2);
assert.deepEqual(publicOnly.after,[0,0,'60','']);
console.log('Workspace resume preserves current chart identity during archive load; newer navigation wins.');
