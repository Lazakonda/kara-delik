# Atölye: ayrı ileri dönem karşılaştırması

[Binance Spot açık arşivindeki](https://github.com/binance/binance-public-data) 32 ZIP dosyası kaynak SHA-256 değerleriyle doğrulandı. Kasım karşılaştırması 21–30 Kasım 2026, BTCUSDT ve ETHUSDT; ileri dönem 1–10 Aralık 2026, BTCUSDT, ETHUSDT ve SOLUSDT. Beş ayrı seri, her biri 2.880 kapanmış 5 dakikalık mum, toplam 14.400. Aralık verisinde 8.640 yeni mum ve sıfır zaman boşluğu vardı. UTC damgaları, sütunlar ve tam mum dizilimi denetlendi.

Kural: yayındaki sabit adam-rules-3, dört mod ayrı ayrı. 24 önceki mum; her modda aynı serinin sonraki 12 kapanmış mumu (60 dakika), çakışmayan sonuç pencereleri. Kasım ve Aralık ayrı başlatıldı; önceki dönem mumları ileri dönemin göstergelerine eklenmedi. Eşikler eğitilmedi veya ayarlanmadı. 0, 10 ve 20 baz puan varsayımsal gidiş-dönüş maliyetleri teyit kapanış fiyatı üzerinden değerlendirildi; aynı mumda hem stop hem hedef veya belirsiz fiyat sırası sonuca yazılmadı. R ortalaması yalnız hedef veya stopu doğrulanan örnekleri kapsar. Süre dolan pozisyonlar piyasa fiyatıyla senaryo dışına kapatılmadı; ayrı sayıldı. Zaman boşluğu öncesinde bilinen bir sonuç korunur, boşluk sonrası teyit çıkarılmaz.

| Piyasa / dönem | Kural | Örnek / kapanış teyidi | Hedef / stop | Süre dolumu önce / sonra | Belirsiz önce / sonra | Boşluk önce / sonra | Ortalama R (0 / 10 / 20 bp) |
|---|---|---:|---:|---:|---:|---:|---:|
| BTCUSDT / Kasım | breakout | 58 / 21 | 1 / 7 | 2 / 13 | 3 / 0 | 0 / 0 | -0.719 / -1.010 / -1.302 |
| BTCUSDT / Kasım | pullback | 71 / 14 | 5 / 4 | 36 / 5 | 3 / 0 | 0 / 0 | -0.013 / -0.342 / -0.671 |
| BTCUSDT / Kasım | range-up | 132 / 5 | 2 / 2 | 0 / 1 | 3 / 0 | 0 / 0 | -0.040 / -0.364 / -0.688 |
| BTCUSDT / Kasım | range-down | 133 / 6 | 5 / 1 | 0 / 0 | 1 / 0 | 0 / 0 | 0.683 / 0.192 / -0.299 |
| BTCUSDT / Aralık | breakout | 64 / 33 | 8 / 12 | 2 / 13 | 0 / 0 | 0 / 0 | -0.140 / -0.298 / -0.456 |
| BTCUSDT / Aralık | pullback | 79 / 22 | 14 / 2 | 36 / 6 | 2 / 0 | 0 / 0 | 0.544 / 0.335 / 0.126 |
| BTCUSDT / Aralık | range-up | 124 / 5 | 2 / 1 | 0 / 2 | 2 / 0 | 0 / 0 | 0.266 / 0.006 / -0.254 |
| BTCUSDT / Aralık | range-down | 130 / 7 | 5 / 2 | 0 / 0 | 1 / 0 | 0 / 0 | 0.471 / 0.161 / -0.148 |
| ETHUSDT / Kasım | breakout | 50 / 23 | 4 / 4 | 2 / 15 | 2 / 0 | 0 / 0 | 0.133 / -0.090 / -0.313 |
| ETHUSDT / Kasım | pullback | 56 / 15 | 6 / 2 | 26 / 7 | 3 / 0 | 0 / 0 | 0.423 / 0.179 / -0.064 |
| ETHUSDT / Kasım | range-up | 139 / 6 | 2 / 4 | 0 / 0 | 3 / 0 | 0 / 0 | -0.327 / -0.705 / -1.083 |
| ETHUSDT / Kasım | range-down | 133 / 5 | 5 / 0 | 0 / 0 | 1 / 0 | 0 / 0 | 0.798 / 0.468 / 0.137 |
| ETHUSDT / Aralık | breakout | 56 / 25 | 9 / 10 | 2 / 6 | 1 / 0 | 0 / 0 | 0.050 / -0.086 / -0.221 |
| ETHUSDT / Aralık | pullback | 67 / 17 | 6 / 7 | 35 / 4 | 1 / 0 | 0 / 0 | -0.112 / -0.348 / -0.585 |
| ETHUSDT / Aralık | range-up | 121 / 3 | 2 / 0 | 0 / 1 | 1 / 0 | 0 / 0 | 0.878 / 0.510 / 0.141 |
| ETHUSDT / Aralık | range-down | 131 / 5 | 1 / 4 | 0 / 0 | 2 / 0 | 0 / 0 | -0.522 / -0.752 / -0.981 |
| SOLUSDT / Aralık | breakout | 68 / 29 | 10 / 6 | 3 / 13 | 1 / 0 | 0 / 0 | 0.337 / 0.201 / 0.066 |
| SOLUSDT / Aralık | pullback | 67 / 17 | 6 / 6 | 34 / 5 | 6 / 0 | 0 / 0 | -0.046 / -0.234 / -0.422 |
| SOLUSDT / Aralık | range-up | 122 / 4 | 1 / 1 | 0 / 2 | 1 / 0 | 0 / 0 | -0.207 / -0.371 / -0.535 |
| SOLUSDT / Aralık | range-down | 133 / 10 | 3 / 3 | 0 / 4 | 3 / 0 | 0 / 0 | -0.006 / -0.289 / -0.572 |

Tabloda ayrıca sütun olarak gösterilmeyen teyit öncesi geçersizleşmeler, her serinin mum parmak izi ve ayrıntılı sonuçlar [result.json](result.json) içinde. Aynı piyasanın farklı modları ortak zamanı kullanır; bağımsız işlem sayısı gibi toplanmamalı. Hiçbir piyasa/mod/dönem hücresi 30 doğrulanmış hedef veya stopa ulaşmadı. 10 bp'de BTC geri çekilme sonucu −0,342R → +0,335R, ETH geri çekilme +0,179R → −0,348R: yönler dönemler arasında tutarlı değil. SOL kırılımı +0,201R ancak sadece 16 sonuçlu. Sonuçlar canlı doğruluk, yatırım önerisi veya kanıtlanmış üstünlük değildir. Binance USDT spottur; Kraken USD, Exness, altın/bakır, gerçek spread/kayma, emir gerçekleşmesi ve likidite ölçülmedi. Gerçek veri boşluğunun olmayışı, boşluk dayanıklılığını kanıtlamaz; bu yol ayrı sentetik testte doğrulandı.

## Tekrar üretme

Kasım için resmî aylık BTCUSDT/ETHUSDT 5m ZIP’leri; Aralık için üç sembolün 01–10 günlerinin günlük 5m ZIP’leri kullanılır. Her ZIP'i eş adlı .CHECKSUM dosyasıyla doğrula. Başlıksız CSV'leri tarih sırasıyla birleştir; Kasım kaynak CSV’lerinin tamamı verilebilir, tarih süzgeci betiktedir. Proje dizininden:

    node research/forward-check/compare.mjs BTC-Nov.csv BTC-Dec.csv ETH-Nov.csv ETH-Dec.csv SOL-Dec.csv

Betik veri satırı ve 5m süre tamlığı denetiminden geçmeyen girdilerde hata verir. Kararı, pencereleri ve maliyetleri değiştirmeden tekrar üretir. Ham borsa verisi bu depoya dahil değildir.
