import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const load = name => import('data:text/javascript;base64,' + readFileSync(new URL('../src/' + name, import.meta.url)).toString('base64'));
const { releaseVersion, releaseLabel, bustTerminalAssets, prepareTerminalBoot } = await load('release.js');
const { loadWorkspace, saveWorkspace, validateWorkspace, mountWorkspaceShortcuts } = await load('workspace-shortcuts.js');
const shell = '<link rel="stylesheet" href="src/observatory.css?v=23"><script type="module" src=\'./src/observatory.js?v=31\'></script><script src="https://e.test/src/observatory.js?v=31"></script>';
const expanded = bustTerminalAssets(shell);
assert(expanded.includes('observatory.css?v=' + releaseVersion));
assert(expanded.includes('observatory.js?v=' + releaseVersion));
assert(expanded.includes('https://e.test/src/observatory.js?v=31'));
assert.equal(bustTerminalAssets(expanded), expanded);
assert.equal(bustTerminalAssets('<body>src/observatory.js?v=31</body>'), '<body>src/observatory.js?v=31</body>');
assert.throws(() => bustTerminalAssets(shell, '<44>'));
const entry=readFileSync(new URL('../index.html', import.meta.url), 'utf8');
assert(entry.includes('src/access.js?v=' + releaseVersion));
assert(entry.includes('aria-label="Release '+releaseLabel+'">v'+releaseLabel+'<'),'entry badge and terminal release must agree');
const viewportPage = '<html><head><meta name="viewport" content="width=device-width, initial-scale=1"></head><body></body></html>';
const prepared = prepareTerminalBoot(viewportPage);
assert.match(prepared, /initial-scale=1, interactive-widget=resizes-content/);
assert.equal(prepareTerminalBoot(prepared), prepared);
assert.equal(prepareTerminalBoot(viewportPage.replace('initial-scale=1','initial-scale=1, interactive-widget=overlays-content')).includes('interactive-widget=resizes-content'),false);
const local = new Map();
const storage = { getItem:name=>local.get(name), setItem:(name,value)=>local.set(name,value) };
const known = name => name === 'XAU/USD';
assert.equal(loadWorkspace(storage, known), null);
assert.equal(validateWorkspace({symbol:'XAU/USD',interval:'12'}, known), null);
assert(saveWorkspace(storage,{symbol:'XAU/USD', interval:'1', broker:'  Broker-Time  ', image:'not retained'},known));
assert.deepEqual(loadWorkspace(storage,known),{symbol:'XAU/USD',interval:'1',broker:'Broker-Time'});
assert(!saveWorkspace(storage,{symbol:'Other',interval:'1'},known));
let clicked=0;
class Node {
  constructor(){this.children=[];this.listeners={};}
  addEventListener(name,fn){this.listeners[name]=fn;}
  setAttribute(name,value){this[name]=value;}
  append(...nodes){this.children.push(...nodes);}
  before(node){this.previous=node;}
}
globalThis.document={createElement:()=>new Node()};
const anchor=new Node();
const update=mountWorkspaceShortcuts(anchor,{upload:()=>clicked++,restore:()=>clicked+=10,favorites:()=>{},journal:()=>{},release:releaseVersion});
const buttons=anchor.previous.children[1].children;
update((_,tr)=>tr,null);
assert.equal(buttons[1].disabled,true);
assert.equal(buttons[1].hidden,true);
const more=anchor.previous.children[4];
assert.equal(more.children[0].textContent,'Çalışma araçları');
assert.equal(more.children[1].children.length,2);
assert.notEqual(more.open,true);
update((_,tr)=>tr,loadWorkspace(storage,known));
assert.equal(buttons[1].disabled,false);
assert.equal(buttons[1].hidden,false);
assert.match(buttons[1].textContent,/XAU\/USD · 1 dk/);
buttons[0].listeners.click();
buttons[1].listeners.click();
assert.equal(clicked,11);
console.log('Sealed release asset revisioning, workspace resume, and entry actions passed.');

// Every timeframe available in the real selector must survive a workspace reload.
const {mountChartPeriods}=await import('../src/chart-periods.js');
const selector={value:'5',ownerDocument:{createElement:()=>({dataset:{}})},replaceChildren(...children){this.options=children;}};
mountChartPeriods(selector);
for(const option of selector.options){
 assert(saveWorkspace(storage,{symbol:'XAU/USD',interval:option.value,broker:''},known),'save available period '+option.value);
 assert.deepEqual(loadWorkspace(storage,known),{symbol:'XAU/USD',interval:option.value,broker:''});
 assert(saveWorkspace(storage,{symbol:'XAU/USD',interval:option.value,broker:'Demo'},known));
 assert.deepEqual(loadWorkspace(storage,known),{symbol:'XAU/USD',interval:option.value,broker:'Demo'});
}

assert.equal(validateWorkspace({symbol:'XAU/USD',interval:'10080'},known),null);
assert.equal(validateWorkspace({symbol:'XAU/USD',interval:'015'},known),null);
update((_,tr)=>tr,loadWorkspace(storage,known));
assert.equal(buttons[1].textContent,'Devam et: XAU/USD · 1 gün');
update((en)=>en,{symbol:'XAU/USD',interval:'480',broker:''});
assert.equal(buttons[1].textContent,'Resume XAU/USD · 8 h');
