import assert from 'node:assert/strict';
import {isAdamHistorySummary,adamReviewStats,formatAdamReviewSummary} from '../src/adam-history-summary.js';
for(const input of ['ADAM, Geçmiş test özeti','Backtest Özeti göster','Geçmiş doğrulama sonuçları','Backtest summary'])assert(isAdamHistorySummary(input),input);
for(const input of ['Backtest yap','Geçmiş test nedir?','Hatalı bir emir özeti','Backtest özeti ve al','EURUSD backtest özeti'])assert(!isAdamHistorySummary(input),input);
const result={total:5,resolved:2,meanNet:0,counts:{target:1,stop:1,open:1,untriggered:1,ambiguous:1}};
assert.deepEqual(adamReviewStats(result),result);
assert.equal(adamReviewStats({...result,meanNet:Infinity}).meanNet,null);
assert.equal(adamReviewStats({...result,total:6}),null);
assert.equal(adamReviewStats({...result,resolved:10}),null);
console.log('Existing historical results only; rejected unsupported starts and inconsistent samples.');

const br={stats:result,context:'XAU/USD · 60 dk · biquote',costs:'Masraf girilmedi · 0 bp',horizon:12,mode:'Kırılım',side:'Yükseliş',phrase:(_,tr)=>tr,format:String};
const detail=formatAdamReviewSummary(br);
assert.match(detail,/5 geçmiş örnek.*Hedef 1.*Geçersiz 1/);
assert.match(detail,/Sonuçlanan örnek az/);
assert.match(detail,/yeni test başlatılmadı/);
assert.doesNotMatch(detail,/0R|%/);
