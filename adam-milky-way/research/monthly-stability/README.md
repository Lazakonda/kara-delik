# Sabit kurallar: beş ayrı ayda dayanıklılık kontrolü

[Binance Spot halka açık 5 dk USDT mumları](https://github.com/binance/binance-public-data): BTCUSDT ve ETHUSDT; Temmuz–Kasım 2026. 10 ZIP dosyası kaynak SHA-256 değerleriyle doğrulandı; kullanılan CSV'ler bunların sıralı birleşimi. 88.128 kapanmış mum, ay içinde zaman boşluğu veya çift kayıt yok. Kraken, Exness, altın ve bakır değildir.

Gösterge eşikleri ayarlanmadı. Beş ay ayrı başlatıldı. Her piyasa/ay/mod için yayınlanan sabit adam-rules-3, geçmiş 24 mum ve 12 kapanmış mumluk sonuç pencereleriyle test edildi. Pencereler mod içinde çakışmıyor; modlar birbirinden bağımsız işlemler değildir. 0/10/20 bp gidiş-dönüş masrafı varsayımıyla hedef veya stopu görülen örneklerin R ortalaması hesaplandı. Açık ve belirsiz örnekler ayrı sayıldı; bunların gerçek uygulama sonucu bilinmiyor.

**10 bp'de 40 piyasa/ay/mod hücresinin 40'ı da negatif ortalama R verdi.** 30 veya daha fazla sonuçlanan örnek içeren hücrelerde de işaret değişmedi. Bu, güvenilir işlem avantajı göstermiyor; canlı işlemin sonucunu, borsa alış-satış farkını, fiyat kaymasını veya emir gerçekleşmesini ölçmüyor. Temmuz–Kasım geçmişi, eşikleri seçmek için kullanılmadı; daha önce gözden geçirilmiş tarihler de bulunduğundan tamamen yeni kör test olarak sunulmamalı.

Ham mumlar repoya dahil değildir. Resmî başlıksız CSV’leri ay sırasıyla birleştirip şu komutla tekrar çalıştır: `node research/monthly-stability/compare.mjs BTCUSDT.csv ETHUSDT.csv`. [Aylık sonuçlar ve mum parmak izleri](result.json).
