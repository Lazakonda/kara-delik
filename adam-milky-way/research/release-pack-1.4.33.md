# v1.4.33 · Grafikte fiyat kaynağı ve yerel OCR

- Grafik kaynağı ayrı satırda: Biquote, Kraken spot veya yerel CSV. Biquote kapanmış mumlarının fiyat türü teyitsiz; doğrulanmış anlık orta fiyat ayrı işaretlenir. Yerel CSV’ye kaynakta olmayan bir fiyat türü atanmaz.
- XCUUSD OTC ve COPPERUSDT kimlikleri ayrı. Yerel CSV ile piyasa verisi arasındaki fark salt ham fark olarak etiketlendi; aracı kurum denkliği iddiası yok.
- Örümcek, doğrulanmış OCR dosyalarını önce bu siteden, yalnızca gerektiğinde yükler. Önceki iki dış adres yedek olarak kalır; görsel dışarı gönderilmez.
- İşlem kuralları, emir davranışı ve şifreli terminal içeriği değişmedi.
