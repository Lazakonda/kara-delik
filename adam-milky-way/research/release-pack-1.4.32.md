# v1.4.32 · Giriş, grafik, tarama, Atölye ve Samanyolu uyarlaması

- Giriş: çevrimdışı durum yanlış parola ile karıştırılmaz; bağlantı hatasından sonra parola maskeli kalır, yeniden yazmadan denenebilir. İşlem Masası girişte üç işlem tarzını sorar.
- Grafik: ok tuşuyla ilk seçim ekrandaki son kapanmış mumu okur. Sonraki oklar mumu değiştirir; Home/End görünen ilk/son kapanmış mumu seçer. Açılış, en yüksek, en düşük ve kapanış ekran okuyucuya bildirilir. Henüz açık mum seçilmez.
- Tarama: v2 kaydı, ilk kontrolü ve son kaydedilen kontrolü UTC olarak güncel durumdan ayırır. Süre dolduğunda eski neden ekranda da kalır; eski işlem seviyeleri gösterilmez.
- Atölye: üç sonraki döneme 20 sonuç penceresi sığdıran asgari mum sayısını gösterir. Gerçek sonuç sayısı daha az olabilir. Kısa örneklemden eşleşen CSV arşivine geçiş var.
- Samanyolu: hareketsizlik ekranında dar/dokunmatik ekranlara daha küçük çizim bütçesi, veri tasarrufuna 30 kare/sn sınırı. Zorlanmış renklerde okunabilir dönüş düğmesi var, çizim başlatılmıyor. Ekran ve cihaz donanımı performansı etkilemeye devam eder.
- İşlem kuralları, erişim dosyası ve emir davranışı değişmedi. İlk Örümcek OCR ziyaretinin dış varlık gereksinimi devam eder.
