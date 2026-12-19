import assert from 'node:assert/strict';
import {readScanSymbolCoverage as read,formatScanSymbolCoverage as format} from '../src/adam-scan-symbol-coverage.js';
const tr=(_,tr)=>tr;
for(const x of ['hangi semboller değerlendirilemedi','taramada hangi piyasalar elendi'])
 assert.deepEqual(read(x),{kind:'examples'});
for(const x of ['taramada neden XAU/USD değerlendirilmedi','XAU/USD işlem aç','XAU/USD TP ver','hangi semboller'])
 assert.equal(read(x),null);
assert.deepEqual(read('EUR/USD tarama durumu'),{kind:'symbol',target:'eur/usd'});
const report={symbolStatus:[{symbol:'EUR/USD',source:'biquote',code:'context'},{symbol:'BTC/USD',source:'Kraken',code:'checked'},{symbol:'XAU/USD',code:'not-started'},{symbol:'WTI',code:'closed'}]};
assert.equal(format(read('EURUSD tarama durumu'),report,tr),'EUR/USD · biquote · üst zaman dilimi eksik');
assert.match(format(read('XAUUSD neden taranmadı'),report,tr),/kontrol başlamadı/);
assert.equal(format(read('taramada hangi semboller elendi'),report,tr),'Bu taramadan örnekler · 1 kayıtlı veri sorunu\nEUR/USD · üst zaman dilimi eksik');
assert.match(format(read('SOLUSD tarama durumu'),report,tr),/kapsamında değil/);
const routeReport={symbolStatus:[{symbol:'XAG/USD',source:'biquote',code:'context',contextDetail:'not-configured'}]};
assert.match(format(read('XAGUSD tarama durumu'),routeReport,tr),/doğrudan H1 okuması yapılandırılmamış/);
console.log('Scan symbol status: only real scan candidates, checked and closed are not errors, exact symbol aliases.');

const gap={symbol:'XAG/USD',code:'context',source:'biquote',contextDetail:'gaps',contextEvidence:{interval:'H1',observed:23,required:24}};
assert.match(format(read('XAG/USD tarama durumu'),{symbolStatus:[gap]},tr),/H1: 23\/24 penceredeki kapanmış mum/);
const overlap={...gap,contextDetail:'overlap',contextEvidence:{interval:'H4',observed:17,required:18}};
assert.match(format(read('XAG/USD tarama durumu'),{symbolStatus:[overlap]},tr),/H4: 17\/18 birebir mum eşleşmesi/);
for(const row of [
 {...gap,contextDetail:'provider-limit'}, {...gap,code:'closed'},
 {...gap,contextEvidence:{...gap.contextEvidence,observed:24}},
 {...gap,contextEvidence:{...gap.contextEvidence,interval:'D1'}},
 {...gap,contextEvidence:{...gap.contextEvidence,required:19}}
])assert.doesNotMatch(format(read('XAG/USD tarama durumu'),{symbolStatus:[row]},tr),/H[14]:/);
