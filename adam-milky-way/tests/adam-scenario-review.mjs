import assert from 'node:assert/strict';
import {studyEvidenceAnswer,studyWaitingReason as waitReason,studyReviewAnswer as review} from '../src/adam-scenario-view.js';
const ctx={price:n=>n.toFixed(2),time:String,t:(_,tr)=>tr};
const levels={direction:1,entry:100,stop:97,target:106};
const before={period:'5',closeTime:1000,scan:{cost:2,horizon:12},selection:{kind:'conditional',mode:'pullback',levels}};
const cmp=(selection={},extra={})=>review(before,{...before,...extra,selection:{...before.selection,...selection}},ctx);
const same=cmp();
assert.match(same.text,/Aynı kapanış[\s\S]*Yön ve görünen seviyeler aynı[\s\S]*yeni mum kapanmadı/);
assert.equal(same.details,'Mum kapanışı: 1300');
const changed=cmp({levels:{...levels,entry:101,target:108}}, {closeTime:1300,scan:{cost:4,horizon:16}});
assert.match(changed.text,/Yeni kapanış[\s\S]*Giriş eşiği 100.00 → 101.00 · TP 106.00 → 108.00/);
assert.doesNotMatch(changed.text,/SL |yeni mum kapanmadı/);
assert.match(changed.details,/1300 → 1600[\s\S]*Maliyet 2,00 → 4,00[\s\S]*12 → 16 mum/);
const reverted=cmp({kind:'hold',levels:null});
assert.match(reverted.text,/Eski seviyeler güncel değil/);
assert.doesNotMatch(reverted.text,/100.00|TP|SL/);
assert.match(cmp({kind:'confirmed'}).text,/Güncel grafik teyit veriyor/);
assert.match(review({...before,selection:{...before.selection,kind:'confirmed'}},before,ctx).text,/Teyit artık geçerli değil/);
assert.match(cmp({levels:{...levels,direction:-1,stop:103,target:94}}).text,/Yön değişti/);
assert.match(cmp({mode:'push-up'}).text,/senaryo değişti/);
assert.doesNotMatch(cmp({levels:{...levels,entry:100.001}}).text,/Giriş eşiği/);
const scoped={...before,symbol:'XAU/USD',provider:'biquote'};
assert.match(waitReason(scoped,ctx),/XAU\/USD · 5 dk · biquote[\s\S]*1300[\s\S]*Geri test[\s\S]*100.00/);
assert.match(waitReason({...scoped,scan:{trace:[{mode:'push-up',trend:1,reason:'distance'}]},
  selection:{kind:'hold'}},ctx),/giriş yoktu.*tetik uzak/);
assert.match(waitReason({...scoped,scan:{split:true},selection:{kind:'hold'}},ctx),/İki yönün puanları/);
assert.match(waitReason({...scoped,selection:{kind:'managed'}},ctx),/mevcut planı izliyordu/);
assert.match(waitReason({...scoped,selection:{kind:'confirmed'}},ctx),/bekleme kararı yoktu/);
const evidence={...scoped,closeTime:1800000000,scan:{at:1800000300,inputBars:280,scanned:256,tests:2048,skipped:1}};
const receipt=studyEvidenceAnswer(evidence,ctx);
assert.match(receipt,/XAU\/USD · 5 dk · biquote/);
assert.match(receipt,/2027-01-15 08:05 UTC/);
assert.match(receipt,/280 kapanmış mum.*256 adet 24 mumluk pencere.*2048 kural kontrolü/);
assert.match(receipt,/1 pencere, eksik mum nedeniyle atlandı/);
for(const patch of [{at:1800000000},{inputBars:279},{tests:-1},{skipped:undefined}]){
  assert.match(studyEvidenceAnswer({...evidence,scan:{...evidence.scan,...patch}},ctx),/doğrulayamadım/);
}
console.log('Scenario review: accurate candle times, changed levels only, cost and horizon, withdrawn/reversed plan, no new close.');
