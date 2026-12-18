import assert from 'node:assert/strict';
import {readAdamBreakRow as read,readAdamBreakExplanation,pinAdamBreakRow as pin,currentPinnedAdamBreak as resolve} from '../src/adam-break-selection.js';
const a={kind:'BOS',side:'up',level:10,closedAt:300,previousClose:9,close:11};
const b={kind:'CHoCH',side:'down',level:9,closedAt:600,previousClose:11,close:8};
const snapshot={scope:'chart-a',result:{cutoff:900,rows:[b,a]}};
assert.deepEqual(read('2. kırılım mumuna git'),{index:2,kind:null});
assert.deepEqual(read('2. BOS’u grafikte göster'),{index:2,kind:'BOS'});
assert.deepEqual(read('Focus CHoCH 1'),{index:1,kind:'CHoCH'});
for(const q of ['4. BOS’u grafikte göster','BOS nerede','BTC için 2. BOS’u grafikte göster','2. kırılımı çiz'])assert.equal(read(q),null);
assert.equal(pin(snapshot,read('2. CHoCH mumuna git')),null);
const selected=pin(snapshot,read('2. BOS’u grafikte göster'));
assert.equal(resolve(selected,snapshot),a);
assert.equal(resolve(selected,{...snapshot,scope:'chart-b'}),null);
assert.equal(resolve(selected,{...snapshot,result:{cutoff:1200,rows:[b,a]}}),null);
assert.equal(resolve(selected,{...snapshot,result:{cutoff:900,rows:[b,{...a,close:12}]}}),null);
assert.equal(resolve(selected,{...snapshot,result:{cutoff:900,rows:[a,a]}}),null);
console.log('Break focus: exact listed evidence and original closed cutoff, no ordinal substitution.');
for(const q of ['Peki hangi mumda oldu?', 'Fitil mi, kapanış mı?', 'kapanis teyitli mi?']){
 assert.deepEqual(readAdamBreakExplanation(q,{hasFocus:true}),{selected:true},q);
 assert.equal(readAdamBreakExplanation(q),null,q);
}
for(const q of ['Bu BOS fitil mi kapanış mı?', 'o kırılım kapanış teyitli mi?'])
 assert.deepEqual(readAdamBreakExplanation(q),{selected:true},q);
for(const q of ['BTC BOS fitil mi kapanış mı?', 'kapanış teyitli mi ve emir aç', 'temas etti mi?'])
 assert.equal(readAdamBreakExplanation(q,{hasFocus:true}),null,q);
