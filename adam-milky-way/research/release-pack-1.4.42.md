# v1.4.42 adayı · Örümcek normal grafik üzerinde çiziyor

- Senaryo normal piyasa grafiğine açılınca Örümcek yalnızca seçili senaryonun gösterilebilir kılavuzlarını çizer. İlk çizgi **Tetik**. Kapanış teyidi ve mevcut kontroller geçerliyse sırasıyla **Giriş → TP → SL** eklenir.
- Fitil tetiğe değse bile Örümcek giriş veya çıkış seviyeleri çizmez. Senaryo süre dışına çıkarsa, kaynağı değişirse ya da teyit geçerli değilse ilgili çizgiler kaldırılır.
- Fiyat güncellemeleri aynı senaryonun animasyonunu yeniden başlatmaz. Kullanıcı **Örümcek** kontrolüyle yeniden çizebilir. Azaltılmış hareket veya hareketi duraklatma seçeneğinde çizgiler animasyon olmadan gösterilir. Sekme görünmezken çizim hareketi durdurulur.
- Görsel yükleme/Örümcek okuma işleyişi ve alım-satım kuralları değişmedi. Emir gönderilmez. Canlıya alınmadı.
