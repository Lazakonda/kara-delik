import assert from 'node:assert/strict';
import {mountAdamPlusMenu} from '../src/adam-plus-menu.js';
class Node {
 constructor(doc){this.doc=doc;this.children=[];this.listeners={};this.attrs=new Map();this.hidden=false;this.disabled=false;}
 append(...nodes){this.children.push(...nodes);}
 setAttribute(k,v){this.attrs.set(k,String(v));}
 getAttribute(k){return this.attrs.get(k)??null;}
 removeAttribute(k){this.attrs.delete(k);}
 addEventListener(k,fn){this.listeners[k]=fn;}
 contains(node){return node===this||this.children.some(x=>x.contains(node));}
 focus(){this.doc.activeElement=this;}
}
const doc={createElement(){return new Node(this);},addEventListener(k,fn){this[k]=fn;}};
doc.body=new Node(doc);doc.activeElement=doc.body;
const editor=new Node(doc);
let resolve,preview=null;
const api=mountAdamPlusMenu({document:doc,phrase:(_,tr)=>tr,available:()=>true,
 getPreview:()=>preview,onRemove:()=>{preview=null;},onCapture:()=>new Promise(r=>{resolve=r;}),
 getTeachMode:()=>false,onTeachMode:()=>{}});
const [trigger,panel]=api.element.children,capture=panel.children[0].children[1],teach=panel.children[1].children[1];
const begin=()=>{trigger.listeners.click();assert.equal(doc.activeElement,capture);return capture.listeners.click();};
const complete=()=>{preview={url:'blob:test',scope:{symbol:'BTC/USD',interval:'5',source:'Kraken'}};resolve({kind:'ready'});};
let pending=begin();complete();await pending;
assert.equal(doc.activeElement,trigger);assert(panel.hidden);
pending=begin();editor.focus();doc.click({target:editor});complete();await pending;
assert.equal(doc.activeElement,editor,'delayed result must not steal message focus');
assert(panel.hidden);
pending=begin();api.close();trigger.listeners.click();
assert.equal(doc.activeElement,teach);
complete();await pending;
assert.equal(doc.activeElement,teach,'delayed result must not interrupt a newly opened menu');
assert.equal(panel.hidden,false);
api.close();
pending=begin();editor.focus();doc.click({target:editor});resolve({kind:'failed'});await pending;
assert.equal(doc.activeElement,editor);
console.log('ADAM attachment focus stays with the active editor/menu during an asynchronous capture.');
