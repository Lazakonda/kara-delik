import assert from 'node:assert/strict';
import { simplifyWorkspaceNav } from '../src/workspace-nav.js';
class E{
 constructor(tag,hash){this.tag=tag;this.hash=hash;this.children=[];this.listeners={};this.open=false;this.classList={toggle:(k,value)=>this[k]=value};}
 append(...items){this.children.push(...items);}
 querySelector(selector){return this.children.find(e=>selector.includes('"'+e.hash+'"'));}
 addEventListener(k,f){this.listeners[k]=f;}
 contains(x){return x===this || this.children.some(e=>e.contains(x));}
 setAttribute(k,v){this[k]=v;}
 removeAttribute(k){delete this[k];}
 focus(){this.focused=true;}
}
globalThis.document={createElement:t=>new E(t),listeners:{},addEventListener(k,f){this.listeners[k]=f;}};
const nav=new E('nav'),drawer=new E('dialog');
const links=['#terminal','#lab','#history','#journal','#atlas'].map(x=>new E('a',x));
nav.append(...links);const refresh=simplifyWorkspaceNav(nav,drawer,(_,tr)=>tr);
const menu=nav.children.at(-1),[summary,items]=menu.children;
assert.equal(summary.textContent,'Diğer');
assert.deepEqual(items.children.map(e=>e.hash),['#history','#journal','#atlas']);
menu.open=true;links[2].listeners.click();assert.equal(menu.open,false);
drawer.listeners.close();assert.equal(summary.focused,true);
summary.focused=false;
menu.open=true;links[2].listeners.click();
document.activeElement=new E('canvas');drawer.listeners.close();
assert.equal(summary.focused,false,'the archive chart owns focus after a deliberate handoff');
menu.open=true;links[2].listeners.click();
document.activeElement=links[2];drawer.listeners.close();
assert.equal(summary.focused,true,'the link is hidden when the menu closes');
menu.open=true;document.listeners.keydown({key:'Escape'});assert.equal(menu.open,false);
menu.open=true;document.listeners.click({target:new E('outside')});assert.equal(menu.open,false);
refresh();assert.equal(summary.textContent,'Diğer');
assert.equal(links[0]['aria-current'],'location');
refresh.route('#journal');
assert.equal(links[3]['aria-current'],'location');
assert.equal(links[0]['aria-current'],undefined);
assert.equal(menu['has-current'],true);
refresh.route('#lab');
assert.equal(links[1]['aria-current'],'location');
assert.equal(links[3]['aria-current'],undefined);
assert.equal(menu['has-current'],false);
console.log('Workspace menu: direct work links, compact secondary links, Escape, click-away and modal focus return.');
