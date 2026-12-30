## Animasyonlu EQH / EQL · v5.1.229

“Analiz et” komutu teyitli fiyat bölgelerini animasyonlu incelemeye katar. Bir bölgede Retest, Sweep veya Breakout gözlendiyse zaman etiketi ilgili kapanmış muma bağlanır. Mevcut teyitli FX sınırları korunur; çakışan bölgeler ikinci kez gösterilmez. Grafikte en çok dört işaret, diğer doğrulanmış gözlemler sohbette yer alır. EQH/EQL bir fiyat örüntüsüdür, emir defteri likiditesi veya işlem sinyali değildir.

## EQH / EQL · v5.1.228

Likidite katmanı (Likidite aç) son 180 mumun kesintisiz kapanmış bölümünde birbirine yakın, iki tarafı teyit edilmiş tepe/dip çiftlerini gri bölgelerle gösterir. Bölge ikinci pivotun iki sonraki mumu kapanınca oluşur; önceki mumlara sonradan çizilmez. Retest, Sweep ve Breakout durumları ayrı gösterilir; son iki bölge her yön için saklanır. Bu fiyat tabanlı bir örüntüdür; emir defteri, gerçek likidite miktarı, hacim veya işlem sinyali değildir. Eşleşme yoksa mevcut fiyat bandı sınırları korunur.

# ADAM — Milky Way kullanım kılavuzu

## İlk kullanım: grafik okuma ve hacim profili

- [Parolasız örnek analizi aç](preview.html). Örnek temsili ve salt okunurdur; canlı grafik ve sohbet için çalışma alanına giriş gerekir.
- Çalışma alanında grafiği seçip **Analiz et sadece yaz** de. ADAM kapanmış mumları yazıyla inceler; grafik çizimi veya işlem önerisi oluşturmaz.
- **VP çiz** için Kraken BTC/USD, ETH/USD veya SOL/USD grafiğini dene. En az 12 görünen kapanmış mum ve doğrulanmış hacim gerekir. Çok yakınlaştırdıysan uzaklaştır; hacim eksikse başka bir kaynaktan tahmin alınmaz.
- POC en yoğun hacim bandı, VAH ve VAL değer alanının üst ve alt sınırlarıdır. Her seviye yaklaşıktır. **VP ≈ 1m** işareti, 5 dakikalık grafiğin görünen verisinin doğrulanmış 1 dakikalık mumlarla hesaplandığını belirtir; işlem işlem ölçüm değildir. 2 saatlik grafikte 1 saatlik, 8 ve 12 saatlik grafiklerde 4 saatlik kapanmış alt mumlar kullanılır. Diğer sürelerde grafik mumları kullanılır.
- **VP’yi gizle** yalnızca seçili grafiğin hacim profilini kaldırır.
- **Geçmişe bak** aynı grafik ve süre için kayıtlı bir plan gerektirir. ADAM önceki kapanmış mumlarda benzer durumları sayar; yeterli örnek varsa gözlenen oranı ve yaklaşık örneklem aralığını gösterir. Bu bugünkü olasılık veya bir emir değildir.


## Hızlı başlangıç · v1.4.29

- Kapalı seans, zaman aşımı ve eski mum ayrı gösterilir. Sağlayıcı doğrulaması, aracı kurum fiyatının teyidi değildir.
- COPPERUSDT ile XCU/USD OTC ayrı serilerdir. Üst zaman dilimi yalnız aynı sembol ve kaynağın uyuşan kapanmış mumlarından oluşturulur.
- Atölye, istikrar için sonraki dönemin üç alt bölümündeki örnek tavanını ve gereken sayıyı daha test başlamadan gösterir.
- Arşiv yedeğinde kesirli Unix saniyesi kabul edilmez; sorunlu arşiv ve mum sırası yükleme başlamadan bildirilir.


Grafiğe geçince bu sekmedeki son tarama silinmez. İşlem Masası’nı tekrar açtığında güncel sonuçlara dönebilir, **Eskiyen sonuçları yenile** ile bütün kataloğu baştan taramadan yalnız süresi dolanları kontrol edebilirsin.

Standart modda da güncel teyit yoksa eski seviyeler canlı grafiğe çizilmez. Takiptekiler, güncel teyitli standart senaryolarda Giriş, TP ve SL değerlerini doğrudan kartta gösterir.

Teyitli Giriş, SL ve TP etiketleri dar grafikte gösterge etiketlerinden önce yer alır. Grafik altındaki durum satırında aynı fiyatlar okunabilir.

Tarama kartından grafiğe geçince, uyarlamalı giriş seviyeleri son kapanmış mumlarla yeniden doğrulanır. Üst zaman diliminin yönü değişmişse eski giriş ve hedef çizgileri gösterilmez. Bu kontrol daha önce kaydedilmiş model sonuçlarını değiştirmez.

Uyarlamalı senaryoda teyitli kapanış önce gelir; ardından geri test, en son izleme tetiği değerlendirilir. Birden çok izleme tetiğinde Örümcek önce fiyata normal mum hareketine göre en yakın olanı inceler. Bu sıralama başarı olasılığı değildir. Grafik ve Tarama; yatay piyasa, belirsiz yön, eksik mum ve masraf sonrası dar hedefi ayrı gerekçelerle gösterir.

Tarama, sağlayıcının kapalı olarak doğruladığı piyasaları eski veya eksik mumlardan ayrı gösterir. Bu satırlarda gösterilen zaman son kotasyona aittir, mum kapanışı değildir. Toplu sorguda geçici hata olursa tarama bir grubu iki küçük sorguyla tekrar kontrol eder. Yine doğrulanamayan sembollerde normal mum kontrolü yapılır.

- **İşlem Masası:** Scalp (5 dk), Day Trade (1 sa) veya Swing (4 sa) seç. Sistem açık grafik ve favorilerden başlayıp grafik kataloğunun tamamını sırayla tarar. Varsayılan **En iyi 10**, yalnız geçerli kapanış teyidi ve masraf sonrası uygun oranı olan güncel referansları sıralar. Bekleyenleri, senaryosuzları ve veri sorunlarını sonuç filtresinden gör. Teyitli, bekleyen ve veri sorunu olan adaylar ayrı filtrelenir. Süresi dolan Entry/TP/SL hem Tarama’dan hem Grafik’ten kalkar. Zaman penceresi veya analiz modu değişince yeniden tara. Masraftan elenen sonuçlar ayrı görünür.
- **Örümcek:** Çift eksen uyuşmazsa doğru tarafı seç veya iki fiyat çizgisini elle işaretle. Eşleştirme aranılan veri aralığını gösterir; görselin tarihini doğrulamaz.
- **Grafik ve Atölye:** Entry teyit kapanışıdır, gerçekleşmiş emir değildir. Geçmiş benzerlik yalnız eldeki veriyi tarar; bulunan geçmiş oran geleceği göstermez. Yerel CSV ile çalıştırdığın testi Atölye’de **Bu testi başka cihazda tekrarla** bölümünden paketleyebilirsin. Dosya mumları içerir; bir başkasına göndermeden önce bunu dikkate al.
- **Günlük ve Arşiv:** Kayıtlar tarayıcıya aittir. Cihaz değiştirirken yedek al ve dosyayı sakla. Başka sekmede günlük değişmişse yedeklemeden önce sayfayı yenile. Çalışma alanını yüklemeden önce yeni ve çakışan kayıtların özetini görürsün. Tarayıcıya kaydedilen Atölye masraf ayarları da yedeğe girer; otomatik piyasa önbelleği girmez. Yedeği açınca istersen yalnız Günlük, Arşivler, Takiptekiler veya Ayarlar bölümünü geri yükleyebilirsin.

## Başlamak için
1. **Grafik:** Girişten sonra Grafik açılır. İlk dil tarayıcıdan gelir; seçimini değiştirdiğinde site hatırlar.
2. **Piyasa:** Sembol, kaynak ve son kapanış saatine bak. Mavi fiyat canlı kotasyondur; açık veya kapanmış mumla aynı olmak zorunda değildir. biquote seçili sembolün kapalı olduğunu bildirirse son kapanmış mum gösterilir.
3. **Örümcek:** Grafik yükleyince okuma başlar. Noktalar bulunan tepe/dip fitillerini, çizgiler seviyelerini gösterir. Fiyat etiketi yoksa o seviyede güvenilir ölçek okunamadı. Geçmiş benzerliği görselin tarihini doğrulamaz.
4. **Atölye:** Veri kaynağı, sonuçlanan örnek sayısı ve maliyet sonrası ortalama önce gelir. Diğer ölçümler katlanır. Sonuçlar geçmiş simülasyonudur; hesap getirisi değildir.
5. **Arşiv ve Günlük:** Diğer menüsünden açılır. Kayıtlar bu tarayıcıya aittir. Cihaz değiştirirken JSON yedeği al; yedek ekran görüntüsünün kendisini içermez. CSV isteğe bağlıdır, canlı grafiği açmak için gerekmez.

## Sürüm 74: Örümcek fiyat ölçeği
- Örümcek aynı satırda görünen ayrı sayıları birleştirmez. Türkçe ve İngilizce fiyat yazımlarını tanır; bozuk ayraçlı etiketleri ölçek hesabına katmaz.
- Uyuşan etiketlerin tamamı fiyat çizgisine katkı verir. Etiketlerin dışında fiyat tahmini yapılmaz; değerler yine yaklaşıktır.

## Sürüm 73: Takılan okumalar ve canlı akış
- Örümcek fiyat ölçeğini 45 saniyede bitiremezse yeniden deneme ve elle ölçek ayarı açılır. Bulunan mum izleri kaybolmaz.
- Biquote akışında kotasyon geldikten sonra fiyat zamanı 45 saniye ilerlemezse, sunucu bağlantıya cevap verse bile site akışı yeniden bağlamayı dener. Kotasyon yokken son fiyat canlıymış gibi çizilmez.

## Sürüm 72: Mobil okuma, veri ve yedek
- Örümcek, `3834.765` gibi binlik ayracı olamayacak fiyatları başlık okunmasa da ölçek için kullanabilir. `100.250` gibi belirsiz sayılarda, enstrüman bağlamı yoksa eminmiş gibi fiyat vermez. Görselden türetilen değerler yaklaşık kalır.
- HEIC/HEIF yalnızca tarayıcın doğal olarak açabiliyorsa çalışır. Açılamazsa PNG veya JPEG olarak kaydet; önceki okuma silinmez.
- Canlı biquote çizgisi yoksa mevcut grafiğin akışta son görülen kotasyon **saati ve yaşı** yazılır; eski kotasyon fiyatı canlı çizgi olmaz. Arşiv, tekrar ve diğer sembole bu bilgi taşınmaz.
- Atölye, halka açık 720 mum üst sınırını ve sağlayıcının daha az veri verebileceğini gösterir. Yerel arşiv testinde en çok 30.000 uygun mum kullanılır; az örnek keşif amaçlıdır.
- **Çalışma alanı yedeği** ayrıca favori, dil ve grafik görünümünü içerir. Geri yükleme favorileri birleştirir, var olan dil ve düzen ayarlarını ezmez. Parola veya hesap bilgisi eklenmez. Cihazlar arasında otomatik eşitleme yoktur.

## v71’de ne değişti?
Türkçe tarayıcıda ilk açılış Türkçe, Örümcek çizgilerinde fitil noktaları var ve Atölye özetinde üç temel ölçüm önde. Aşağıdaki sürüm notları geçmiş değişiklikleri anlatır.

## Sürüm 70: Piyasa durumu ve fiyat kaynağı
- biquote seçili sembolü kapalı bildirirse grafikte **Piyasa kapalı · son kapanmış mum** görünür. Bağlantı yoksa veya sağlayıcı durumu doğrulamıyorsa kapanış varsayılmaz. Taze fiyat akışı başladığında kapalı etiketi kalkar.
- Grafik kaynağıyla birlikte tam sembol kodu gösterilir. **Bileşik bakır · COPPERUSDT** ve **OTC bakır · XCUUSD** ayrı serilerdir. Aralarında otomatik birim veya fiyat dönüşümü yapılmaz. Exness/MT5 fiyatı olarak sunulmaz.
- Mavi canlı fiyat, açık mum ve kapanış farklı değerler olabilir. Yerel CSV, mum tekrarı ve geçmiş görünüm canlı değildir. Yeni menü ya da canlı M1 eklenmedi.

## Sürüm 69: Anlık piyasa çizgisi
- Biquote grafiklerinde **Canlı fiyat** etiketi ve mavi çizgi, güncel alış/satış orta fiyatıyla değişir. Etikette kotasyon saati; ayrıntılarda son kapanış ayrı görünür. Mum gövdesi ve fitili hâlâ aralıklı alınan sağlayıcı mumudur. Bunlar işlem gerçekleşme ya da Exness fiyatı değildir.
- Akış kesilirse farklı sembol kullanılmaz. Güncel kotasyon yokken yalnızca sağlayıcıdan alınmış açık veya son kapanmış mum görünür. Analiz, Atölye ve CSV kayıtları akıştaki kotasyonlardan etkilenmez.
- Telefon görünümünde canlı fiyat ayrı satırda; kaynak, kontrol saati ve kapanış altında. Yeni ana menü veya düğme eklenmedi.

## Sürüm 68: Canlı akış ve veri koruması
- BTC/USD, ETH/USD ve SOL/USD açık mumları Kraken’in işlem akışından güncellenir. Akış kesilir veya sessiz kalırsa aynı Kraken verisi aralıklarla alınır ve bağlantı yeniden denenir. biquote grafikleri aynı aralıklı güncellemeyi kullanır; kapalı piyasalarda istek sıklığı azalır.
- Örümcek’te **Orijinal** ve **Mum izleri** modlarında grafiğe dokunmak işaret eklemez. İşaretler yalnızca **Senaryo** katmanında eklenir; kırpma ve ölçek ayarı diğer katmanlarda çalışmaya devam eder.
- Atölye’de sonradan gelen bir veri boşluğu, önceden görülen hedefi veya stopu silmez. Sonucu görmeden boşluk oluşursa sonuç bilinmiyor kalır. Tam pencere isteyen karşılaştırma veri eksikse yapılmaz.
- Günlük açık başka bir sekmede değişirse eski sekme yeni kayıtları ezmez. Uyarı çıktığında kaydetmeden veya yedeği geri yüklemeden önce sayfayı yenile.

## Sürüm 67: Canlı grafik ve telefon görselleri
- **Canlı · açık mum** turunda açık mum ve mavi fiyat çizgisi yaklaşık 12 saniyede bir Kraken ya da biquote’tan güncellenir. Bu her işlemde akan bir akış veya Exness/MT5 kotasyonu değildir. Başarısız ya da eski yanıt açık mum gibi gösterilmez; son kapanış kullanılabilir.
- CSV, mum tekrarı, eski mumlara kaydırma veya arka plan sekmede açık mum durur. Atölye, uyarılar ve analizler kapanmamış mumu kullanmaz. 1 dakikalık halka açık veri eklenmedi.
- Örümcek, uygun gri MetaTrader telefon grafiklerinde üst araç çubuğu ile sağdaki fiyat alanını mum sayımından ayırır. Sınır belirsizse önceden kullanılan taramaya döner. Fiyat ölçeği asıl görselden okunmaya devam eder.

## Sürüm 66: Aracı kurum grafiği ve piyasa kıyası
- **Dosyalar → CSV** altında doğru sembol ve zaman dilimini seçip MT5’in aracı kurum mum dışa aktarımını aç. Aracı kurum adı ve sunucunun UTC farkını kontrol et. Bu durumda grafik CSV’deki mumları çizer, canlı fiyatla karıştırmaz.
- CSV grafiği açıkken **Piyasa verisiyle kıyasla → Kapanmış mumları kıyasla** bölümü yalnızca sembol ve zaman dilimiyle halka açık veriyi ister. CSV cihazdan çıkmaz. Aynı UTC saatindeki mumlar ve kaçının açılış/tepe/dip/kapanışının aynı olduğu gösterilir. Eşleşmeyen saatler birbirine yaklaştırılmaz. Bakırın birimi teyitli değilse fark hesaplanmaz.
- Canlı piyasaya dönmek ayrı bir eylemdir. Mevcut 1 dk arşiv desteği değişmedi; bu zaman diliminde halka açık karşılaştırma yapılmaz.

## Sürüm 65: Bağlantı, tekrar ve yedek dayanıklılığı
- Biquote bağlantısı kesilirse aynı sağlayıcının ikinci adresi denenebilir. Başka sembole veya başka fiyat kaynağına geçilmez. Otomatik yenileme açıksa ilk yükleme hatasından sonra artan aralıklarla yeniden denenir.
- Bir mumda pas geçmek, daha önce kabul edilen denemenin sonucunu silmez. Denemeler yalnızca o ana kadar açılmış mumlarla güncellenir.
- Geçici arşivlerin durumu ayrı izlenir. Yedek alınırken oturumdaki arşivler de dahil edilir. Kalıcı arşivler okunamadıysa yedeğin kısmi olduğu açıkça yazılır.
- Girişte gönderilen parola, yükleme sırasında değişmez. Görsel araçları açıkken Escape önce aracı kapatır; tarayıcı içi tam ekran için ikinci kez basılır.

## Sürüm 64: Bakır ve grafik kapanışları
- **Bakır · COPPERUSDT** 5–6 ölçeğinde ayrı bir birleşik biquote serisidir; aramaya “Bakır” yazarak açabilirsin. **Bakır OTC · XCU/USD** eski sağlayıcı serisi olarak ayrıca durur. Fiyatlar çevrilmez, arşivler birbirine karışmaz. Bu grafikler doğrudan OANDA veya Exness kotasyonu değildir.
- Grafik durum satırı, görünen mumun kapanış fiyatını, kapanış saatini ve kaynağı birlikte gösterir. Canlı piyasa grafiği kapanmış mumları yeniler; fiyat her işlemde değişmez. Yerel arşiv ve mum tekrarı canlı değildir.

## Sürüm 63: Fiyat denetimi
- Grafik kapanmış mumları gösterir. Kotasyon kartları ise sağlayıcıdan alınan alış ve satışın orta fiyatını ve saatini gösterir; bunlar anlık emir fiyatı değildir.
- Bakır XCUUSD grafiği biquote OTC kaynağının özgün sayısal ölçeğini korur. Sağlayıcı fiziksel birimi belirtmediği için otomatik ton/libre dönüşümü yapılmaz. Harici düğme aynı sağlayıcının XCUUSD sayfasına gider. OANDA, COMEX, LME ve COPPERUSDT ürünleri aynı fiyat değildir.
- Ham OHLC verisi değişmeden altın, gümüş, petrol ve endekste üçüncü ondalık basamak görünür. Yenileme yanlış sembol veya zaman dilimini kabul etmez; eski yanıt son bilinen grafiğin üstüne yazılmaz. Sağlayıcı aynı kapanışı düzeltirse mevcut seri güncellenir.

## Sürüm 62: Örümcek yeniden tarama
- Yeni alan veya renk seçimi işe yaramazsa önceki okuma, çizgiler, fiyat ölçeği ve varsa karşılaştırma korunur. Mesajdan sonra daha geniş bir alan veya başka bir renk modu deneyebilirsin.
- Daha az mum içeren ama gövdeleri ve fitilleri tutarlı bir kırpma kabul edilir. Karşılaştırma artık yeni okuma için yeniden başlatılabilir; önceki mum dizisinin sonucu yeni alana aktarılmaz.

## Sürüm 61: Hata durumlarında ne olur?

- Yeni görsel bozuksa önceki Örümcek okuması, çizgileri ve indirme seçeneği kullanılabilir kalır. Başka bir görsel seçmek veya piyasa grafiğine dönmek eski taramayı iptal eder.
- Hatalı CSV tarihi veya geçersiz fiyat kabul edilmez. Bir veri sağlayıcısında birkaç satır bozuksa sağlam mumlar korunur.
- Atölye’de **arşiv** seçiliyse uygun arşiv bulunmadan test çalışmaz; grafik verisine geçmek için arşiv seçimini kaldır. Az çözülen örnekten başarı oranı çıkarılmaz.
- Çelişen kimlikler içeren günlük yedeği kayıtları değiştirmeden reddedilir. **Tüm semboller** filtresi yalnızca açık grafiğe gizlice daraltılmaz.

ADAM is a read-only analysis terminal. It does not place orders. The classic chart-first layout remains. The password-protected terminal payload is kept unchanged.

## Import a MetaTrader archive

1. In desktop MetaTrader 5, open **Market Watch → Symbols → Bars**, select the exact broker instrument (for example, your broker's XAUUSD variant) and M1, then **Request → Export**. [MetaTrader 5 price history help](https://www.metatrader5.com/en/terminal/help/trading/market_watch#download)
2. In ADAM select the matching symbol and **1 min · CSV**. In **History**, enter the broker/server label and the UTC offset that applies to the timestamps in the file. It is the broker's offset, not necessarily your phone's timezone. Import a file with one fixed offset; split an export when the broker changes it, then import the pieces with the correct offset for each.
3. Check the import report: date span, number of closed candles, duplicate rows and missing intervals. Gaps can include market closures. Open the matching archive as a chart. M1 is archived data only; ADAM will not substitute a public live feed.
4. In the screenshot reading card, confirm the same symbol, timeframe, and broker label. Broker labels are user-declared. A likely match is not proof of the date or broker identity. Other feeds are reported as similar at most; the prices read from pixels remain approximate.

## Test a scenario

Open the Backtest panel. The early and later periods apply the same rules independently. Check the dates, candles, eligible and resolved examples, and the count whose path could not be resolved with OHLC data. Compare fee, spread and slippage estimates. Mean return and largest drawdown are shown in units of initial risk for resolved cases; they are not cash profit estimates, future probabilities or evidence of execution quality. Use a larger representative archive when the sample is small.

Replay is local simulation. Do not interpret paper results as fills from a broker.

## Save, restore and check locally

The Journal supports versioned JSON backup/restore, including supported legacy backups. Existing entries are not overwritten by conflicting imported entries. Screenshot journal entries store derived metadata and approximate levels, not the uploaded image. Paper decisions are displayed separately and are included in the current versioned Journal JSON backup.

Open **Back up or move records** in the Journal, or use **Backup / transfer** from Archive or Watching.

- **Journal only**: saved notes, screenshot readings, paper decisions and saved outcomes.
- **Full workspace**: also includes candle archives, watched scenarios, favorites, language and chart layout.

To move records to another device, download the JSON, check that the file actually arrived, transfer it privately and select the matching restore button on the other device. This is not cloud sync. The file is not encrypted and does not include original screenshots or credentials. Restore keeps existing records on conflicts. If the app reports a partial backup, not every saved archive was readable.


From the repository root run \`node adam-milky-way/tests/release-check.mjs\`. The release check validates local module links and runs the deterministic package tests. Before a public update, also open the password-protected terminal on a phone and test one real broker CSV, one image whose symbol/timeframe is known, and one journal export/restore. Use a new browser tab or hard reload if the old interface remains cached.


### Görsel denetim ve dönem tutarlılığı

- **Görseli denetle**, tahmini senaryo çizgilerini geçici olarak kaldırır; algılanan gövde ve fitilleri, fiyat ölçeğini ve geniş okuma boşluklarını gösterir. Sarı işaretler eksik piyasa verisi kanıtı değildir. Menü grafiği kapatıyorsa menüyü kapatıp yeniden çek veya açık kalan mum bölgesini seç. Mum alanını daraltsan bile ölçek orijinal görselden okunur.
- **Sonraki 3 dönemde tutarlılık**, sonraki %30’u üç bağımsız zaman dilimine böler. Her dilim aynı kural, maliyet ve sonuç penceresini kullanır. Sonuçlanan örnek sayısı 20’nin altındayken o dilimin net ortalaması karşılaştırma için gösterilmez. Bu bölüm kuralı eğitmez ve gelecek sonucu öngörmez.


## Sürüm 43: Baştan sona kullanım

1. **Hızlı başlangıç:** **Grafik yükle**, **Favoriler** ve **Kayıtlı çalışmalar** girişten sonra görünür. **Devam et** son sembolü/zaman dilimini açar; son görsel dosyasını saklamaz. Arşiv silindiyse site kaynak değişikliğini bildirir.
2. **Örümcek:** Orijinali, algılanan mumları ve tahmini senaryoyu ayrı ayrı seç. %100–300 yakınlaştırma, kaydırma ve sıfırlama ile fiyat etiketlerini incele. Tahmini çizgiler grafik bölgesi ve varsa geçerli fiyat ölçeğiyle sınırlandırılır. Okuma izi sayısı bir doğruluk yüzdesi değildir. Kırpma yalnız mum alanını etkiler; ölçek asıl görselden okunur.
3. **Veri:** Kapanan son mumun zamanına ve kaynak etiketine bak. Aynı kaynaklı zaman dilimi bağlamında veri yoksa başka broker veya canlı M1 varsayılmaz. CSV’yi kaydetmeden önce saat farkını, tarih aralığını ve çakışmaları kontrol et. Aynı oturumda, arşiv o sırada değişmediyse son arşiv içe aktarımını geri alabilirsin.
4. **Geçmiş eşleşmesi:** Benzer adayları ve mevcut eşleşme ayrıntılarını incele. Başka kaynak benzerliği ya da birden çok olası aday tarih doğrulaması değildir.
5. **Araştırma:** Başlatmadan önce uygun pencere sayısının üst sınırını kontrol et. Sonuçları aynı zaman/maliyet pencerelerindeki basit karşılaştırma, dönemler, piyasa durumu, kayıp serisi ve maliyet artışıyla oku. Sabit raporu JSON olarak sakla. Gerçek işlem sonucu değildir.
6. **Günlük:** Aynı kaynağa ve mum verisine bağlanan senaryo/deneme sonuçları birlikte izlenebilir. Günlük JSON yedeği yalnızca günlük, deneme kararları ve sonuçları kapsar. **Çalışma alanını ve arşivleri yedekle** bunlara yerel broker arşivlerini de ekler. İki yedek türü de orijinal ekran görüntüsünü içermez. Dosya şifresizdir; paylaşmadan önce içini kontrol et. Geri yükleme çakışan mevcut veriyi değiştirmez.

Bu sürüm hesabı, ortak parolayı veya erişim sınırlarını değiştirmez. Bulut eşitlemesi ve gerçek emir yürütme yoktur.

## Sürüm 44: Sade görünüm
Telefon ve bilgisayarda kısa okuma sonucu, bir sonraki işlem ve üç görünüm önde kalır: **Orijinal**, **Mum izleri**, **Senaryo**. Sarı düğme önerilen işlemi gösterir.
Mum sayıları, ölçek, eşleşme ve kaydetme **Okuma ayrıntıları**; yakınlaştırma, alan seçme ve ölçek ayarı **Görsel araçları** altındadır.
Favoriler, kayıtlı çalışmalar ve kılavuz **Çalışma araçları** altında. Okuma hataları ve bunların çözüm düğmesi kapalı menülere gizlenmez.

## Sürüm 45 adayı: Önce grafik
- Girişten sonra Grafik açılır. Samanyolu görünümüne üst menüden geri dönülebilir.
- Grafikte tek yükleme düğmesi vardır; okuma kartı grafiğin altında, ayrıntılar kapalı başlar.
- Atölye geçmiş testten başlar. Maliyetler ve teknik göstergeler ayrı açılır.
- Arşivde arama ve CSV ekleme ayrıdır. Dosyayı seç, veri kaynağını kontrol et, önizle ve onayla.
- Günlükte filtreler, not, deneme kararları ve yedekler ayrı açılır. Eski kayıtlar korunur.

## Sürüm 46 adayı: CSV uyumluluğu
MT5 ve genel CSV dosyalarında UTF-8 ve BOM işaretli UTF-16 desteklenir. Tırnak içindeki ayırıcılar ve açıklamalar veri sütunlarını kaydırmaz. MT5 için aracı kurum ve dışa aktarılan dönemin UTC farkı hâlâ gereklidir. Arşivde önizlemeyi kontrol etmeden veri kaydedilmez. Entegrasyon kaynakları için [GitHub paketi](GITHUB-INTEGRATIONS.md).

## Sürüm 47 adayı: Okunmayan başlığı tahmin etme
Örümcek, MT5 başlığındaki sembol ve zaman dilimini beraber okur. Üst menüde görünen diğer zaman dilimlerini grafiğin aralığı saymaz. Sembol veya aralık belirsizse önce seçmeni ister; o anda açık olan piyasa grafiğini ekran görüntüsüne atamaz.

## Sürüm 48 adayı: Deneme ve tutarlılık
Mum tekrarında **Denemeyi başlat** düğmesi son 24 muma kadar gizler; mumlar otomatik ilerlemez. Karar öncesi kontrol listesi isteğe bağlıdır ve yalnızca açık denemedeki adım için tutulur. Atölye raporu sonraki dönemlerin net ortalamalarını ve sonuçlanan örnek sayısını birlikte gösterir; az veriyle tutarlılık sonucu çıkarılmaz.

## Sürüm 49 adayı: Geçmiş örneği mum mum incele
Atölye’de geçmiş testi çalıştır, ardından **Örnekleri mum mum incele** bölümünü aç. Sonraki bağımsız test döneminden bir örnek seç; sonraki mumları tek tek göster veya doğrudan sonucu aç. Boşluk varsa grafik orada durur, sonraki mumları atlayıp sonuç uydurmaz. Gösterilen mumlar raporun çalıştığı anda sabitlenir; araştırma örnekleri gerçek emir değildir.

## Sürüm 50 adayı: Ana Atölye’de özet ve denemeler
- Üst menüde Grafik ve Atölye doğrudan, Arşiv / Günlük / Samanyolu **Diğer** altında. Parola ekranında ayrı Hugging Face bağlantısı yok.
- Geçmiş testi çalıştırınca Atölye temel sonuçları raporun içinde gösterir; JSON indirip yeniden yüklemek gerekmez. Dönem ayrıntıları katlanır.
- **Yapay zekâ denemeleri** isteğe bağlıdır: OCR karşılaştırması, metinle not arama, sesli not, finans haberi tonu ve Qwen metin özeti. Modeller bir işlem başlatılınca indirilebilir. Gerçek Günlük kayıtları bu bölüme otomatik aktarılmaz.
- Deneme modelleri ana Örümcek’in yerine geçmez. Qwen WebGPU ister; Whisper ve OCR örneklerini kullanmadan önce metni kontrol et.

## Sürüm 75: Yenilenen Milky Way
- Üst çubukta sadece kilit ve dil var. Grafik ve Atölye bağlantıları grafiğin yanında; marka ve Piyasa Gözlemevi, **Samanyolu · Hakkında ve sahne ayarları** altında. Kaydedilen grafik ve favorilere **Grafik çalışma alanı** bölümünden ulaş.
- Arka plan fotoğraf değil: yıldızlar, toz şeritleri ve dönüş hareketi yerel olarak çizilir. **Samanyolu’nu izle** grafiksiz görünümü açar. Hareket, Samanyolu’ndan esinlenir; zaman, boyut ve uzaklıklar gerçek ölçekte değildir. Azaltılmış hareket ayarında sahne sabitlenir.
- Örümcek gösterge kontrolü kapanmış mumlarda SMA profilleri, ICT süpürme ve yapı, RSI ve ATR sunar. Uyuşmayan veya yetersiz göstergelerde senaryo, tetik, geçersizlik ve hedef görünür kalır; gösterge teyidi ayrı açıklanır. Ekran görüntüsündeki tahmini piksellerden indikatör üretilmez; eşleşen piyasa grafiği ayrı açılır.
- Parola ve eski kayıtlar değişmedi. Sitenin mevcut parola koruması ödeme, ayrı kullanıcı hesapları veya ticari veri lisansı anlamına gelmez.

## Sürüm 78: Samanyolu uçuşu
Grafiğin arkasında hafif derinlik hareketi var. **Samanyolu’nu izle** açıldığında kamera dışarıdan başlar, kara deliğe yaklaşır ve yeniden uzaklaşır. **Uçuşu duraklat** seçeneği görüntüyü sabitler. Sistemin azaltılmış hareket tercihi açıksa sahne sabit gösterilir. Yakın geçiş sanatsal bir canlandırmadır, fiziksel simülasyon değildir.

## Sürüm 79: Işık bükülmesi ve galaksi dokusu
Kara deliğin çevresi düz çizgiler yerine yumuşak, asimetrik ışık eğrileriyle canlandırılır. Gaz ve toz şeritleri yerel olarak üretilen dokulardır. Grafik arka planının ortası daha açık, eksenlerin ve yüklenen görsellerin kontrastı korunur. Yakın plan bilimsel ölçekte bir benzetim değildir.

## Sürüm 80: Otomatik Samanyolu
Terminal açıkken ve görünür sekmede 90 saniye işlem yapılmazsa Samanyolu sahnesi açılır. Kaldığın grafiğe dönmek için ekrana tıkla, dokun veya bir tuşa bas. Sayfa yenilenmez; sembol, zaman dilimi, görsel ve kayıtlar değişmez. Açık bir araç penceresi, tarama veya oynayan tekrar varken bekleme sahnesi çalışmayı bölmez. Sistemin azaltılmış hareket tercihinde sahne sabittir.

## Sürüm 81: Gezegen yakın geçişi
Bekleme sahnesi, aydınlık kenarı ve dönen bulut kuşakları olan bir gaz devinin yakınından başlar. Gezegen görüş alanından kayarken galaksi ve kara delik görünür. Bu ek sahne normal grafik görünümünü değiştirmez. Hareket azaltma tercihinde ilk kare sabit kalır; dönüş için yine ekrana tıklanır.

## Sürüm 82: İşlem masası
Normal girişte kısa vadeli (5 dk), gün içi (1 sa) ve birkaç günlük (4 sa) tarzlardan birini seçebilir ya da doğrudan grafiğe geçebilirsin. **İşlem masası** en fazla dört sembol tarar; açık grafik ve favoriler önceliklidir. Uygun koşullarda tetik, geçersizlik ve senaryo hedefi gösterilir. Mum dizisi eksik, eski veya koşullar uygunsuzsa sonuç açıkça belirtilir. Analiz kapanmış mumlara dayanır; bir pozisyon açılmaz ve veri aracı kurum fiyatı olarak gösterilmez.

## Sürüm 84: Başka piyasaları tarama
İşlem Masası’nda tarz seçtikten sonra **Diğer piyasaları tara** ile en fazla 24 yeni sembolü bir sonraki gruba ekleyebilirsin. Sonuçlar birikir; sıradaki grubu tekrar tarayabilirsin. Yalnızca senaryosu olanlar ana listede görünür. Bakır dahil koşulları sağlamayanlar veya veri alınamayanlar ayrı bir açılır bölümde nedenleriyle yer alır. Kısa vadeli tarama bant kırılımı, trend kırılımı ve geri çekilmeyi kontrol eder; koşul yoksa yapay bir aday üretmez.

## Sürüm 85: Senaryonun koşulunu oku
Aday kartları son kapanışı, tetiğe mesafeyi ve masraf hariç hedef/risk oranını gösterir. Kırılımda eşik üstü veya altı kapanış; geri çekilmede önce bölgeye dönüş, sonra yön teyidi aranır. Bir sembolde birden çok aday varsa **Bu piyasanın diğer senaryoları** altından her birinin seviyelerini ve grafiğini açabilirsin. Liste tetiğe göreli yakınlığa göre sıralanır; bu, kazanma olasılığı veya emir anlamına gelmez.

## Sürüm 86: Tek senaryo kuralı ve sabit seviyeler
- Yeni kırılım senaryosu fitille değil, eşik ötesinde yönlü mum kapanışıyla doğrulanır. Geri çekilme modelinde bölgeye temas ve daha sonraki yönlü kapanış ayrıdır. Kapanışla aynı mumdaki belirsiz sonuç veya mum boşluğu kesin sonuç sayılmaz. Eski kural sürümüyle kaydedilen senaryolar sessizce yeni kurala çevrilmez.
- İşlem Masası’nda adaydan **Grafiği aç** seçilirse seviyeler aynı sembol, zaman dilimi ve veri kaynağında geçici olarak sabitlenir. Durum yeni kapanmış mumlarla ilerler; sayfayı kapatınca sabitleme kalmaz. **Bu modeli geçmişte test et**, adaydan önceki yüklenmiş mumları ve Atölye masraf ayarını kullanır. Geçmiş testte model fiyatı teyit kapanışıdır, gerçek işlem gerçekleşmesi değildir.
- Senaryo kartı özeti daha kısa; koşul, mesafe ve hedef ayrıntıları açılır bölümde. **Samanyolu · Hakkında ve sahne ayarları** altında, grafiği izlerken bekleme sahnesini kapatabilirsin.
- Günlük son yedek indirmesinin başlatıldığı zamanı gösterir. Veriler tarayıcıda kalır; bu sürüm ayrı kullanıcı hesabı, bulut eşitleme, Exness bağlantısı veya veri lisansı sağlamaz.

## Sürüm 87: Senaryo takip listesi
İşlem Masası’nda bir adaydan **Takibe al** ile seviyeleri kaydet; **Takip listesi** aynı anda en çok 12 senaryo tutar. Listeyi açınca aynı kaynağın kapanmış mumları kontrol edilir, **Durumları güncelle** ile tekrar bakılır. Sayfa kapalıyken kontrol yapılmaz ve emir/bildirim gönderilmez. Sonucu doğrulanan senaryoda son gözlem saati saklanır. Kayıtlar yalnız bu tarayıcıdadır; cihazlar arası paylaşılmaz.

## Sürüm 88: Grafikten Takiptekiler
Grafiğin üstündeki **Takiptekiler** düğmesi kayıt sayısını gösterir ve İşlem Masası’na girmeden listeyi açar. **Grafiği aç** kayıtlı sembolü, zaman dilimini ve sabit seviyeleri açar. Bekleyen, teyitli, sonuçlanan ve veri kontrolü gereken senaryolar ayrı ayrı filtrelenebilir. Günlük’teki **Çalışma alanı yedeği** artık takip kayıtlarını da içerir. Bir yedeği yüklemek mevcut kayıtları silmez; liste doluysa eklenemeyenler raporlanır.

## Sürüm 89: Sabit plan ve veri durumu
Sabit senaryo, mumlar yüklenirken veya kaynak bağlantısı kesildiğinde kaybolmaz. Kayıtlı seviyeler ve planın ait olduğu kaynak görünür; farklı veri kaynağında çizgi ve sonuç gösterilmez. Geçmişe kaydırınca panel, sonucun ekranda baktığın mumdan gelmediğini söyler. Görsel ve tekrar kipleri, canlı planın durumunu kendi sonuçlarıyla karıştırmaz.

## Sürüm 90: Tek kayıt ve güncel teyit
Aynı piyasa, zaman dilimi ve kaynak için birden fazla açık takip oluşmaz; yeniden taramak ilk planın seviyelerini değiştirmez. Grafikteki sayı devam eden kayıtların sayısıdır. Panel ilk açıldığında güncel kapanışla teyitli olanları gösterir. **Bekleyenler**, **Doğrulanamayanlar** ve **Bitenler · Geçmiş** filtrelerinden diğerlerine ulaşılır. Sonuçlanan planlar takip sayısından düşer; en yeni 12 sonuç geçmişte tutulur. Panel görünürken yaklaşık dakikada bir kontrol eder; kapalıyken takip veya emir göndermez.

## Sürüm 91: Veri karşılaştırması ve kayıt güvenliği
Yerel broker grafiğinde **Piyasa verisiyle kıyasla** paneli kaynak kodunu, her iki tarafın UTC tarih aralığını ve aynı kapanış saatine sahip mum sayısını gösterir. Kapanmamış, hatalı veya çakışan mumlar fark hesabına girmez. Ürün ve fiyat birimi aynı olarak işaretlenirse son eşleşmelerin açılış, tepe, dip ve kapanış farkları gösterilir. Bu işlem fiyatı teyidi değildir. OTC bakır ve bileşik bakır farklı tutulur; bakır birimi teyit edilmeden fiyat farkı veya otomatik dönüşüm yapılmaz. Kullanıcının CSV dosyası cihazdan çıkmaz.

Görsel eşleşmesinde tarih olasıdır. Tek mum penceresi geçmiş senaryoya ya da deneme işlemine bağlanmaz; önceki mumların da tutarlı olduğu aynı kaynaklı adaylar arşivde incelenebilir. Tarayıcıda kayıt hatası yaşanırsa Takiptekiler başka sekmenin yeni kayıtlarını ezmez. Oturumdaki değişiklikleri korumak için önce **Çalışma alanı yedeği** indir.

## Sürüm 92: Özel bağlantılar
**Grafik çalışma alanı → Özel bağlantılar** paneli kendi özel servis adresin olduğunda açılır. Ayrı, salt okunur MT5 mum görünümü, takip ve günlük eşitleme düğmeleri ve cihaz bildirim ayarı içerir. Hiçbir bağlantı varsayılan açık değildir. [Servis kurulumu](./services/personal/DEPLOYMENT.md) ve [Windows MT5 okuyucusu](./services/personal/MT5-BRIDGE.md) kişisel kurulum içindir. Canlı broker verisi ve site kapalıyken bildirim için bu servis gerçekten çalışıyor olmalıdır.

## Sürüm 93: Mobil fiyat özeti ve daha açık sonuçlar
Mobilde **Piyasa verisiyle kıyasla** en son ortak kapanışı ve iki kaynağın fiyatını yana kaydırmadan gösterir. Fark ancak uygun ürün ve birim teyidinden sonra çıkabilir; bakır otomatik çevrilmez. UTC kapsamı ve mum ayrıntıları ayrı açılır.

Örümcek sembol ve zaman diliminin görselden mi geldiğini, elle mi seçildiğini, fiyat ölçeğinin yaklaşık olup olmadığını ve geçmiş tarihin teyit durumunu özetler. Örnek testler canlı doğruluk yüzdesi değildir. İşlem Masası yeterli veriyle sonuç çıkmayan piyasaları, veri kalitesi veya erişim sebebiyle değerlendirilemeyenlerden ayırır. Takiptekiler’de teyitli liste boşken dolu olan bekleyen/doğrulanamayan gruplara tek dokunuşla geçilebilir.

## Sürüm 94: Örümcek’te koşul, kanıt ve TP/SL
**Yönleri ve tetik bölgelerini kıyasla** ile grafiğin son kapanışlarında uygun görülen modelleri aç. Her adayda yön ve tetik/geri çekilme bölgesi görünür; önceden **TP/SL gösterilmez**. Aynı kaynaktan kapanmış mumlar ayrı bir tarayıcı işiyle incelenir. İlk dönem modeli sıralar; ayrı son dönem yeniden sıralamaz, kanıtı denetler. Oran yalnız net sonucu belli örnekler yeterliyse açılır; örnek sayısı ve belirsizlikler ayrı görünür. Yüzde gelecekteki bir işlemin olasılığı değildir. Geçmişteki ortanca süreler yalnız ilgili olay gerçekten gözlenen örnekleri anlatır; varış saati garantisi değildir. Kaynak verisi tarayıcıda ayrı tutulur ve uygun seri zamanla büyüyebilir.

Öne çıkan modelde de **kapanış teyidi**, **güncel doğru kaynak**, **geçerli senaryo** ve **masraf varsayımını aşan ayrı test kanıtı** birlikte yoksa TP/SL gizli kalır. Görsel yüklemesi canlı teyit değildir; aynı sembolün güncel halka açık grafiğine ayrı geçilebilir. İşlem Masası ve Takiptekiler doğrudan emir göndermez. Resmî makro takvim bağlantıları ve elle girilen haber takip saati **Grafik çalışma alanı** altındadır; haberler otomatik okunmaz veya yön oranına katılmaz.

## Sürüm 95: Tekrarlanan kontrol ve düzeltmeler
Samanyolu’nu otomatik açmayı kapattığında boşta kalma zamanlayıcısı da durur. Örümcek, XAU/USDm gibi bilinen MetaTrader sembollerinin eğik çizgili biçimini tanır; bilinmeyen ekleri kabul etmez. Grafik, önceki senaryonun risk gölgesini yeni bir tetiğe taşımaz ve kapanış/TP-SL kanıtının seçili planın zamanına ait olmasını denetler. Bildirim sunucusu hazır değilse tarayıcı izin istemez.

Geliştirme kontrolü iki aşamadan oluşur: önce Chromium giriş denemesi, sonra tam test paketi. Samanyolu, Örümcek, grafik ve genel site alanlarına 25’er ayrı regresyon kontrolü eklendi. scripts/audit-rounds.mjs bunları içeren tam turları sıralı çalıştırır; scripts/audit-report.mjs tur sonuçlarını günlük halinde üretir. Örnek verili test, canlı aracı kurum bağlantısı veya garanti değildir.
