import assert from 'node:assert/strict';
import {readAdamExplicitChartPeriod} from '../src/adam-explicit-chart-period.js';
import {correctChartText} from '../src/adam-dialogue.js';
import {readWorkspaceAction} from '../src/adam-local.js';
const btc={name:'BTC/USD'};
const config={liveIntervals:['5','15','30','60','120','240','480','720','1440'],
 resolveSymbol: text=>text==='btc ac'?{kind:'resolved',instrument:btc}:null};
const read=text=>readAdamExplicitChartPeriod(text,config);
for(const [text,wanted] of [['BTC’yi 4 saatlik aç','240'],['bana grafikte btc h4 aç','240'],['15 dakikalık grafiği aç','15'],['grafiği 5 dk aç','5'],['1 günlük grafik aç','1440']])
 assert.equal(read(text)?.interval,wanted,text);
for(const [query,interval] of [
 ['Günlük grafiğe geç','1440'],['Günlük grafiğe al','1440'],['Saatlik grafiğe geç','60'],
 ['4 saatlik grafiğe geç','240'],['Bu grafiği 15 dakikalık grafiğe al','15']
]){
 assert.deepEqual(read(query),{kind:'period',interval,instrument:null},query);
 assert.deepEqual(read(correctChartText(query)),{kind:'period',interval,instrument:null},query);
}
assert.equal(read('3 saatlik grafiğe geç').kind,'period-unsupported');
assert.equal(readAdamExplicitChartPeriod('Günlük grafiğe geç',{liveIntervals:['15']} ).kind,'period-unsupported');
assert.equal(read('Günlük aç'),null);
assert.equal(readWorkspaceAction('Günlük aç')?.id,'journal');
for(const q of ['Günlük grafiğe geçme','4 saatlik grafiğe geç ve alarm kur',
 'Günlük grafiğe geç veya başka grafik aç','BTC günlük grafiğe al','-4 saatlik grafiğe geç','1.5 saatlik grafiğe geç'])
 assert.equal(read(q),null,q);
const readMove=text=>readAdamExplicitChartPeriod(text,{...config,allowTransition:true});
for(const [q,fromInterval,interval] of [
 ['5 dakikadan 15 dakikaya geç','5','15'],['Grafiği 5 dk’dan 15 dk’ya al','5','15'],
 ['4 saatten 1 güne geç','240','1440'],['1 günden 1 saate çevir','1440','60'],
 ['5 dakikadan 5 dakikaya geç','5','5']
]){
 assert.deepEqual(readMove(q),{kind:'period-transition',fromInterval,interval},q);
 assert.deepEqual(readMove(correctChartText(q)),{kind:'period-transition',fromInterval,interval},q);
 assert.equal(read(q),null,q);
}
assert.deepEqual(readMove('7 dakikadan 15 dakikaya geç'),{kind:'period-unsupported',interval:'7'});
assert.deepEqual(readMove('5 dakikadan 7 dakikaya geç'),{kind:'period-unsupported',interval:'7'});
for(const q of ['5 dakikadan 15 dakikaya geçme','5 dakikadan 15 dakikaya geç ve alarm kur',
 '5 15 geç','5 dakikadan 15 dakikaya al sonra çiz','-5 dakikadan 15 dakikaya geç'])
 assert.equal(readMove(q),null,q);
assert.equal(read('BTC’yi 4 saatlik aç').instrument,btc);
assert.equal(read('1 dakikalık aç').kind,'period-unsupported');
assert.equal(read('99 saatlik aç').kind,'period-unsupported');
assert.equal(read('4 saat veya 1 saat aç').kind,'period-ambiguous');
assert.equal(read('bilinmeyen 4 saatlik aç').kind,'symbol-unknown');
for(const query of ['BTC 4 saatlik işlem aç','BTC 4 saatte analiz','4 saatlik açma','EURUSD’ye geç','BTC 4 saatlik aç ve işlem öner','BTC 4 saatlik aç sonra fikrini söyle'])assert.equal(read(query),null,query);
console.log('Chart intent distinguishes explicit symbol+timeframe, period-only, ambiguity, unsupported, and order/analysis requests.');
