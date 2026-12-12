# v1.4.34 aday paketi · Girişten Samanyolu’na

- **Giriş:** parola gösterilirken imleç korunur; Esc ve sayfa arka plana geçişi parolayı maskeler. Grafik modülü açılmazsa beklemek yerine giriş ekranına dönülebilir.
- **Grafik:** parmaklar piyasa grafiğinde başlasa da tarayıcı yakınlaştırması çalışır. Tek parmakla yatay grafik hareketi ve dikey sayfa kaydırma korunur.
- **Takip:** zaman aşımı, kaynak uyuşmazlığı, çevrimdışı durum ve istek sınırı ayrılır. Başarısız istekte son deneme saati verilir; doğrulanmamış seviyeler gösterilmez.
- **Örümcek:** zaman aşımı ve iptal, yeni AbortSignal statik yöntemleri olmayan tarayıcılarda da çalışır. Eski tarayıcılarda sitenin tamamıyla uyumluluk iddia edilmez.
- **Atölye ve Arşiv:** yerel arşiv aranıyor/okunamadı/eksik durumları ayrılır. Eşleşen arşivden Atölye’ye tek adım vardır; grafik verisi sessizce yerine kullanılmaz.
- **Günlük:** filtreler tek tuşla sıfırlanır, kayıtlar değişmez.
- **Samanyolu:** daha asimetrik kollar ve kesintili toz şeritleri. Aynı boyutta yeniden açılışta galaksi dokusu tekrar hesaplanmaz.
- Canlı fiyat kaynağı, korumalı terminal dosyası ve işlem kuralları değişmedi. Fiziksel Android ve Exness fiyat eşleşmesi bu pakette doğrulanmadı.
