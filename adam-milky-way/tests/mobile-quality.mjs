import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = name => readFileSync(new URL('../src/' + name + '.js', import.meta.url), 'utf8');
const mod = name => import('data:text/javascript;base64,' + Buffer.from(source(name)).toString('base64'));
const { checkScreenshotFile, checkScreenshotDimensions, moveImageCursor, screenshotDecodeFailure } = await mod('screenshot-input');
const { detectCandles, runCandleWorker, scanScreenshot } = await mod('screenshot-candles');
const { withRecognitionAbort } = await import('../src/image-axis.js');
const { scanNextStep } = await mod('scan-review');

assert.equal(checkScreenshotFile({ size: 0, type: 'image/png' }), 'empty');
assert.equal(checkScreenshotFile({ size: 12000001, type: 'image/png' }), 'size');
assert.equal(checkScreenshotFile({ size: 100, type: 'image/gif', name: 'chart.png' }), 'type');
assert.equal(checkScreenshotFile({ size: 100, type: '', name: 'chart.jpg' }), null);
assert.equal(checkScreenshotFile({ size: 100, type: 'image/webp' }), null);
assert.equal(checkScreenshotFile({ size: 100, type:'image/heic' }),null);
assert.equal(checkScreenshotFile({ size: 100, type:'',name:'Chart.HEIF' }),null);
assert.equal(screenshotDecodeFailure({type:'image/heif'}),'decode-heif');
assert.equal(screenshotDecodeFailure({type:'image/jpeg'}),'decode');
assert.equal(checkScreenshotDimensions(80, 79), 'small');
assert.equal(checkScreenshotDimensions(6000, 5000), 'dimensions');
assert.equal(checkScreenshotDimensions(13000, 80), 'dimensions');
assert.equal(checkScreenshotDimensions(1920, 1080), null);
assert.deepEqual(moveImageCursor([0, .5], 'ArrowLeft'), [0, .5]);
assert.deepEqual(moveImageCursor([.5, .5], 'ArrowDown', true), [.5, .6]);
assert.deepEqual(moveImageCursor([.5, 1], 'ArrowDown', true), [.5, 1]);
assert.deepEqual(scanNextStep({ scanPending: true }), ['rescanning', null]);
assert.deepEqual(scanNextStep({ scanError: true }), ['rescan-failed', 'crop']);

const frame = { pixels: new Uint8ClampedArray(800 * 440 * 4), width: 800, height: 440 };
for (let i = 0; i < frame.pixels.length; i += 4) {
  frame.pixels.set([160, 160, 160, 255], i);
}
assert.deepEqual(detectCandles(frame.pixels, frame.width, frame.height), { marks: [], points: [] });
assert.deepEqual(detectCandles(new Uint8ClampedArray(80 * 100 * 4), 80, 100), { marks: [], points: [] });
const chart = structuredClone(frame);
for (let x = 75; x < 680; x += 25) {
  const y = Math.floor(160 + x / 10);
  for (let offset = -7; offset < 18; offset++) {
    const body = offset >= 0 && offset <= 10;
    for (let shift = 0; shift < (body ? 7 : 1); shift++) {
      const index = ((y + offset) * chart.width + x + shift) * 4;
      chart.pixels.set(x % 2 && body ? [25, 140, 30, 255] : [30, 30, 30, 255], index);
    }
  }
}
assert.ok(detectCandles(chart.pixels, chart.width, chart.height).points.length >= 20);
const phone = structuredClone(chart);
const paint = (x,y,color) => phone.pixels.set(color,(y*phone.width+x)*4);
for(let y=0;y<62;y++)for(let x=0;x<800;x++)paint(x,y,[23,29,35,255]);
for(let y=62;y<440;y++)paint(688,y,[17,18,20,255]);
for(const [x,y] of [[700,176],[713,181],[726,185]]) {
  for(let dy=-7;dy<18;dy++)for(let dx=0;dx<(dy>=0&&dy<=10?7:1);dx++)paint(x+dx,y+dy,[28,28,28,255]);
}
const corrected = detectCandles(phone.pixels,phone.width,phone.height);
assert(corrected.points.length>=20);
assert(corrected.points.every(([x,y])=>x<688/800&&y>=62/440),'phone price-scale UI is not candle evidence');

const mock = (handler) => ({
  stopped: 0, posted: 0,
  postMessage(payload, transfers) { this.posted++; assert.deepEqual(transfers, [payload.pixels.buffer]); handler?.(this, payload); },
  terminate() { this.stopped++; },
});
const responder = mock((worker, frame) => queueMicrotask(() => worker.onmessage({ data: { result: detectCandles(frame.pixels, frame.width, frame.height, frame.palette) } })));
const result = await runCandleWorker(responder, chart, 'standard');
assert.deepEqual(result, detectCandles(chart.pixels, chart.width, chart.height));
assert.equal(responder.stopped, 1);
const slow = mock();
const stop = new AbortController();
const pending = runCandleWorker(slow, chart, 'standard', stop.signal);
stop.abort();
slow.onmessage({ data: { result } });
await assert.rejects(pending, { name: 'AbortError' });
assert.equal(slow.stopped, 1);
const declined = mock();
await assert.rejects(runCandleWorker(declined, chart, 'standard', stop.signal), {name:'AbortError'});
assert.equal(declined.posted, 0);
assert.equal(declined.stopped, 1);
const unresponsive = new AbortController();
let started = false;
const hung = withRecognitionAbort(unresponsive.signal, () => { started = true; return new Promise(() => {}); });
await Promise.resolve();
assert.equal(started, true);
unresponsive.abort();
await assert.rejects(hung, { name: 'AbortError' });
assert.equal(await withRecognitionAbort(new AbortController().signal, () => 42), 42);
await assert.rejects(scanScreenshot({}, undefined, 'standard', stop.signal), { name: 'AbortError' });

console.log('Mobile scan checks passed: file types/dimensions, keyboard movement, blank input, crop states, worker transfers and abort, OCR queue recovery.');
