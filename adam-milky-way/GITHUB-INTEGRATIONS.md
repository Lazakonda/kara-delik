# GitHub-Paketi · ADAM Milky Way

## v1.1 · İncelenen yöntemler ve sınırlar

- [TradingView: Repainting](https://www.tradingview.com/pine-script-docs/concepts/repainting/) ve [yayınlama kuralları](https://www.tradingview.com/support/solutions/43000590599-script-publishing-rules/): Açık mumla teyit verilmez; bir tepe veya dip ancak sağındaki kapanışlar geldikten sonra kullanılabilir. Başka bir script bu sürüme kopyalanmadı.
- [Kloom Turtle](https://www.tradingview.com/script/TnkefIeX-Kloom-Turtle-System-Donchian-Breakout-with-Trend-Filter/) ve [CTA-min D1](https://www.tradingview.com/script/fVg6KT1K/): Önceki mumlarla sabitlenen bant ve kapanış teyidi için tasarım referansı. Bunların eşikleri veya performans iddiaları ADAM'a taşınmadı. ADAM, önceki 20 kapanmış mumun bandını kendi koduyla ölçer; açık mum banda dahil değildir.
- [TA-Lib GitHub](https://github.com/TA-Lib/ta-lib) ([göstergeler](https://ta-lib.org/functions/)): SMA/ATR ve formasyon hesapları için ileride sabit sürümle kullanılabilecek çevrimdışı karşılaştırma kaynağı. Siteye bağımlılık olarak eklenmedi.
- [TechnicalIndicators](https://github.com/anandanand84/technicalindicators#readme): Tarayıcıda göstergeler sunuyor; kendi belgesine göre eski formasyon tanıma özelliği v3'ten çıkarılmış. Bu nedenle formasyon motoru için bütün paketi taşımadık.
- Yeni **Grafik yapısı** gözlemi: teyitli yerel kırılım → ayrı geri test → ardından tuttu/başarısız. Boşlukta sonuç uydurulmaz. Bu bilgi tek başına işlem, Entry/TP/SL veya kazanma olasılığı üretmez. Eğimli kanal, trend merdiveni, kupa-kulp ve sembole göre otomatik haber bu sürümde yok.


ADAM, tarayıcıda çalışan bir grafik inceleme aracıdır. Buradaki araştırma GitHub Pages, yerel dosya ve emir yürütmeme sınırlarıyla yapılmıştır. Agent skill bir geliştirme kılavuzudur; her skill bir web bileşeni değildir.

| Kaynak | Karar |
|---|---|
| [Papa Parse 5.7.0](https://github.com/mholt/PapaParse/releases/tag/5.7.0) | v46: MIT lisanslı ayrıştırıcı siteye sabitlendi. Pencereyi engellememek için CSV okuma bir Web Worker’da yapılır. Orijinal UTC, broker ve OHLC kontrolleri korunur. |
| [TradingView Lightweight Charts skill](https://github.com/tradingview/lightweight-charts/blob/master/.github/skills/lightweight-charts/SKILL.md) | İkili karşılaştırmada zaten var. v46’da görünür TradingView bağlantısı/logosu etkinleştirildi; NOTICE dosyası eklendi. Ana grafiği değiştirmedik. |
| [ML4T Walk-Forward](https://github.com/ml4t/skills/blob/main/validation/walk-forward-cv/SKILL.md) | Test pencerelerinin dönem sınırını aşmaması için geliştirme referansı. Python paketi, model eğitimi veya yeni backtest modu eklenmedi. |
| [Tesseract.js](https://github.com/naptha/tesseract.js) | Örümcek zaten kullanıyor. Aynı işi yapan ikinci motor eklenmedi. Okunmayan alanlar için kırpma/iki fiyatla ölçek seçenekleri korunur. |
| [TechnicalIndicators](https://github.com/anandanand84/technicalindicators) | SMA/EMA/RSI/ATR karşılaştırması için aday. Mevcut göstergeleri gereksiz yere çoğaltmamak için eklenmedi. |
| [Research Desk](https://github.com/Miles-Deutscher/Backtesting-Engine) | Rapor tasarımı referansı. Sağlayıcı bağlantısı Node sunucusu gerektirdiğinden GitHub Pages’e alınmadı. |
| [OpenCV.js](https://github.com/opencv/opencv) ve [idb](https://github.com/jakearchibald/idb) | İlki ek yük getiren ön işleme adayı, ikincisi mevcut IndexedDB katmanına alternatif. Mevcut işlevi tekrar ettikleri için eklenmedi. |

Papa Parse upstream commit: `555c1c1b6175e7a043adf8694983776a1e6fdeeb`. Özgün minify dosyası SHA-256: `4d5d2d6e3282b66aafaa5e6de8ca3ae06f8d3440111ae99c6a30f6c00cfac33e`. Yalnız UMD giriş kabuğu yerel ESM export’a dönüştürüldü; MIT lisansı ve upstream başlığı korundu.

UTF-8, BOM işaretli UTF-16 LE/BE, sekme/virgül/noktalı virgül ve tırnaklı hücreler desteklenir. Arşiv önizlemesi kullanıcı onayından önce kayıt yapmaz. Site hâlâ MT5’e doğrudan bağlanmaz, canlı M1 sağlamaz ve emir oluşturmaz.

## Tasarım ve telefon grafiği · v47 adayı

- [Tesseract.js örnekleri](https://github.com/naptha/tesseract.js/blob/master/docs/examples.md): İkinci bir OCR motoru eklemek yerine mevcut Tesseract ile kısa, sınırlı bir MT5 başlık okuması. Yazı belirsizse açık grafiğin sembolü veya zaman dilimi otomatik alınmaz.
- [TradingView dokunma seçenekleri](https://tradingview.github.io/lightweight-charts/docs/api/interfaces/HandleScrollOptions): Grafiğin hareketlerini sayfa kaydırmasından ayırma referansı. Mevcut grafik motoru korunur.
- [shadcn/ui Drawer](https://ui.shadcn.com/docs/components/radix/drawer): Telefonda ikincil araçları bir panelde toplama referansı; React/Tailwind eklenmedi.
- [Adobe React Aria Modal](https://react-aria.adobe.com/Modal): Kapatma kontrolü, klavye odağı ve panel başlığının görünürlüğü için referans; kütüphane eklenmedi.

v47, yeni panel veya menü açmadan okuma kontrolünü iyileştirir. Telefonda var olan katman seçicilerinin ve paneldeki kapatma düğmesinin dokunma alanları büyütüldü; klavye odağı belirginleştirildi.

## Eğitim ve geçmiş test · v48 adayı

- [Day Trader Skill: risk](https://github.com/Jakeschincariol/day-trader-skill/blob/main/trader-risk/SKILL.md): Yerel deneme kararı öncesi kısa kontrol listesi eklendi. Hesaba, gerçek emre veya otomatik pozisyon büyüklüğüne bağlanmaz.
- [Day Trader Skill: Time Machine](https://github.com/Jakeschincariol/day-trader-skill/blob/main/trader-timemachine/SKILL.md): Ayrı bir tekrar motoru yerine mevcut oynatıcıya, son 24 muma kadar gizleyip duraklatılmış şekilde başlatan bir düğme eklendi. Görülmüş mumları geri sarınca yeni karar yazmama kuralı korunur.
- [ML4T Walk-Forward](https://github.com/ml4t/skills/blob/main/validation/walk-forward-cv/SKILL.md): Var olan bağımsız dönem testine, alt dönemlerin net ortalamalarını ve örnek sayısını yan yana gösteren özet eklendi. Bu özellik yeni bir kaydırmalı model eğitimi değildir.
- [Research Desk](https://github.com/Miles-Deutscher/Backtesting-Engine): Geçmiş sonuçların kısa özetini ayrıntıdan önce verme fikri kullanıldı; Node sunucusu veya sağlayıcı geçidi alınmadı.
- [TechnicalIndicators](https://github.com/anandanand84/technicalindicators), [OpenCV.js](https://github.com/opencv/opencv), [idb](https://github.com/jakearchibald/idb): Mevcut gösterge, OCR ve depolamanın yerine kurulmadı. Yeni bağımlılığın ölçülmüş bir katkısı olmadan ağırlık eklememek için referans olarak kaldılar.
- **Pakete alınmayanlar:** Broker bağlantısı ve gerçek emir yönlendirmesi; ayrıca sürekli tarama/haber/uyarı için gereken veri ve hizmet altyapısı. Bu sürüm, yerel araştırma ve denemeyle sınırlı.
