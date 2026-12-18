import assert from 'node:assert/strict';
import {readAdamWatchLevelIntent as read} from '../src/adam-watch-level-intent.js';
assert.deepEqual(read('zemin neresi gafikte göster,'),{roles:['floor'],trigger:false,wantsChart:true});
assert.deepEqual(read('tetik noktalarını göster'),{roles:['roof','floor'],trigger:true,wantsChart:true});
assert.deepEqual(read('çatı nerede'),{roles:['roof'],trigger:false,wantsChart:false});
assert.equal(read('zemin nerede ama grafikte gösterme'),null);
assert.equal(read('zemin alarmı kur'),null);
assert.equal(read('adasdsa'),null);
for(const input of ['çizgilerini çiz','kanalın çizgilerini çiz','ADAM, grafiğe kanalı işaretle lütfen'])
 assert.deepEqual(read(input),{roles:['roof','floor'],trigger:false,wantsChart:true},input);
for(const input of ['sadece tez yaz','bir çizgi çiz','kanalın çizgilerini sil','çizgilerini çiz ve emir aç','kanalı çiz ve tp ver','grafikte zemin gösterme'])
 assert.equal(read(input),null,input);
console.log('User watch level phrases, typo, no forced handoff and no alarm/entry confusion passed.');

for(const [query,roles,trigger] of [
 ['Çatı kaç?', ['roof'], false], ['ADAM, zemin ne?', ['floor'], false],
 ['Çatı ve zemin', ['roof','floor'], false], ['Tetik seviyesi ne?', ['roof','floor'], true],
 ['Bu grafikte tetik kaçta?', ['roof','floor'], true]
])assert.deepEqual(read(query),{roles,trigger,wantsChart:false},query);
for(const q of ['Çatı nedir?', 'Tetik ne ve emir aç?', 'Zemin kaç ve çizme'])assert.equal(read(q),null,q);
