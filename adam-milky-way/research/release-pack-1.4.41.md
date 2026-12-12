# v1.4.41 adayı · Tetik ve teyit seviyeleri

- Senaryo grafiğe açılınca modelin **tetik seviyesi** fiyatıyla birlikte altın renkli kesik kılavuz olarak gösterilir. Aşağı/yukarı yön ve retest koşulu metin olarak da okunur.
- Açık mumun fitili tetiğe değerse durum değişir, ancak **Giriş, TP ve SL** açılmaz. Geri testli senaryoda ayrı yönlü kapanış beklenir. Fiyatın tetiğe dokunması tek başına koşulu karşılamaz.
- Güncel kapanış, kaynak, masraf ve risk kontrollerinden geçerse **Tetik**, **Giriş**, **TP**, **SL** ayrı gösterilir. Giriş fiyatı model tetiği değil, doğrulanmış kapanıştır. Mum içi çizgi veya örnek risk seviyesi emir sayılmaz.
- Süre dolduğunda seviyeler çizimden kaldırılır; çevrimdışı, eski, eksik veri, yanlış kaynak veya masraf/risk engelinde yeni giriş seviyeleri açılmaz. Uyarlamalıda gerçek uyarlamalı tetik korunur, standart tetikle değiştirilmez. Mevcut plan yönetimi yeni giriş olarak sunulmaz.
- Sadece görünüm ve geçerlilik penceresinin ekranda uygulanması değişti; işlem kuralları, sıralama, fiyat kaynakları, otomatik tarama ve korumalı içerik değişmedi. Canlıya alınmadı.

Test örnekleri sentetiktir; canlı fiyat veya işlem önerisi değildir.
