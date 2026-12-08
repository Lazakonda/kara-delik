# GitHub-Paketi · ADAM Milky Way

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
