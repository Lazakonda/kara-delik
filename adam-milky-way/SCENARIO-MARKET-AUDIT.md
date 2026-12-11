# Örümcek: gerçek mumlarla kural karşılaştırması

Kaynak: [Binance Spot açık arşivi](https://github.com/binance/binance-public-data).
BTC/USDT ve ETH/USDT için 2024 ve 2025 tam takvim yıllarında 5 dk, 1 sa ve 4 sa OHLC karşılaştırıldı. 144 aylık dosyadan alınan **464.916 mum** ayrı ayrı UTC sırası, zaman aralığı, OHLC tutarlılığı ve yıl kapsamı açısından kontrol edildi. 2024 ve 2025 birbirinden ayrı işlendi. Canlı Kraken veya broker fiyatları, emir gerçekleşmeleri ve spread simülasyonu değildir.

- v1.2.4 = `adam-rules-2`; v1.2.5 = `adam-rules-3`.
- Her iki sürüm de aynı 12 mumluk sonuç penceresiyle çalıştırıldı. Her piyasa, zaman dilimi ve senaryo türü kendi içinde çakışmayan sonuç pencereleri kullandı; türler arası çakışma önlenmedi. Bunlar portföy işlemleri değil.
- İlk 24 mum kurulum içindi; sonraki mumlar tetiği ve sonucu belirledi. Aynı mumda TP/SL, belirsizlik veya süre sonuna kadar açık kalan örnekler kâr/zarar ortalamasına katılmadı.
- 5 dakikada trend kırılımı, geri çekilme ve iki bant kırılımı; 1 ve 4 saatte trend kırılımı ve geri çekilme incelendi.
- Yönlü bir kırılım tetiği önceki 24 mumun tepe/dip sınırını aşmadan kapanmışsa **bant içi tetik** sayıldı. Eski kurallar bu tetikleri tasarım gereği kabul edebiliyordu; bu ölçüt giriş başarısını ölçmüyor.
- Aşağıdaki risk filtresi iki kurala da aynı şekilde uygulandı: teyit kapanışından hedefe net mesafe, stopa net riskten kısa ise örnek kabul edilmedi. Varsayılan değil, karşılaştırma amaçlı **gidiş-dönüş 10 baz puan (%0,10)** masraf kullanıldı. R, teyit kapanışından stopa brüt uzaklıkla ölçülen risk birimidir. Ortalama R yalnızca kabul edilen net sonuçları kapsar; toplam getiri değildir.

| Dönem | Aralık | Eski: net sonucu belli / ortalama | Yeni: net sonucu belli / ortalama | Yeni: kabul edilip açık ya da belirsiz kalan |
|---|---|---:|---:|---:|
| 2024 | 5 dk | 689 / −0,379 R | 323 / −0,485 R | 507 |
| 2024 | 1 sa | 215 / −0,244 R | 55 / −0,236 R | 70 |
| 2024 | 4 sa | 51 / −0,188 R | 12 / +0,029 R | 19 |
| 2025 | 5 dk | 759 / −0,372 R | 304 / −0,487 R | 488 |
| 2025 | 1 sa | 225 / −0,294 R | 37 / −0,181 R | 47 |
| 2025 | 4 sa | 65 / −0,178 R | 13 / −0,318 R | 15 |

2025 trend kırılımlarında eski kural 5.182 teyidin 3.847'sini önceki bandın içinde verdi. Yeni kuralda bu sayı 1.736 teyitte sıfırdı. Bu, daha iyi getiri anlamına gelmedi: 5 dk ortalaması iki yılda da kötüleşti; 2025'te hiçbir zaman diliminin yeni kural ortalaması pozitif değildi. Yeni kuralın 2025 teyitlerinin 3.306'sı (4.210 teyitten) masraf/risk filtresinden geçmedi.

**v1.2.6 düzeltmesi:** Grafikte elenecek teyitleri, geçmiş dayanağında kazanan veya kaybeden örnek olarak sayma. Aynı masraf/risk hesabını iki yerde kullan ve elenen sayıyı göster. Bu, bir örnekleme tutarlılığı düzeltmesidir; TP/SL formülü değişmedi ve yeni modelin üstün olduğu iddia edilmiyor. Model seviyesi, güçlü tarihsel dayanak ve gerçek emir birbirinden ayrı.
