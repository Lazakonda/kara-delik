import assert from 'node:assert/strict';
import { simplifyWorkspaceNav, isWorkspaceLinkActivation } from '../src/workspace-nav.js';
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
menu.open=true;links[2].listeners.click({button:0});assert.equal(menu.open,false);
drawer.listeners.close();assert.equal(summary.focused,true);
summary.focused=false;
menu.open=true;links[2].listeners.click({button:0});
document.activeElement=new E('canvas');drawer.listeners.close();
assert.equal(summary.focused,false,'the archive chart owns focus after a deliberate handoff');
menu.open=true;links[2].listeners.click({button:0});
document.activeElement=links[2];drawer.listeners.close();
assert.equal(summary.focused,true,'the link is hidden when the menu closes');
summary.focused=false;
menu.open=true;
document.listeners.focusin({target:links[3]});
assert(menu.open,'internal focus movement keeps links available');
for(const event of [{key:'Tab'},{key:'Escape',defaultPrevented:true},{key:'Escape',isComposing:true}]){
  menu.listeners.keydown(event);
  assert(menu.open);
  assert(!summary.focused);
}
const sceneClose={closest:s=>s==='dialog.mission-theater'?{}:null};
document.listeners.focusin({target:sceneClose});
document.listeners.click({button:0,target:sceneClose});
assert(menu.open,'scene dismissal must not hide its launcher');
const outsideLink={closest:s=>s==='a'?outsideLink:null,matches:()=>false};
document.listeners.focusin({target:outsideLink});
document.listeners.click({button:0,ctrlKey:true,target:outsideLink});
assert(menu.open,'modified clicks outside preserve the menu');
document.listeners.focusin({target:new E('input')});
assert(!menu.open&&!summary.focused,'focus continues to the chart without moving back');
assert(!document.listeners.keydown,'the menu cannot consume Escape from other controls');
menu.open=true;
let handled=false;
menu.listeners.keydown({key:'Escape',preventDefault(){handled=true;}});
assert(!menu.open&&summary.focused&&handled,'in-menu Escape restores focus');
menu.open=true;document.listeners.click({button:0,target:new E('outside')});assert.equal(menu.open,false);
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

for(const event of [{button:1},{button:0,ctrlKey:true},{button:0,metaKey:true},{button:0,shiftKey:true},
  {button:0,altKey:true},{button:0,defaultPrevented:true}]){
  assert.equal(isWorkspaceLinkActivation(event,links[2]),false);
  menu.open=true;links[2].listeners.click(event);
  assert.equal(menu.open,true);
}
assert.equal(isWorkspaceLinkActivation({button:0},links[2]),true);
assert.equal(isWorkspaceLinkActivation({button:0},{target:'_blank'}),false);
assert.equal(isWorkspaceLinkActivation({button:0},{target:'_SELF'}),true);
assert.equal(isWorkspaceLinkActivation({button:0},{hasAttribute:key=>key==='download'}),false);
