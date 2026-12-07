# ADAM — Milky Way

Public, read-only market observatory. Serve this directory as static files, or publish it as a GitHub Pages subdirectory.

BTC/USD, ETH/USD and SOL/USD use closed Kraken OHLC candles. The selected lens determines the requested interval. Other instruments link to an external chart and accept local CSV input. CSV dates may be ISO 8601 or Unix seconds, with a `time,open,high,low,close` header.

The chart derives range, Fibonacci, FVG, candidate order block and rule-based example scenarios from the available candles. Screenshot inspection estimates structure using colored pixels and accepts manual lines. Files stay in the browser. There is no account login, broker integration, or calibrated trade probability.

