# ADAM — Milky Way

Public, read-only market observatory. Serve this directory as static files, or publish it as a GitHub Pages subdirectory.

BTC/USD, ETH/USD and SOL/USD use closed Kraken OHLC candles. Other listed instruments use biquote mid-price candles, including the two index CFDs. The selected lens determines the requested interval. CSV remains available. Dates may be ISO 8601 or Unix seconds, with a `time,open,high,low,close` header.

The chart derives range, Fibonacci, FVG, candidate order block and rule-based example scenarios from the available candles. Screenshot inspection uses contiguous colored shapes to estimate structure. The crawler shows its candidate trace before drawing levels. Manual entry, stop, target and note lines can be added and undone. Files stay in the browser. There is no account login, broker integration, or calibrated trade probability.

Replay scrubs up to 720 loaded candles and recalculates the scenario from only the candles revealed at that point. The chart window controls how many revealed candles are drawn. Screenshot area selection runs the crawler on the chosen rectangle and overlays its results in the original image coordinates.

BOS/CHoCH uses close crossings of confirmed two-sided swings. SMT compares range expansion between two equal windows of up to 24 timestamp-matched candles. The journal saves the latest 50 snapshots and notes in browser storage and can export JSON.

The review panel runs the same entry model across revealed historical candles and evaluates the next 12 candles after each non-overlapping setup. Ambiguous intrabar touches and gap-through entries remain separate. Percentages appear only with at least 20 historical cases. Price touches is a candle-derived distribution, with no order book or liquidation data.

Design references: TradingView's chart replay and toggles, Koyfin's cross-asset watchlists, and CoinGlass's price-level visualization. The atlas uses the [infrared and X-ray galactic center composite](https://science.nasa.gov/asset/webb/galactic-center-chandra-hubble-spitzer/), credited to NASA, ESA, SSC, CXC and STScI.

