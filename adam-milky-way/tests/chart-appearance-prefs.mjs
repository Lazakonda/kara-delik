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

// A synchronous redraw on change must not remove the next click target
// or overwrite a draft in a different input.
let useTurkish=false,locked=false;
const settings=mountChartAppearancePanel(doc,{
 phrase:(en,tr)=>useTurkish?tr:en,
 read:()=>({canvas:[
  {id:'horizontalGrid',type:'check',value:model.read().horizontalGrid,label:'Grid',disabled:locked},
  {id:'axisLabelSize',type:'number',value:model.read().axisLabelSize,label:'Size',min:9,max:15}
 ]}),
 change(id,value){const result=model.set(id,value);settings.refresh();return result;}
});
const control=id=>find(settings.element,n=>n.dataset.preference===id);
settings.open();find(settings.element,n=>n.id==='mw-appearance-tab-canvas').events.get('click')();
const grid=control('horizontalGrid'),size=control('axisLabelSize');
size.focus();size.value='14';size.events.get('change')();
assert.equal(control('horizontalGrid'),grid);
assert.equal(control('axisLabelSize'),size);
assert.equal(model.read().axisLabelSize,14);
size.value='1';model.set('horizontalGrid',false);settings.refresh();
assert.equal(grid.checked,false);assert.equal(size.value,'1');
size.value='';size.events.get('change')();assert.equal(size.value,'14');
size.value='99';size.events.get('change')();assert.equal(size.value,'15');
assert.equal(control('horizontalGrid'),grid);
grid.checked=true;grid.events.get('change')();assert.equal(model.read().horizontalGrid,true);
locked=true;settings.refresh();assert.equal(control('horizontalGrid').disabled,true);
useTurkish=true;settings.refresh();
assert.equal(find(settings.element,n=>n.id==='mw-appearance-tab-canvas').textContent,'Tuval');
control('axisLabelSize').value='1';settings.close();settings.open();
assert.equal(control('axisLabelSize').value,'15');

// Range context is chart-local, not the UTC date of either endpoint.
const instant=s=>Date.parse(s)/1000;
const pair=(a,b)=>[[instant(a)],[instant(b)]];
for(const language of ['tr-TR','en-GB']){
 const years=pair('2025-12-31T00:00Z','2026-12-31T00:00Z');
 const show=(bars,zone,detail=false)=>bars.map(([t])=>axisCandleLabel(t,language,zone,bars,detail));
 for(const zone of ['UTC','Europe/Istanbul','America/New_York','Europe/London']){
  const labels=show(years,zone);
  assert.notEqual(labels[0],labels[1],zone+' year boundary');
  const hover=show(years,zone,true);
  assert.match(hover[0],/2025/);assert.match(hover[1],/2026/);
 }
 const localNewYear=pair('2026-12-31T20:55Z','2026-12-31T21:00Z');
 assert.match(show(localNewYear,'Europe/Istanbul',true)[1],/2027/);
 const sameYear=pair('2026-12-31T23:55Z','2027-01-01T00:00Z');
 assert.deepEqual(show(sameYear,'America/New_York'),sameYear.map(([t])=>axisCandleLabel(t,language,'America/New_York')));
 for(const [zone,bars,before,after] of [
  ['America/New_York',pair('2026-11-01T05:00Z','2026-11-01T06:00Z'),'UTC-4','UTC-5'],
  ['Europe/London',pair('2026-10-25T00:55Z','2026-10-25T01:55Z'),'UTC+1','UTC+0']
 ]){
  for(const detail of [false,true]){
   const labels=show(bars,zone,detail);
   assert(labels[0].endsWith(before)&&labels[1].endsWith(after),labels.join(' vs '));
   assert(labels.every(value=>value.includes('01:')));
  }
  const single=[bars[1]];
  assert(show(single,zone)[0].endsWith(after),'panning into only the second hour retains its offset');
 }
 const spring=pair('2026-03-08T06:55Z','2026-03-08T07:00Z');
 const springLabels=show(spring,'America/New_York');
 assert.match(springLabels[0],/01:55/);assert.match(springLabels[1],/03:00/);
 assert(!springLabels.some(value=>value.includes('UTC')));
}
assert.equal(axisCandleLabel(NaN,'tr-TR','UTC'), '');
assert.equal(axisCandleLabel(Number.MAX_VALUE,'en-GB','UTC'), '');
console.log('Local year changes, repeated hours, spring transition and pan boundaries passed.');
