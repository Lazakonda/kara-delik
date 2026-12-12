# ADAM Milky Way 1.4.19
- A slow Biquote session snapshot now leaves time for the provider's alternate host. On a transient failure, one batch per scan can be split in two and retried once, with a shared fixed deadline for the two halves.
- Completed halves retain their independently validated statuses. Unverified symbols still undergo normal OHLC checks. A provider HTTP 429 is not retried and does not block Kraken.
- Regression checks cover a recreated 20-symbol timeout, a failed half, response limits and scan cancellation. Trade criteria and data freshness rules are unchanged.
