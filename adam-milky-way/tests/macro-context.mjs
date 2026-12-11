import assert from 'node:assert/strict';
import {parseMacroTime,normalizeMacroEvent,describeMacroEvent,macroSources,macroSourcesForSymbol,mountMacroContext,macroContextKey} from '../src/macro-context.js';
const event={title:'New release',source:'bls',when:'2026-12-16T16:30+03:00',window:30};
const when=Date.parse('2026-12-16T13:30Z');
assert.equal(parseMacroTime(event.when),when);
assert.equal(parseMacroTime('2028-02-29T00:00Z'),Date.parse('2028-02-29T00:00Z'));
for(const bad of ['2026-02-29T16:30Z','2026-12-16T16:30','2026-12-16T16:30-00:00',
  '2026-12-16T16:30+14:01','2026-12-16T24:00Z','2026-12-16T16:30:60Z','2026-12-16T16:30+03:60'])
  assert.equal(parseMacroTime(bad),null);
assert.equal(normalizeMacroEvent({...event,source:'__proto__'}),null);
assert.equal(normalizeMacroEvent({...event,title:'  '}),null);
assert.equal(normalizeMacroEvent({...event,window:999}),null);
assert.equal(describeMacroEvent(event,when-1800001).kind,'upcoming');
assert.equal(describeMacroEvent(event,when-1800000).kind,'watch-window');
assert.equal(describeMacroEvent(event,when+1800001).kind,'past');
assert.equal(describeMacroEvent({...event,at:1},when).event.at,when);
assert.deepEqual(Object.values(macroSources).map(source=>new URL(source.url).hostname),['www.bls.gov','www.federalreserve.gov','www.bea.gov']);

assert.deepEqual(macroSourcesForSymbol('EUR/USD'),{ids:['ecb','eurostat','fed','bls','bea'],missing:[]});
assert.deepEqual(macroSourcesForSymbol('USD/JPY').ids,['fed','bls','bea','boj']);
assert.deepEqual(macroSourcesForSymbol('XAU/EUR').ids,['gold','ecb','eurostat']);
assert.deepEqual(macroSourcesForSymbol('BTC/USD').ids,['sec','fed','bls','bea']);
assert.deepEqual(macroSourcesForSymbol('COPPERUSDT').ids,['copper','fed']);
assert.deepEqual(macroSourcesForSymbol('XCU/USD').ids,['copper','fed','bls','bea']);
assert.deepEqual(macroSourcesForSymbol('USD/GHS').missing,['GHS']);
assert.deepEqual(macroSourcesForSymbol('CAD/CHF').ids,['boc','snb']);
assert.deepEqual(macroSourcesForSymbol('WTI').ids,['oil','steo','fed']);
assert.deepEqual(macroSourcesForSymbol('MSFT').ids,['msft','fed']);
assert.deepEqual(macroSourcesForSymbol('').ids,[]);
assert.equal(normalizeMacroEvent({...event,source:'ecb'}).source,'ecb');

class Node {
  constructor(tag){this.tag=tag;this.children=[];this.events={};this.style={};this.textContent='';}
  append(...nodes){this.children.push(...nodes);}
  setAttribute(){}
  addEventListener(k,handler){this.events[k]=handler;}
  remove(){this.removed=true;}
}
const calls=[], storage=new Map();
const doc={createElement:tag=>new Node(tag),defaultView:{setInterval:()=>1,clearInterval:id=>calls.push(id)}};
const anchor=new Node('div');anchor.ownerDocument=doc;
const control=mountMacroContext(anchor,{phrase:(_,tr)=>tr,now:()=>when,storage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)}});
const panel=anchor.children[0], form=panel.children[3], inputs=form.children.slice(0,4).map(row=>row.children[0].children[2]);
const shown=()=>panel.children[2].children.filter(x=>!x.hidden).map(x=>new URL(x.children[0].href).hostname);
control.setSymbol('EUR/USD');
assert.match(panel.children[0].textContent,/EUR\/USD/);
assert.match(panel.children[1].textContent,/Canlı haber akışı yok/);
assert.deepEqual(shown(),['www.bls.gov','www.federalreserve.gov','www.bea.gov','www.ecb.europa.eu','ec.europa.eu']);
control.setSymbol('BTC/USD');
assert.ok(shown().includes('www.sec.gov'));
assert.ok(!shown().includes('www.ecb.europa.eu'));
control.setSymbol('USD/GHS');assert.match(panel.children[1].textContent,/GHS/);
control.setSymbol('NOK/DKK');assert.equal(panel.children[2].hidden,true);assert.match(panel.children[1].textContent,/doğrulanmış kaynak tanımlı değil/);
inputs[0].value=event.title;inputs[1].value=event.when;
form.events.submit({preventDefault(){}});
assert.equal(JSON.parse(storage.get(macroContextKey)).at,when);
assert.match(panel.children[5].textContent,/Elle girildi/);
assert.match(panel.children[5].textContent,/13:30 UTC/);
form.children[5].events.click();assert.equal(panel.children[5].textContent,'');
assert.equal(storage.has(macroContextKey),false);
control.destroy();assert.equal(panel.removed,true);assert.deepEqual(calls,[1]);
console.log('Manual macro context: official links, explicit timezone, watch-window boundaries, local storage, and form cleanup.');
