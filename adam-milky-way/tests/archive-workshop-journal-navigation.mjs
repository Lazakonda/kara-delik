import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
class N {
 events={}; hidden=false; value=''; checked=false; open=false;
 addEventListener(name,fn){this.events[name]=fn;}
 after(next){this.next=next;}
 focus(){this.focused=true;}
}
const nodes=new Map(['open-broker-archive','benchmark-archive','journal-count','journal-symbol-only'].map(x=>[x,new N()]));
const local=new Map();
let panel='',renders=0;
const env={document:{createElement:()=>new N()},archives:local,archiveKey:()=> 'XAU/USD|60|Demo',view:'bars',
 byId:k=>nodes.get(k),openChartDrawer:p=>{panel=p;},researchControls:{load:new N(),preview:new N()},
 filterPanel:new N(),symbol:new N(),interval:new N(),renderJournal:()=>{renders++;}};
const ctx=vm.createContext(env);
vm.runInContext(source.slice(source.indexOf('const archiveWorkshop='),source.indexOf('let archiveFilesToPreview')),ctx);
nodes.get('open-broker-archive').next.events.click();assert.equal(panel,'');
local.set(env.archiveKey(),{series:[[60,1,2,1,2]]});
env.view='image';nodes.get('open-broker-archive').next.events.click();assert.equal(panel,'');
env.view='bars';env.researchControls.load.disabled=true;
nodes.get('open-broker-archive').next.events.click();assert.equal(panel,'validation');assert.equal(nodes.get('benchmark-archive').checked,true);
assert.equal(env.researchControls.preview.tabIndex,-1);assert.equal(env.researchControls.preview.focused,true);
const start=source.indexOf('  const clearFilters=Object.assign');
const end=source.indexOf('  const importButton',start);
vm.runInContext(source.slice(start,end),ctx);
nodes.get('journal-symbol-only').checked=true;
env.symbol.value='XAU/USD';env.interval.value='60m';
nodes.get('journal-count').next.events.click();
assert.equal(nodes.get('journal-symbol-only').checked,false);
assert.equal(env.symbol.value,'');assert.equal(env.interval.value,'');assert.equal(renders,1);
assert.equal(env.filterPanel.open,true);assert.equal(env.symbol.focused,true);
console.log('Archive-to-Workshop selects only the matching existing archive; journal filter reset never edits saved records.');
