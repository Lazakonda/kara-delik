# v1.4.13 · Tam tarama görünümü

- Sonuç ekranı, tüm katalog üzerinden kaç piyasanın kontrol edildiğini, kaçının analiz edilebildiğini ve kaçının henüz tamamlanmadığını ayrı gösterir. Devam etme işlemi ilk taramanın toplamını değiştirmez.
- Veri hatalarına En iyi 10 görünümünden doğrudan gidilebilir. Tarama eksikse boş liste, bütün piyasalar için senaryo bulunmadığı anlamına gelmez.
- Sonuç grupları önce 20 kart gösterir ve istenince daha fazlasını açar. Bu yalnızca çizilen kartları sınırlar, taranan kataloğu veya filtre sayılarını değil.
- Yeniden deneme, geçici veri hatalarında ilk 24 ile sınırlı kalmaz. Sağlayıcı isteği sınırlandırırsa kalanların duraklatılması korunur.
- Sıralama açıklaması geçmiş test desteği ile masraf sonrası getiri/risk oranını ayırır. Puan veya sıra başarı olasılığı değildir. Senaryo ve işlem kuralları değişmedi.
