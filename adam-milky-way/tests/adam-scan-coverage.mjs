import assert from 'node:assert/strict';
import {asksAdamScanCoverage as ask,formatAdamScanCoverage as format} from '../src/adam-scan-coverage.js';
for(const s of ['neden 30/167','Neden sadece 4 / 167 sembol değerlendirildi?','tarama kapsamı','taramada neden eksik piyasa var','why only 30/167 markets'])assert(ask(s),s);
for(const s of ['tetik neden yok','işlem önerisi ver','30/167','neden 30/167 tp ver','tarama iptal et','senaryo tara','neden alarm çalmadı'])assert(!ask(s),s);
const tr=(_en,tr)=>tr;
assert.match(format(null,tr),/Henüz açıklanacak/);
const report={total:167,coverage:{checked:167,assessed:30,pending:0,issues:38,expiredAssessments:91,expiredSessions:8},dataReasons:{refresh:91,context:34,stale:4,closed:5,unknown:0}};
const text=format(report,tr);
assert.match(text,/30\/167 piyasa değerlendirildi, 167 kontrol edildi/);
assert.match(text,/91 eski değerlendirme · 8 seans yeniden doğrulanacak/);
assert.match(text,/38 veri sorunu: Üst zaman dilimi eksik 34 · Güncel olmayan mumlar 4/);
assert(!text.includes('Ayar değişti'));assert(!text.includes('TP'));
assert.match(text,/Değerlendirilemeyen piyasa/);
console.log('ADAM scan coverage questions and separate reasons (pending, stale, source, session) pass.');

const splitContext={total:8,coverage:{checked:7,assessed:1,issues:4,pending:1,closed:1,awaitingClose:1},
 dataReasons:{context:4},symbolStatus:[
  {symbol:'EUR/USD',code:'context',contextDetail:'not-configured'},
  {symbol:'USD/JPY',code:'context',contextDetail:'gaps'},
  {symbol:'GBP/USD',code:'context',contextDetail:'provider-limit'},
  {symbol:'XAG/USD',code:'context',contextDetail:'unknown-future-enum'},
  {symbol:'XAU/USD',code:'closed',contextDetail:'gaps'},
  {symbol:'BTC/USD',code:'deferred',contextDetail:'provider-limit'},
  {symbol:'ETH/USD',code:'checked'}
 ]};
const grouped='Üst zaman dilimi ayrıntısı: doğrudan H1 yapılandırılmamış 1 · kaynak sınırı 1 · üst dilim geçmişi kesintili 1 · ayrıntı kayıtlı değil 1';
assert.ok(format(splitContext,tr).includes(grouped));
assert.ok(format(splitContext).includes('Higher timeframe detail: direct H1 not configured 1'));
assert.ok(format({...splitContext,symbolStatus:[{symbol:'eur/usd',code:'context',contextDetail:'gaps'},...splitContext.symbolStatus]},tr).includes(grouped));
for(const report of [
 {...splitContext,symbolStatus:null},
 {...splitContext,dataReasons:{context:3}},
 {...splitContext,dataReasons:{context:5}},
 {...splitContext,symbolStatus:splitContext.symbolStatus.map(row=>({...row,contextDetail:null}))},
 {...splitContext,symbolStatus:[...splitContext.symbolStatus,{symbol:'EUR/USD',code:'checked'}]}
])assert.ok(!format(report,tr).includes('Üst zaman dilimi ayrıntısı:'));
