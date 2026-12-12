# Milky Way 1.4.24

- Scan results and result filters survive opening the chart and returning to the scanner in the same tab. Closing an active scan aborts its requests; completed rows are kept and unfinished markets can be continued.
- A separate, counted action updates only evaluated results whose candle window ended. Fresh results, provider-verified market closures, and scopes invalidated by cost or mode changes are not re-requested by this action.
- The scanner rechecks the original freshness and confirmation deadlines when opened. An expired row never supplies Entry, TP or SL while it waits for new data. No strategy or risk rules changed.
