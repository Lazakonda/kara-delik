import assert from 'node:assert/strict';
import {isAdamChannelSummary,adamChannelSummary} from '../src/adam-channel-summary.js';
const phrase=(_,tr)=>tr;
const active={roof:10,floor:5,startsAt:20,knownAt:30,roofTests:[
  {firstAt:40,lastAt:40,extremeAt:40,price:10,outcome:'touched'},
  {firstAt:90,lastAt:90,extremeAt:90,price:10,outcome:'touched'}],floorTests:[]};
assert(isAdamChannelSummary('Kanal geçişini özetle'));
assert(isAdamChannelSummary('Çatı zemin özeti'));
for(const q of ['Kanal nedir?','Kanal özeti ve emir gönder','BOS nerede?'])assert(!isAdamChannelSummary(q));
const report=adamChannelSummary({cutoff:65,snapshot:{state:'watching-break',active,transition:{
  breakAt:60,confirmedAt:70,newBandKnownAt:80
}}},{phrase}).join('\n');
assert.match(report,/geri test bekleniyor/);
assert.match(report,/Çatı 10 · Deneme 1 \| Zemin 5 · Deneme 0/);
assert.match(report,/Eski kanal dışında kapanış · 60/);
assert.doesNotMatch(report,/Geri test tuttu|Yeni kanal teyit edildi/);
assert.equal(adamChannelSummary(null,{phrase}),null);
assert.equal(adamChannelSummary({cutoff:65,snapshot:{state:'invalid'}},{phrase}),null);
assert.doesNotMatch(adamChannelSummary({cutoff:65,snapshot:{state:'forming'}},{phrase}).join(' '),/Deneme 0/);
console.log('ADAM channel summary: validated boundaries, confirmed historical events only, no action.');
