# ADAM — Milky Way: mobile, archive, backtest and journal

ADAM is a read-only analysis terminal. It does not place orders. The entry page and password-protected terminal payload are unchanged by these packages.

## Import a MetaTrader archive

1. In desktop MetaTrader 5, open **Market Watch → Symbols → Bars**, select the exact broker instrument (for example, your broker's XAUUSD variant) and M1, then **Request → Export**. [MetaTrader 5 price history help](https://www.metatrader5.com/en/terminal/help/trading/market_watch#download)
2. In ADAM select the matching symbol and **1 min · CSV**. In **History**, enter the broker/server label and the UTC offset that applies to the timestamps in the file. It is the broker's offset, not necessarily your phone's timezone. Import a file with one fixed offset; split an export when the broker changes it, then import the pieces with the correct offset for each.
3. Check the import report: date span, number of closed candles, duplicate rows and missing intervals. Gaps can include market closures. Open the matching archive as a chart. M1 is archived data only; ADAM will not substitute a public live feed.
4. In the screenshot reading card, confirm the same symbol, timeframe, and broker label. Broker labels are user-declared. A likely match is not proof of the date or broker identity. Other feeds are reported as similar at most; the prices read from pixels remain approximate.

## Test a scenario

Open the Backtest panel. The early and later periods apply the same rules independently. Check the dates, candles, eligible and resolved examples, and the count whose path could not be resolved with OHLC data. Compare fee, spread and slippage estimates. Mean return and largest drawdown are shown in units of initial risk for resolved cases; they are not cash profit estimates, future probabilities or evidence of execution quality. Use a larger representative archive when the sample is small.

Replay is local simulation. Do not interpret paper results as fills from a broker.

## Save, restore and check locally

The Journal supports versioned JSON backup/restore, including supported legacy backups. Existing entries are not overwritten by conflicting imported entries. Screenshot journal entries store derived metadata and approximate levels, not the uploaded image. Paper decisions are displayed separately and are not in the scenario backup.

From the repository root run \`node adam-milky-way/tests/release-check.mjs\`. The release check validates local module links and runs the deterministic package tests. Before a public update, also open the password-protected terminal on a phone and test one real broker CSV, one image whose symbol/timeframe is known, and one journal export/restore. Use a new browser tab or hard reload if the old interface remains cached.


### Görsel denetim ve dönem tutarlılığı

- **Görseli denetle**, tahmini senaryo çizgilerini geçici olarak kaldırır; algılanan gövde ve fitilleri, fiyat ölçeğini ve geniş okuma boşluklarını gösterir. Sarı işaretler eksik piyasa verisi kanıtı değildir. Menü grafiği kapatıyorsa menüyü kapatıp yeniden çek veya açık kalan mum bölgesini seç. Mum alanını daraltsan bile ölçek orijinal görselden okunur.
- **Sonraki 3 dönemde tutarlılık**, sonraki %30’u üç bağımsız zaman dilimine böler. Her dilim aynı kural, maliyet ve sonuç penceresini kullanır. Sonuçlanan örnek sayısı 20’nin altındayken o dilimin net ortalaması karşılaştırma için gösterilmez. Bu bölüm kuralı eğitmez ve gelecek sonucu öngörmez.
