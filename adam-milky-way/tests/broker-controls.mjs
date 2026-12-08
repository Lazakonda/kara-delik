import assert from 'node:assert/strict';
import { mountBrokerControls, localizeBrokerControls } from '../src/broker-controls.js';
const ids = Object.create(null);
class Node {
  constructor(tag) { this.tagName=tag; this.children=[]; if (tag==='select') this.options=[]; }
  set id(value) { ids[value]=this; this.name=value; }
  append(...items) {
    for (const item of items) {
      item.previousElementSibling=this.children.at(-1);
      item.parent=this; this.children.push(item);
    }
  }
  before(other) { this.parent.children.splice(this.parent.children.indexOf(this),0,other); }
  closest() { return this.parent; }
  add(option, index) { this.options.splice(index,0,option); }
}
globalThis.document={ createElement: tag=>new Node(tag) };
globalThis.Option=class { constructor(text,value){this.textContent=text;this.value=value;} };
const root=new Node('main');
for (const id of ['lens','image-match-interval']) {
  const sel=new Node('select');sel.id=id;sel.options.push(new Option('5 min','5'));root.append(sel);
}
for(const id of ['history-file','csv']) {
  const lab=new Node('label'), inp=new Node('input');inp.id=id; lab.append(inp);root.append(lab);
}
const match=new Node('details');match.id='image-match-scope';root.append(match);
const byId=id=>ids[id];
mountBrokerControls(byId);
localizeBrokerControls(byId,(en,tr)=>tr);
assert.equal(ids.lens.options.filter(option=>option.value==='1').length,1);
assert.equal(ids.lens.options[0].textContent,'1 dk · CSV');
assert.equal(ids['image-match-interval'].options.find(option=>option.value==='1').textContent,'1 dk · CSV');
assert.match(ids['broker-archive-offset'].previousElementSibling.textContent,/UTC farkı/);
assert.match(ids['broker-chart-name'].previousElementSibling.textContent,/Aracı kurum/);
assert.equal(ids['broker-image-name'].parent.parent.parent,match);
console.log('Broker controls mounted and translated in the legacy control fixture.');
