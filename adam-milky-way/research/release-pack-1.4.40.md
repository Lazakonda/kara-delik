# v1.4.40 adayı · Uçtan uca kontrol ve düzeltmeler

## Bulunan ve düzeltilenler

1. **Tarama ve yeniden açılan seans.** Başlangıç taraması grafiğin 5 dk, 1 sa veya 4 sa seçimine uyar. Kapalı Biquote piyasaları açıldığında otomatik taramaya geri dönebilir. Bir seferde en fazla 24 sembolün yalnızca seans durumuna bakılır; aynı sembol en erken 15 dakika sonra tekrar kontrol edilir. Açılış teyidi fiyat sinyali değildir: bir sonraki kapanmış mum beklenir. Sekme görünmez, çevrimdışı ya da tarama duraklatılmışsa bu kontrol çalışmaz.
2. **Kayıtlı arşiv ve grafik kimliği.** Geç yüklenen bir arşiv, ekrandaki eski mumlara yeni sembol/zaman dilimi etiketi yapıştıramaz. Kullanıcı başka grafiğe geçtiyse geciken yükleme sonucu uygulanmaz.
3. **Samanyolu bağlantısı.** Doğrudan sahne bağlantısı giriş sonrasında grafik adresine çevrilmez. Doğru panel açılır, klavye odağı sahne başlığına gelir.

## Kontrol edilen akışlar

| Akış | Kontrol |
| --- | --- |
| Giriş ve menü | Parola alanı, yanlış parola ve ağ hatası, dil, kaynak sürümü, doğrudan bağlantı, klavye odağı |
| Grafik ve veri | Kapalı/güncel/eksik mum ayrımı, kaynak eşleşmesi, dokunma ve yakınlaştırma, grafik fiyat etiketi ve teyit yokken seviyelerin gizlenmesi |
| Tarama ve Takiptekiler | Grafik kullanılırken ilk tarama, yeni mumda sınırlı güncelleme, kapalıdan açığa seans, seçili sonuç ve geçersiz olan kartın çıkarılması |
| Örümcek | Görsel okuma, yerel OCR, dış kaynak engelli ilk yükleme, ölçek ve kaynak uyuşmazlığı |
| Atölye | İki senaryo aynı dondurulmuş mum seti, dönem ve maliyetle ayrı çalışır; küçük örneklem ve belirsiz sonuç ayrılır |
| Arşiv, Günlük ve Yedek | Arşiv açılışında geç cevap, CSV/JSON doğrulama, seçimli geri yükleme, çakışan kaydı koruma ve not bağlamı |
| Tasarım ve Samanyolu | 320–1440 px genişlikler, odak ve kontrast, mobil/masaüstü panel yerleşimi, düşük hareket ve WebGL çizimi |

Fiyat verisi ve senaryolar testlerde sentetik veya kayıtlı örneklerden de beslenir. Gerçek Android cihazı, gerçek Exness fiyat eşleşmesi ve ticari kârlılık doğrulanmış değildir. Site kapalıyken otomatik tarama çalışmaz. Korumalı canlı terminalin içeriği, emir mantığı veya gerçek hesaplar değiştirilmedi. Bu bir aday sürümdür; üretim yayını yapılmadı.
