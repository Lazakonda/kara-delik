# v1.4.43 adayı · Normal grafikte otomatik ve sabit senaryo tetiği

- Önceden standart mod, normal grafikte otomatik olarak daha çok teyitli kurulum arıyordu. Artık açık grafiğin seçili standart modeli güncel ve ardışık mumlarla geçerli bir aday verirse bekleyen **tetik** düğmeye basmadan gösterilir ve Örümcek tarafından çizilir.
- Geçerli otomatik tetiğin fiyatı yeni fitil veya mum geldi diye başka bir kurulumla değiştirilmez. Salt temas giriş değildir. Aynı senaryo kapanışla teyit edilip mevcut risk ve masraf kontrollerini geçerse **Giriş, TP, SL** eklenir.
- Kaynak veya zaman dilimi değişince, veri eskidiğinde/boşluk olduğunda, altta yatan mumlar düzeltildiğinde ya da masraf veya geçerlilik koşulu sağlanmadığında eski tetik uygulanmaz. Kısa bağlantı kesintisi sırasında çizgiler gizlenir; döndüğünde aynı kaynak ve mumlar hâlâ uygunsa aynı tetik korunur.
- Uyarlamalı mod üst zaman dilimini kendi kurallarıyla doğrular. Geçerli uyarlamalı tetik yerinde kalır; bağlam yetersizken standart tetiğe sessizce geçilmez. Elle seçilen senaryo otomatik seçimle ezilmez. Emir gönderilmez.
- 5 dk, 1 sa ve 4 sa için iki yön de sentetik mumlarla sınandı. Bu paket canlıya alınmadı.
