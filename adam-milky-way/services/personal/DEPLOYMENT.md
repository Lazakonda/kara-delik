# ADAM Milky Way: kişisel servis

Bu paket kendi altyapısında kullanılacak **tek sahipli** servistir. GitHub Pages yalnız arayüzü çalıştırır. Kişisel servis, çalıştırılana ve güvenilir HTTPS adresi ayarlanana kadar site MT5'e bağlanmaz, cihazları eşitlemez ve bildirim göndermez. Bu, çok kullanıcılı ücretli üyelik veya aracı kurum entegrasyon sertifikası değildir.

## Güvenli başlangıç

- Node.js 24+ olan, sahibinin kontrolündeki sürekli açık bir Linux makinesinde tek servis süreci çalıştır. MT5 okuyucusu ayrı olarak Windows'taki açık, oturum açılmış MT5 terminalini kullanır.
- Servis yalnız `127.0.0.1:8787` üzerinde dinler. Kendi HTTPS ters vekilini (reverse proxy) yalnız `/api/v1/` altını bu porta iletecek şekilde yapılandır. Node portunu internete açma. Kimlik doğrulama başlıklarını ya da istek gövdelerini kaydetme; ters vekilde de istek sınırı uygula. Ortak bir servis, test tüneli veya sana ait olmayan adres kullanma.
- Repo dışında, yalnız servis işletim sistemi kullanıcısının eriştiği ve `0700` izinli bir veri dizini oluştur. Disk yedeklerini özel tut. İki servis sürecini aynı dizinde çalıştırma. Dosyalar açık biçimde sunucunun özel diskinde saklanır; platform yöneticisinden gizlilik iddiası yoktur.
- Ortam değişkenleri: `ADAM_OWNER_TOKEN` ve `ADAM_FEED_WRITER_TOKEN` için birbirinden farklı, rastgele en az 32 karakterlik base64url değerleri; `ADAM_ORIGIN=https://lazakonda.github.io` (yol yok); `ADAM_RUNTIME_DIR` (mutlak, özel dizin); MT5 Market Watch'ta doğrulanan tam `ADAM_XAU_BROKER_SYMBOL` ve `ADAM_XCU_BROKER_SYMBOL` (varsa broker son eki dahil). Anahtarları sohbet, Git, ekran görüntüsü veya site kaynak dosyasına yazma; güvenli sunucu ortamına koy. Anahtar üretimi için `node -e "process.stdout.write(require('node:crypto').randomBytes(32).toString('base64url'))"` kullanılabilir; çıktıyı yalnız özel parola yöneticisine/ortama al.
- Bu dizinde `node start.mjs` çalıştır. MT5 adımları [MT5-BRIDGE.md](./MT5-BRIDGE.md). Tek çalıştırma bir veri paketi gönderir. `--repeat 30` ile açık terminalde değişen kapanmış mumları düzenli gönderir. Site veya servis kullanıcıya Windows oturumu açmaz, broker parolası istemez ve emir göndermez.

## Sitede

**Grafik çalışma alanı → Özel bağlantılar** altına kendi HTTPS adresini ve sahip anahtarını yaz. Giriş anahtarı yalnız aktif sekmede kalır. Bağlanma bir kayıt yüklemez. **Takiptekileri eşitle** ve **Günlük notlarını gönder ve eşitle** ayrı, açık işlemlerdir. Bunlar, cihazdaki kayıtları silmeden birleştirir. Sunucuda başka bir cihazın aynı anda yaptığı değişiklik varsa işlemi tekrar başlat; üzerine yazılmaz. Yerel arşivler, yüklenen görseller ve site şifresi gönderilmez. Günlük metni ve takip seviyeleri özel servisine gider; hangi sunucuyu seçtiğini kontrol et. Günlük aktarımı bu servis sürümünde 1 MiB ile sınırlıdır.

MT5 grafiği **M5/H1/H4 kapanmış mumları** gösterir; canlı tick veya açık mum göstermez. Açık panel yaklaşık 30 saniyede bir okur. Eskimiş veya yanlış sembole ait veri gösterilmez; halka açık grafik asıl kaynağında kalır. Bakır OTC başka bir ürün olan COPPERUSDT'ye dönüşmez.

## Site kapalıyken bildirimler

Aynı servis dizininde bağımlılıkları kilitli dosyadan `npm ci --ignore-scripts` ile kur. [Web Push projesi](https://github.com/web-push-libs/web-push) ile bir VAPID anahtar çifti üret ve `ADAM_VAPID_PUBLIC_KEY`, `ADAM_VAPID_PRIVATE_KEY` ve sana ait `ADAM_VAPID_SUBJECT` değerlerini özel ortama ekle. Bunlar verilmezse servis bildirim göndermeden çalışır. Sonra sitede **Bu cihazda bildirim aç** düğmesini kullan ve tarayıcının iznini ver; cihaz başına açılır ve kapatılır.

Bildirim servisi yaklaşık dakikada bir eşitlenmiş takipleri kendi **kayıtlı halka açık kaynaklarının kapanmış mumlarıyla** kontrol eder. MT5 panelinin verisini Kraken/biquote planlarına karıştırmaz. Eski sonuçlar ilk açılışta yeniden gönderilmez; veri eksik veya eskiyse bildirim çıkmaz. Telefonun kilit ekranına sembol, fiyat ya da not gitmez. Bu bildirimler işlem emri değildir ve tarayıcı, işletim sistemi veya ağ nedeniyle gecikebilir ya da ulaşmayabilir. İlk canlı denemeyi demo senaryoyla yap. Bu paketin testleri sahte veri ve sahte gönderim kullanır; canlı tarayıcı sağlayıcıları ayrıca denenmelidir.

Gerçek kullanım öncesi HTTPS, erişim logları, yedekleme, anahtar iptali, abonelik kaldırma ve broker sembollerini doğrula. Ürünün halka açılması, kişisel servis kurulumundan ayrı bir iştir.
