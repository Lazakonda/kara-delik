# v1.4.26 · Seans durumunu güncel sonuçtan ayırma

- İşlem Masası, Biquote'un kapalı bildirimini son kotasyon saatinden ayrı bir kontrol saatiyle gösterir.
- İki dakika sonra veya bağlantı kesildiğinde eski seans bildirimi artık güncel teyit sayılmaz. Eskiyenleri yenile, bu satırları diğer eski sonuçlarla birlikte kapsar; sağlam kalan sonuçlar yeniden okunmaz. Ekranı açmak tek başına sağlayıcıya istek göndermez.
- Grafik de aynı süre kuralını kullanır ve sağlayıcıya dayanan kapalı durumunda seansın hangi saatte kontrol edildiğini gösterir. Mum bulunmadığında bile sağlayıcı adı görünür.
- Kaynak yoksa kapanış varsayılmaz. Fiyatlar, giriş/TP/SL eşikleri, OCR ve şifre koruması değişmedi.

Yerel testler ve Chromium örnekleri sahte piyasa verisiyle çalıştırıldı; gerçek seans veya aracı kurum fiyatı doğrulaması değildir.
