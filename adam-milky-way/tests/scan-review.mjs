import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const source = readFileSync(new URL('../src/scan-review.js', import.meta.url), 'utf8');
const { scanNextStep } = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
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

