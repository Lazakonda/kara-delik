import assert from 'node:assert/strict';
import { mountWorkshopLab } from '../src/workshop-lab.js';
import { mountExperiments } from '../lab/lab.js';
class Node {
 constructor(tag){this.tag=tag;this.dataset={};this.children=[];this.listeners={};this.open=false;}
 setAttribute(){}
 append(...items){this.children.push(...items);}
 after(x){this.next=x;}
 addEventListener(k,fn){this.listeners[k]=fn;}
}
globalThis.document={createElement:tag=>new Node(tag),getElementById:()=>null};
const anchor=new Node('main'),calls=[];
let loaded=0,attempt=0;
const update=mountWorkshopLab(anchor,(_,tr)=>tr,async()=>{
  if(++attempt===1)throw new Error('network');
  loaded++;
  return {mountExperiments: (root,v)=>{calls.push(['tools',v.embedded]);mountExperiments(root,v);},mountComparison:r=>calls.push(['compare',r.tag])};
});
assert.equal(loaded,0);
const d=anchor.next;
assert.equal(d.children[0].textContent,'Yapay zekâ denemeleri');
d.open=true;await d.listeners.toggle();
assert.match(d.children[2].textContent,/Tekrar denemek/);
await d.listeners.toggle();
assert.equal(loaded,1);
const labels=d.children[4].children.map(x=>x.id);
assert.deepEqual(labels,['adam-lab-ocr','adam-lab-journal','adam-lab-speech','adam-lab-summary','adam-lab-sentiment']);
assert.equal(calls.length,1);
const t=d.children[3];t.open=true;t.listeners.toggle();t.listeners.toggle();
assert.equal(calls.length,2);
update();assert.equal(loaded,1);
console.log('Embedded lab: lazy loading, recovery, one mount, isolated notes and no market-data demo.');
