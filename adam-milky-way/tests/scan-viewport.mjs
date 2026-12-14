import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const mod = await import('data:text/javascript;base64,' + Buffer.from(
  readFileSync(new URL('../src/scan-viewport.js', import.meta.url))).toString('base64'));
const { defaultScanViewport, scanViewportBounds, clampImageCursor, safeScenarioPlot, scanClipRect, stepScanViewport, imagePosition, scenarioLevelIsVisible } = mod;

const frame = [360, 500], image = [1080, 1920];
const flat = scanViewportBounds(...frame, ...image);
assert.ok(Math.abs(flat[1]) < 1e-9);
assert.ok(Math.abs(flat[3] - 500) < 1e-9);
assert.deepEqual(imagePosition(180, 250, flat), [.5, .5]);
let zoomed = stepScanViewport(defaultScanViewport, 'in', frame, image);
assert.equal(zoomed.zoom, 1.35);
zoomed = stepScanViewport(zoomed, 'in', frame, image);
zoomed = stepScanViewport(zoomed, [900, -900], frame, image);
const atEdge = scanViewportBounds(...frame, ...image, zoomed);
assert.equal(atEdge[0], 0);
assert.equal(atEdge[1] + atEdge[3], frame[1]);
assert.deepEqual(stepScanViewport(zoomed, 'reset', frame, image), defaultScanViewport);
assert.ok(Math.abs(imagePosition(20, 70, atEdge)[0] - (20 / atEdge[2])) < .0001);
assert.deepEqual(scanViewportBounds(0, 500, 1080, 1920), [0, 0, 0, 0]);
assert.ok(clampImageCursor([.5, 0], atEdge, frame)[1] > 0, 'keyboard cursor stays in the visible source slice');

const evidence = Array.from({ length: 20 }, (_, i) => ({ left: .1 + i * .03, right: .11 + i * .03, upper: .24, lower: .74 }));
const derived = safeScenarioPlot(null, evidence, { top: .29, bottom: .69 });
assert.ok(Math.abs(derived.right - .68) < .0001);
assert.equal(scenarioLevelIsVisible(derived, .52), true);
assert.equal(scenarioLevelIsVisible(derived, .14), false, 'toolbar inside image is not the plot');
assert.equal(scenarioLevelIsVisible(derived, .27), false, 'calibration trims otherwise valid candle bounds');
assert.equal(scenarioLevelIsVisible(derived, .8), false);
assert.equal(scenarioLevelIsVisible(derived, NaN), false);
assert.equal(safeScenarioPlot(null, evidence.slice(0, 6), null), null);
const selected = safeScenarioPlot([.08, .18, .77, .65], evidence, { top: .25, bottom: .80 });
assert.deepEqual(selected, { left: .08, right: .85, top: .25, bottom: .80 });
assert.equal(scenarioLevelIsVisible(selected, .78), true);
assert.equal(scenarioLevelIsVisible(selected, .81), false);
assert.equal(safeScenarioPlot([.1, .1, .2, .2], evidence, { top: .5, bottom: .8 }), null);
assert.deepEqual(scanClipRect({ left: .1, right: .8, top: .3, bottom: .7 }, [-250, -220, 790, 970], 360, 500),
  [0, 71, 360, 459]);
assert.equal(scanClipRect({ left: .1, right: .2, top: .1, bottom: .2 }, [-250, -220, 790, 970], 360, 500), null);

console.log('Viewport zoom/pan/reset, source-coordinate mapping and out-of-plot scenario guard passed.');

class DomNode {
  constructor(tag) { this.tag = tag; this.children = []; this.attributes = {}; this.listener = {}; }
  append(...children) { this.children.push(...children); }
  before(element) { this.previous = element; }
  setAttribute(name, value) { this.attributes[name] = value; }
  getAttribute(name) { return this.attributes[name] ?? null; }
  addEventListener(name, callback) { this.listener[name] = callback; }
  focus() { document.activeElement = this; }
}
globalThis.document = { createElement: tag => new DomNode(tag) };
const anchor = new DomNode('div');
anchor.id = 'stage';
let lastCommand;
const render = mod.createScanViewport(anchor, command => { lastCommand = command; });
const state = { visible: true, mode: 'original', zoom: 1, hasCrop: false, busy: false, axisBusy: false, selecting: false };
const phrase = (_, tr) => tr;
render(state, phrase);
const [title, mode, tools] = anchor.previous.children;
const [toolsLabel, body] = tools.children;
const [detail, zoom, pan, recover] = body.children;
assert.equal(tools.tag,'details');
assert.equal(toolsLabel.textContent,'Görsel araçları');
assert.notEqual(tools.open,true);
tools.open=true;
assert.equal(title.textContent, 'Görsel görünümü');
assert.deepEqual(mode.children.map(button => button.textContent), ['Orijinal', 'Mum izleri', 'Senaryo']);
assert.equal(mode.children[0].attributes['aria-pressed'], 'true');
assert.match(detail.textContent, /Çizimler kapalı/);
assert.equal(pan.hidden, true);
assert.equal(zoom.children[1].disabled, true);
assert.equal(recover.children[1].disabled, true);
mode.children[2].listener.click();
assert.equal(lastCommand, 'estimated');
render({ ...state, mode: lastCommand, zoom: 1.8, hasCrop: true, axisBusy: true }, phrase);
assert.match(zoom.children[1].attributes['aria-label'], /180%/);
assert.equal(zoom.children[1].attributes['aria-controls'], 'stage');
assert.equal(pan.hidden, false);
assert.equal(recover.children[1].disabled, false);
assert.equal(recover.children[3].attributes['aria-disabled'], 'true');
recover.children[3].listener.click();
assert.equal(lastCommand, 'estimated', 'in-flight scale read cannot be restarted');
render({ ...state, mode: lastCommand }, phrase);
assert.equal(recover.children[3].attributes['aria-disabled'], 'false');
recover.children[3].listener.click();
assert.equal(lastCommand, 'axis');
assert.match(detail.textContent, /dışındaki seviyeler çizilmez/);
const [crop, clear, calibrate]=recover.children;
render({ ...state, hasCrop:true },phrase);
clear.focus();
render({ ...state, hasCrop:true, busy:true },phrase);
assert.equal(document.activeElement, clear);
assert.equal(clear.disabled,false);
for(const button of [clear,crop,calibrate]){
  assert.equal(button.getAttribute('aria-disabled'),'true');
  button.listener.click();
  assert.equal(lastCommand,'axis','no image reading action can reenter while busy');
}
render({ ...state, hasCrop:true },phrase);
assert.equal(document.activeElement,clear,'failed reset preserves the previous crop and retry focus');
assert.equal(clear.getAttribute('aria-disabled'),'false');
render({ ...state, hasCrop:false },phrase);
assert.equal(document.activeElement,crop,'successful reset offers a new crop');
assert.equal(clear.disabled,true);
render({ ...state, visible: false }, phrase);
assert.equal(anchor.previous.hidden, true);
assert.equal(tools.open,false);
console.log('Viewer controls: modes, recovery, zoom labels, keyboard-accessible element semantics and hidden state passed.');
