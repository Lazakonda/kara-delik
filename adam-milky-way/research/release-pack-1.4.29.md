# v1.4.29 · Denetim düzeltmeleri

- Çevrimdışıyken eski seans bildirimi güncel sayılmaz; tarama, grafik ve Takip aynı geçerlilik sınırını kullanır. Tarama sonunda kaynaktan gelen yeni ve doğrulanmış bir kapanış bildirimi kaybolmaz.
- Yedek ve CSV arşivi kesirli Unix saniyesini kabul etmez. Hangi arşiv ve mumda sorun olduğu, kayıtlar değiştirilmeden gösterilir.
- Atölye, sonraki dönemin üç alt bölümünde kaç tam örnek sığacağını ve istikrar için gereken 20 sonuçlu örneği başlamadan gösterir.
- Giriş, TP, SL ve pozisyon kuralları değiştirilmedi. Gerçek bir broker/Android cihaz teyidi yerine yerel otomatik kontroller ve Chromium testleri kullanıldı.
- Örümcek'in OCR çalışanı artık siteyle birlikte sunulur. Çekirdek ve İngilizce model iki sabit sürüm adresinden yalnız doğrulanmış SHA-256 ile alınır; geçerli dosyalar sekmede yeniden kullanılır. Kaynaklardan ikisine de bağlantı yoksa ilk OCR okuması için elle kalibrasyon gerekir.
