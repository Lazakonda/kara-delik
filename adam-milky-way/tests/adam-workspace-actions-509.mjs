import assert from 'node:assert/strict';
import {readWorkspaceAction} from '../src/adam-local.js';
import {interpretDialogue} from '../src/adam-dialogue.js';
import {evaluateConditionalBreak} from '../src/adam-conditional-break.js';
import {chartPresentations} from '../src/chart-presentation.js';

for(const [text,id] of [
 ['mum grafiğine geç','candles'],['boş mum aç','hollow'],['çizgiye geç','line'],['alan yap','area'],
 ['Heikin Ashi aç','heikin'],['OHLC çubuk aç','ohlc'],['işaretli çizgi aç','markers'],
 ['basamaklı çizgiye geç','stepped'],['taban çizgisine geç','baseline'],['fiyat sütunlarına geç','columns'],
 ['nesne ağacını aç','objects'],['takvimi aç','calendar'],['veri penceresini aç','data-window'],
 ['tabloLarı aç','tables'],['grafik ayarlarını aç','chart-settings'],['izleme listesini aç','watch'],
 ['takiptekileri aç','tracked'],['indikatör listesini aç','indicator-catalog']
])assert.equal(readWorkspaceAction(text)?.id,id,text);
assert.equal(new Set(chartPresentations.map(([id])=>id)).size,10);
for(const [text,expected] of [
 ['son fiyat etiketini gizle',{id:'appearance',key:'priceLabel',value:false}],
 ['yatay ızgarayı kapat',{id:'appearance',key:'horizontalGrid',value:false}],
 ['ızgarayı açar mısın',{id:'appearance-grid',value:true}],
 ['saat dilimini İstanbul’a al',{id:'appearance',key:'zone',value:'Europe/Istanbul'}],
 ['Eksen yazı boyutunu 12 yap',{id:'appearance',key:'axisLabelSize',value:12}],
 ['Fiyat ekseninin yazı boyutu 9 piksel olsun',{id:'appearance',key:'axisLabelSize',value:9}],
 ['set axis text size to 15 px',{id:'appearance',key:'axisLabelSize',value:15}],
 ['Izgara rengini #31343A yap',{id:'appearance',key:'gridColor',value:'#31343a'}],
 ['Eksen yazı rengini #d2d6db ayarla',{id:'appearance',key:'axisText',value:'#d2d6db'}],
 ['Eksen arka planı #17191b olsun',{id:'appearance',key:'axisBackground',value:'#17191b'}],
 ['set axis background color to #17191b',{id:'appearance',key:'axisBackground',value:'#17191b'}],
 ['görünüm tercihlerini sıfırla',{id:'appearance-reset-preview'}],
 ['görünüm tercihlerini sıfırlamayı onayla',{id:'appearance-reset-confirm'}],
 ['fiyat eksenini sıfırla',{id:'scale-reset'}],
 ['bu sembolü izleme listesine ekle',{id:'pin-current',value:true}],
 ['açık sembolü izleme listesinden çıkar',{id:'pin-current',value:false}],
 ['mum tekrarını başlat',{id:'replay',op:'play'}],['mum tekrarını duraklat',{id:'replay',op:'pause'}],
 ['mum tekrarında bir mum ileri git',{id:'replay',op:'forward'}],['mum tekrarında bir mum geri',{id:'replay',op:'back'}],
 ['canlıya dön',{id:'replay',op:'live'}]
])assert.deepEqual(readWorkspaceAction(text),expected,text);
for(const text of ['filigranı kapatma','takvimi açma','bu sembolü izleme listesine ekleme','fiyat etiketini kapat ve alarm kur',
 'eksen yazı boyutunu 16 yap','eksen yazı boyutunu 8 yap','eksen yazı boyutunu -12 yap','eksen yazı boyutunu 12.5 yap','eksen yazı boyutunu 12 yapma','eksen yazı boyutunu 12 yap ve emir aç',
 'Izgara rengini #abc yap','Izgara rengini #17191b yapma','Izgara rengini #17191b yap ve emir aç',
 'Izgara rengini url(#17191b) yap','Izgara rengi #17191b','Izgara rengini 17191b yap',
 'EUR/USD fiyat çizgisini kapat','nesne ağacını nasıl açarım','Footprint aç','TPO aç','bütün çizimleri sil','gerçek emir aç'])
 assert.equal(readWorkspaceAction(text),null,text);
const resolve=text=>text==='XAU/USD aç'?{kind:'resolved',instrument:{name:'XAU/USD'}}:null;
assert.deepEqual(interpretDialogue('Altına bak, kırdıysa çiz; kırmadıysa neden beklediğini söyle.',{},resolve),
 {target:{kind:'resolved',instrument:{name:'XAU/USD'}},steps:[{kind:'conditionalBreak'}]});
assert.equal(interpretDialogue('Son kapanan mumda kırlım varsa çiz.',{},resolve).steps[0].kind,'conditionalBreak');
assert.equal(interpretDialogue('XYZ aç, kırılım varsa çiz.',{},resolve).issue,'market');
for(const text of ['kırılım varsa çizme','kırılım varsa çiz ve emir aç','kırılım varsa çiz diye örnek verdim'])
 assert(!interpretDialogue(text,{},resolve).steps?.some(x=>x.kind==='conditionalBreak'),text);
const data=[[100,8,10,7,9],[400,9,10,8,9],[700,9,12,8,11]];
const mark=['breaks',10,'BOS ↑',0,null,2];
assert.equal(evaluateConditionalBreak(mark,data,300,1001).kind,'confirmed');
assert.equal(evaluateConditionalBreak(mark,[...data.slice(0,2),[700,9,12,8,9]],300,1001).kind,'not-confirmed');
assert.equal(evaluateConditionalBreak(null,data,300,1001).kind,'not-confirmed');
assert.equal(evaluateConditionalBreak(mark,[...data,[1000,11,12,9,11]],300,1301).kind,'not-confirmed');
assert.equal(evaluateConditionalBreak(mark,data,300,999).kind,'no-data');
assert.equal(evaluateConditionalBreak(mark,data,300,1600).kind,'no-data');
assert.equal(evaluateConditionalBreak(mark,[data[0],data[2]],300,1001).kind,'no-data');
console.log('ADAM chart controls and conditional break checks passed.');
