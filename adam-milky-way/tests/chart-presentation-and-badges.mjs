import assert from 'node:assert/strict';
import {chartPresentations,heikinAshiBars} from '../src/chart-presentation.js';
const bars=[[300,10,14,8,12],[600,12,16,11,14],[1800,50,56,48,54]];
const copy=structuredClone(bars);
assert.deepEqual(heikinAshiBars(bars,5),[[300,11,14,8,11],[600,11,16,11,13.25],[1800,52,56,48,52]]);
assert.deepEqual(bars,copy,'the visual transformation must never mutate real OHLC');
assert.deepEqual(chartPresentations.map(r=>r[0]),['candles','line','area','markers','stepped','ohlc','hollow','heikin','baseline','columns']);
console.log('Ten chart views and isolated synthetic candles.');
