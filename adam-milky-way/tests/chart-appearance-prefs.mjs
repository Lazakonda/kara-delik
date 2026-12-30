import assert from 'node:assert/strict';
import {axisCandleLabel,createAppearancePrefs,normalizeAppearance} from '../src/chart-appearance-prefs.js';
const store=new Map();
const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
const prefs=createAppearancePrefs(storage);
assert.equal(prefs.read().horizontalGrid,true);
assert.equal(prefs.read().axisLabelSize,12);
assert.equal(normalizeAppearance({axisLabelSize:11}).axisLabelSize,11);
assert.equal(prefs.set('horizontalGrid',false).saved,true);
assert.equal(prefs.set('horizontalGrid','false').kind,'invalid');
assert.equal(prefs.set('ohlc',false).kind,'changed');
assert.equal(prefs.set('gridColor','#AbC123').settings.gridColor,'#abc123');
assert.equal(prefs.set('gridColor','url(https://example.com)').kind,'invalid');
assert.equal(prefs.set('axisLabelSize',999).settings.axisLabelSize,15);
assert.equal(prefs.set('unknown',9).kind,'invalid');
assert.equal(createAppearancePrefs(storage).read().ohlc,false);
assert.equal(prefs.reset().settings.ohlc,true);
assert.equal(createAppearancePrefs({getItem(){throw Error('unavailable')},setItem(){throw Error('blocked')}}).set('watermark',false).saved,false);
assert.equal(normalizeAppearance(null).priceLabel,true);
const at=Date.parse('2026-12-18T20:30:00Z')/1000;
assert.match(axisCandleLabel(at,'tr-TR','UTC'),/20:30/);
assert.match(axisCandleLabel(at,'tr-TR','Europe/Istanbul'),/23:30/);
assert.match(axisCandleLabel(at,'tr-TR','nonexistent'),/20:30/);
console.log('Display-only chart prefs: strict validation, blocked storage, safe reset, visual Istanbul vs UTC.');

// The actual panel must restore a rejected or clamped field even when its
// underlying preference did not change, so the UI cannot show a false value.
const {mountChartAppearancePanel}=await import('../src/chart-appearance-panel.js');
class Element {
 constructor(tag,doc){this.tag=tag;this.doc=doc;this.dataset={};this.children=[];this.events=new Map();this.value='';this.textContent='';}
 append(...nodes){this.children.push(...nodes);}
 replaceChildren(...nodes){this.children=nodes;}
 contains(node){return this===node||this.children.some(child=>child.contains(node));}
 setAttribute(){}
 addEventListener(type,fn){this.events.set(type,fn);}
 focus(){this.doc.activeElement=this;}
 get valueAsNumber(){return this.value===''?NaN:Number(this.value);}
}
const doc={createElement(tag){return new Element(tag,doc);},activeElement:null};
const find=(node,test)=>test(node)?node:node.children.map(child=>find(child,test)).find(Boolean);
const model=createAppearancePrefs(null);
const panel=mountChartAppearancePanel(doc,{phrase:en=>en,read:()=>({canvas:[{id:'axisLabelSize',type:'number',label:'Axis size',value:model.read().axisLabelSize,min:9,max:15}]}),change:(id,value)=>model.set(id,value)});
panel.open();find(panel.element,n=>n.id==='mw-appearance-tab-canvas').events.get('click')();
const field=()=>find(panel.element,n=>n.dataset.preference==='axisLabelSize');
const edit=value=>{const input=field();input.focus();input.value=value;input.events.get('change')();return field().value;};
assert.equal(edit('15'),'15');
assert.equal(edit('99'),'15','unchanged clamped value must reconcile');
assert.equal(doc.activeElement,field(),'keyboard focus must stay on the current field');
assert.equal(edit(''),'15','invalid empty field must reconcile');
assert.match(panel.element.children[2].textContent,/invalid|unavailable/i);
assert.equal(model.read().axisLabelSize,15);
assert.equal(edit('9'),'9');
assert.equal(edit('-25'),'9');
