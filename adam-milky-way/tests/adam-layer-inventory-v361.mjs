import assert from 'node:assert/strict';
import {isAdamLayerInventory,chartLayerInventory} from '../src/adam-layer-inventory.js';
const catalog={fvg:['FVG','FVG'],breaks:['BOS / CHoCH','BOS / CHoCH'],channelWatch:['Channel','Kanal geçişleri']};
const phrase=(_,tr)=>tr;
assert(isAdamLayerInventory('Grafikte hangi göstergeler açık?'));
assert(isAdamLayerInventory('Açık indikatörler'));
assert(!isAdamLayerInventory('Açık indikatörler ve SMA aç'));
assert.deepEqual(chartLayerInventory({catalog,enabled:['fvg','fvg','unknown','breaks'],phrase}),{
 active:['FVG','BOS / CHoCH'],preset:null,focused:null});
assert.deepEqual(chartLayerInventory({catalog,enabled:['fvg'],spotlight:'channelWatch',phrase}),{
 active:['Kanal geçişleri'],preset:['FVG'],focused:'Kanal geçişleri'});
assert.equal(chartLayerInventory({catalog,enabled:['fvg'],spotlight:'unknown',phrase}),null);
assert.equal(chartLayerInventory({catalog,enabled:null,phrase}),null);
console.log('Indicator inventory: displayed state and temporary spotlight stay distinct.');
