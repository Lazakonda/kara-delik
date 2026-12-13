import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const js=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const css=readFileSync(new URL('../src/observatory.css',import.meta.url),'utf8');
const order=['analysis-panel','pair-compare','validation','imports','lab','history','journal','chart-settings'];
class Details { open=false; }
const buttons=order.map(key=>({dataset:{drawerTarget:key},textContent:key,setAttribute(n,v){this[n]=v;}}));
const sections=order.map(key=>({dataset:{drawerPanel:key},firstElementChild:new Details()}));
const dom={'drawer-nav':{},'drawer-body':{},'chart-drawer-title':{}};
const opened=[],presented=[];
const env={drawerSections:sections,drawerButtons:buttons,byId:id=>dom[id],phrase:(en,tr)=>tr,openChartDrawer:id=>opened.push(id),HTMLDetailsElement:Details,
 mountExperiencePanel:body=>{assert.equal(body,dom['drawer-body']);return key=>presented.push(key);}};
vm.createContext(env);
vm.runInContext(js.slice(js.indexOf("let activeDrawer = 'analysis-panel'"),js.indexOf('function openChartDrawer('))+
  js.slice(js.indexOf('function openLinkedPanel('),js.indexOf("const workspaceRoute = followWorkspaceRoute(")),env);
const route = hash=>vm.runInContext('openLinkedPanel('+JSON.stringify(hash)+')',env);
const show = id=>vm.runInContext('activateDrawerPanel('+JSON.stringify(id)+')',env);
const visible=()=>buttons.filter(b=>!b.hidden).map(b=>b.dataset.drawerTarget);
assert.equal(route('#lab'),true);assert.equal(opened.pop(),'validation');
assert.equal(route('#history'),true);assert.equal(opened.pop(),'history');
assert.equal(route('#journal'),true);assert.equal(opened.pop(),'journal');
assert.equal(route('#terminal'),false);
show('analysis-panel');assert.deepEqual(visible(),['analysis-panel','pair-compare','validation','imports','chart-settings']);
show('validation');assert.deepEqual(visible(),['validation','lab']);
show('lab');assert.deepEqual(visible(),['validation','lab']);
for(const id of ['history','journal']){
 show(id);assert.equal(dom['drawer-nav'].hidden,true);
 assert.deepEqual(sections.filter(x=>x.firstElementChild.open).map(x=>x.dataset.drawerPanel),[id]);
 assert.equal(dom['chart-drawer-title'].textContent,id);
 assert.equal(presented.at(-1),id);
}
assert(css.includes('#drawer-nav[hidden]'));
assert.match(js,/archiveFilesToPreview = \{\.\.\.archiveFileScope\(\),files\};\s*archiveFileScopeChanged=false;\s*archiveSource.open = true;/);
assert.match(js,/archivePreviewButton.addEventListener\('click',[\s\S]*const files=selection\.files;/);
console.log('Task-first navigation fixtures: workshop, archive and journal routing, unique panel heading, staged CSV preview.');
