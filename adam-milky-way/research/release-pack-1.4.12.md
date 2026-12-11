# 1.4.12 · Full-catalog scenario scan

Selecting Scalp (5 min), Day Trade (1 h), or Swing (4 h) launches one pass over the entire chart catalog, rather than requiring a separate button for every batch. The open chart and favorites get priority. Results stream in paced pairs. An individual data failure is shown, not turned into a scenario. A provider limit or lost connection explicitly leaves a remaining queue; the user can resume without discarding completed results.

The default view ranks up to ten distinct currently confirmed scenario references. Historical support ranks ahead of technical-only results, then larger after-cost reward-to-risk, with a deterministic tie-break. Direction-only ideas, pending triggers, expired windows and exit-management-only levels do not enter the top ten. The full results remain available with reason filters. The ranking is a comparison of current technical criteria, not a probability estimate, guaranteed trade, or advice to enter.

Regression tests cover all three timeframes with more than 24 symbols, a better candidate appearing late, no padding or duplicates, expiry and source interruption. Chromium uses a local synthetic catalog, not live broker credentials or fills.
