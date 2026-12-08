# XAUUSD M1 workshop sample

The sample contains dataset rows 0–1199 from [ta4500/xauusd](https://huggingface.co/datasets/ta4500/xauusd), available under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The column names were normalized for ADAM's CSV parser. OHLC, timestamps and tick volume were kept as supplied.

The source card gives no time zone. The parser treats the recorded clock times as nominal UTC without shifting them. The sample is intended for replay and testing the workshop workflow. It carries no spread column and does not enter the chart or broker archive.

The tick sample contains dataset rows 0–99 from [CarlosSilva1/xauusd-ticks](https://huggingface.co/datasets/CarlosSilva1/xauusd-ticks) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0). The rows are repackaged as JSON and used to calculate bid/ask spreads for this small excerpt.
