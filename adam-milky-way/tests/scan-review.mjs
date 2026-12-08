import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/scan-review.js', import.meta.url), 'utf8');
const { scanNextStep, createScanReview } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const ready = { bodies: 30, structure: true, axis: 'auto', resolvedIdentity: true };
const cases = [
  [{upload:'reading'}, ['loading',null]], [{upload:'error'}, ['failed','replace']],
  [{selection:true}, ['selecting','crop']], [{calibration:true}, ['calibrating','calibrate']],
  [{bodies:0}, ['candles','crop']], [{structure:false}, ['candles','crop']],
  [{axis:'reading'}, ['scaling',null]], [{axis:'missing'}, ['no-scale','calibrate']],
  [{match:'searching'}, ['matching',null]], [{match:'match'}, ['matched','review']],
  [{unsupported:true}, ['unsupported','review']], [{monochrome:true}, ['mono','review']],
  [{resolvedIdentity:false}, ['no-identity','identity']], [{match:'no-data'}, ['no-data','identity']], [{match:'no-data',minutes:'1'}, ['no-data-m1','archive']],
  [{match:'insufficient'}, ['no-sequence','crop']], [{match:'ambiguous'}, ['several','review']],
  [{match:'none'}, ['no-match','review']], [{}, ['estimated','match']],
];
for (const [state, expected] of cases) assert.deepEqual(scanNextStep({ ...ready, ...state }), expected);
console.log('Screenshot review states passed:', cases.length);


class TestNode {
  constructor(tag) { this.tag = tag; this.children = []; this.attributes = {}; this.dataset = {}; this.listeners = {}; }
  append(...children) { this.children.push(...children); }
  before(child) { this.beforeNode = child; }
  setAttribute(key, value) { this.attributes[key] = value; }
  addEventListener(key, handler) { this.listeners[key] = handler; }
}
globalThis.document = { createElement: tag => new TestNode(tag) };
const anchor = new TestNode('div');
anchor.parentNode = {};
const upload = new TestNode('button');
upload.classList = { add() {} };
let action;
const render = createScanReview(anchor, upload, name => { action = name; });
const card = anchor.beforeNode;
const inspect = card.children[3].children[3];
const legend = card.children[4];
const tr = (_, turkish) => turkish;
render({ ...ready, visible:true, traces:32, inspection:false }, tr);
assert.equal(inspect.textContent, 'Görseli denetle');
assert.equal(inspect.attributes['aria-pressed'], 'false');
assert.equal(legend.hidden, true);
inspect.listeners.click();
assert.equal(action, 'inspection');
render({ ...ready, visible:true, traces:32, inspection:true, gapCount:2, inspectionRange:['2.100', '1.900'] }, tr);
assert.equal(inspect.attributes['aria-pressed'], 'true');
assert.equal(legend.hidden, false);
assert.match(legend.textContent, /Turkuaz.*2\.100.*sarı.*kanıtlamaz/);
render({ ...ready, visible:true, traces:32, inspection:true, upload:'reading' }, tr);
assert.equal(inspect.hidden, true);
assert.equal(legend.hidden, true);
console.log('Screenshot inspection control, legend, and reset passed.');
