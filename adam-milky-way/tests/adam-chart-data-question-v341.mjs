import assert from 'node:assert/strict';
import {isAdamChartDataQuestion,adamChartDataRows} from '../src/adam-chart-data-question.js';
const tr=(_,label)=>label;
for(const question of [
  'Bu grafik canlı mı?', 'GRAFİK VERİSİ NEREDEN GELİYOR?', 'Bu mum verisi ne kadar güncel?',
  'Son mum ne zaman kapandı?', 'is this chart live?',
])assert(isAdamChartDataQuestion(question),question);
for(const message of [
  'Grafik', 'canlı al', 'Grafik canlı mı? XAUUSD al', 'SMA ne demek?',
  'XAUUSD grafik veri kaynağı', 'Grafik veri kaynağı ve bana SL ver',
])assert(!isAdamChartDataQuestion(message),message);
const base={symbol:'XAU/USD',interval:'5',readiness:{
  visible:true,kind:'latest',headline:'Eldeki son kapanmış mumlar',
  detail:'biquote · Son mum kapanışı: 2026-12-18 05:15:00 UTC',lastClosed:12345}};
assert.match(adamChartDataRows(base,tr).join(' '),/canlı fiyat kotasyonu değildir/);
assert.match(adamChartDataRows({...base,streaming:true},tr).join(' '),/Ayrı bir canlı kotasyon var/);
for(const kind of ['closed','stale','offline','archive','history','replay','paused','refreshing']){
  const rows=adamChartDataRows({...base,streaming:true,readiness:{...base.readiness,kind,headline:kind}},tr);
  assert(rows.includes(kind));
  assert(!rows.join(' ').includes('Ayrı bir canlı kotasyon var'));
}
assert.match(adamChartDataRows({...base,readiness:{visible:false}},tr).join(' '),/mum grafiği aç/);
const loading=adamChartDataRows({...base,readiness:{visible:true,kind:'loading',headline:'Yükleniyor',lastClosed:null}},tr).join(' ');
assert.doesNotMatch(loading,/biquote|kotasyon|UTC/);
console.log('ADAM chart data draft: narrow intent, real readiness rows, no false live status.');
