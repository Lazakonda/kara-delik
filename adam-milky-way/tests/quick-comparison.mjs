import assert from 'node:assert/strict';
import { comparisonIntent, describeQuickComparison, mountQuickComparison } from '../src/quick-comparison.js';

const labels = (en, tr) => tr;
const formatters = { timeLabel: time => 'UTC ' + time, formatPrice: String };
const scope = { symbol:'XAU/USD', interval:'60', broker:'Exness Demo' };
const candidate = {
  state:'match', provenance:'same-source', market:'XAU/USD', interval:'60', label:'exness demo',
  start:3600, end:7200, candles:[[3600,99,103,97,100],[7200,110,114,108,111]],
  observed:[[99,103,97,101],[110,114,108,113]],
};
const fixture = { axis:'auto', scope, match:candidate };
let card = describeQuickComparison(fixture, labels, formatters, 'Fiyat farkı ne?');
assert.match(card.headline, /Olası/);
assert.equal(card.action, 'review');
assert.match(card.detail, /UTC 3600 → UTC 7200/);
assert.match(card.detail, /bağımsız olarak doğrulanmadı/);
assert.match(card.answer, /yaklaşık fark 2/);
card = describeQuickComparison({ ...fixture, position:0 }, labels, formatters, 'Fiyat farkı ne?');
assert.match(card.answer, /UTC 3600.*yaklaşık fark 1/);
assert.match(describeQuickComparison(fixture, labels, formatters, 'Eşleşme kesin mi?').answer, /doğrulanmadı/);
assert.equal(comparisonIntent('Hangi GÜN?'), 'time');
assert.equal(comparisonIntent('Neden eşleşmedi?'), 'status');
assert.equal(comparisonIntent('Şimdi alayım mı?'), 'unsupported');

const mismatch = describeQuickComparison({ ...fixture, scope:{ ...scope, broker:'Other Co.' } }, labels, formatters, 'Tarih nedir?');
assert.match(mismatch.headline, /Güvenilir eşleşme yok/);
assert(!mismatch.detail.includes('3600'));
assert.match(mismatch.answer, /bilinmiyor/);
assert.equal(describeQuickComparison({ ...fixture, scope:{ ...scope, interval:'1' } }, labels, formatters).action, 'match');
const shapeOnly = describeQuickComparison({ ...fixture, match:{...candidate, provenance:'other-source',label:'Kraken'} }, labels, formatters, 'Fiyat farkı ne?');
assert.match(shapeOnly.headline, /Yalnızca benzer/);
assert.match(shapeOnly.answer, /eşzamanlı piyasa farkı değil/);
const unclear = describeQuickComparison({ ...fixture, axis:'missing' }, labels, formatters, 'Tarih nedir?');
assert.equal(unclear.action,'calibrate');
assert.match(unclear.answer, /bilinmiyor/);
const disputed = describeQuickComparison({ ...fixture, match:{state:'ambiguous', candidates:[candidate, {...candidate,start:36000,end:39600,label:'Exness Demo'}]} }, labels, formatters, 'Hangi gün?');
assert.equal(disputed.action,null);
assert.equal(disputed.candidateText.length,2);
assert.match(disputed.answer,/Doğrulanmış tarih yok/);

const snapshot = { requested:true, symbol:'XAU/USD', interval:60, source:'public', close:120, lastClosed:10800, stale:true };
const nonMatch = { ...fixture, match:{ state:'no-data' }, live:snapshot };
const offered = describeQuickComparison(nonMatch, labels, formatters, 'Güncel fiyat?');
assert.equal(offered.action,'archive');
assert.match(offered.latestNote,/Yalnızca son veri referansı.*eski veri/);
assert.match(offered.answer,/UTC 10800/);
assert.equal(describeQuickComparison({...nonMatch,live:{...snapshot,requested:false}}, labels, formatters).latestNote,'');
assert(!describeQuickComparison({...nonMatch,live:{...snapshot,symbol:'BTC/USD'}}, labels, formatters, 'Güncel fiyat?').answer.includes('120'));
assert.equal(describeQuickComparison({...fixture,visible:false}).visible,false);

class Node {
  constructor(tag) { this.tag = tag; this.children = []; this.events = {}; this.textContent = ''; this.value = ''; }
  append(...nodes) { this.children.push(...nodes); }
  after(node) { this.sibling = node; }
  replaceChildren(...nodes) { this.children = nodes; }
  addEventListener(name, fn) { this.events[name] = fn; }
  setAttribute(key,value) { this[key] = value; }
}
globalThis.document = { createElement: tag => new Node(tag) };
const hook = new Node('div');
const events = [];
const panel = mountQuickComparison(hook, {match:()=>events.push('match'),review:()=>events.push('review')});
panel.update({...fixture,imageId:'first'},labels,formatters);
assert.equal(panel.element.hidden,false);
const action=panel.element.children[6];
action.events.click();
assert.deepEqual(events,['review']);
const form = panel.element.children[7];
const input = form.children[0];
const answer = panel.element.children[8];
input.value='Fiyat farkı ne?';
form.events.submit({preventDefault(){}});
assert.match(answer.textContent,/yaklaşık fark 2/);
panel.update({ ...fixture, match:null, imageId:'next' },labels,formatters);
assert.equal(input.value,'');
assert.equal(answer.hidden,true);
console.log('Quick comparison: scoped matching, ambiguity, explicit current reference, safe question, and mount tests passed.');

