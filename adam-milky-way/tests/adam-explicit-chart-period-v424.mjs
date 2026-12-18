import assert from 'node:assert/strict';
import {readAdamExplicitChartPeriod} from '../src/adam-explicit-chart-period.js';
const btc={name:'BTC/USD'};
const config={liveIntervals:['5','15','30','60','120','240','480','720','1440'],
 resolveSymbol: text=>text==='btc ac'?{kind:'resolved',instrument:btc}:null};
const read=text=>readAdamExplicitChartPeriod(text,config);
for(const [text,wanted] of [['BTC’yi 4 saatlik aç','240'],['bana grafikte btc h4 aç','240'],['15 dakikalık grafiği aç','15'],['grafiği 5 dk aç','5'],['1 günlük grafik aç','1440']])
 assert.equal(read(text)?.interval,wanted,text);
assert.equal(read('BTC’yi 4 saatlik aç').instrument,btc);
assert.equal(read('1 dakikalık aç').kind,'period-unsupported');
assert.equal(read('99 saatlik aç').kind,'period-unsupported');
assert.equal(read('4 saat veya 1 saat aç').kind,'period-ambiguous');
assert.equal(read('bilinmeyen 4 saatlik aç').kind,'symbol-unknown');
for(const query of ['BTC 4 saatlik işlem aç','BTC 4 saatte analiz','4 saatlik açma','EURUSD’ye geç','BTC 4 saatlik aç ve işlem öner','BTC 4 saatlik aç sonra fikrini söyle'])assert.equal(read(query),null,query);
console.log('Chart intent distinguishes explicit symbol+timeframe, period-only, ambiguity, unsupported, and order/analysis requests.');
