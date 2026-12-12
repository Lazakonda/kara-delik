# v1.4.37 adayı · Tarama seansı ve Günlük karar bağlamı

- Canlı kontrolde 167 sembolün 24'ü ilk turda eski mum göründü. Biquote bu 24 sembolü sonradan kapalı olarak doğruladı. İkinci tur 163 kapalı, 4 değerlendirilebilir sonuç verdi.
- Bir Biquote grubunun seans verisi alınamadığında ve mumlar eski kaldığında en fazla 24 sembol için bir kez seans sorgusu tekrarlanır. Mumlar tekrar indirilmez. Yalnızca aynı sembolden gelen, güncel kontrolde doğrulanmış kapalı sonucu etiketi değiştirir. Açık, teyitsiz, geçersiz ve zaman aşımındaki yanıtlar eski veriyi güncel göstermez. İlk ve son kontrol tarama kaydında ayrıdır.
- Yeni grafik notlarında kaynak ve mum bilgisinin yanında notun alındığı UTC anı, veri durumu ve giriş gerekçesi Günlük'e kaydedilir, JSON yedeğinde korunur. Eski kayıtlar değişmez; tekrar izleme canlı giriş gerekçesi kaydetmez. Bu notlar pozisyon veya emir değildir.
- Önceki adayların giriş, mobil grafik, Takiptekiler, Örümcek, Atölye karşılaştırması ve Samanyolu düzenlemeleri bu pakete dahildir. Canlı sürüm ve korumalı içerik değiştirilmedi.
