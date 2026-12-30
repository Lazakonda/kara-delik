import assert from 'node:assert/strict';
import {watchChangeBadge} from '../src/watch-evidence-ui.js';
for(const [locale,zero,small] of [['tr-TR','%0','%0,01'],['en-US','0%','0.01%']]){
 for(const n of [.001,.009999,Number.MIN_VALUE]){
  assert.deepEqual(watchChangeBadge({change:n},{locale}),{text:'+<'+small,side:'up'});
  assert.deepEqual(watchChangeBadge({change:-n},{locale}),{text:'−<'+small,side:'down'});
 }
 assert.deepEqual(watchChangeBadge({change:0},{locale}),{text:zero,side:'flat'});
 assert.deepEqual(watchChangeBadge({change:-0},{locale}),{text:zero,side:'flat'});
 assert.deepEqual(watchChangeBadge({change:null},{locale}),{text:'—',side:'missing'});
 assert.equal(watchChangeBadge({change:1.234},{locale}).side,'up');
 assert.equal(watchChangeBadge({change:-1.234},{locale}).side,'down');
}
console.log('Sub-0.01% verified favorite changes stay directional, distinct from an actual zero or unavailable reading.');
