import assert from 'node:assert/strict';
import {normalizeAdam} from '../src/adam-conversation.js';
import {readAdamArchiveCsv,checkAdamArchivePlan} from '../src/adam-archive-csv.js';
import {buildAdamCandleCsv} from '../src/adam-candle-csv.js';
import {parseImportedCsv} from '../src/csv-import.js';
for(const [text,intent] of [
 ['ADAM, CSV içe aktar','select'],['CSV önizle','preview'],['CSV aktarımını onayla','apply'],
 ['CSV önizlemesini iptal et','cancel'],['Evet',null],['CSV indir',null],
 ['Grafiği sil, CSV aktarımını onayla',null],
 ['CSV aktarımını onayla?','clarify'],['CSV aktarımını onayla？','clarify'],
 ['“Confirm CSV import”','clarify'],['«CSV aktarımını onayla»','clarify'],
 ['CSV önizlemesini iptal et?','clarify'],['Confirm CSV import!','apply']
])assert.equal(readAdamArchiveCsv(text,normalizeAdam),intent,text);
const series=Array.from({length:40},(_,i)=>[1700000100+i*300,99,102,97,100]);
const {csv}=buildAdamCandleCsv(series,{symbol:'XAU/USD',source:'biquote',interval:5,now:1750000000});
const buffer=s=>new TextEncoder().encode(s).buffer;
const parsed=parseImportedCsv(buffer(csv),5,['',''],true,'XAU/USD');
assert.deepEqual(parsed.series,series);
assert.deepEqual(parsed.identity,{symbol:'XAU/USD',source:'biquote',interval:5});
assert.throws(()=>parseImportedCsv(buffer(csv),5,['',''],true,'BTC/USD'),/csv-identity/);
assert.throws(()=>parseImportedCsv(buffer(csv),15,['',''],true,'XAU/USD'),/csv-identity/);
assert.throws(()=>parseImportedCsv(buffer(csv.replace('XAU/USD,biquote','BTC/USD,Kraken')),5,['',''],true,'XAU/USD'),/csv-identity/);
assert.throws(()=>parseImportedCsv(buffer(csv),5,['Other','+03:00'],true,'XAU/USD'),/csv-identity/);
assert.deepEqual(parseImportedCsv(buffer(csv),5,['biquote','+00:00'],true,'XAU/USD').series,series);
assert.equal(checkAdamArchivePlan({plan:{newBars:3}},100), 'ready');
assert.equal(checkAdamArchivePlan({plan:{newBars:3,changed:1}},100), 'conflict');
assert.equal(checkAdamArchivePlan({plan:{newBars:0}},100), 'unchanged');
assert.equal(checkAdamArchivePlan({plan:{newBars:3}},180001,0), 'expired');
console.log('ADAM archive CSV: exact intent, verified export identity, no conflicting overwrite.');
