const intervals = { '5': '5m', '60': '1h', '240': '4h' };

export function validBar(bar) {
  return bar.every(Number.isFinite) && bar[0] > 0 && bar[0] <= 253402300799 &&
    bar[2] >= Math.max(bar[1], bar[4]) && bar[3] <= Math.min(bar[1], bar[4]);
}

export async function fetchBars([name, kraken, , marketSymbol], interval, signal) {
  const symbol = marketSymbol || name.replace('/', '');
  const params = kraken ? new URLSearchParams({ pair: kraken, interval }) :
    new URLSearchParams({ interval: intervals[interval], limit: '720' });
  const endpoint = kraken ? 'https://api.kraken.com/0/public/OHLC' :
    'https://biquote.io/api/' + encodeURIComponent(symbol) + '/ohlc';
  const response = await fetch(endpoint + '?' + params, { signal });
  if (!response.ok) throw new Error('HTTP ' + response.status);
  const data = await response.json();
  const records = kraken ? Object.values(data.result || {}).find(Array.isArray) : data.bars;
  if (data.error?.length || !Array.isArray(records)) throw new Error('No candles');
  const closed = kraken ? records.slice(0, -1).map((row) => row.slice(0, 5).map(Number)) :
    records.filter((row) => row.isOpen !== true && Date.parse(row.openTime) + Number(interval) * 60000 <= Date.now())
      .map((row) => [Date.parse(row.openTime) / 1000, row.open, row.high, row.low, row.close]);
  const series = [...new Map(closed.filter(validBar).map((bar) => [bar[0], bar])).values()]
    .sort((first, second) => first[0] - second[0]).slice(-720);
  if (!series.length) throw new Error('No closed candles');
  return { series, source: kraken ? 'Kraken' : 'biquote' };
}

export function structureBreaks(data) {
  const swingWidth = 2;
  let high = null;
  let low = null;
  let direction = 0;
  const breaks = [];
  data.forEach((bar, index) => {
    const swingIndex = index - swingWidth;
    if (swingIndex < swingWidth) return;
    const candidate = data[swingIndex];
    const neighbors = data.slice(swingIndex - swingWidth, index + 1).filter((_, localIndex) => localIndex !== swingWidth);
    if (neighbors.every((neighbor) => candidate[2] > neighbor[2])) high = { price: candidate[2], index: swingIndex };
    if (neighbors.every((neighbor) => candidate[3] < neighbor[3])) low = { price: candidate[3], index: swingIndex };
    const close = bar[4];
    const previous = data[index - 1][4];
    const upward = high && previous <= high.price && close > high.price;
    const downward = low && previous >= low.price && close < low.price;
    if (!upward && !downward) return;
    const side = upward ? 1 : -1;
    const level = upward ? high : low;
    breaks.push({ ...level, end: index, side, kind: direction && direction !== side ? 'CHoCH' : 'BOS' });
    direction = side;
    if (upward) high = null;
    else low = null;
  });
  return breaks;
}

export function compareRanges(primary, secondary) {
  const comparison = new Map(secondary.map((bar) => [bar[0], bar]));
  const aligned = primary.slice(-36).filter((bar) => comparison.has(bar[0])).slice(-24);
  if (aligned.length < 16) return null;
  const halves = Math.floor(aligned.length / 2);
  function sweep(bars) {
    const older = bars.slice(0, halves);
    const recent = bars.slice(halves);
    return {
      high: Math.max(...recent.map((bar) => bar[2])) > Math.max(...older.map((bar) => bar[2])),
      low: Math.min(...recent.map((bar) => bar[3])) < Math.min(...older.map((bar) => bar[3])),
    };
  }
  const base = sweep(aligned);
  const peer = sweep(aligned.map((bar) => comparison.get(bar[0])));
  const recent = aligned.slice(halves);
  const highBar = recent.reduce((best, bar) => bar[2] > best[2] ? bar : best);
  const lowBar = recent.reduce((best, bar) => bar[3] < best[3] ? bar : best);
  return {
    high: base.high !== peer.high, low: base.low !== peer.low, count: aligned.length,
    highBar, lowBar,
  };
}

