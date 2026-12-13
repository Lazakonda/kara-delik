# Altın 5 dk: iki filtre deneyi (v1.4.75)

[Sepaul Research, XAU/USD M5](https://github.com/sepaulresearch/market-datasets/tree/8a133f5bf704babc4633ed76afb4e9a85aa184ae), CC BY 4.0. Aracı kurumu açıklanmayan OTC alış (bid) OHLC verisi; Exness değildir. Açılış zamanı UTC. Ham dosya karşılaştırma için okundu, siteye eklenmedi.

- Sabit kural: `adam-rules-4`, trend kırılımı ve 12 mumluk pencere. 2025 Ocak–Mart referans, 2026 Ocak–Mart ayrı kontrol dönemi. Parametreler iki dönemde aynı.
- Her filtre yalnızca kendi referansındaki aynı kurulum pencereleriyle kıyaslandı; atlanan pencerede yeni aday açılmadı. Seans filtresi için tam 00:00–06:00 UTC bandı gerekir. Fitil veya dönüş filtresi yalnız son üç kapanışa bakar.
- 5, 10 ve 20 bp gidiş-dönüş masraf varsayımı; yayındaki tabloda 10 bp gösterilir. OHLC verisi gerçek emir, kayma veya mum içi işlem sırası kanıtı değildir. Bilinmeyen/sonuçlanmamış örnekler ortalamaya yazılmaz.
- R risk birimidir. Düşüş yalnızca sonucu belirlenebilen simülasyon kayıtlarının dizisindedir; hesap getirisi değildir. Daha az işleme bağlı daha düşük toplam düşüş tek başına model üstünlüğü sayılmaz.

| UTC dönem | Mum | Filtre | Referans: sonuçlanan / ortalama | Filtreli: sonuçlanan / ortalama | Filtreli açık/belirsiz |
|---|---:|---|---:|---:|---:|
| 2025 ilk çeyrek | 17316 | Kırılım reddi | 82 / -1.024 R | 41 / -1.074 R | 85 |
| 2025 ilk çeyrek | 17316 | UTC bandı | 53 / -0.857 R | 30 / -1.251 R | 47 |
| 2026 ilk çeyrek | 17345 | Kırılım reddi | 72 / -0.721 R | 44 / -0.663 R | 77 |
| 2026 ilk çeyrek | 17345 | UTC bandı | 53 / -0.783 R | 19 / -0.678 R | 39 |

**Karar:** İki dönemde ve üç masraf varsayımında filtreli ortalamalar negatif. 2026 kontrolde ortalama zarar küçüldü; 2025’te arttı. UTC bandı kontrol döneminde 19 net sonuçta kaldı. Bu nedenle ikisi de yalnız Atölye deneyi olarak gösterilir, canlı sinyal veya TP/SL kuralını değiştirmez.

**Yeniden üretim:** `node scripts/gold-filter-research.mjs xauusd_m5.csv`. Ham CSV SHA-256: `7b0961ed9d87c5991f2f08cdcc4ceb2d8cf109bcad6e1338bbd6053a897ebb3b`. Ayrıntılar: [JSON](xau-5m-filter-audit-1.4.75.json).
