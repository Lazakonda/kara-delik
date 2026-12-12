# ADAM Milky Way 1.4.18
- Scalp, Day Trade and Swing share a scan-only, on-demand market-session check using Biquote's documented batched latest quote endpoint. A validated per-symbol closure is shown separately; no candle request is made for that row.
- Missing, stale, mismatched or unavailable session metadata cannot manufacture a closure. Normal candle checks continue, while HTTP 429 respects existing per-source pause behavior. Kraken is unaffected.
- Closure cards label the provider's last quote timestamp separately from any candle close. Data freshness, consecutive history and setup eligibility rules are unchanged.
- Verification includes request batching, identity, snapshot expiration, cancellation, provider-limit isolation and browser coverage for closed versus stale results.
