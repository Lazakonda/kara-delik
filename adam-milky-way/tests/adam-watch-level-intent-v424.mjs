import assert from 'node:assert/strict';
import {readAdamWatchLevelIntent as read} from '../src/adam-watch-level-intent.js';
assert.deepEqual(read('zemin neresi gafikte göster,'),{roles:['floor'],trigger:false,wantsChart:true});
assert.deepEqual(read('tetik noktalarını göster'),{roles:['roof','floor'],trigger:true,wantsChart:false});
assert.deepEqual(read('çatı nerede'),{roles:['roof'],trigger:false,wantsChart:false});
assert.equal(read('zemin nerede ama grafikte gösterme'),null);
assert.equal(read('zemin alarmı kur'),null);
assert.equal(read('adasdsa'),null);
console.log('User watch level phrases, typo, no forced handoff and no alarm/entry confusion passed.');
