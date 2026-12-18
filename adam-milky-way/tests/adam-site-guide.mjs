import assert from 'node:assert/strict';
import {readAdamSiteGuide as read,formatAdamSiteGuide as format} from '../src/adam-site-guide.js';
import {readAdamMarketCompare} from '../src/adam-market-compare.js';
const out=q=>format(read(q))?.join('\n');
for(const query of ['Sitede ne var?', 'Samanyolu özellikleri', 'Bütün site özelliklerini listele', 'site rehberi'])
 assert.match(out(query),/Grafik:.*İndikatörler[\s\S]*Paneller:.*Takiptekiler[\s\S]*Araştırma:.*Geçmiş test|Grafik:.*İndikatörler[\s\S]*Paneller:.*Takiptekiler[\s\S]*Araştırma:.*geçmiş test/i,query);
for(const [q,rule] of [
 ['İndikatrler nerde?', /Durum satırı → İndikatörleri aç/], ['Grafik ayarları nerede?', /dişli/],
 ['Takvim nasıl açılır?', /Paneller → Takvim/], ['Veri pennceresi nerede?', /Paneller → Veri penceresi/],
 ['İzleme listesi nerede?', /semboller için/], ['Takiptekiler ne yapar?', /senaryoları izler/],
 ['Alarmlar nerede?', /Paneller → Uyarılar/], ['Nesne ağacı nerede?', /Paneller → Nesne ağacı/],
 ['Atölye nerden açılır?', /Geçmiş test ayarları/], ['Atölye nereden açabilirim?', /Geçmiş test ayarları/],
 ['CSV nasıl açılır?', /CSV mum verisi aktar/], ['Grafik hafızası nerede?', /Grafik hafızası/],
 ['Görsel inceleme nerede?', /Grafik görselini yükle ve incele/], ['MT5 var mı?', /emir göndermez/],
 ['Eş grafik nerede?', /BTC\/USD ile ETH\/USD yan yana aç/], ['Tetik ne işe yarar?', /Zemin kırılırsa/],
 ['Mum tekrarı nerede?', /canlı piyasa değildir/], ['Parite arama nerede?', /mevcut sembole/],
 ['Günlük nerede?', /Günlüğü aç/], ['Tarama kapsamı nerede?', /kontrol edilenlerle/], ['İstatistik raporları nerede?', /kayıtlı örnek/]
]){
 if(rule===null)continue;
 assert.match(out(q),rule,q);
}
assert.deepEqual(readAdamMarketCompare('BTC/USD ile ETH/USD yan yana aç'),{kind:'chart',targets:['btc/usd','eth/usd']});
for(const query of ['alarm aç','alarmı kur','çizgileri sil','takvimi aç','FVG nerede','grafik verisi nereden geliyor',
 'alarmlar nerede ve emir aç','indikatrler nerede çiz','BTC grafiği aç','site rehberi ve emir aç'])
 assert.equal(read(query),null,query);
console.log('Site capability guide: exact read-only feature paths, typo tolerance, supported and unsupported flows.');
