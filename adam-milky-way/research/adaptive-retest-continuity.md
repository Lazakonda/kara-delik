# Adaptive retest continuity (v1.4.7)

The live selector previously recognized a closed pullback retest internally but selected only a confirmed setup or an untouched latest-bar trigger. If no setup was confirmed, it could silently reset the preview to an untouched anchor, or return nothing. The selector now prefers a valid observed retest to an untouched trigger within the existing anchor window. It does not extend that window or alter confirmed-candidate ranking, price levels, modeled costs, or stop/target rules. Confirmation still requires a separate closed candle.

Comparing stateless selectors on the same July–November 2026 Binance Spot 5-minute archive as the late-trigger study (10 bp round trip, 12-bar horizon, at most 340 prior closed candles) yielded 54 BTCUSDT and 87 ETHUSDT changed decision moments across 87,554 evaluated cutoffs. In every changed moment the new selector showed a retest awaiting confirmation. No confirmed selection changed in this comparison. Decision moments are not independent trades. Binance USDT is not a verification of Kraken USD, any other venue, or execution quality.

The deterministic fixture checks that a retest remains pending until a separate closed candle, costs and invalidation still suppress it, and Scan and Chart open the same anchor. No historical win rate or claim of trading performance is implied.
