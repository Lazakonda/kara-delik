# Örümcek: kırılımı geri testten sonra doğrulama deneyi

**Deney, ana terminale eklenmedi.** Kural ilk teyitte giriş aramak yerine, kırılımdan sonra başka bir kapanmış mumun aynı bandı geri test edip yeniden yönlü kapanmasını bekliyor. En fazla altı mum, kırılım tetiğine en fazla 0,10 ATR mesafe, ters tarafa 0,15 ATR'den derin kapanışta iptal. Geri testten önce hedef/stop görülürse veya zaman dizisinde boşluk varsa örnek elenir. İlk kurulumun TP ve SL seviyeleri değişmez.

## Veri ve yöntem

[Binance Spot açık arşivi](https://github.com/binance/binance-public-data): BTCUSDT, ETHUSDT, Temmuz–Kasım 2026. Toplam **88.128 adet 5 dk** mum, bunlardan üretilen **7.344 adet 1 sa** mum. On arşiv, yayıncının sağladığı SHA-256 değerleriyle eşleşti. Temmuz–Eylül ile Ekim–Kasım bağımsız hesaplandı; eşikler arada değiştirilmedi. Bu takvim projedeki başka teste de kaynak oldu; daha önce hiç incelenmemiş piyasa verisi olduğu iddia edilmez.

v1.4.0'ın yalnızca kırılım modu ile yeni kural kıyaslandı. Üst zaman dilimi aynı veri serisinden oluşturuldu. Örnekler geçmişe geleceği taşımadan oluşturuldu; karar sonrasındaki ilk açılış, %0,10 varsayımsal gidiş-dönüş maliyeti, kurulumdan itibaren 12 mumluk süre ve örnek çakışmasını önleyen aynı ölçütler kullanıldı. Emir gerçekleşmesi, spread, broker eşleşmesi veya kârlılık kanıtı değildir.

| Dönem | Mevcut kırılım TP / SL | Geri test TP / SL | Geri test süre doldu |
|---|---:|---:|---:|
| Temmuz–Eylül | 2 / 7 | 0 / 1 | 2 |
| Ekim–Kasım | 3 / 3 | 0 / 0 | 2 |

Geri testli kural beş örnek verdi; biri stop, dördü süre dolumu, hedefe ulaşan yok. Örnek sayısı belirgin biçimde azaldı. Daha iyi yön, giriş veya getiri görülmedi. Bu yüzden canlı karar motoru değiştirilmedi.

`results.jsonl` iki dönem × iki sembol × iki aralık için ayrıntılı sonuçlar. Benzer testleri tekrarlamak için ZIP'leri aylık sırayla başlıksız CSV'ye birleştir:

```sh
node adam-milky-way/research/retest-study/test-retest.mjs
node adam-milky-way/research/retest-study/compare-retest.mjs /data/BTCUSDT.csv /data/ETHUSDT.csv
```
