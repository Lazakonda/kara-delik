# ADAM Milky Way 1.4.48
- Grafik, kotasyon, piyasa durumu, Takiptekiler ve isteğe bağlı kişisel eşitlemede istek iptali artık tarayıcının statik AbortSignal.any/timeout işlevlerine bağlı değil.
- Bir bağlantı iptali zaman aşımıyla karıştırılmaz. Yanıt vermeyen bir istek beklemeyi sonsuza kadar kilitlemez; 429 durumunda ikinci sağlayıcı isteği atılmaz.
- Aynı sağlayıcı için ikinci adres yalnızca taşıma/sunucu hatası veya zaman aşımında kullanılır. Sembol eşleme, teyit, masraf ve canlı/geçmiş ayrımı değiştirilmedi.
- Fiziksel cihaz ve harici veri sağlayıcısının kesintisiz erişimi bu testle doğrulanmış sayılmaz.
