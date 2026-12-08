# ADAM — Milky Way

Read-only market observatory. GitHub Pages serves a password-entry screen and an encrypted terminal document. The browser unlocks that document on this device and reloads to the entry screen when the terminal is locked. Source assets, public market data, and historical GitHub revisions have their own visibility.

BTC/USD, ETH/USD and SOL/USD use closed Kraken OHLC candles. Other listed instruments use biquote mid-price candles, including the two index CFDs. The selected lens determines the requested interval. CSV remains available. Dates may be ISO 8601 or Unix seconds, with a `time,open,high,low,close` header.

The forex and metals catalog groups the verified biquote pairs into majors, crosses, Turkish lira, other forex, and metals. The snapshot shows a batch of latest available quotes with timestamps. Ask about a chart accepts a listed symbol or a supported metal name and an optional 5-minute, 1-hour, or 4-hour interval. The summary uses the current model and closed candles.

The chart derives range, Fibonacci, FVG, candidate order block and rule-based example scenarios from the available candles. Screenshot inspection uses contiguous colored shapes to estimate structure. The crawler shows its candidate trace before drawing levels. Manual entry, stop, target and note lines can be added and undone. Files stay in the browser. Access uses a shared passphrase. Market views are read-only and scenario statistics come from historical samples.

Replay scrubs up to 720 loaded candles and recalculates the scenario from only the candles revealed at that point. The chart window controls how many revealed candles are drawn. Screenshot area selection runs the crawler on the chosen rectangle and overlays its results in the original image coordinates.

BOS/CHoCH uses close crossings of confirmed two-sided swings. SMT compares range expansion between two equal windows of up to 24 timestamp-matched candles. The journal saves individual scenarios, derived screenshot notes and outcomes in browser storage, and supports versioned JSON backup and restore.

The breakout and pullback models use the same direction rules but define different triggers. The pullback model sets a retracement level and caps the target at the recent extreme. It requires at least 1.5R of room. The review panel defaults to evaluating the next 12 candles after each non-overlapping setup for the selected model and direction. Ambiguous intrabar touches and gap-through entries remain separate. Percentages appear only with at least 20 historical cases. Price touches is a candle-derived distribution, with no order book or liquidation data.

Drag or use the chart navigation buttons to inspect older candles. Ctrl+wheel or the window selector changes chart zoom. Pan changes the viewport; replay changes the analysis date. Analysis overlays are hidden when the viewport no longer ends at that date.

The History panel can read an archive CSV for the selected symbol and interval (up to 20 MB or 160,000 rows). It accepts named OHLC columns or headerless Kraken OHLCVT. Choose first returns to a price band or similar ATR-normalized 24-candle structures, with optional matching UTC hour or calendar month. Results skip overlapping outcome windows and exclude the 24 reference candles. Each match shows the first ±1 ATR threshold touched and the following 12-candle chart. The rolling feed alone does not provide multi-year coverage. The combined archive is stored locally in IndexedDB when available.

The scenario review accepts either an all-in round-trip cost or a breakdown of spread, fees and slippage in basis points. It reports an estimated net average in units of initial risk for resolved targets and stops, excluding untriggered, ambiguous and open cases.

Chart presets keep layers grouped. The chart supports a full-width layout, drag or keyboard height resizing, and full-screen focus. Width and height are saved locally.

The chart header shows the candle source and the visible date span in UTC. The clean preset displays the candles and any scenario levels. Switch to Structure & liquidity to see the high, low and midpoint of the recent price band.

Screenshot scanning previews two conditional breaks of the visible price band. The selected direction draws a trigger, invalidation and two band-based projections. Wait mode shows the range landmarks. Calibrate with two labeled price ticks on a linear axis to convert levels between those ticks to approximate prices. Detection quality and visible direction are shown separately from historical win rates. A screenshot stays in the browser.

The screenshot analyzer attempts to read the right-hand price axis with Tesseract.js in a browser worker. It applies a linear estimate within the range supported by at least three consistent labels. Manual calibration is available when the axis is unclear or needs correcting.

Synchronized market charts show the selected symbol and its automatic peer or a second symbol selected from the catalog. They align candles by opening timestamp, share the time viewport and crosshair, and respect the main chart's replay cutoff. The shared cursor displays both closing values.

The screenshot overlay shows estimated candle bodies and connected wicks from the visible colors. A point marks color evidence with an unclear body. OCR remains a separate estimate of the screenshot's price axis.

Period comparison applies frozen rules separately to an earlier 70% and later 30% of closed candles. The report identifies sample size, unresolved and ambiguous cases, estimated costs, resolved-only mean return and drawdown in units of initial risk. This is not a forecast.

Track this scenario freezes the model's three levels in the local journal. Replay this setup returns to its exact source candle when available and shows waiting, triggered, target, stop, or ambiguous outcomes using at most the next 12 revealed candles. A missing data gap stops the assessment. The chart labels stay attached to the saved levels as new candles arrive. Optional automatic candle updates pause during replay, CSV use, historical panning, or when the tab is hidden.

Higher-timeframe context uses complete candle groups from the current data only (5m → 1h, 1h → 4h, 4h → 1d). Screenshot calibration maps two user-supplied price ticks on a linear scale and displays estimated prices only between those anchors.

Design references include TradingView's replay controls, Koyfin's cross-asset watchlists, CoinGlass's price levels, and Meng To's scan timing and depth-based parallax. The observatory background is an original astronomical illustration generated for ADAM. The separate [NASA galactic center observation](https://science.nasa.gov/asset/webb/galactic-center-chandra-hubble-spitzer/) is credited to NASA, ESA, SSC, CXC and STScI. Reduced-motion preferences keep the background stationary.

The chart offers candlestick and closing-price line views. Open, high, low, close, and the candle's percentage move appear above the plot and follow the crosshair. The display panel groups the analysis presets and chart sizing. The right axis shows the latest close within the visible window.

The chart toolbar includes the symbol finder and a Chart tools dialog for analysis, paired charts, backtests, files, lab, archive, and journal. The question panel can describe candle-body pressure, compare the loaded structure with its higher timeframe, or explain the selected setup's levels. Imports can combine several archive CSVs for the same symbol and interval, and the browser can restore the combined archive from IndexedDB. Screenshot OCR can recognize a listed ticker and supported timeframe from a readable chart header.

The bilingual chart lab links to the public [ICT Episode 6](https://www.youtube.com/watch?v=Bkt8B3kLATQ), [ICT OTE Primer](https://www.youtube.com/watch?v=Cg0-CFJOJvg), [TTrades SMT](https://www.youtube.com/watch?v=27S9gjgcSlI), and [Fx Matik Gann Fan](https://www.youtube.com/watch?v=XRcL5VWOgJo) and [Gann + Fibonacci](https://www.youtube.com/watch?v=RXsFZvu315k) lessons. These overlays are ADAM's educational implementations. The MSS checklist needs a sweep followed by a displacement-confirmed CHoCH, then checks for a corresponding gap. SMT remains contextual. Gann uses three price-per-candle rays from a confirmed swing, with an adjustable scale. The working New York windows are context only.

The compact chart header keeps search, timeframe, upload and tools visible. The analysis panel includes closed-candle EMA 9/21 scalp context, a 10:00–11:00 New York range for the 1h day lens, and EMA 20/50 plus the prior 20 bars for swing. Screenshot scenario generation checks body coverage, spacing and visible wicks. The rightmost candle is excluded from image structure readings.

The screenshot matching action checks sixteen consecutive calibrated image candle bodies against the matching local market buffer or CSV archive. Close, open, high, low, candle direction and cadence inform the comparison. Similar dates are reported as ambiguous. Screenshot data stays on-device.

Matched candles can be inspected against the image-derived closing prices on a shared price axis. Choose a candle to compare its timestamp, closing price and image estimate. The symbol and interval can be corrected without leaving the uploaded screenshot.

Chart CSVs and archive CSVs share OHLC and timeframe validation. Archive searches run in a background worker. Switching the selected market cancels the superseded data request. Screenshot candle extraction is isolated in its own module.

Archive imports merge by timestamp in a single storage transaction. The browser reports when newly imported data replaces differing OHLC values at an existing timestamp. A failed manual refresh retains the last valid chart snapshot.

Screenshot controls support green/red, blue/orange and monochrome geometry. Monochrome mode leaves candle direction unresolved and does not compare OHLC. Price-axis OCR checks the right edge then the left, or an explicit side. Selecting a candle area does not crop the OCR input; keep the price scale visible in the original screenshot. Use a linear price scale.

The market brief shows the active closed-candle setup beside the chart, with conditional values when supported. Screenshot results offer a direct action for crop selection, price calibration, or scenario review. Leaving or replacing an image cancels obsolete price-axis recognition.

The Energy catalogue includes WTI (USOIL) and Brent (UKOIL) from biquote. Copper remains XCU/USD in Metals. Search accepts petrol, oil, Brent, WTI, copper, and bakır.

MetaTrader mobile screenshots with a light-gray chart and black/green candles are recognized in Standard mode. The scanner preserves finer candle detail, detects the chart header, and reads the original right-hand price axis even after a candle-area crop. Close any circular menu before capturing; hidden candles or labels cannot be reconstructed. Readable screenshot shapes and prices remain approximate, and the history matcher still requires a supported interval.

The screenshot upload stays visible on touch devices. Above the chart, the screenshot reading card distinguishes the image's symbol, timeframe, candle traces, price scale, and history-match status. It suggests a next action when evidence is missing and never labels an image estimate as confirmed market data. Run its state checks with `node adam-milky-way/tests/scan-review.mjs` from the repository root.


See the [mobile, MetaTrader M1, backtest and journal guide](USER-GUIDE.md) for workflows and the release check.

Release 43 adds mobile image modes and safe plot clipping, archive review and same-source context, frozen research reports, and local workspace backup. See [USER-GUIDE.md](USER-GUIDE.md) and [RELEASE-CHECKLIST.md](RELEASE-CHECKLIST.md).
