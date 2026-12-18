// Read-only help for controls implemented by the current Samanyolu workspace.
// Keep paths in sync with workbench-shell, adam-plus-menu and chart settings.
import {recoverAdamReadingWords} from './adam-typo-reading.js?v=99587';
const normalize=value=>String(value??'').trim().toLocaleLowerCase('tr').replaceAll('ı','i')
 .normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const features=[
 ['chart',['grafik ayarlari','grafik gorunumu','grafik ayarları'],['Chart settings','Grafik ayarları'],
   ['Use the chart’s gear to open Chart settings. The available controls cover appearance, status line and chart interaction.','Grafiğin yanındaki dişliden Grafik ayarları’nı aç. Görünüm, durum satırı ve grafik davranışı ayarları burada.']],
 ['chart',['indikator','indikatorler','gostergeler','indikator menusu','indicator catalog'],['Indicators','İndikatörler'],
   ['Chart settings → Status line → Open indicators. The main chart button is intentionally absent.','Grafik ayarları → Durum satırı → İndikatörleri aç. Ana grafikte ayrı İndikatörler düğmesi yok.']],
 ['chart',['favori indikator','indikator favorileri','favoriler','indicator favorites'],['Indicator favorites','İndikatör favorileri'],
   ['Open ADAM → + → Indicator favorites to check the saved chart preferences.','ADAM → + → İndikatör favorileri yoluyla kayıtlı göstergelere bakabilirsin.']],
 ['chart',['cizim','cizimler','cizim araclari','trend cizgisi','drawing tools'],['Drawing tools','Çizim araçları'],
   ['Use the drawing icon beside the chart. ADAM drawings and manual drawings are separate.','Grafiğin yanındaki çizim simgesini aç. Elle çizdiklerin ve ADAM’ın çizimleri ayrı tutulur.']],
 ['chart',['mum tekrari','mum tekrarla','replay','candle replay'],['Candle replay','Mum tekrarı'],
   ['On the chart, open the gear menu → Candle replay. Replay shows historical candles; it is not the current market.','Grafikte dişli menüsü → Mum tekrarı. Tekrar modu geçmiş mumları gösterir; canlı piyasa değildir.']],
 ['chart',['es grafik','ikinci grafik','yan yana grafik','piyasa karsilastirma','compare charts'],['Companion chart','Eş grafik'],
   ['In ADAM, name both markets in a comparison request; for a side-by-side view say “open a companion chart.”','ADAM’da iki sembolü söyleyip karşılaştırmasını iste. Yan yana görünüm için “BTC/USD ile ETH/USD yan yana aç” gibi yaz.']],
 ['chart',['sembol arama','parite arama','sembol secici','symbol search'],['Symbol search','Sembol arama'],
   ['Click the current symbol at the top of the chart. Availability depends on the symbol and its data source.','Grafiğin üstündeki mevcut sembole dokun. Açılabilen zaman dilimi ve veri, seçtiğin sembolün kaynağına bağlı.']],
 ['panels',['izleme listesi','sembol listesi','watchlist'],['Watchlist','İzleme Listesi'],
   ['Use the right rail on desktop or Panels on mobile. This holds symbols, not tracked setups.','Masaüstünde sağ şerit → İzleme Listesi; telefonda Paneller → İzleme Listesi. Burası semboller için, senaryolar için değil.']],
 ['panels',['takiptekiler','takip edilen senaryolar','takip listesi','tracked setups'],['Tracked setups','Takiptekiler'],
   ['Use the side rail or Panels. This tracks saved scenarios; it does not open trades.','Yan şeritten veya Paneller’den Takiptekiler’i aç. Kayıtlı senaryoları izler; işlem açmaz.']],
 ['panels',['takvim','ekonomik takvim','haber takvimi','calendar'],['Calendar','Takvim'],
   ['Use the right rail or mobile Panels → Calendar to see listed events. It is not a price signal.','Sağ şerit veya telefonda Paneller → Takvim. Listelenen olayları gösterir; işlem sinyali değildir.']],
 ['panels',['alarm','alarmlar','uyarilar','fiyat alarmi','alerts'],['Price alerts','Fiyat alarmları'],
   ['Right rail or mobile Panels → Alerts. Alerts are checked while the site is open; they are not hosted background alerts.','Sağ şerit veya telefonda Paneller → Uyarılar. Alarmlar site açıkken kontrol edilir; site kapalıyken çalışan bir sunucu alarmı değildir.']],
 ['panels',['veri penceresi','mum bilgileri','data window'],['Data window','Veri penceresi'],
   ['Open Data window in the right rail or mobile Panels, then select a candle on the chart to read its values.','Sağ şerit veya telefonda Paneller → Veri penceresi. Grafikte mumu seçip açılış, zirve, dip, kapanış ve varsa hacmini oku.']],
 ['panels',['nesne agaci','katman agaci','object tree'],['Object tree','Nesne ağacı'],
   ['Open Object tree in the right rail or mobile Panels to see the chart objects grouped by type.','Sağ şerit veya telefonda Paneller → Nesne ağacı. Grafikteki öğeleri türlerine göre burada görürsün.']],
 ['adam',['adam','sohbet','grafik sohbeti','adam chat'],['ADAM chat','ADAM sohbeti'],
   ['Ask about the active candle chart. For a current level see the source and last close; a chat reply does not send orders.','Açık mum grafiğini sorabilirsin. Güncel bir seviye için kaynak ve son kapanışa bak. Sohbet emir göndermez.']],
 ['adam',['cati zemin','cati ve zemin','tetik','kanal gecisi','channel levels'],['Channel levels','Çatı, Zemin ve tetik'],
   ['Ask “Where are the roof and floor?” or “What if the floor breaks?” A confirmed level requires verified current candles.','“Çatı ve Zemin nerede?” ya da “Zemin kırılırsa ne olur?” diye sor. Güncel seviye yalnız doğrulanmış mum varsa verilir.']],
 ['adam',['tarama','tarama kapsami','piyasa taramasi','scanner'],['Market scan','Piyasa taraması'],
   ['Ask “scan coverage” in ADAM for the latest record: checked, evaluated, and unavailable are different.','ADAM’a “tarama kapsamı” yaz. Son kayıtta kontrol edilenlerle veri yeterli olup değerlendirilenler ayrı gösterilir.']],
 ['adam',['ekran goruntusu','grafik resmi','gorsel inceleme','chart image'],['Chart image','Grafik görseli'],
   ['ADAM → + → Open chart image for local review. A picture is not a verified live candle feed.','ADAM → + → Grafik görselini yükle ve incele. Görsel bu cihazda açılır; canlı mum verisi yerine geçmez.']],
 ['adam',['grafik hafizasi','adam hafizasi','chart memory'],['Chart memory','Grafik hafızası'],
   ['ADAM → + → Chart memory. It is a local chart-context setting, not training a new model.','ADAM → + → Grafik hafızası. Grafik bağlamını cihazda hatırlama ayarıdır; yeni model eğitmez.']],
 ['research',['atolye','backtest','gecmis test','gecmis testi','historical test'],['Workshop / backtest','Atölye / geçmiş test'],
   ['ADAM → + → Historical test settings. “Backtest summary” reads a finished result, not a live forecast.','ADAM → + → Geçmiş test ayarları. “Geçmiş test özeti” tamamlanmış sonucu okur; canlı tahmin değildir.']],
 ['research',['arsiv','csv','csv aktarim','mum arsivi','candle csv'],['Candle CSV','Mum CSV arşivi'],
   ['ADAM → + → Import candle CSV. Verify the preview before creating a local archive; it stays distinct from live data.','ADAM → + → CSV mum verisi aktar. Yerel arşive kaydetmeden önce ön izlemeyi doğrula; canlı veriden ayrı tutulur.']],
 ['research',['gunluk','islem gunlugu','journal'],['Journal','Günlük'],
   ['Use the desktop rail → Journal, or ask ADAM “Open journal.” The journal records observations; it is not a broker statement.','Masaüstünde yan şerit → Günlük; sohbetten “Günlüğü aç” da diyebilirsin. Günlük kayıt tutar, broker ekstresi değildir.']],
 ['research',['raporlar','istatistik raporlari','istatistik','local reports'],['Local reports','İstatistik raporları'],
   ['ADAM → + → Statistic reports. Reports need a saved sample; a past result is not a live performance guarantee.','ADAM → + → İstatistik raporları. Rapor için kayıtlı örnek gerekir; geçmiş sonuç geleceği garanti etmez.']],
 ['limits',['exness','mt5','metatrader','broker','gercek emir'],['Broker connection','Broker bağlantısı'],
   ['Samanyolu does not currently connect to Exness or MT5 to send orders.','Samanyolu şu anda Exness veya MT5’e bağlanıp emir göndermez.']],
];
const guideWords=['indikatorler','indikator','gostergeler','uyarilar','veri','penceresi','takvim','izleme','listesi',
 'gecmis','ayarlari','gorunumu','cizim','takiptekiler','arsiv','senaryolar','hafizasi','tarama','nerede','acilir','nasil'];
const header=/^(?:sitede (?:ne(?:ler)? var|neler yapabilirim)|samanyolu(?:nun)? ozellikleri|(?:tum |butun )?site ozellikleri(?:ni (?:goster|anlat|listele))?|site rehberi|samanyolu rehberi|what can i do on this site|site guide)$/;
const questionTail=/ (?:nerede(?: bulunur)?|nerde|nerden (?:acilir|acarim|acabilirim|bulurum)|nereden (?:acilir|acarim|acabilirim|bulurum)|nasil (?:acilir|acarim|acabilirim|kullanilir)|ne ise yarar|ne yapar|var mi|where is it|how do i open it)$/;
export function readAdamSiteGuide(input){
 if(typeof input!=='string'||input.length>160)return null;
 const raw=normalize(input).replace(/^(?:(?:adam|peki|lutfen|bu sitede) )+/,'');
 for(const variant of [raw,recoverAdamReadingWords(raw,guideWords)]){
  if(header.test(variant))return {kind:'index'};
  const topic=variant.replace(questionTail,'').replace(/^(?:where is|how do i open) /,'');
  if(topic===variant)continue;
  const index=features.findIndex(row=>row[1].includes(topic));
  if(index>=0)return {kind:'feature',index};
 }
 return null;
}
export function formatAdamSiteGuide(request,phrase=(en,tr)=>tr){
 if(request?.kind==='feature'&&Number.isInteger(request.index)){
  const row=features[request.index];return row?[phrase(...row[2]),phrase(...row[3])]:null;
 }
 if(request?.kind!=='index')return null;
 const groups=[
  ['chart','Chart','Grafik'],['panels','Panels','Paneller'],['adam','ADAM','ADAM'],['research','Research','Araştırma'],
 ];
 return [phrase('Samanyolu feature guide','Samanyolu özellik rehberi'),
  ...groups.map(([key,en,tr])=>phrase(en,tr)+': '+features.filter(row=>row[0]===key).map(row=>phrase(...row[2])).join(' · ')),
  phrase('Ask “Where are alerts?” or “Where are indicators?” for a short route.','Bir özellik için “Alarmlar nerede?” veya “İndikatörler nerede?” diye sor.'),
  phrase(...features.find(row=>row[0]==='limits')[3])];
}
