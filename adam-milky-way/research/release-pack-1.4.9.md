# 1.4.9 · Consistency and recovery
- Adaptive scan and chart use the same confirmed-entry deadline. Scan disables stale watch actions and distinguishes a changed analysis mode/window, costs and lack of a setup.
- Historical evidence stores snapshot order by closed-candle watermark and request start. Unversioned chart slices do not replace cached evidence. Older local storage is read until the first new write; it is not destroyed.
- Adaptive follow history preserves a model-only target/stop touch found on a closed, contiguous candle with unambiguous exit ordering and sufficient initial room after costs. A touch is not an executed trade. No inferred result after expiry, no automated order.
- Comparison redraws revised interior OHLC and reports gaps in shared candles; the last replay candle remains in replay until explicit return to latest.
- Main chart explains transport/provider failures, archive restore previews additions and conflicts, and the workspace can carry the user's locally stored simulation settings. Historical provider cache and private images are not exported.
- No production-password test, real-device Android validation, broker parity, proven trading edge, account/payment feature, or background alert. Historical validation of provider candles still depends on the provider.
