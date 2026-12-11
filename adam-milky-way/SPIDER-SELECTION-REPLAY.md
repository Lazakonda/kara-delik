# Örümcek: aday seçimi ve masraf denetimi (v1.4.0)

[Binance Spot açık arşivi](https://github.com/binance/binance-public-data) kullanıldı. BTCUSDT ve ETHUSDT, Temmuz–Kasım 2025. On ZIP'in SHA-256 değeri yayıncının dosyalarıyla eşleşti. Toplam 88.128 adet 5 dakikalık açık/yüksek/düşük/kapanış satırı doğrulandı; aynı veriden 7.344 saatlik mum üretildi. Bu arşiv önceki proje incelemelerinin kullandığı takvimle örtüşür; ileri dönem kanıtı değildir.

## v1.3.8 ile v1.3.9

Her karar için yalnız o anda kapanmış mumlar kullanıldı. İki seçici aynı maliyet, zaman penceresi ve dört senaryo moduyla ayrı ayrı çalıştırıldı. Bu kıyas otomatik **yeni aday aramasına** özeldir: elle sabitleme, canlı fiyat akışı, pozisyon yönetimi ve gerçek emirler simüle edilmedi. Karar verildikten sonra sonraki mumun açılışı varsayımsal giriş kabul edildi; geri dönen veya masraf sonrası oranı yetmeyen açılışlar elendi. Aynı mumda iki seviyeye temas, açılış boşluğu ve süresi dolan örnekler net ortalamaya katılmadı. Her piyasa, zaman dilimi ve sürüm kendi içinde çakışmayan sonuç pencerelerine sahipti. R, varsayımsal girişten stopa olan mesafe ve masraf toplamıdır.

**%0,10 varsayımsal gidiş-dönüş maliyetinde:**

| Seri | v1.3.8 net örnek / ortalama R | v1.3.9 net örnek / ortalama R | v1.3.9 süresi dolan / açılışta elenen |
|---|---:|---:|---:|
| BTCUSDT 5 dk | 15 / −0,415 | 15 / −0,409 | 12 / 0 |
| ETHUSDT 5 dk | 28 / −0,054 | 26 / −0,066 | 22 / 1 |
| BTCUSDT 1 sa | 8 / +0,150 | 7 / +0,314 | 3 / 0 |
| ETHUSDT 1 sa | 8 / −0,464 | 8 / −0,464 | 6 / 0 |

Beş dakikalık iki serinin yeni seçicisinde toplam 41 net örneğin 15'i TP, 26'sı SL; ayrıca 34 örnek süresi dolana kadar sonuçlanmadı. Saatlik BTC'nin pozitif sonucu 7 net örnekten geliyor ve saatlik ETH'de tekrarlanmıyor. Daha kârlı bir kural veya canlı işlem başarısı gösterilmedi. Binance USDT serileri; Kraken USD, Exness, altın ve bakır için kanıt değildir.

## v1.4.0 davranışı

Otomatik arama, henüz teyitsiz adayda **tetik fiyatındaki en iyi teorik hedef/risk oranını** mevcut masraf varsayımıyla hesaplıyor. İleri yönde teyit kapanışı fiyatı tetiği aşmak zorunda; tetikte masraf sonrası hedef riski karşılamıyorsa daha ileri bir kapanış bunu iyileştiremez. Böyle bir aday yeni izleme tetiği olarak gösterilmiyor. Grafikte açıklama var; mevcut teyitli seviyeler, standart görünüm, manuel kayıtlar ve emir durumu değişmiyor. Bu değişiklik kârlılık iddiası değil, beklemesi anlamsız olan adayın elenmesi.

## Tekrar çalıştırma

Resmî aylık BTCUSDT ve ETHUSDT spot 5m ZIP dosyalarını kontrol toplamlarıyla indirip Temmuz–Kasım 2025 sırasında, başlıksız CSV olarak birleştir. Karşılaştırılacak iki `adam-milky-way` dizinini ver:

```sh
node scripts/spider-selection-replay.mjs /checkout/eski/adam-milky-way /checkout/yeni/adam-milky-way /data/BTCUSDT.csv /data/ETHUSDT.csv
```

Çıktı JSON satırlarıdır. Varsayılan masraf noktaları %0, %0,10 ve %0,20'dir. Arşivler depoya kopyalanmadı.

Aynı arşivde %0,10 masrafla v1.3.9 → v1.4.0 tekrarında **15.910 karar anı** bekleme yerine "masraf sonrası hedef riski karşılamıyor" olarak sınıflandı: BTC 5 dk 8.709, ETH 5 dk 7.041, BTC 1 sa 155, ETH 1 sa 5. Bunlar ayrı işlem sayısı değildir; aynı aday birden çok kapanışta görülebilir. İki sürümün teyitli kararları dört seride de bire bir aynı kaldı. Tek maliyet noktası tekrarı için `ADAM_REPLAY_COST=10` kullan.
