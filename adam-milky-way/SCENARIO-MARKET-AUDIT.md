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

## v1.2.7: piyasa moduna uyum denemesi

BTC/USDT ve ETH/USDT için 2025 ve önceden ayrı tutulan Ocak–Haziran 2026 döneminde **314.496 adet 5 dk mumu** kullanıldı. Aynı kaynaktaki 1 saatlik kapanışlar kontrol edildi; gelecekteki veya açık 1 saatlik mumlar kurulum kararına sızmadı. İki dönem arasında eşikler değiştirilmedi. 12 mum ve %0,10 varsayımsal gidiş-dönüş masrafı korundu. Her profil ve senaryo türü kendi içinde bağımsız takvim pencereleri ayırdı; aynı anda birden çok tür sayılabildi.

- **Referans:** v1.2.5 kurulum mantığı, v1.2.6 risk kontrolü.
- **Saatlik yön filtresi:** SMA20 eğimi ve son fiyat ters yönde ise 5 dk kurulumu elenir.
- **Rejime uyum:** son 24 tamamlanmış üst zaman dilimi mumundaki yön ve net hareketin toplam harekete oranı kullanıldı. Yön belirgin ve oran en az 0,30 ise yalnız aynı yöndeki trend senaryoları; oran en çok 0,20 ise yalnız bant senaryoları denendi. Aradaki durumda otomatik seçim yapılmadı.

| Piyasa | Dönem | Referans | Saatlik yön filtresi | Rejime uyum |
|---|---|---:|---:|---:|
| BTC/USDT | 2025 | 93 / −0,403 R | 73 / −0,249 R | 26 / −0,281 R |
| ETH/USDT | 2025 | 211 / −0,523 R | 160 / −0,504 R | 50 / −0,298 R |
| BTC/USDT | Ocak–Haziran 2026 | 55 / −0,421 R | 37 / −0,308 R | 12 / +0,363 R |
| ETH/USDT | Ocak–Haziran 2026 | 75 / −0,404 R | 60 / −0,371 R | 20 / −0,245 R |

Hücreler **net sonucu belli örnek sayısı / örnek başına ortalama R** şeklindedir; işlem getirisi değildir. 2026'nın ilk yarısında rejime uyumlu BTC'de ek 11, ETH'de ek 19 örnek belirsiz kaldı. BTC'deki pozitif ortalama yalnızca 12 net sonuca dayanıyor ve ETH'de tekrarlanmadı. Bu yüzden filtreleri TP/SL veya teyit motoruna katmadım. Yayımlanan **Grafik yapısı → Piyasa modu**, aynı kaynağın kapanmış mumlarına göre trend, yatay piyasa veya geçiş bağlamını değiştirir; canlı bir giriş önermez ve seviyeleri değiştirmez.

## v1.3.0: uyarlamalı tetik, TP ve SL deneyi

Daha önce bu karşılaştırmada kullanılmayan **Temmuz–Kasım 2026** arşivinde BTC/USDT ve ETH/USDT için 88.128 tam 5 dk Binance Spot mumu kontrol edildi. Önceki deneydeki gibi 12 mumluk pencere, %0,10 varsayımsal gidiş-dönüş masrafı ve aynı fiyat serisinden üretilen 24 kapanmış H1 mumu kullanıldı. Dört senaryo türü ve iki piyasa ayrı ayrı sınandı.

- **Sabit:** mevcut tetik ve seviyeler, aynı gözlemlenebilir piyasa bağlamı.
- **Uyarlamalı filtre:** yalnız modla uyumlu adaylar, seviyeler aynı.
- **Uyarlamalı tetik / TP / SL:** bu adaylarda tetik ATR'ye göre değişir ve SL'ye oynaklık payı eklenir. Hedef gözlenen engeli geçmez. Yalnız trend projeksiyonu en çok 0,5 ATR uzayabilir. Yatay hedef 1,65 R ile sınırlıdır; hedef alanı 1,5 R altına iner veya stop 2,4 ATR'yi aşarsa kurulum elenir. Tetik ve seviyeler kurulum anında sabitlenir, sonraki mumla yeniden sınanır.

| Piyasa | Sabit: net sonuç / belirsiz | Yalnız uyarlamalı filtre | Uyarlamalı tetik / TP / SL |
|---|---:|---:|---:|
| BTC/USDT | 31 / 177 | 7 / 67 | 5 / 52 |
| ETH/USDT | 47 / 207 | 4 / 67 | 4 / 51 |

Tablo, her piyasa içinde dört türün sayılarını toplar; türler arasında zaman pencereleri örtüşebilir. Her türün kendi sonucu ayrı değerlendirilir. Veri, uyarlamalı seviyelerin daha iyi olduğuna hükmetmek için yetersiz: toplam 9 net sonuç, 103 belirsiz örnek; hiçbir piyasa/tür çifti kıyas eşiğini karşılamadı. Yeni hesap tarihsel denemede görülebilir, canlı giriş ve TP/SL kurallarına geçirilmedi.
