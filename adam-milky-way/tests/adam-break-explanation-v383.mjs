import assert from 'node:assert/strict';
import {readAdamBreakExplanation,readAdamBreakConfirmation,formatAdamBreakExplanation,pinAdamBreakRow,currentPinnedAdamBreak} from '../src/adam-break-selection.js';
assert.deepEqual(readAdamBreakExplanation('2. BOS nasıl teyit edildi?'),{index:2,kind:'BOS'});
assert.deepEqual(readAdamBreakExplanation('Bu kırılımın kanıtı ne?'),{selected:true});
assert.deepEqual(readAdamBreakExplanation('explain choch 3'),{index:3,kind:'CHoCH'});
for(const text of ['4. kırılım nasıl teyit edildi','burada kırılım mı','bunu grafikte çiz','bu kırılım nasıl teyit edilmedi','explain break 1 and trade']) assert.equal(readAdamBreakExplanation(text),null);
for(const [q,kind] of [
 ['Kırılım teyitli mi, yoksa sadece fitil mi?',null],['Kırılım kapanışla teyitli mi?',null],
 ['Peki BOS teyitli mi?','BOS'],['Bu CHoCH onaylı mı?','CHoCH'],['Was this break confirmed or just a wick?',null],
])assert.deepEqual(readAdamBreakExplanation(q),{selected:true,confirmation:true,kind});
for(const q of ['BOS teyitli mi ve grafikte çiz','Kırılım beklenir mi?','BOS teyitli mi ve al','Fitil nedir?','Kırılım kesin mı olur?'])
 assert.equal(readAdamBreakConfirmation(q),null,q);
const up={kind:'BOS',side:'up',level:100,previousClose:100,close:101,closedAt:120};
const down={kind:'CHoCH',side:'down',level:100,previousClose:101,close:99,closedAt:180};
const tr={phrase:(_,tr)=>tr,price:x=>x.toFixed(2),time:x=>x+' UTC'};
assert.match(formatAdamBreakExplanation(up,tr).join('\n'),/Önceki kapanış: 100\.00\nTeyit kapanışı: 101\.00/);
assert.match(formatAdamBreakExplanation(down,tr).join('\n'),/seviyenin altında kapandı/);
assert.equal(formatAdamBreakExplanation({...up,close:100},tr),null);
assert.equal(formatAdamBreakExplanation({...down,previousClose:99},tr),null);
assert.equal(formatAdamBreakExplanation(null,tr),null);
const s={scope:'Kraken/BTC',result:{cutoff:180,rows:[down,up]}};
const pin=pinAdamBreakRow(s,readAdamBreakExplanation('2. BOS nasıl teyit edildi?'));
assert.equal(currentPinnedAdamBreak(pin,s),up);
assert.equal(currentPinnedAdamBreak(pin,{...s,scope:'biquote/XAU'}),null);
assert.equal(currentPinnedAdamBreak(pin,{...s,result:{...s.result,cutoff:240}}),null);
console.log('ADAM break explanation: exact scoped list row, both closing prices, no wick confirmation or forecast.');
