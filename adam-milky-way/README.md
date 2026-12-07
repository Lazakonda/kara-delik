# ADAM — Milky Way

Public, read-only market observatory. Serve this directory as static files, or publish it as a GitHub Pages subdirectory.

BTC/USD, ETH/USD and SOL/USD use closed Kraken OHLC candles. The selected lens determines the requested interval. Other instruments link to an external chart and accept local CSV input. CSV dates may be ISO 8601 or Unix seconds, with a `time,open,high,low,close` header.

The chart derives range, Fibonacci, FVG, candidate order block and rule-based example scenarios from the available candles. Screenshot inspection uses contiguous colored shapes to estimate structure. The crawler shows its candidate trace before drawing levels. Manual entry, stop, target and note lines can be added and undone. Files stay in the browser. There is no account login, broker integration, or calibrated trade probability.

Replay scrubs up to 720 loaded candles and recalculates the scenario from only the candles revealed at that point. The chart window controls how many revealed candles are drawn. Screenshot area selection runs the crawler on the chosen rectangle and overlays its results in the original image coordinates.

