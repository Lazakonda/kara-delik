import assert from 'node:assert/strict';
import { fitAxis, readAxisTicks } from '../src/image-axis.js';

const positions = [.11, .25, .39, .53, .67, .81];
const points = (ys, price, x=.91) => ys.map((y, i) => ({ x, y, price: price(y,i) }));
const ordinary = points(positions, y => 600 - 100 * y);
const accepted = fitAxis(ordinary);
assert.equal(accepted?.count,6);
assert.equal(accepted.upper,589);
assert.equal(accepted.lower,519);
assert.equal(accepted.ticks[2].price,561);

const withNoise = [
  ...ordinary,
  {x:.90,y:.251,price:577}, // duplicate OCR token in one row
  {x:.90,y:.56,price:810},  // unrelated OCR token
  {x:Infinity,y:.43,price:570}, {x:.91,y:-.8,price:1000}, null,
];
assert.equal(fitAxis(withNoise)?.count,6);
assert.deepEqual(fitAxis(ordinary.toReversed())?.ticks,accepted.ticks);
const diagnostics={};
assert.equal(fitAxis([
  ...ordinary,
  ...points(positions, y => 2500 - 72 * y, .90), // competing OCR price labels in the same cluster
], diagnostics),null);
assert.equal(diagnostics.conflict,true);
const separated = [
  ...points([.08,.17,.26,.35],y=>200-y*20),
  ...points([.56,.66,.76,.86],y=>125-y*90),
];
assert.equal(fitAxis(separated),null);
assert.equal(fitAxis(points(positions,y=>20+5*y)),null); // inverted scale
assert.equal(fitAxis(points([.1,.14,.2], y=>100-y)),null); // tiny span
assert.equal(fitAxis(points(positions, y=>Number.MAX_VALUE * (1-y)*2)),null); // non-finite slope
const negatives=fitAxis(points(positions, y=>-5 - 2*y));
assert(negatives && negatives.upper < 0 && negatives.upper > negatives.lower);

const tsv = ['level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext',
  '5\t1\t1\t1\t1\t1\t50\t10\t35\t8\t75\t100.250',
  '5\t1\t1\t1\t1\t2\t50\t30\t40\t8\t75\t99.950',
].join('\n');
assert.equal(readAxisTicks(tsv,100,100).length,0); // decimal/group ambiguity retains its conservative guard
assert.deepEqual(readAxisTicks(tsv,100,100,true).map(tick=>tick.price),[100.25,99.95]);
console.log('Axis confidence fixtures passed: competing columns, split scales, duplicate rows, outliers, and negative prices.');

const {scanNextStep}=await import('../src/scan-review.js');
assert.deepEqual(scanNextStep({bodies:30,structure:true,axis:'missing',axisReason:'conflicting-scales'}),['conflicting-scale','calibrate']);

const decimalTsv=['3834.765','3803,335','0.125','100.250','99.950'].map((value,i)=>
  `5	1	1	1	1	1	50	${10+i*12}	35	8	75	${value}`).join('\n');
assert.deepEqual(readAxisTicks(decimalTsv,100,100).map(t=>t.price),[3834.765,3803.335,.125]);

const {readPriceLabel}=await import('../src/image-axis.js');
for (const clean of ['3.834,765','3,834.765','3834.765','3 , 834 . 765',' 3834,765 ']) {
  assert.deepEqual(readPriceLabel(clean), {price:3834.765,ambiguous:false});
}
assert.deepEqual(readPriceLabel('−1.234.567,89'), {price:-1234567.89,ambiguous:false});
assert.deepEqual(readPriceLabel('1,234,567'), {price:1234567,ambiguous:false});
for (const invalid of ['3834 765','3834.765 3819.050','3834.765\n3819.050','3,83.765','3.83.765','3,,834.765','3.834,76,5','1.23,456','1'.repeat(400)]) {
  assert.equal(readPriceLabel(invalid),null,invalid);
}
const jitters=[.009,-.002,.003,-.002,.002,-.008];
const jittered=fitAxis(points(positions,(y,i)=>600-100*(y-jitters[i])));
assert.equal(jittered?.count,6);
assert(Math.abs((jittered.upper+jittered.lower)/2-554)<.2);
assert.notEqual(jittered.upper,jittered.ticks[0].price,'a noisy endpoint does not set the entire scale');
console.log('OCR price grouping, multi-token rejection and multi-label calibration passed.');

// Missing or damaged OCR metadata must not count as trusted price evidence.
const corruptMetadata=[
 '5\t1\t1\t1\t1\t1\t5\t18\t30\t8\tbroken\t210.50',
 '5\t1\t1\t1\t1\t1\t5\t30\t30\t8\tInfinity\t209.50',
 '5\t1\t1\t1\t1\t1\t30\t42\t-2\t8\t90\t208.50',
 '5\t1\t1\t1\t1\t1\t5\t54\t30\t0\t90\t207.50',
 '5\t1\t1\t1\t1\t1\t5\t66\t30\t8\t90\t206.50',
].join('\n');
assert.deepEqual(readAxisTicks(corruptMetadata,100,100).map(({price})=>price),[206.50]);
