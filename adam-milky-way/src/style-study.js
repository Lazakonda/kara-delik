const newYork = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'America/New_York', dateStyle: 'short', timeStyle: 'short', hourCycle: 'h23',
});

function ema(data, periods) {
  const seed = data.slice(0, periods).reduce((sum, candle) => sum + candle[4], 0) / periods;
  const weight = 2 / (periods + 1);
  return data.slice(periods).reduce((value, candle) => value + (candle[4] - value) * weight, seed);
}

export function readTradingStyle(data, minutes) {
  const last = data.at(-1);
  if (!last) return null;
  if (minutes === 60) {
    const at = candle => newYork.format(candle[0] * 1000).match(/^(.*?)[,\s]+(\d{2}:\d{2})$/)?.slice(1) ?? [];
    const [day, hour] = at(last);
    if (!hour || hour < '10:00' || hour >= '16:00') return { kind: 'session' };
    const opening = data.slice(-8).find(candle => {
      const [date, time] = at(candle);
      return date === day && time === '10:00';
    });
    if (!opening) return { kind: 'missing' };
    const range = [opening[3], opening[2]];
    const bias = last[4] > range[1] ? 'up' : last[4] < range[0] ? 'down' : 'wait';
    return { kind: 'day', range, bias };
  }

  const swing = minutes === 240;
  const [fast, slow] = swing ? [20, 50] : [9, 21];
  if (data.length < slow + 1) return { kind: 'short', required: slow + 1 };
  const sample = data.slice(-slow * 3);
  const averages = [ema(sample, fast), ema(sample, slow)];
  const close = last[4];
  const bias = close > averages[0] && averages[0] > averages[1] ? 'up' :
    close < averages[0] && averages[0] < averages[1] ? 'down' : 'wait';
  if (swing) {
    const prior = data.slice(-21, -1);
    const range = [Math.min(...prior.map(candle => candle[3])), Math.max(...prior.map(candle => candle[2]))];
    return { kind: 'swing', bias, averages, range };
  }
  const typical = data.slice(-15, -1);
  const meanRange = typical.reduce((sum, candle) => sum + candle[2] - candle[3], 0) / typical.length;
  return { kind: 'scalp', bias, averages, extended: Math.abs(close - averages[0]) > meanRange };
}
