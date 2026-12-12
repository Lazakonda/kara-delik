# v1.4.31 · Tarama kaydı ve görsel okuma sürekliliği

- İşlem Masası, tarama tamamlandığında sembol, kaynak, UTC kontrol/kapanış saatleri, kapsam ve veri nedenlerini yerel JSON olarak indirebilir. Kayıtta hesap bilgisi, görsel, ham mum veya giriş/hedef/stop değerleri yoktur.
- 14 GitHub deposunda veri kaynağı kaydı, aynı veriyle araştırma karşılaştırması ve rejim fikirleri incelendi. Bu sürüm dış işlem motoru, API anahtarı, sunucu veya otomatik emir içermez; tarama kaydı Milky Way'in kendi kodudur.
- Örümcek, doğrulanmış iki OCR dosyasını tarayıcıda saklayabilir. Sonraki ziyarette dosyalar yeniden SHA-256 ile doğrulanır; geçerliyse dış adres kapalı olsa da okuma çalışır. Görseller saklanmaz. İlk kullanım için kaynak erişimi gerekir.
