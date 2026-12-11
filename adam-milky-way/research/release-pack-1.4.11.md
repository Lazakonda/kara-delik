# 1.4.11 · Browser continuity and evidence
- Local screenshot history matching runs in a cancellable Web Worker. A blocked worker or timeout keeps the image and shows a retry instead of a misleading “no match”.
- Bulk scan stops sending its remaining queue after HTTP 429, keeps completed peer results and lists the deferred markets separately.
- Chart retrieval time updates on successful checks even if the candles did not change; candle-close freshness still uses the candle timestamp.
- Atölye labels the cost assumption frozen in the report, not the currently visible form. Portable local tests keep that assumption.
- Chromium fixture includes PNG file decode, candle reading, quote-scale mapping and local archive matching; no personal screenshot or production password is used.
- Five-month public spot stability [report](monthly-stability/README.md): 88,128 BTCUSDT/ETHUSDT candles, no demonstrated edge at 10 bp; no threshold or entry-gate changes.
