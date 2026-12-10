# ADAM: Windows MT5 read-only candle bridge

Publishes one bounded batch of **closed** candles from a Windows MetaTrader 5 terminal to a trusted ADAM HTTPS relay. The Python script does not log in, collect account/profile/position data, call trade/order APIs, read files from the terminal, or expose credentials in response logs. It selects only the exact requested Market Watch symbol (this can make the symbol visible in MT5).

## Before running on Windows

1. Open the intended MT5 desktop terminal, signed in locally as usual. If multiple terminals are installed, make sure automatic library discovery will find the intended one. No login, password or account number belongs in the bridge.
2. Use a supported Windows Python installation with the official MetaTrader5 package. If not already present, install in a virtual environment from PyPI: `python -m pip install MetaTrader5`. See [MetaQuotes Python integration](https://www.mql5.com/en/docs/python_metatrader5) and [initialize](https://www.mql5.com/en/docs/python_metatrader5/mt5initialize_py).
3. Set the origin to your actual private HTTPS relay. Obtain a separate, scoped bearer from the relay owner. Do not use your broker password or API token, commit the relay bearer to Git, place it in Pages/browser storage, or paste it in chat.

Example PowerShell from the bridge directory (only replace the example host and ticker once verified):

```powershell
$env:ADAM_FEED_BASE = 'https://my-trusted-relay.example'
$secure = Read-Host 'Dedicated relay bearer' -AsSecureString
$env:ADAM_FEED_TOKEN = [System.Net.NetworkCredential]::new('', $secure).Password
try {
    python .\mt5_bridge.py --symbol XAU/USD --broker-symbol XAUUSDm --interval 60 --count 200
} finally {
    Remove-Item Env:\ADAM_FEED_TOKEN -ErrorAction SilentlyContinue
    Remove-Variable secure -ErrorAction SilentlyContinue
}
```

For a separately confirmed OTC copper ticker under the XCUUSD symbol family, pass `--symbol XCU/USD --broker-symbol XCUUSD` (or its exact terminal suffix). The bridge never guesses suffixes, aliases a quote to `COPPERUSDT`, uses a public fallback, or converts units. If that broker does not list an XCUUSD-family symbol, no copper batch is sent. `--interval` accepts 5 (M5), 60 (H1), and 240 (H4). No M1.

By default one batch is published. Add `--repeat 30` to poll for changed closed candles while Windows and MT5 are open. Press Ctrl+C to stop. This is not broker-parity verification or a tick stream. The terminal can return older cached data when the instrument is not updating; judge freshness by each candle timestamp. [MetaQuotes documents](https://www.mql5.com/en/docs/python_metatrader5/mt5copyratesfrom_py) UTC open times. The [position-based API](https://www.mql5.com/en/docs/python_metatrader5/mt5copyratesfrompos_py) labels position zero current, so it is always dropped, even during a quiet/closed session; no clock shift, resampling, or gap fill is applied. The relay receives only `{symbol,interval,brokerSymbol,series}`, where series entries are `[utcOpenSeconds,open,high,low,close]` in ascending order. There are at most 300 entries. The receiver can store and disclose the transmitted market data according to its own rules; use only a relay you control or trust. No redirect is followed and response bodies are never printed.

Tests run without Windows, MT5, real credentials, or a network request: `python -m unittest -v`.
