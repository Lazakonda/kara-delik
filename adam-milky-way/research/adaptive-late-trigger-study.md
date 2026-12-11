# Örümcek deneyi: geç gelen teyit

**Karar:** Canlıya alma. Bu dal v1.4.4'ün bir araştırma kopyasıdır; yayındaki kuralları değiştirmez.

## Bulgu ve aday

Canlı seçici yalnız son dört kurulum anını yeniden hesaplıyor. Daha eski kurulumun geç kapanışla teyit edilmesi, özellikle sayfa yenilendiğinde veya Tarama açıldığında, gözden kaçabiliyor. Aday tarama son dört kurulumdan daha eski bir planı yalnız son kapanan mum ilk teyidi vermişse ve planın kendi süresi dolmamışsa kabul ediyor. Aynı kaynak, kapanmış mum, veri boşluğu, rejim, maliyet ve tazelik kontrolleri korunuyor. Daha eski, önceden sabitlenmiş otomatik plan da başka bir süre ayarıyla taşınmıyor. Regresyon testinde gerçek modül beşinci mum teyidini buluyor; açık mum, eksik mum, yüksek masraf veya süre dolumu bunu doğrulamıyor.

## v1.4.4 ile karşılaştırma

Binance Spot BTCUSDT/ETHUSDT, Temmuz–Kasım 2026: 88.128 adet 5 dk mum, bunlardan türetilmiş 7.344 saatlik mum. On kaynak ZIP'in SHA-256 kontrolü geçti. Önceki geri test çalışmasıyla aynı arşiv; bağımsız ileri dönem doğrulaması sayılmaz. Varsayımsal toplam masraf %0,10; emir gerçekleşmesi modellenmez. Karar sırasında yalnız o ana kadar kapanmış mumlar kullanılır; sonra sonraki mum açılışı varsayımsal giriş olarak sınanır. Bir seri ve politika içinde sonuç pencereleri çakışmaz. Süresi dolan örnekler bu karşılaştırmada son izinli kapanışta masraf düşülerek değerlenir; belirsiz mumlara veya veri boşluğuna fiyat atanmaz. R varsayımsal girişten stopa olan masraf dahil risktir. Getiri toplamı farklı sayıda incelenebilir örnek içerir ve canlı performans değildir.

| Seri | Mevcut: hedef / stop / süre doldu | Geniş aday: hedef / stop / süre doldu | Süre sonu dahil toplam R: mevcut → aday |
| --- | --- | --- | --- |
| BTCUSDT · 5 dk | 1 / 6 / 13 | 1 / 6 / 22 | −7,27 → −9,23 |
| ETHUSDT · 5 dk | 2 / 4 / 7 | 2 / 5 / 19 | −2,54 → −4,42 |
| BTCUSDT · 1 sa | 6 / 5 / 4 | 6 / 5 / 4 | +2,48 → +2,48 |
| ETHUSDT · 1 sa | 3 / 7 / 4 | 3 / 8 / 8 | −3,91 → −5,21 |

Eski aramanın seçmediği 33 teyitli karar anı bulundu; bunlar 33 ayrı işlem değil. Toplam hedef 12'de kaldı, stop 22'den 24'e, süre sonu 28'den 53'e çıktı. Bu arşiv mevcut kuralın iyi bir yatırım modeli olduğunu da göstermiyor. Altın, bakır, EUR/USD, Kraken ve MT5/Exness için bu veriler kanıt olarak kullanılmamalı.

```sh
ADAM_REPLAY_COST=10 node scripts/spider-selection-replay.mjs /path/to/v1.4.4 /path/to/research /data/BTCUSDT.csv /data/ETHUSDT.csv
```

## Sürüm kapısı: sorunları ayrı ayrı değil, aynı akışta yakalamak

- Giriş ve mobil yerleşim: deneme parolasıyla giriş → grafik; gerçek şifreli yayın içi oturum açılmadı.
- Veri ve karar: sembol, zaman dilimi, kaynak, açık/kapanmış mum, veri kopması, geç teyit, geçersizlik. Tarama sonucu → aynı grafikte **aynı** teyit ve Entry/TP/SL → takipten çıkış. Test verisinde geç teyit ve tarama/grafik eşitliği sınandı; gerçek broker eşitliği açık.
- Görsel ve kullanım: yükle → oku → grafikte karşılaştır, klavye/dokunma, dar ekran, veri yokken açık neden; animasyon kapanınca aynı grafiğe dönüş. Mevcut sürümün bu akışları için otomatik kontrolleri var; tek bir kesintisiz gerçek cihaz oturumu ayrıca doğrulanmadı.
- Kural değişikliği: masraflı arşiv kıyası tek başına yeterli değil. Farklı dönem ve veri kaynağında tekrar, süre sonu ve belirsizleri ayrı değerlendirme. Bugün yeni kural kabul edilmedi.
