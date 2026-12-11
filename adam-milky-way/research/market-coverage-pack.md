# Adaptive market coverage audit

Snapshot checked 2026-12-11 19:34 UTC against the public biquote series requested by the application, independently of page rendering. Requested limit: 720. Valid closed bars returned by each endpoint: 288 on M5, 168 on H1, 180 on H4. These are observed counts, not a promised provider limit.

| Series | Last 24 closed hourly slots | Complete exact H4 overlaps | Partial H4 overlaps | H4 slots absent | Missing H4 input slots for the 24-day context |
| --- | ---: | ---: | ---: | ---: | ---: |
| EURUSD | 24 | 24 | 0 | 0 | 34 |
| XAUUSD | 23 | 20 | 4 | 0 | 35 |
| XCUUSD (OTC, not COPPERUSDT) | 18 | 12 | 8 | 4 | 56 |

EUR/USD M5 already had enough compatible H1 context to classify the range, and EUR/USD H1 already had a full 96-hour input window. Gold's native H4 endpoint could verify the broader context for an H1 view when the most recent 24 H1 candles are consecutive. At this snapshot that separate lower-chart gate still failed for gold, and the H4 receipt did not pass for copper. The supplement never creates a missing H1 candle. OTC copper's last M5 close at the time, 18:50 UTC, was roughly 44 minutes old. This is not evidence the market was closed.

Native D1 was **not** added: expected UTC days and daily versus intraday OHLC were not uniformly compatible; no weekend or scheduled-session inference was verified. The gap is not repaired by borrowing another venue, merging different instruments, or rounding disparate OHLC values. Nothing here verifies Exness pricing or indicates a suitable trade.

Verification: count exact UTC opens at each required cadence after excluding open/future records; aggregate all available members of each complete higher bucket for exact OHLC comparison; require at least 18 complete matching buckets and reject any conflicting partial overlap. See `tests/native-four-hour-pack.mjs` for deterministic success, feed mismatch, contradictory OHLC, insufficient overlap, open-candle exclusion and Chart/Scan parity.
