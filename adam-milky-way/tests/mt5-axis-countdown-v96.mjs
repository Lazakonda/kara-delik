import test from 'node:test';
import assert from 'node:assert/strict';
import * as module from '../src/image-axis.js';

function fixture() {
  const width = 124, height = 100, contentWidth = 100;
  const bytes = new Uint8ClampedArray(width * height * 4);
  function paint(x, y, color) { bytes.set([...color, 255], (y * width + x) * 4); }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) paint(x, y, [158,158,158]);
  for (let x = 0; x < 98; x++) paint(x, 55, [32,156,150]);
  for (let y = 55; y <= 63; y++) for (let x = 46; x <= 98; x++) {
    paint(x, y, y >= 57 && y <= 63 && x % 3 === 0 ? [255,255,255] : [32,156,150]);
  }
  paint(74, 32, [255,255,255]);
  paint(38, 60, [255,255,255]);
  const sample = (x, y) => [...bytes.slice((y * width + x) * 4, (y * width + x) * 4 + 3)];
  return {width,height,contentWidth,bytes,sample};
}
test('MT5 banner masking removes white quote/timer glyphs, not regular white ticks or a thin line', () => {
  const {width,height,contentWidth,bytes,sample} = fixture();
  module.maskMt5AxisBanner?.(bytes,width,height,contentWidth);
  assert.deepEqual(sample(72,60), [158,158,158]);
  assert.deepEqual(sample(75,59), [158,158,158]);
  assert.deepEqual(sample(74,32), [255,255,255]);
  assert.deepEqual(sample(38,60), [255,255,255]);
  assert.deepEqual(sample(12,55), [32,156,150]);
});
test('clock and countdown labels with preserved colons never parse as price ticks', () => {
  for (const clock of ['02:09:09','09:47','00:13','09 : 47']) assert.equal(module.readPriceLabel(clock), null);
  assert.equal(module.readPriceLabel('3772.470')?.price,3772.47);
  assert.equal(module.readPriceLabel('46879.70')?.price,46879.70);
});
