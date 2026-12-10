# Örümcek test günlüğü · Tur 1 · v1.1.3

Komut: `node scripts/structure-audit-200k.mjs`. Sabit tohumlu sentetik
mumlar; gerçek işlem sonucu veya kârlılık testi değildir. 5 dk, 1 saat
ve 4 saat için farklı fiyat ölçekleri, zamanlar, yönler ve durumlar.

| Alan | Vaka | Önce başarısız | Sonra başarısız |
| --- | ---: | ---: | ---: |
| Eğimli kanal: fitil, dışarı kapanış, dönüş, karşı sınır, veri boşluğu | 50.000 | 8.332 | 0 |
| Yatay bant ve kırılım mesafesi | 50.000 | 8.332 | 0 |
| Aynı kaynaklı üst zaman dilimi | 50.000 | 8.332 | 0 |
| Giriş/TP/SL: teyit, süre, geri dönüş, kaynak güncelliği, maliyet | 50.000 | 0 | 0 |

**Bulgu:** Kapanış zamanına göre ayırmadan önce dizinin sonundan sınırlı
bir pencere seçilince, sonradan gelen mumlar geçmişte görünür olması
gereken aralığı itip yok edebiliyordu. Üç okuma aynı hatadan etkilendi.
İlk tekrar üretilebilir vakalar: 1, 6 ve 131.

**Düzeltme:** Önce son kapanmış mum belirleniyor, sonra gerekli geçmiş
aralık alınıyor. Vaka seti baştan tekrar çalıştırıldı; 200.000/200.000
geçti. Giriş, TP ve SL eşikleri değişmedi. Eğimli kanal okuması, aynı
Grafik yapısı ayrıntısına eklendi; yeni kontrol yok.

Bu tur veri kesiti ve karar mantığıyla sınırlı. Fiziksel Android/Windows,
veri sağlayıcısının gerçek akışı, simülasyon dışı sonuçlar ve sitenin
diğer ekranları bu sayıya dahil değildir.
