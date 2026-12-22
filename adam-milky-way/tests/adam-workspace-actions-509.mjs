import assert from 'node:assert/strict';
import {readWorkspaceAction} from '../src/adam-local.js';
import {interpretDialogue,correctChartText} from '../src/adam-dialogue.js';
import {evaluateConditionalBreak} from '../src/adam-conditional-break.js';
import {readAdamChartObject} from '../src/chart-object-catalog.js';
import {readAdamAnchorDrawing} from '../src/adam-anchor-drawing.js';
import {chartPresentations} from '../src/chart-presentation.js';

for(const text of ['Son kapanmış mum grafik saatine göre kaçta açıldı?',
  'ADAM, son kapanmış mumun açılışını grafik saat diliminde göster',
  'When did the latest closed candle open in the chart time zone?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'latest-closed-display-time'},text);
for(const text of ['Son kapanmış mumun saati ne?', 'Oluşan mum grafik saatine göre kaçta açıldı?',
  'Son kapanmış mum grafik saatine göre kaçta açıldı ve BTC aç',
  '“Son kapanmış mum grafik saatine göre kaçta açıldı?”'])
 assert.notEqual(readWorkspaceAction(text)?.id,'latest-closed-display-time',text);

for(const text of ['Zaman penceresindeki son kapanmış mumun açılışını grafik saat diliminde göster',
  'Grafik penceresindeki son kapanmış mum grafik saatine göre kaçta açıldı?',
  'When did the last closed candle in the chart window open in the chart time zone?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'latest-closed-display-time',inWindow:true},text);
for(const text of ['İkinci grafik penceresindeki son kapanmış mum grafik saatine göre kaçta açıldı?',
  'Zaman penceresindeki son kapanmış mumun açılışını grafik saat diliminde gösterme',
  'Zaman penceresindeki son kapanmış mumun açılışını grafik saat diliminde göster ve BTC aç'])
 assert.notEqual(readWorkspaceAction(text)?.id,'latest-closed-display-time',text);

for(const text of ['Zaman penceresindeki ilk kapanmış mumun açılışını grafik saat diliminde göster',
  'Grafik penceresindeki ilk kapanmış mum grafik saatine göre kaçta açıldı?',
  'When did the first closed candle in the chart window open in the chart time zone?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'latest-closed-display-time',inWindow:true,first:true},text);
for(const text of ['İlk kapanmış mum grafik saatine göre kaçta açıldı?',
  'İkinci grafik penceresindeki ilk kapanmış mum grafik saatine göre kaçta açıldı?',
  'Zaman penceresindeki ilk kapanmış mumun açılışını grafik saat diliminde göster ve BTC aç'])
 assert.notEqual(readWorkspaceAction(text)?.id,'latest-closed-display-time',text);

for(const text of ['Zaman penceresindeki ilk ve son kapanmış mumun açılışını grafik saat diliminde göster',
  'Grafik penceresindeki ilk ve son kapanmış mumların açılışlarını grafik saat diliminde göster',
  'Show the first and last closed candle openings in the chart window in the chart time zone'])
 assert.deepEqual(readWorkspaceAction(text),{id:'latest-closed-display-time',inWindow:true,both:true},text);
for(const text of ['Zaman penceresindeki ilk ve son kapanmış mumun açılışını grafik saat diliminde gösterme',
  'İkinci grafik penceresindeki ilk ve son kapanmış mumların açılışlarını grafik saat diliminde göster'])
 assert.notEqual(readWorkspaceAction(text)?.id,'latest-closed-display-time',text);

for(const text of ['Grafikte kilitli çizimler hangileri?', 'Kilitli manuel çizimleri listele', 'Which manual drawings are locked?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'manual-drawing-lock-status'},text);
for(const text of ['Grafikte kilitli çizimleri aç', 'İkinci grafikte kilitli çizimler hangileri?',
  'Kilitli manuel çizimleri listeleme','Kilitli çizimleri listele ve sil'])
 assert.notEqual(readWorkspaceAction(text)?.id,'manual-drawing-lock-status',text);

for(const text of ['Hangi çizimler gizli?', 'Grafikteki gizli manuel çizimleri listele', 'Which manual drawings are hidden?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'manual-drawing-hidden-status'},text);
for(const text of ['Gizli çizimleri görünür yap', 'İkinci grafikte hangi çizimler gizli?',
  'Gizli manuel çizimleri listeleme','Gizli çizimleri listele ve sil'])
 assert.notEqual(readWorkspaceAction(text)?.id,'manual-drawing-hidden-status',text);

for(const text of ['Grafiği tam ekran yap','Grafik tam ekranda mı ve BTC aç','İkinci grafik tam ekranda mı?','Tarayıcı tam ekranda mı?'])
 assert.equal(readWorkspaceAction(text),null,text);

for(const text of ['Grafiği tam ekrandan çıkar','Grafikte tam ekrandan çık','Grafik odak görünümünü kapat','Exit chart fullscreen'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-fullscreen-exit'},text);
for(const text of ['Grafiği tam ekrandan çıkarma','Grafiği tam ekrandan çıkar ve BTC aç','“Grafiği tam ekrandan çıkar”','İkinci grafiği tam ekrandan çıkar'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-fullscreen-exit',text);

for(const text of ['Grafik geniş görünümde mi?', 'Geniş görünüm ayarı açık mı?', 'Is the wide chart layout on?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-wide-status'},text);
for(const text of ['Grafiği genişlet','Geniş görünümü aç','BTC grafiği geniş görünümde mi?','Grafik geniş görünümde mi ve BTC aç'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-wide-status',text);

for(const [text,value] of [['Grafiğin geniş görünümünü aç',true],['Geniş görünümü kapat',false],['Enable wide chart layout',true]])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-wide-set',value},text);
for(const text of ['Grafiğin geniş görünümünü açma','Geniş görünümü aç ve BTC’ye geç','“Geniş görünümü aç”','İkinci grafiğin geniş görünümünü aç'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-wide-set',text);

for(const text of ['Grafiğin yüksekliği kaç piksel?','Grafik yüksekliği kaç?','How tall is the chart?','What is the chart height in pixels?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-height-status'},text);
for(const text of ['Grafiğin yüksekliğini 450 yap','İkinci grafiğin yüksekliği kaç piksel?','Grafik yüksekliği kaç ve BTC aç','Fiyat ekseninin yüksekliği kaç?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-height-status',text);

for(const [text,value] of [['Grafiğin yüksekliğini 480 piksel yap',480],['Grafik yüksekliğini 900 px ayarla',900],['Set the chart height to 280 px',280]])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-height-set',value},text);
for(const text of ['Grafik yüksekliğini -480 piksel yap','Grafik yüksekliğini 480,5 px yap','Grafik yüksekliğini 480 px yapma',
 'Grafik yüksekliğini 480 px yap ve BTC aç','“Grafik yüksekliğini 480 px yap”','Grafik yüksekliğini 80% yap'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-height-set',text);

for(const text of ['Grafiğin yüksekliğini otomatiğe al','Grafik yüksekliğini sıfırla','Reset the chart height to auto'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-height-set',value:null},text);
for(const text of ['Grafiğin yüksekliğini otomatiğe alma','“Grafik yüksekliğini sıfırla”','Grafik yüksekliğini sıfırla ve BTC aç','İkinci grafiğin yüksekliğini sıfırla'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-height-set',text);

for(const text of ['Mum tekrarında kaç mum geriye gidebilirim?','Tekrarda en erken hangi muma dönebilirim?','How many candles can I go back in replay?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'replay-back-limit'},text);
for(const text of ['Mum tekrarında kaç mum geriye gidebilirim ve geri al','Bitcoin mum tekrarında kaç mum geriye gidebilirim?','Tekrarda bir mum geri git'])
 assert.notEqual(readWorkspaceAction(text)?.id,'replay-back-limit',text);

for(const [text,ms] of [['Mum tekrarı hızını 1 saniye yap',1000],['Mum tekrarı hızını 1,25 sn/mum ayarla',1250],['Set replay speed to 0.5 seconds per candle',500]])
 assert.deepEqual(readWorkspaceAction(text),{id:'replay-speed-set',ms},text);
for(const text of ['Mum tekrarı hızını -1 saniye yap','Mum tekrarı hızını 0 saniye yap','Mum tekrarı hızını 1 saniye yapma','Mum tekrarı hızını 1 saniye yap ve başlat','“Mum tekrarı hızını 1 saniye yap”'])
 assert.notEqual(readWorkspaceAction(text)?.id,'replay-speed-set',text);

for(const text of ['Mum tekrarında hangi hızlar var?','Mum tekrarı hız seçenekleri neler?','List replay speeds'])
 assert.deepEqual(readWorkspaceAction(text),{id:'replay-speed-options'},text);
for(const text of ['Mum tekrarı hızlarını listele ve başlat','Mum tekrarı hızını 1 saniye yap'])
 assert.notEqual(readWorkspaceAction(text)?.id,'replay-speed-options',text);

for(const text of ['Mum tekrarında neler yapabilirsin?','Mum tekrarı komutları neler?','What can you do in candle replay?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'replay-help'},text);
for(const text of ['Mum tekrarında neler yapabilirsin ve başlat','Mum tekrarında bir mum ileri git','Mum tekrarı hızını 1 saniye yap'])
 assert.notEqual(readWorkspaceAction(text)?.id,'replay-help',text);

for(const text of ['Mum tekrarı neden başlamıyor?','Tekrar niye oynamıyor?','Why is candle replay not starting?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'replay-start-diagnosis'},text);
for(const text of ['Mum tekrarı neden başlamıyor ve başlat','BTC mum tekrarı neden başlamıyor','Mum tekrarını başlat'])
 assert.notEqual(readWorkspaceAction(text)?.id,'replay-start-diagnosis',text);

for(const text of ['Grafiğe toplam kaç mum yüklü?','Yüklü mum sayısı kaç?','How many candles are loaded in this chart?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'loaded-candle-count'},text);
for(const text of ['Ekranda kaç mum var?','BTC grafiğine toplam kaç mum yüklü?','Grafiğe toplam kaç mum yüklü, 1000 mum getir','Grafikte kaç kapanmış mum var?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'loaded-candle-count',text);

for(const text of ['Yüklü mumlar hangi tarih aralığında?','Yüklü mumların zaman aralığı nedir?','What date range do the loaded candles cover?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'loaded-candle-range'},text);
for(const text of ['Yüklü mumlar hangi tarih aralığında ve BTC aç','BTC yüklü mumlar hangi tarih aralığında?','Yüklü mum sayısı kaç?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'loaded-candle-range',text);

for(const text of ['Yüklü mumlarda zaman boşluğu var mı?','Yüklü mumlarda kaç zaman boşluğu var?','Are there any time gaps in the loaded candles?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'loaded-candle-time-gaps'},text);
for(const text of ['Grafik penceresinde zaman boşluğu var mı?','Penceredeki kapanmış mumlarda kaç zaman boşluğu var?',
 'Grafik penceresindeki kapanmış mumlarda zaman boşluğu var mı?',
 'How many time gaps are there between closed candles in the chart window?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-window-time-gaps'},text);
for(const text of ['BTC grafik penceresinde zaman boşluğu var mı?','Grafik penceresinde zaman boşluğu var mı ve çiz',
 'Grafik penceresinde zaman boşluğunu kontrol etme','Yüklü mumlarda zaman boşluğu var mı?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-window-time-gaps',text);
for(const text of ['Yüklü mumlarda zaman boşluğu var mı ve doldur','BTC yüklü mumlarda zaman boşluğu var mı?','FVG var mı?','Seans aralıkları ne?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'loaded-candle-time-gaps',text);

for(const text of ['Seçtiğim zaman dilimi yüklendi mi?','Seçili zaman dilimi hazır mı?','Is the selected timeframe loaded?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'selected-interval-status'},text);
for(const text of ['Seçtiğim zaman dilimi yüklendi mi ve tekrar yükle','BTC için seçilen zaman dilimi yüklendi mi?','Hangi zaman dilimindeyiz?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'selected-interval-status',text);

for(const [text,route] of [['Hangi zaman dilimleri yerel CSV gerektiriyor?','archive'],['Which timeframes require a local CSV?','archive'],
 ['Hangi zaman dilimlerinde piyasa verisi yolu var?','market']])
 assert.deepEqual(readWorkspaceAction(text),{id:'interval-route-inventory',route},text);
for(const text of ['Hangi zaman dilimleri yerel CSV gerektiriyor ve 1 dk aç','CSV’yi yükle','Seçtiğim zaman dilimi yüklendi mi?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'interval-route-inventory',text);

for(const text of ['Grafikte görünen mumlar hangi zaman aralığında?','Görünen mumların tarih aralığı nedir?','What time range do the visible candles cover?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'visible-candle-range'},text);
for(const text of ['Grafiğe yüklenen tüm mumlar hangi tarih aralığında?','Grafikte görünen mumlar hangi zaman aralığında ve çiz','BTC grafiğinde görünen mumlar hangi zaman aralığında?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'visible-candle-range',text);

for(const text of ['Seçtiğim zaman diliminin mumları nereden geliyor?','Seçili zaman diliminin veri kaynağı ne?','Where do the candles for the selected timeframe come from?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'selected-interval-source'},text);
for(const text of ['Seçtiğim zaman diliminin mumları nereden geliyor ve yükle','BTC mumları nereden geliyor?','Seçtiğim zaman dilimi yüklendi mi?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'selected-interval-source',text);

for(const text of ['Grafikte en eski yüklü mumu göster','En eski yüklü muma git','Go to the oldest loaded candle'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-oldest-loaded'},text);
for(const text of ['Grafikte en eski yüklü mumu gösterme','“En eski yüklü muma git”','Daha eski mumları yükle','BTC grafiğinde en eski yüklü muma git','En eski yüklü muma git ve çiz'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-oldest-loaded',text);

for(const text of ['En son yüklü muma dön ve doğrula','Grafikte en son yüklü mumu göster','Return to the latest loaded candle'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-newest-loaded'},text);
for(const text of ['En son yüklü muma dönme','“En son yüklü muma dön”','BTC grafiğinde en son yüklü muma dön','En son yüklü muma dön ve çiz','Canlıya dön','Do not go to the latest loaded candle'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-newest-loaded',text);

for(const text of ['Grafik penceresindeki kapanmış mumların en yüksek ve en düşük fiyatı ne?',
 'Grafik penceresindeki kapanmış mumların dip ve tepe fiyatları nedir?',
 'What are the high and low of the closed candles in the chart window?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'window-candle-extrema'},text);
for(const text of ['Grafikte görünen fiyat aralığı ne?','Grafik penceresindeki kapanmış mumların en yüksek ve en düşük fiyatı ne ve çiz',
 'BTC grafik penceresindeki kapanmış mumların dip ve tepe fiyatları nedir?',
 'What are the high and low of the forming candle?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'window-candle-extrema',text);

for(const text of ['Grafik penceresindeki kapanmış mumları özetle','Penceredeki kapanmış mumların fiyat özeti nedir?',
 'Summarize the closed candles in the chart window'])
 assert.deepEqual(readWorkspaceAction(text),{id:'window-candle-extrema',summary:true},text);
for(const text of ['Grafik penceresindeki kapanmış mumları özetleme',
 'Grafik penceresindeki kapanmış mumları özetle ve çiz','BTC grafik penceresindeki kapanmış mumları özetle',
 'Grafik penceresindeki oluşan mumu özetle'])
 assert.notEqual(readWorkspaceAction(text)?.summary,true,text);

for(const text of ['Açık grafik hakkında neler okuyabilirsin?','Bu grafikte hangi okuma komutları var?',
 'What can you read from the active chart?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-reading-help'},text);
for(const text of ['Açık grafik hakkında neler okuyabilirsin ve çiz','BTC grafiği hakkında neler okuyabilirsin?',
 'Bu grafikte hangi komutları çalıştır','What can you read on this chart and open a position?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-reading-help',text);
for(const [id,commands] of [
 ['paired-chart-status',['Yan yana hangi grafikler açık?','Which charts are open side by side?']],
 ['paired-chart-sources',['Yan yana grafiklerin veri kaynakları neler?','What are the paired chart data sources?']],
 ['selected-interval-status',['Seçtiğim zaman dilimi yüklendi mi?','Has the selected timeframe loaded?']],
 ['loaded-candle-range',['Yüklü mumlar hangi zaman aralığında?','What time range do the loaded candles cover?']],
 ['selected-interval-source',['Seçtiğim zaman diliminin mumları nereden geliyor?','Where do the candles for the selected timeframe come from?']],
 ['visible-candle-range',['Grafikte görünen mumlar hangi zaman aralığında?','What time range do the visible candles cover?']],
 ['window-candle-extrema',['Grafik penceresindeki kapanmış mumların en yüksek ve en düşük fiyatı ne?','What are the high and low of the closed candles in the chart window?']],
 ['price-axis-range',['Grafikte görünen fiyat aralığı ne?','What is the price axis range?']],
 ['chart-oldest-loaded',['En eski yüklü muma git','Go to the oldest loaded candle']],
 ['chart-newest-loaded',['En son yüklü muma dön','Return to the latest loaded candle']],
])for(const text of commands)assert.equal(readWorkspaceAction(text)?.id,id,text);

for(const [text,expected] of [
 ['Grafikte kaç mum görnüyor?',{id:'visible-candle-count',closedOnly:false}],
 ['Ekranda kaç kapanmış mum görnüyor?',{id:'visible-candle-count',closedOnly:true}],
 ['Grafikte görnnen fiyat aralığı ne?',{id:'price-axis-range'}],
 ['Grafikte görnüen mumlar hangi zaman aralığında?',{id:'visible-candle-range'}],
 ['Grafikte görünen mumlar hangi zaman aralıığnda?',{id:'visible-candle-range'}],
 ['Açık grafik hakkında neler okuyabilrsin?',{id:'chart-reading-help'}],
])assert.deepEqual(readWorkspaceAction(text),expected,text);
for(const text of ['BTC grafikte kaç mum görnüyor?','Grafikte kaç mum görnüyor ve çiz',
 '“Grafikte kaç mum görnüyor?”','Grafikte kaç mum görünmüyor?','Grafikte görnnen fiyat aralığı ne; sıfırla',
 'Grafikte görnnen fiyat aralıı ne?','Grafikte görnnen fiyat aralığı ne ve emir aç',
 'grafikte en son yüklü muma dönn','fiyat eksneini sıfırla'])
 assert.equal(readWorkspaceAction(text),null,text);

for(const text of ['Kaç mum geriye kaydırılmışım?','Grafik kaç mum geride?','How many candles behind is the chart window?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-window-offset'},text);
for(const text of ['BTC grafik kaç mum geride?','Grafik kaç mum geride ve sona git','Kaç mum geriye kaydırma',
 'Veri kaç mum geride?','Mum tekrarında kaç mum geriye gidebilirim?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-window-offset',text);

for(const [text,count,earlier] of [
 ['Grafiği 10 mum geriye kaydır',10,true],['Grafiği 5 mum ileri kaydır',5,false],
 ['Pan the chart 1 candle forward',1,false],['Lütfen grafiği 999 mum geri kaydır',999,true],
])assert.deepEqual(readWorkspaceAction(text),{id:'chart-relative-pan',count,earlier},text);
for(const text of ['Grafiği +5 mum geriye kaydır','Grafiği -5 mum geriye kaydır',
 'Grafiği 12,5 mum geriye kaydır','Grafiği 0 mum geriye kaydır','Grafiği 1000 mum geriye kaydır',
 'Grafiği 10 mum geriye kaydırma','“Grafiği 10 mum geriye kaydır”','BTC grafiği 10 mum geriye kaydır',
 'Grafiği 10 mum geriye kaydır ve emri aç','Grafiği 10 mum geriye kaydr','Mum tekrarını 10 mum ileri kaydır'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-relative-pan',text);

for(const text of ['Kaç mumluk pencere seçili?','Yatay yakınlaştırma kaç mum?',
 'How many candles is the chart window set to?','What is the chart window capacity?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-window-capacity'},text);
for(const text of ['BTC yatay yakınlaştırma kaç mum?','Yatay yakınlaştırma kaç mum ve değiştir',
 'Grafikte kaç mum görünüyor?','Kaç mum geriye kaydırılmışım?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-window-capacity',text);

for(const text of ['2026-12-19 14:35 UTC mumunu oku','Read the closed candle at 2026-12-19 14:35 UTC'])
 assert.deepEqual(readWorkspaceAction(text),{id:'closed-candle-utc',stamp:Date.parse('2026-12-19T14:35:00Z')/1000},text);
for(const text of ['2026-12-19 14:35 mumunu oku','2026-02-30 14:35 UTC mumunu oku','2026-12-19 24:00 UTC mumunu oku',
 'Read the candle at 2026-12-19 14:69 UTC'])
 assert.deepEqual(readWorkspaceAction(text),{id:'closed-candle-utc-format'},text);
for(const text of ['BTC 2026-12-19 14:35 UTC mumunu oku','2026-12-19 14:35 UTC mumunu oku ve çiz',
 '“2026-12-19 14:35 UTC mumunu oku”','2026-12-19 14:35+03:00 mumunu oku','2026-12-19 14:35 UTC mumunu okuma'])
 assert.notEqual(readWorkspaceAction(text)?.id,'closed-candle-utc',text);

for(const text of ['2026-12-19 14:35 UTC mumuna git','Go to the closed candle at 2026-12-19 14:35 UTC'])
 assert.deepEqual(readWorkspaceAction(text),{id:'closed-candle-utc-pan',stamp:Date.parse('2026-12-19T14:35:00Z')/1000},text);
for(const text of ['2026-12-19 14:35 mumuna git','2026-02-30 14:35 UTC mumuna git',
 '“2026-12-19 14:35 UTC mumuna git”','2026-12-19 14:35 UTC mumuna gitme',
 '2026-12-19 14:35 UTC mumuna git ve çiz','BTC 2026-12-19 14:35 UTC mumuna git','2026-12-19 14:35 UTC mumunu oku'])
 assert.notEqual(readWorkspaceAction(text)?.id,'closed-candle-utc-pan',text);

for(const [text,utc,pan] of [
 ['2026-12-19 17:35 UTC+03:00 mumunu oku','2026-12-19T14:35:00Z',false],
 ['2026-12-20 00:05 UTC+05:45 mumuna git','2026-12-19T18:20:00Z',true],
 ['Go to the candle at 2026-12-19 23:55 UTC−03:30','2026-12-20T03:25:00Z',true],
 ['Read the candle at 2026-12-19 23:55 UTC+00:00','2026-12-19T23:55:00Z',false],
 ['2026-01-01 00:05 UTC+14:00 mumuna git','2025-12-31T10:05:00Z',true],
])assert.deepEqual(readWorkspaceAction(text),{id:pan?'closed-candle-utc-pan':'closed-candle-utc',stamp:Date.parse(utc)/1000},text);
for(const text of ['2026-12-19 17:35 UTC+24:00 mumunu oku','2026-12-19 17:35 UTC−14:01 mumuna git',
 '2026-12-19 17:35 UTC+03:99 mumuna git','2026-12-19 17:35 UTC-00:00 mumuna git',
 '2026-02-30 17:35 UTC+03:00 mumunu oku','2026-12-19 24:00 UTC+03:00 mumuna git'])
 assert.deepEqual(readWorkspaceAction(text),{id:'closed-candle-utc-format'},text);

for(const text of [
 '2026-12-19 17:35 UTC+03:00 ile 2026-12-19 15:00 UTC arasında kaç kapanmış mum var?',
 'How many closed candles are there between 2026-12-19 14:35 UTC and 2026-12-19 15:00 UTC?',
])assert.deepEqual(readWorkspaceAction(text),{id:'closed-candle-utc-range',start:Date.parse('2026-12-19T14:35:00Z')/1000,end:Date.parse('2026-12-19T15:00:00Z')/1000},text);
assert.deepEqual(readWorkspaceAction('2026-12-19 14:35 ile 2026-12-19 15:00 UTC arasında kaç kapanmış mum var?'),{id:'closed-candle-range-format'});
assert.deepEqual(readWorkspaceAction('2026-12-19 15:35 UTC ile 2026-12-19 15:00 UTC arasında kaç kapanmış mum var?'),{id:'closed-candle-range-order'});

for(const text of [
 '2026-12-19 17:35 UTC+03:00 ile 2026-12-19 15:00 UTC arasındaki kapanmış mumları özetle',
 'Summarize the closed candles between 2026-12-19 14:35 UTC and 2026-12-19 15:00 UTC',
])assert.deepEqual(readWorkspaceAction(text),{id:'closed-candle-utc-summary',start:Date.parse('2026-12-19T14:35:00Z')/1000,end:Date.parse('2026-12-19T15:00:00Z')/1000},text);
for(const text of [
 '2026-12-19 14:35 UTC ile 2026-12-19 15:00 UTC arasındaki kapanmış mumları özetle ve çiz',
 'BTC 2026-12-19 14:35 UTC ile 2026-12-19 15:00 UTC arasındaki kapanmış mumları özetle',
 '2026-12-19 14:35 UTC ile 2026-12-19 15:00 UTC arasındaki kapanmış mumları özetleme',
])assert.notEqual(readWorkspaceAction(text)?.id,'closed-candle-utc-summary',text);
assert.deepEqual(readWorkspaceAction('2026-12-19 15:35 UTC ile 2026-12-19 15:00 UTC arasındaki kapanmış mumları özetle'),{id:'closed-candle-range-order'});

for(const text of ['2026-12-19 17:35 UTC+03:00 mumu neden yok?',
 'Why is the candle at 2026-12-19 14:35 UTC not visible?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'closed-candle-utc-diagnosis',stamp:Date.parse('2026-12-19T14:35:00Z')/1000},text);
for(const text of ['2026-12-19 14:35 mumu neden yok?','2026-12-19 14:35 UTC mumu neden yok ve çiz?',
 '“2026-12-19 14:35 UTC mumu neden yok?”','BTC 2026-12-19 14:35 UTC mumu neden yok?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'closed-candle-utc-diagnosis',text);

for(const [short,explicit] of [
 ['Son 5 mumun kaçı yükseldi?','Son 5 kapanmış mumun kaçı yükseldi?'],
 ['Son üç mumu listele','Son üç kapanmış mumu listele'],
 ['Son beş mumda en geniş fiyat aralığı hangi mumdaydı?','Son beş kapanmış mumda en geniş fiyat aralığı hangi mumdaydı?'],
 ['Son iki mumun fiyat aralıkları örtüşüyor mu?','Son iki kapanmış mumun fiyat aralıkları örtüşüyor mu?'],
 ['Grafik penceresindeki son üç mumu listele','Grafik penceresindeki son üç kapanmış mumu listele']]){
  const explicitAction=readWorkspaceAction(explicit);
  assert.equal(explicitAction?.id,'recent-closed-candle-list');
  assert.deepEqual(readWorkspaceAction(short),{...explicitAction,assumeClosed:true},short);
}
for(const text of ['Son bir mumu listele','Son mumu listele','Son on bir mumu listele',
 'Son üç açık mumu listele','Son üç oluşan mumu listele','Son üç mumu listele oluşan mum dahil',
 'Son üç mumu listele ve çiz','“Son üç mumu listele”','BTC son üç mumu listele'])
  assert.equal(Boolean(readWorkspaceAction(text)?.assumeClosed),false,text);
for(const [alias,canonical] of [
 ['Son beş kapanan mumun kaçı yükseldi?','Son 5 kapanmış mumun kaçı yükseldi?'],
 ['Son 3 kapanmış barı listele','Son 3 kapanmış mumu listele'],
 ['Grafik penceresindeki son üç kapanan barı listele','Grafik penceresindeki son 3 kapanmış mumu listele'],
 ['Son 5 kapanan barda kaç yükseliş ve düşüş var?','Son 5 kapanmış mumda kaç yükseliş ve düşüş var?'],
 ['Son iki kapanan bardan hangisinin gövde oranı daha yüksek?','Son iki kapanmış mumdan hangisinin gövde oranı daha yüksek?'],
 ['Son bir kapanan barın en genişi hangisi?','Son 1 kapanmış mumun en genişi hangisi?'],
 ['Son kapanan bar tepesine mi dibine mi yakın kapandı?','Son kapanmış mum tepesine mi dibine mi yakın kapandı?'],
]) {
  const action=readWorkspaceAction(canonical);
  assert.equal(action?.id,'recent-closed-candle-list');
  assert.deepEqual(readWorkspaceAction(alias),action,alias);
}
for(const text of ['Son üç açık barı listele','Son üç oluşan barı listele','Son on bir kapanan barı listele',
 'Son üç kapanan barı listele ve çiz','“Son üç kapanan barı listele”','BTC son üç kapanan barı listele',
 'Son üç kapanan barlarımı listele'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const [i,word] of ['bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz','on'].entries()){
  for(const suffix of ['mumu listele','mumun kaçı yükseldi?','mumun en genişi hangisi?',
   'mumda en uzun yükseliş ve düşüş serisi kaç?','mumda kaç kez fitil taştı ama kapanış aralığa döndü?']){
    const numeric=readWorkspaceAction('Son '+(i+1)+' kapanmış '+suffix);
    assert.equal(numeric?.count,i+1);
    assert.deepEqual(readWorkspaceAction('ADAM lütfen son '+word+' kapanmış '+suffix),numeric);
  }
  assert.deepEqual(readWorkspaceAction('Grafik penceresindeki son '+word+' kapanmış mumu listele'),
    {id:'recent-closed-candle-list',count:i+1,inWindow:true});
}
for(const text of ['Son on bir kapanmış mumu listele','Son sıfır kapanmış mumu listele',
 'Son üç açık mumu listele','Son üç kapanmış mumu listele ve çiz',
 '“Son üç kapanmış mumu listele”','BTC son üç kapanmış mumu listele'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const [text,count] of [['Son 5 kapanmış mumdan hangileri fitille önceki aralığı aşıp geri kapandı?',5],
 ['Son beş kapanmış mumda önceki aralığa dönen fitillerin zamanlarını göster',5],
 ['Son üç kapanan barda önceki aralığa dönen fitillerin zamanlarını göster',3]])
  assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count,wickReentry:true,wickEvidence:true},text);
for(const text of ['Son 11 kapanmış mumda önceki aralığa dönen fitillerin zamanlarını göster',
 'Son 5 açık mumda önceki aralığa dönen fitillerin zamanlarını göster',
 'Son 5 kapanmış mumda önceki aralığa dönen fitillerin zamanlarını göster ve çiz',
 '“Son 5 kapanmış mumda önceki aralığa dönen fitillerin zamanlarını göster”'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const [text,count] of [['Son 5 kapanmış mumda kaç kez fitil taştı ama kapanış önceki mumun aralığına döndü?',5],
 ['Son 5 kapanmış mumda kaç kez fitil taştı ama kapanış aralığa döndü?',5],['Lutfen son 10 kapanmis mumun onceki mum araligina geri kapanan fitillerini say!',10]])
  assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count,wickReentry:true},text);
for(const text of ['Son 11 kapanmış mumda kaç kez fitil taştı ama kapanış aralığa döndü?',
 'Son 5 kapanmış mumda kaç kez fitil taştı ama kapanış aralığa döndü ve çiz',
 'Son 5 açık mumda kaç kez fitil taştı ama kapanış aralığa döndü?'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Son iki kapanmış mumun fiyat aralıkları örtüşüyor mu?',
 'Son iki kapanmış mumun ortak fiyat aralığını göster', 'Lutfen son 2 kapanmis mumun ortak fiyat araligini goster!',
 'Do the price ranges of the last two closed candles overlap?'])
  assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count:2,rangeOverlap:true},text);
for(const text of ['Son iki kapanmış mumun ortak fiyat aralığını göster ve çiz',
 'BTC son iki kapanmış mumun ortak fiyat aralığını göster','Son iki açık mumun ortak fiyat aralığını göster',
 '“Son iki kapanmış mumun ortak fiyat aralığını göster”'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Son iki kapanmış mumdan hangisinin gövde oranı daha yüksek?',
 'Son iki kapanmış mumun gövde oranını karşılaştır', 'Lutfen son 2 kapanmis mumun govde oranlarini karsilastir!',
 'Compare the body shares of the last two closed candles'])
  assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count:2,bodyShare:true},text);
for(const text of ['Son iki kapanmış mumun gövde oranını karşılaştır ve çiz',
 'BTC son iki kapanmış mumun gövde oranını karşılaştır','Son iki açık mumun gövde oranını karşılaştır',
 '“Son iki kapanmış mumun gövde oranını karşılaştır”'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Son kapanmış mumun gövdesi ve fitilleri aralığın yüzde kaçı?',
 'LUTFEN son kapanmis mumun govde ve fitil oranlarini goster!', 'Show the body and wick proportions of the last closed candle'])
  assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count:1,composition:true},text);
for(const text of ['Son kapanmış mumun gövde ve fitil oranlarını göster ve çiz',
 'BTC son kapanmış mumun gövde ve fitil oranlarını göster','Açık mumun gövde ve fitil oranlarını göster',
 '“Son kapanmış mumun gövde ve fitil oranlarını göster”'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Son kapanmış mum kendi aralığının neresinde kapandı?',
 'Son kapanmış mum tepesine mi dibine mi yakın kapandı?', 'Where did the last closed candle close within its range?'])
  assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count:1,closePosition:true},text);
for(const text of ['Son kapanmış mum kendi aralığının neresinde kapandı ve emir ver?',
 'BTC son kapanmış mum tepesine mi dibine mi yakın kapandı?', 'Açık mum kendi aralığının neresinde kapandı?'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const [text,count] of [['Son 5 kapanmış mumda en geniş fiyat aralığı hangi mumdaydı?',5],
 ['Son 10 kapanmış mumun en genişi hangisi?',10],['Widest of the last 1 closed candle',1]])
  assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count,widest:true},text);
for(const text of ['Son 11 kapanmış mumun en genişi hangisi?', 'Son -3 kapanmış mumun en genişi hangisi?',
 'Son 5 kapanmış mumun en genişi hangisi ve çiz','XAUUSD son 5 kapanmış mumun en genişi hangisi?'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const [text,count] of [['Son 10 kapanmış mumda en uzun yükseliş ve düşüş serisi kaç?',10],
 ['Son 5 kapanmış mumda art arda en çok kaç mum aynı yönde kapandı?',5],['Longest streaks in the last 1 closed candle',1]])
  assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count,streaks:true},text);
for(const text of ['Son 11 kapanmış mumda en uzun yükseliş ve düşüş serisi kaç?',
 'Son 5 kapanmış mumda art arda en çok kaç mum aynı yönde kapandı ve emir ver?',
 'BTC son 5 kapanmış mumda art arda en çok kaç mum aynı yönde kapandı?'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const [text,count] of [['Son 5 kapanmış mumun kaçı yükseldi?',5],['Son 3 kapanmış mumda kaç yükseliş ve düşüş var?',3],
 ['Son 5 kapanmış mumun yön dağılımı ne?',5],['Count the directions of the last 1 closed candle',1]])
  assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count,directions:true},text);
for(const text of ['Son 15 kapanmış mumun kaçı yükseldi?', 'Son 3,5 kapanmış mumun kaçı yükseldi?',
 'BTC son 5 kapanmış mumun kaçı yükseldi?', 'Son 5 kapanmış mumun kaçı yükseldi ve çiz'])
  assert.equal(readWorkspaceAction(text),null,text);
for(const [text,count] of [['Son 3 kapanmış mumu listele',3],['List the last 1 closed candle',1],
 ['Lütfen son 10 kapanmış mumu listele',10]])
 assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count},text);
for(const [text,count] of [['Penceredeki son 3 kapanmış mumu listele',3],
 ['Grafik penceresindeki son 10 kapanmış mumu listele',10],
 ['Please list the last 1 closed candle in the chart window',1]])
 assert.deepEqual(readWorkspaceAction(text),{id:'recent-closed-candle-list',count,inWindow:true},text);
for(const text of ['BTC penceredeki son 3 kapanmış mumu listele','Penceredeki son 11 kapanmış mumu listele',
 'Penceredeki son 3 kapanmış mumu listeleme','Penceredeki son 3 kapanmış mumu listele ve çiz',
 '“Penceredeki son 3 kapanmış mumu listele”','Penceredeki son 3,5 kapanmış mumu listele'])
 assert.notEqual(readWorkspaceAction(text)?.id,'recent-closed-candle-list',text);
for(const text of ['Son 11 kapanmış mumu listele','Son -3 kapanmış mumu listele','Son +3 kapanmış mumu listele',
 'Son 3,5 kapanmış mumu listele','Son 0 kapanmış mumu listele','Son 3 kapanmış mumu listeleme',
 'Son 3 kapanmış mumu listele ve çiz','BTC son 3 kapanmış mumu listele','“Son 3 kapanmış mumu listele”'])
 assert.notEqual(readWorkspaceAction(text)?.id,'recent-closed-candle-list',text);

for(const text of [
 '2026-12-19 17:35 UTC+03:00 ile 2026-12-19 15:00 UTC arasında zaman boşluğu var mı?',
 'Are there any candle time gaps between 2026-12-19 14:35 UTC and 2026-12-19 15:00 UTC?',
])assert.deepEqual(readWorkspaceAction(text),{id:'closed-candle-utc-gaps',start:Date.parse('2026-12-19T14:35:00Z')/1000,end:Date.parse('2026-12-19T15:00:00Z')/1000},text);
assert.notEqual(readWorkspaceAction('2026-12-19 14:35 UTC ile 2026-12-19 15:00 UTC arasında zaman boşluğu var mı ve çiz')?.id,'closed-candle-utc-gaps');
assert.deepEqual(readWorkspaceAction('2026-12-19 14:35 UTC ile 2026-12-19 15:00 arasında zaman boşluğu var mı?'),{id:'closed-candle-range-format'});

for(const [text,minutes] of [
 ['Yüklü son mumdan geriye 30 dakikayı özetle',30],
 ['Yüklü son kapanmış mumdan geriye 1 dakikayı özetle',1],
 ['Summarize 1440 minutes back from the latest loaded closed candle',1440],
])assert.deepEqual(readWorkspaceAction(text),{id:'closed-candle-anchored-summary',minutes},text);
for(const text of ['Son 30 dakikayı özetle','Yüklü son mumdan geriye 0 dakikayı özetle',
 'Yüklü son mumdan geriye 1441 dakikayı özetle','Yüklü son mumdan geriye -30 dakikayı özetle',
 'Yüklü son mumdan geriye 3,5 dakikayı özetle','Yüklü son mumdan geriye 30 dakikayı özetle ve çiz'])
 assert.notEqual(readWorkspaceAction(text)?.id,'closed-candle-anchored-summary',text);

for(const text of ['Sadece yatay yakınlaştırmayı sıfırla','Yatay yakınlaştırmayı seçili ayara döndür',
 'Reset only the horizontal zoom'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-horizontal-reset'},text);
for(const text of ['Grafiği sıfırla','Fiyat ölçeğini sıfırla','Yatay yakınlaştırmayı sıfırlama',
 'Yatay yakınlaştırmayı sıfırla ve çiz','“Yatay yakınlaştırmayı sıfırla”','BTC yatay yakınlaştırmayı sıfırla'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-horizontal-reset',text);

for(const text of ['Yatay yakınlaştırmayı 40 muma ayarla','Set horizontal zoom to 40 candles'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-horizontal-set',count:40},text);
for(const text of ['Yatay yakınlaştırmayı +40 muma ayarla','Yatay yakınlaştırmayı 40,5 muma ayarla',
 'Yatay yakınlaştırmayı -40 muma ayarla','Yatay yakınlaştırmayı 0 muma ayarla',
 'Yatay yakınlaştırmayı 40 muma ayarlama','“Yatay yakınlaştırmayı 40 muma ayarla”',
 'BTC yatay yakınlaştırmayı 40 muma ayarla','Yatay yakınlaştırmayı 40 muma ayarla ve çiz','40 mum göster'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-horizontal-set',text);

for(const text of ['Grafiğin konumunu bozmadan en fazla kaç mum gösterebilirim?',
 'Yatay yakınlaştırmanın sınırları nedir?','How many candles can I show without moving the chart?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-horizontal-limits'},text);
for(const text of ['Grafiğin konumunu bozmadan en fazla kaç mum gösterebilirim ve değiştir',
 'BTC yatay yakınlaştırmanın sınırları nedir?','Kaç mumluk pencere seçili?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-horizontal-limits',text);

for(const [text,min,max] of [
 ['Fiyat eksenini 3600 ile 3700 arasına ayarla',3600,3700],
 ['Fiyat eksenini 3600,125 ile 3700 arasına ayarla',3600.125,3700],
 ['Set the price axis from -12.5 to 8.25',-12.5,8.25]
])assert.deepEqual(readWorkspaceAction(text),{id:'chart-price-axis-set',min,max},text);
for(const text of ['Fiyat eksenini 3.600 ile 3.700 arasına ayarla','Fiyat eksenini 3700 ile 3600 arasına ayarla',
 'Fiyat eksenini 3600 ile 3600 arasına ayarla'])
 assert.deepEqual(readWorkspaceAction(text),{id:'chart-price-axis-set-invalid'},text);
for(const text of ['Fiyat eksenini 3600 ile 3700 arasına ayarla ve emir aç','Fiyat eksenini 3600 ile 3700 arasına ayarlama',
 '“Fiyat eksenini 3600 ile 3700 arasına ayarla”','BTC fiyat eksenini 3600 ile 3700 arasına ayarla'])
 assert.notEqual(readWorkspaceAction(text)?.id,'chart-price-axis-set',text);

for(const [text,id] of [
 ['mum grafiğine geç','candles'],['boş mum aç','hollow'],['çizgiye geç','line'],['alan yap','area'],
 ['Heikin Ashi aç','heikin'],['OHLC çubuk aç','ohlc'],['işaretli çizgi aç','markers'],
 ['basamaklı çizgiye geç','stepped'],['taban çizgisine geç','baseline'],['fiyat sütunlarına geç','columns'],
 ['nesne ağacını aç','objects'],['takvimi aç','calendar'],['veri penceresini aç','data-window'],
 ['tabloLarı aç','tables'],['grafik ayarlarını aç','chart-settings'],['izleme listesini aç','watch'],
 ['takiptekileri aç','tracked'],['indikatör listesini aç','indicator-catalog']
])assert.equal(readWorkspaceAction(text)?.id,id,text);
for(const [text,type] of [
 ['Grafik türünü mum yap, sonra hangi grafik türündeyiz?','candles'],
 ['Heikin Ashi aç, sonra grafik türünü doğrula','heikin'],
 ['Çizgi grafiğe geç, ardından grafik türü ne?','line']
])assert.deepEqual(readWorkspaceAction(text),{id:'chart-type-check',type},text);
for(const text of [
 'Heikin Ashi açma, sonra hangi grafik türündeyiz?',
 'BTC grafiğini çizgi yap, sonra grafik türünü doğrula',
 'SMA aç, sonra grafik türü ne?',
 'Grafiği sıfırla, sonra grafik türü ne?',
 'Heikin Ashi aç, sonra grafik türü ne ve alarm kur?',
 'Heikin Ashi açarsam sonra grafik türü ne?',
 '“Heikin Ashi aç, sonra grafik türü ne?”'
])assert.equal(readWorkspaceAction(text),null,text);
for(const text of [
 'Fiyat ölçeğini sıfırla, sonra fiyat ölçeği otomatik mi?',
 'Fiyat eksenini sıfırla, ardından otomatik mi?'
])assert.deepEqual(readWorkspaceAction(text),{id:'price-scale-check'},text);
for(const text of [
 'Fiyat ölçeğini sıfırlama, sonra otomatik mi?',
 'Fiyat ölçeğini sıfırla, sonra fiyat ölçeği otomatik mi ve alarm kur?',
 'Fiyat ölçeğini sıfırla, sonra fiyat ölçeği elle mi ayarlı?',
 'Grafik görünümünü sıfırla, sonra fiyat ölçeği otomatik mi?',
 'BTC fiyat eksenini sıfırla, sonra otomatik mi?',
 '‘Fiyat eksenini sıfırla, sonra otomatik mi?’'
])assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Mum tekrarını duraklat, sonra mum tekrarı duraklatıldı mı?','Mum tekrarını durdur, ardından duraklatıldı mı?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'replay-pause-check'},text);
for(const text of ['Mum tekrarını duraklatma, sonra mum tekrarı duraklatıldı mı?','Mum tekrarını başlat, sonra duraklatıldı mı?',
 'Mum tekrarını duraklat, sonra bir mum ileri git ve duraklatıldı mı?','“Mum tekrarını duraklat, sonra duraklatıldı mı?”'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Bu sembol izleme listemde mi?','Açık grafik izleme listesinde mi?','Bu parite takip listemde mi?','Is this symbol on my watchlist?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'pin-current-status'},text);
for(const text of ['Bu sembol izleme listemde mi, yoksa ekle','Bu sembol izleme listemde değil mi?'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Hangi çizim aracı seçili?','Bu grafikte hangi çizim aracı açık?','Which drawing tool is selected?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-tool-status'},text);
for(const text of ['Yarım çizimin ilk ve son noktası arasındaki mesafe ne?',
 'Yarım çizimde ilk ve son noktanın fiyat farkı ne?',
 'Yarım çizimin ilk ve son noktası arasındaki zaman farkını ölç',
 'Measure the first and last pending drawing points'])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-pending-points',point:'span'},text);
for(const text of ['Bitmiş çizimin ilk ve son noktası arasındaki mesafe ne?',
 'Yarım çizimin ilk ve son noktası arasındaki mesafeyi ölç ve sil',
 'Yarım çizimin noktaları arasındaki mum sayısı kaç?',
 'BTC yarım çizimin ilk ve son noktası arasındaki mesafe ne?'])
 assert.notEqual(readWorkspaceAction(text)?.point,'span',text);
for(const [text,point] of [['Yarım çizimin noktalarını göster','all'],
 ['Seçili çizimin noktalarının fiyatı ve zamanı ne?','all'],['List the pending drawing points','all'],
 ['İlk noktayı hangi muma koydum?','first'],['Son noktayı hangi muma koydum?','last']])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-pending-points',point},text);
for(const text of ['Yarım çizimin noktalarını gösterme','Yarım çizimin noktalarını göster ve sil',
 'BTC yarım çizimin noktalarını göster','“Yarım çizimin noktalarını göster”','Tamamlanan çizimin noktalarını göster'])
 assert.notEqual(readWorkspaceAction(text)?.id,'drawing-pending-points',text);
for(const text of ['Yarım çizimin son noktasını geri al','Yarım kalan çizimin son noktasını geri al',
 'Aktif çizimin son noktasını geri al, araç açık kalsın','Undo the last point of the unfinished drawing'])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-pending-undo'},text);
for(const text of ['Yarım çizimin son noktasını geri alma','Yarım çizimin son noktasını geri al ve sil',
 'Bitmiş çizimin son noktasını geri al','BTC yarım çizimin son noktasını geri al',
 '“Yarım çizimin son noktasını geri al”','Son çizimi geri al'])
 assert.notEqual(readWorkspaceAction(text)?.id,'drawing-pending-undo',text);
for(const text of ['Grafikte hangi saat dilimlerini kullanabilirim?','Grafik saat dilimi seçenekleri neler?',
 'What time zones can this chart use?','List chart time zones'])
 assert.deepEqual(readWorkspaceAction(text),{id:'appearance-zone-options',zones:['UTC','Europe/Istanbul','Europe/London','America/New_York']},text);
for(const text of ['Grafik saat dilimi seçenekleri neler ve değiştir','BTC grafik saat dilimi seçenekleri neler',
 'Grafiğin saat dilimi ne?','Saat dilimini New Yorka al'])
 assert.notEqual(readWorkspaceAction(text)?.id,'appearance-zone-options',text);
for(const [text,tool] of [['Trend çizgisi aracını seç ve doğrula','trend'],
 ['Çizim aracı olarak paralel kanal seç, sonra doğrula','channel'],
 ['Select the vertical line tool and verify','vertical']])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-tool-select-check',tool},text);
for(const text of ['Trend çizgisi aracını seçme ve doğrula','Trend çizgisi çiz ve doğrula',
 'Trend çizgisi aracını seç ve doğrula sonra çiz','“Trend çizgisi aracını seç ve doğrula”',
 'BTC trend çizgisi aracını seç ve doğrula','Fibonacci çizim aracını seç ve doğrula'])
 assert.notEqual(readWorkspaceAction(text)?.id,'drawing-tool-select-check',text);
for(const [text,tools,countsOnly] of [
 ['Paralel kanal ve regresyon kanalı arasındaki fark ne?',['channel','regression'],false],
 ['Fibonacci düzeltmesi ile uzatması arasındaki fark ne?',['fib','fibextension'],false],
 ['Paralel kanal ve Fibonacci düzeltmesi kaç nokta istiyor?',['channel','fib'],true],
 ['Compare trend line with ray',['trend','ray'],false],
 ['How many points do circle and triangle need?',['circle','triangle'],true],
])assert.deepEqual(readWorkspaceAction(text),{id:'drawing-tool-compare',tools,countsOnly},text);
for(const text of ['BTC ve ETH arasındaki fark ne?','Fibonacci ve paralel kanal arasındaki fark ne?',
 'Trend çizgisi ve trendline arasındaki fark ne?','Trend çizgisi ve ışın arasındaki fark ne ve seç',
 'Trend çizgisi, ışın ve daire arasındaki fark ne?','“Compare trend line with ray”'])
 assert.notEqual(readWorkspaceAction(text)?.id,'drawing-tool-compare',text);
for(const [text,tool] of [['Paralel kanal aracı kaç nokta istiyor?','channel'],
 ['Trend çizgisini nasıl kullanırım?','trend'],
 ['Fibonacci uzatması nasıl çizilir?','fibextension'],
 ['How do I use the price range tool?','priceRange'],
 ['How many points does the triangle tool need?','triangle']])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-tool-named-help',tool},text);
for(const text of ['Paralel kanal aracı kaç nokta istiyor ve çiz','“Trend çizgisini nasıl kullanırım?”',
 'Trend çizgisini nasıl kullanırım, sonra seç','Seçili çizim aracını nasıl kullanırım?','Stop loss nasıl çizilir?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'drawing-tool-named-help',text);
assert.deepEqual(readWorkspaceAction('Fibonacci nasıl çizilir?'),{id:'drawing-tool-named-help',ambiguous:true});
for(const [text,group] of [['Hangi çizim araçlarını kullanabilirim?',null],['Çizim araçlarını kategorilere göre listele',null],
 ['Kanal çizmek için hangi araçlar var?','Channels'],['Fibonacci çizim araçları neler?','Fibonacci'],
 ['Gann araçlarını listele','Gann'],['Ölçüm araçları neler?','Measures'],
 ['What drawing tools are available? ',null],['List the Elliott drawing tools','Elliott'],
 ['Which channel tools are available?','Channels']])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-tool-catalog',group},text);
for(const text of ['Kanal çizmek için hangi araçlar var ve çiz','Fibonacci araçlarını listeleme',
 'BTC çizim araçlarını listele','“Çizim araçlarını listele”','Bilinmeyen çizim araçları neler?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'drawing-tool-catalog',text);
for(const text of ['Seçili çizim aracını nasıl kullanırım?','Seçili çizim aracı kaç nokta istiyor?',
 'Aktif çizim aracı için kaç nokta kaldı?','How do I use the selected drawing tool?',
 'How many points does the selected drawing tool need?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-tool-selected-help'},text);
for(const text of ['Seçili çizim aracını nasıl kullanırım ve çiz',
 'BTC seçili çizim aracı kaç nokta istiyor?','İkinci grafikte seçili çizim aracı kaç nokta istiyor?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'drawing-tool-selected-help',text);
for(const text of ['Hangi çizim aracı seçili, sonra iptal et','Trend çizgisi seçili değil mi?','Çizim aracını aç'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Seçili çizim aracını iptal et','Aktif çizim aracını iptal et','Çizim aracını iptal et','Cancel the selected drawing tool'])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-tool-cancel'},text);
for(const text of ['Çizim aracını iptal etme','Seçili çizim aracını iptal et ve çizimleri sil','Çizimleri iptal et','Çizimi geri al'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Çizim aracı neden çalışmıyor?','Çizgi neden oluşmuyor?','Elle çizim aracı niye çizmiyor?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-tool-diagnosis'},text);
for(const text of ['Neden grafikte çizmedin?','Çizim aracı neden çalışmıyor, çizgileri sil','Çizgi neden oluşmuyor, yeniden çiz'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Çizim araçlarıyla ne yapabilirsin?','Çizim komutlarına örnek ver','Show drawing command examples'])
 assert.deepEqual(readWorkspaceAction(text),{id:'drawing-tool-help'},text);
for(const text of ['Çizim aracı olarak Trend çizgisi seç','Select trend line tool'])
 assert.equal(readAdamChartObject(text)?.id,'trend',text);
assert.equal(readAdamAnchorDrawing('Son kapanan muma dikey çizgi çiz')?.kind,'vertical');
assert.equal(readWorkspaceAction('Çizim komutlarına örnek ver ve seçili aracı iptal et'),null);
for(const text of ['Hangi grafik ayarları varsayılandan farklı?','Varsayılandan farklı görünüm ayarları hangileri?', 'Which chart appearance settings differ from the defaults?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'appearance-differences'},text);
for(const text of ['Hangi grafik ayarları varsayılandan farklı, hepsini sıfırla','Hangi semboller varsayılandan farklı?'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const [text,key] of [
 ['Izgara rengi ne?','gridColor'],['Grafiğin ızgara rengi nedir?','gridColor'],
 ['Eksen metin rengi ne?','axisText'],['What is the axis background colour?','axisBackground'],
 ['Eksen arka plan rengi ne?','axisBackground']
])assert.deepEqual(readWorkspaceAction(text),{id:'appearance-color-status',key},text);
for(const [text,key] of [['Hangi renk adlarını kullanabilirim?',null],
 ['Izgara rengini hangi renk adlarıyla ayarlayabilirim?','gridColor'],
 ['What color names can I use for the axis text color?','axisText'],
 ['Which color names can I use for axis background colour?','axisBackground']]){
 const action=readWorkspaceAction(text);
 assert.equal(action?.id,'appearance-color-help',text);
 assert.equal(action.key,key,text);
 for(const [tr,en,hex] of action.palette){
  assert.equal(readWorkspaceAction('Izgara rengini '+tr+' yap')?.value,hex,tr);
  for(const name of en)assert.equal(readWorkspaceAction('Set grid color to '+name)?.value,hex,name);
 }
 assert.equal(action.palette.length,10);
}
for(const text of ['Izgara rengini hangi renk adlarıyla ayarlayabilirim ve değiştir',
 'BTC ızgara rengini hangi renk adlarıyla ayarlayabilirim?', 'Hangi renk adlarını kullanabilirim ve çiz'])
 assert.notEqual(readWorkspaceAction(text)?.id,'appearance-color-help',text);
for(const text of ['Izgara rengi ne, sonra değiştir','Eksen metin rengi ne, #123456 yap','Mum rengi ne?'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const [text,id] of [
 ['Görünüm ayarlarını sıfırlarsam ne değişir?','appearance-reset-explain'],
 ['Grafik görünüm tercihleri sıfırlanırsa ne olur?','appearance-reset-explain'],
 ['Grafik görünümü sıfırlanırsa ne olur?','chart-reset-explain'],
 ['Görünüm tercihlerini sıfırla','appearance-reset-preview'],
 ['Görünüm tercihlerini sıfırlamayı onayla','appearance-reset-confirm']
])assert.deepEqual(readWorkspaceAction(text),{id},text);
assert.equal(readWorkspaceAction('Görünüm ayarlarını sıfırlarsam ne olur ve sıfırla'),null);
for(const text of ['Yan yana hangi grafikler açık?','Karşılaştırmada hangi grafikler var?','Which charts are open side by side?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'paired-chart-status'},text);
for(const text of ['Yan yana hangi grafikler açık, yenile','Yan yana grafik aç','XAU/USD ile EUR/USD grafiğini karşılaştır'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Eş grafik neden boş?','Yan yana grafik neden yüklenmedi?','Why is the paired chart blank?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'paired-chart-diagnosis'},text);
for(const text of ['Eş grafik neden boş, yenile','Eş grafiği yeniden aç'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Eş grafikte kaç mum eşleşti?','Karşılaştırmada kaç eşleşen mum var?', 'How many candles matched in the comparison?'])
 assert.deepEqual(readWorkspaceAction(text),{id:'paired-chart-count'},text);
for(const text of ['Eş grafikte kaç mum eşleşti ve yenile','Karşılaştırmada mumları sil'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Eş grafiği kapat','Yan yana grafiği kapat','Close the paired chart'])
 assert.deepEqual(readWorkspaceAction(text),{id:'paired-chart-close'},text);
for(const text of ['Eş grafiği kapatma','Ana grafiği kapat','Eş grafiği','Eş grafiği kapat ve sekmeyi sil'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Eş grafiğin veri kaynağı ne?','Yan yana grafiklerin veri kaynakları neler?',
 'Eş grafikte iki fiyat aynı kaynaktan mı?','Do both paired charts use the same source?'])
 assert.deepEqual(readWorkspaceAction(correctChartText(text)),{id:'paired-chart-sources'},text);
for(const text of ['Eş grafiğin veri kaynağı ne, sonra Kraken yap','Eş grafik veri kaynağını değiştir'])
 assert.equal(readWorkspaceAction(text),null,text);
for(const text of ['Yan yana grafikler birlikte mi kayıyor?','Yan yana grafikler zaman olarak hizalı mı?','Do the side-by-side charts pan together?'])
 assert.deepEqual(readWorkspaceAction(correctChartText(text)),{id:'paired-chart-alignment'},text);
for(const text of ['Grafikleri birlikte kaydır','Yan yana grafikler birlikte mi kayıyor, senkronize et'])
 assert.equal(readWorkspaceAction(text),null,text);
assert.equal(new Set(chartPresentations.map(([id])=>id)).size,10);
for(const [text,expected] of [
 ['son fiyat etiketini gizle',{id:'appearance',key:'priceLabel',value:false}],
 ['yatay ızgarayı kapat',{id:'appearance',key:'horizontalGrid',value:false}],
 ['ızgarayı açar mısın',{id:'appearance-grid',value:true}],
 ['saat dilimini İstanbul’a al',{id:'appearance',key:'zone',value:'Europe/Istanbul'}],
 ['Saat dilimini İstanbula al',{id:'appearance',key:'zone',value:'Europe/Istanbul'}],
 ['Grafik saat dilimini Londraya al',{id:'appearance',key:'zone',value:'Europe/London'}],
 ['Saat dilimini New Yorka al',{id:'appearance',key:'zone',value:'America/New_York'}],
 ['Set chart time zone to New York',{id:'appearance',key:'zone',value:'America/New_York'}],
 ['Set the timezone to London',{id:'appearance',key:'zone',value:'Europe/London'}],
 ['Saat dilimini UTC’ye al',{id:'appearance',key:'zone',value:'UTC'}],
 ['Eksen yazı boyutunu 12 yap',{id:'appearance',key:'axisLabelSize',value:12}],
 ['Eksen yazı boyutunu bir artır',{id:'axis-label-size-step',delta:1}],
 ['Eksen yazı boyutunu 2 piksel küçült',{id:'axis-label-size-step',delta:-2}],
 ['Eksen metin boyutunu 3 px büyüt',{id:'axis-label-size-step',delta:3}],
 ['Decrease axis label size by 1 pixel',{id:'axis-label-size-step',delta:-1}],
 ['Fiyat ekseninin yazı boyutu 9 piksel olsun',{id:'appearance',key:'axisLabelSize',value:9}],
 ['set axis text size to 15 px',{id:'appearance',key:'axisLabelSize',value:15}],
 ['Izgara rengini #31343A yap',{id:'appearance',key:'gridColor',value:'#31343a'}],
 ['Izgara rengini gri yap',{id:'appearance',key:'gridColor',value:'#808080'}],
 ['Izgara rengini varsayılana döndür',{id:'appearance-default-one',key:'gridColor'}],
 ['Izgara renginin varsayılanı ne?',{id:'appearance-default-status',key:'gridColor'}],
 ['Izgara rengi varsayılan mı?',{id:'appearance-default-status',key:'gridColor'}],
 ['Grafiğin eksen yazı renginin varsayılanı nedir?',{id:'appearance-default-status',key:'axisText'}],
 ['What is the default axis background colour?',{id:'appearance-default-status',key:'axisBackground'}],
 ['Eksen yazı boyutunun varsayılanı ne?',{id:'appearance-default-status',key:'axisLabelSize'}],
 ['Is the axis label size at its default?',{id:'appearance-default-status',key:'axisLabelSize'}],
 ['Eksen yazı rengini varsayılana döndür',{id:'appearance-default-one',key:'axisText'}],
 ['Restore the axis background color to default',{id:'appearance-default-one',key:'axisBackground'}],
 ['Eksen yazı boyutunu varsayılana döndür',{id:'appearance-default-one',key:'axisLabelSize'}],
 ['Reset the axis label size to its default',{id:'appearance-default-one',key:'axisLabelSize'}],
 ['Grafiğin eksen yazı rengini beyaz yap',{id:'appearance',key:'axisText',value:'#ffffff'}],
 ['Eksen arka planı siyah olsun',{id:'appearance',key:'axisBackground',value:'#000000'}],
 ['Set the axis text color to orange',{id:'appearance',key:'axisText',value:'#ffa500'}],
 ['set grid colour to gray',{id:'appearance',key:'gridColor',value:'#808080'}],
 ['Eksen yazı rengini #d2d6db ayarla',{id:'appearance',key:'axisText',value:'#d2d6db'}],
 ['Eksen arka planı #17191b olsun',{id:'appearance',key:'axisBackground',value:'#17191b'}],
 ['set axis background color to #17191b',{id:'appearance',key:'axisBackground',value:'#17191b'}],
 ['Eksen yazı boyutu kaç?',{id:'appearance-status',key:'axisLabelSize'}],
 ['Eksen yazı boyutu sınırları neler?',{id:'axis-label-size-limits'}],
 ['Eksen yazı boyutu kaç ile kaç arasında?',{id:'axis-label-size-limits'}],
 ['Eksen yazısı ne kadar büyütülebilir?',{id:'axis-label-size-limits'}],
 ['What are the axis label size limits?',{id:'axis-label-size-limits'}],
 ['Eksen yazı boyutu kaç piksel?',{id:'appearance-status',key:'axisLabelSize'}],
 ['What is the axis text size?',{id:'appearance-status',key:'axisLabelSize'}],
 ['Grafiğin saat dilimi ne?',{id:'appearance-status',key:'zone'}],
 ['Izgara açık mı?',{id:'appearance-status',key:'grid'}],
 ['Dikey ızgara kapalı mı?',{id:'appearance-status',key:'verticalGrid'}],
 ['Son fiyat çizgisi açık mı?',{id:'appearance-status',key:'priceLine'}],
 ['görünüm tercihlerini sıfırla',{id:'appearance-reset-preview'}],
 ['görünüm tercihlerini sıfırlamayı onayla',{id:'appearance-reset-confirm'}],
 ['Hangi grafik türündeyiz?',{id:'chart-type-status'}],
 ['Bu grafik türü ne?',{id:'chart-type-status'}],
 ['What chart type is this?',{id:'chart-type-status'}],
 ['Grafik niye yüklenmedi?',{id:'chart-load-status'}],
 ['Otomatik yenileme açık mı?',{id:'auto-refresh-status'}],
 ['Grafik tam ekranda mı?',{id:'chart-fullscreen-status'}],
 ['Şu anda bu grafik tam ekran modunda mı?',{id:'chart-fullscreen-status'}],
 ['Is the chart in fullscreen?',{id:'chart-fullscreen-status'}],
 ['Şu anda hangi yan panel açık?',{id:'side-panel-status'}],
 ['Veri penceresi açık mı?',{id:'side-panel-status',panel:'data-window'}],
 ['Veri penceresini kapat',{id:'side-panel-close',panel:'data-window'}],
 ['Nesne ağacını kapat',{id:'side-panel-close',panel:'objects'}],
 ['Close the alerts panel',{id:'side-panel-close',panel:'alerts'}],
 ['Veri penceresini kapatma',{id:'side-panel-close-denied'}],
 ['Veri penceresini kapat ve takvimi aç',{id:'side-panel-close-denied'}],
 ['"Veri penceresini kapat"',{id:'side-panel-close-denied'}],
 ['Nesne ağacı kapalı mı?',{id:'side-panel-status',panel:'objects'}],
 ['Is the alerts panel open?',{id:'side-panel-status',panel:'alerts'}],
 ['Otomatik yenilemeyi aç',{id:'auto-refresh-set',value:true}],
 ['Otomatik yenilemeyi kapat',{id:'auto-refresh-set',value:false}],
 ['Turn auto refresh off',{id:'auto-refresh-set',value:false}],
 ['Otomatik yenilemeyi açma',{id:'auto-refresh-denied'}],
 ['Otomatik yenilemeyi kapat ve grafiği değiştir',{id:'auto-refresh-denied'}],
 ['"Otomatik yenilemeyi aç"',{id:'auto-refresh-denied'}],
 ['Grafiğin mumları otomatik yenileniyor mu?',{id:'auto-refresh-status'}],
 ['Is auto refresh running?',{id:'auto-refresh-status'}],
 ['Son yeniden deneme ne oldu?',{id:'chart-retry-status'}],
 ['Grafiği yeniden denediğinde ne oldu?',{id:'chart-retry-status'}],
 ['Did the last chart retry work?',{id:'chart-retry-status'}],
 ['Grafik yüklenemedi, aynı grafiği tekrar dene',{id:'chart-retry'}],
 ['Grafiği yeniden yüklemeyi dene',{id:'chart-retry'}],
 ['Retry the current chart',{id:'chart-retry'}],
 ['Grafiği yeniden yükleme',{id:'chart-retry-denied'}],
 ['Grafiği yeniden yükle ve XAUUSD aç',{id:'chart-retry-denied'}],
 ['"Bu grafiği tekrar dene"',{id:'chart-retry-denied'}],
 ['Bu grafik neden açılmadı?',{id:'chart-load-status'}],
 ['Mumlar neden gelmedi?',{id:'chart-load-status'}],
 ['Mumlar neden güncellenmiyor?',{id:'chart-load-status'}],
 ['Why is the chart not loading?',{id:'chart-load-status'}],
 ['Grafikte kaç mum görünüyor?',{id:'visible-candle-count',closedOnly:false}],
 ['Ekranda kaç kapanmış mum var?',{id:'visible-candle-count',closedOnly:true}],
 ['How many closed candles are visible?',{id:'visible-candle-count',closedOnly:true}],
 ['Grafikte görünen fiyat aralığı ne?',{id:'price-axis-range'}],
 ['Fiyat ekseninin alt ve üst sınırı nedir?',{id:'price-axis-range'}],
 ['What are the bounds of the price axis?',{id:'price-axis-range'}],
 ['Fiyat ölçeği otomatik mi?',{id:'price-scale-status'}],
 ['Fiyat ekseni elle mi ayarlı?',{id:'price-scale-status'}],
 ['Is the price scale manual?',{id:'price-scale-status'}],
 ['fiyat eksenini sıfırla',{id:'scale-reset'}],

 ['BTC izleme listemde mi?',{id:'pin-named-status',target:'btc'}],

 ['İzleme listemde hangi semboller var?',{id:'watch-inventory',countOnly:false}],
 ['İzleme listemde kaç sembol var?',{id:'watch-inventory',countOnly:true}],
 ['Which symbols are on my watchlist?',{id:'watch-inventory',countOnly:false}],
 ['Takip listemdeki pariteleri listele',{id:'watch-inventory',countOnly:false}],
 ['BTC/USD izleme listemde mi?',{id:'pin-named-status',target:'btc usd'}],
 ['EURUSD izleme listesinde mi?',{id:'pin-named-status',target:'eurusd'}],
 ['Is BTC on my watchlist?',{id:'pin-named-status',target:'btc'}],
 ['bu sembolü izleme listesine ekle',{id:'pin-current',value:true}],
 ['açık sembolü izleme listesinden çıkar',{id:'pin-current',value:false}],


 ['Mum tekrarı hızı ne?',{id:'replay-speed-status'}],
 ['Tekrarda bir mum kaç saniye sürüyor?',{id:'replay-speed-status'}],
 ['What is the candle replay speed?',{id:'replay-speed-status'}],
 ['Mum tekrarında kaç mum kaldı?',{id:'replay-cursor-status'}],
 ['Tekrarda hangi mumdayım?',{id:'replay-cursor-status'}],
 ['How many candles are left in replay?',{id:'replay-cursor-status'}],
 ['Mum tekrarı açık mı?',{id:'replay-status',kind:'replay'}],
 ['Tekrar modunda mıyım?',{id:'replay-status',kind:'replay'}],
 ['Güncel mumları mı görüyorum?',{id:'replay-status',kind:'position'}],
 ['Is candle replay paused?',{id:'replay-status',kind:'replay'}],
 ['mum tekrarını başlat',{id:'replay',op:'play'}],['mum tekrarını duraklat',{id:'replay',op:'pause'}],
 ['mum tekrarında bir mum ileri git',{id:'replay',op:'forward'}],['mum tekrarında bir mum geri',{id:'replay',op:'back'}],
 ['canlıya dön',{id:'replay',op:'live'}]
])assert.deepEqual(readWorkspaceAction(text),expected,text);
for(const text of ['Otomatik yenileme açık mı?','Grafiğin mumları otomatik yenileniyor mu?','Is auto refresh running?'])
 assert.deepEqual(readWorkspaceAction(correctChartText(text)),{id:'auto-refresh-status'},text);
for(const text of ['Grafikte görünen fiyat aralığı ne ve ölçeği değiştir','BTC grafiğinde görünen fiyat aralığı ne','Fiyat aralığını ayarla','Mumların en düşük ve en yüksek fiyatı ne?'])
 assert.notEqual(readWorkspaceAction(text)?.id,'price-axis-range',text);

for(const text of ['Mum tekrarı hızını değiştir','Mum tekrarı hızı ne ve başlat','Mum tekrarında kaç mum kaldı ve sona git','BTC mum tekrarında kaç mum kaldı','İzleme listemde hangi semboller var ve BTC ekle','Takip listemdeki pariteleri listeleme','BTC ve ETH izleme listemde mi','BTC izleme listemde mi ve ekle','Veri penceresi açık mı ve kapat','Hangi yan panel açık ve takvime geç','BTC veri penceresi açık mı','Otomatik yenileme açık mı ve kapat','BTC otomatik yenileme açık mı','Grafik türü ne ve mum yap','XAU/USD grafik türü nedir','Grafik niye yüklenmedi tekrar yükle','XAU/USD grafik neden açılmadı','Mumlar neden gelmedi ve sembol değiştir','Grafikte kaç mum görünüyor ve 50 mum göster','XAU/USD grafikte kaç mum var','ölçek otomatik mi ve sıfırla','fiyat ölçeği otomatik mi ve sıfırla','XAU/USD fiyat ölçeği otomatik mi','Tekrar açık mı ve başlat','XAU/USD mum tekrarı açık mı','güncel mumları mı görüyorum ve canlıya dön','Izgara açık mı ve kapat','Grafiğin saat dilimi ne dedim sonra sıfırla','XAU/USD ızgara açık mı','filigranı kapatma','takvimi açma','bu sembolü izleme listesine ekleme','fiyat etiketini kapat ve alarm kur',
 'eksen yazı boyutunu 16 yap','eksen yazı boyutunu 8 yap','eksen yazı boyutunu -12 yap','eksen yazı boyutunu 12.5 yap','eksen yazı boyutunu 12 yapma','eksen yazı boyutunu 12 yap ve emir aç',
 'Izgara rengini #abc yap','Izgara rengini #17191b yapma','Izgara rengini #17191b yap ve emir aç',
 'Izgara rengini url(#17191b) yap','Izgara rengi #17191b','Izgara rengini 17191b yap',
 'Izgara rengini gri yapma','Izgara rengini gri yap ve çiz','Izgara rengini gri veya kırmızı yap',
 'BTC ızgara rengini gri yap','“Izgara rengini gri yap”','Izgara rengini belirsiz ton yap',
 'Izgara rengini gri','Izgara rengini transparent yap',
 'Eksen yazı boyutunu +2 px artır','Eksen yazı boyutunu 2,5 piksel küçült',
 'Eksen yazı boyutunu 2 piksel artırma','Eksen yazı boyutunu 2 piksel artır ve çiz',
 'BTC eksen yazı boyutunu bir artır','“Eksen yazı boyutunu bir artır”',
 'Saat dilimini Londraya alma','Saat dilimini UTC+3 yap','Saat dilimini Tokyo yap',
 'BTC saat dilimini Londraya al','Saat dilimini Londraya al ve çiz','“Saat dilimini Londra’ya al”',
 'Set time zone to New York or London',
 'Eksen yazı boyutu sınırları ne ve değiştir','BTC eksen yazı boyutu sınırları neler?',
 'Izgara rengini varsayılana döndürme','Izgara rengini varsayılana döndür ve çiz',
 'BTC ızgara rengini varsayılana döndür','“Izgara rengini varsayılana döndür”',
 'Izgara ve eksen renklerini varsayılana döndür',
 'Izgara rengi varsayılan mı ve değiştir','BTC ızgara rengi varsayılan mı?',
 'Izgara rengi ve eksen rengi varsayılan mı?',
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
