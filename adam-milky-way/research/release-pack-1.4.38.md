# v1.4.38 adayı · Otomatik tarama ve Senaryo Tara görünümü

- Terminal öne geldiğinde tarama kendiliğinden başlar. Grafik üzerinde kalınır, modal kendiliğinden açılmaz. Yalnızca doğrudan işlem masası bağlantısı sonuçları otomatik açabilir.
- İlk tur aktif zaman diliminin kataloğunu kontrol eder. Sonra yalnızca yeni kapanış zamanı gelen, daha önce değerlendirilebilen piyasalara bakar; tek grupta en fazla sekiz sembol. Aynı kapanış tekrar istenmez. Kapalı piyasalar sonraki otomatik mum gruplarına girmez; yeni bir manuel katalog kontrolü yeni seans bilgisini okuyabilir. Sekme görünmüyorsa otomatik istek duraklar. Sekme kapanınca sunucuya devredilen iş yoktur.
- Grafik üstü şeritte ilerleme ve kalıcı Duraklat/Sürdür düğmesi var. Sonuçlar penceresini kapatmak otomatik işi durdurmaz. Aynı anda ayrı bir otomatik iş ve manuel katalog işi çalışmaz.
- Senaryo Tara görünümünde ilk sırada tarama durumu ve kısa liste var. Teyit, bekleyen tetik ve piyasa/veri kartları filtre olarak çalışır; bekleyen veya yalnız teknik referans olan senaryo teyitli sayılmaz. Kapalı piyasalar normal durum olarak gösterilir. Canlı emir yoktur.
- 1.4.37 adayındaki düzeltmeler pakete dahildir; canlı site değiştirilmedi.
