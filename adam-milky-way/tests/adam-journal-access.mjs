import assert from 'node:assert/strict';
import {normalizeAdam} from '../src/adam-conversation.js';
import {readAdamJournalAccess,adamJournalRows} from '../src/adam-journal-access.js';
const read=text=>readAdamJournalAccess(text,normalizeAdam);
assert.deepEqual(read('Bu sembolün günlüğünü listele'),{kind:'list',limit:5});
assert.deepEqual(read('Son 3 günlük kaydını listele'),{kind:'list',limit:3});
assert.deepEqual(read('Son -1 günlük kaydını listele'),{kind:'limit'});
assert.equal(read('Tüm yerel günlüğü JSON yedekle').kind,'backup');
assert.equal(read('Günlüğü yedekle').kind,'clarify');
for(const q of ['Gerçek işlem aç','Günlüğü sil','Tüm yerel günlüğü JSON yedekle ve sil','CSV dışa aktar','Evet'])assert.equal(read(q),null);
const base={id:'b',symbol:'BTC/USD',interval:'5m',time:5000,side:1,mode:'breakout',note:'private'};
const paper={id:'p',symbol:'BTC/USD',interval:'15',time:7500,anchor:[100,105,95,102],
 decision:'skip',note:'private',mode:'pullback',ruleVersion:'2',source:'Kraken',horizon:12,createdAt:8000000};
const rows=adamJournalRows([base,{...base,id:'wrong',time:9000,symbol:'XAU/USD'},{}],[paper],'BTC/USD',1);
assert.deepEqual(rows,{total:2,rows:[{kind:'paper',time:7500,interval:'15m',decision:'skip'}]});
assert.equal(adamJournalRows([base],[],'BTC/USD',5).rows[0].note,undefined);
console.log('ADAM journal: scoped safe display, strict local whole-backup intent and no mutation command.');
