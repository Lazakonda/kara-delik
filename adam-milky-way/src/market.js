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

export const reviewHorizon = 12;

export function scenarioFor(data, mode = 'breakout') {
  const recent = data.slice(-24);
  if (recent.length < 12) return null;
  const highOf = (bars) => Math.max(...bars.map((bar) => bar[2]));
  const lowOf = (bars) => Math.min(...bars.map((bar) => bar[3]));
  const high = highOf(recent);
  const low = lowOf(recent);
  const last = recent.at(-1)[4];
  const atr = recent.slice(1).reduce((total, bar, index) => {
    const previous = recent[index][4];
    return total + Math.max(bar[2] - bar[3], Math.abs(bar[2] - previous), Math.abs(bar[3] - previous));
  }, 0) / (recent.length - 1);
  const split = Math.floor(recent.length / 2);
  const older = recent.slice(0, split);
  const newer = recent.slice(split);
  const highShift = highOf(newer) - highOf(older);
  const lowShift = lowOf(newer) - lowOf(older);
  const rangeThreshold = atr * .25;
  const direction = highShift > rangeThreshold && lowShift > rangeThreshold ? 1 :
    highShift < -rangeThreshold && lowShift < -rangeThreshold ? -1 : 0;
  const pullback = mode === 'pullback';
  const span = high - low;
  const entry = pullback ? (high + low) / 2 + direction * span * .08 :
    direction > 0 ? high - atr * .65 : low + atr * .65;
  const risk = atr * (pullback ? .9 : 1.2);
  const room = direction * ((direction > 0 ? high : low) - entry);
  const reward = pullback ? Math.min(risk * 2, room) : risk * 2;
  const stop = entry - direction * risk;
  const target = entry + direction * reward;
  const ratio = risk > 0 ? reward / risk : 0;
  const distance = direction * (entry - last) * (pullback ? -1 : 1);
  const maxDistance = atr * (pullback ? 2.8 : 1.2);
  const setup = direction !== 0 && atr > 0 && distance >= 0 && distance < maxDistance && ratio >= 1.5;
  return { recent, high, low, atr, highShift, lowShift, direction, entry, stop, target, distance, setup, mode, ratio };
}

export function classifyScenario(plan, forward) {
  let triggered = false;
  for (const bar of forward) {
    const [, open, high, low] = bar;
    const stop = plan.direction > 0 ? low <= plan.stop : high >= plan.stop;
    const target = plan.direction > 0 ? high >= plan.target : low <= plan.target;
    if (!triggered) {
      const entrySide = plan.mode === 'pullback' ? -plan.direction : plan.direction;
      const touchesEntry = entrySide > 0 ? high >= plan.entry : low <= plan.entry;
      if (!touchesEntry) {
        if (stop) return 'untriggered';
        continue;
      }
      if (stop || target || entrySide * (open - plan.entry) > 0) return 'ambiguous';
      triggered = true;
      continue;
    }
    if (stop && target) return 'ambiguous';
    if (target) return 'target';
    if (stop) return 'stop';
  }
  return triggered ? 'open' : 'untriggered';
}

export function reviewScenarios(data, direction, mode = 'breakout', costBps = 0, cadence = 0) {
  const counts = { target: 0, stop: 0, open: 0, untriggered: 0, ambiguous: 0 };
  let total = 0;
  let netRiskUnits = 0;
  for (let end = 24; end + reviewHorizon <= data.length; end++) {
    if (cadence > 0 && (data[end - 1][0] - data[end - 24][0] > cadence * 48 ||
        data[end + reviewHorizon - 1][0] - data[end - 1][0] > cadence * reviewHorizon * 2)) continue;
    const plan = scenarioFor(data.slice(end - 24, end), mode);
    if (!plan.setup || (direction && plan.direction !== direction)) continue;
    const result = classifyScenario(plan, data.slice(end, end + reviewHorizon));
    counts[result]++;
    total++;
    if (result === 'target' || result === 'stop') {
      const cost = plan.entry * costBps / 10000;
      netRiskUnits += (result === 'target' ? plan.ratio : -1) - cost / Math.abs(plan.entry - plan.stop);
    }
    end += reviewHorizon - 1;
  }
  const resolved = counts.target + counts.stop;
  return { counts, total, resolved, meanNet: resolved ? netRiskUnits / resolved : null };
}

function wilsonBounds(successes, size) {
  if (!size) return null;
  const rate = successes / size;
  const critical = 1.959963984540054;
  const variance = critical ** 2;
  const denominator = 1 + variance / size;
  const center = rate + variance / (2 * size);
  const margin = critical * Math.sqrt(rate * (1 - rate) / size + variance / (4 * size ** 2));
  return [Math.max(0, (center - margin) / denominator), Math.min(1, (center + margin) / denominator)];
}

export function validateScenarios(data, direction, mode, costBps, cadence) {
  const split = Math.floor(data.length * .7);
  const older = data.slice(0, split);
  const newer = data.slice(split);
  const summarize = (period) => {
    const review = reviewScenarios(period, direction, mode, costBps, cadence);
    const judged = review.total - review.counts.untriggered;
    const hitRate = judged ? review.counts.target / judged : null;
    return { ...review, judged, hitRate, bounds: wilsonBounds(review.counts.target, judged),
      dates: period.length ? [period[0][0], period.at(-1)[0]] : [] };
  };
  return { earlier: summarize(older), later: summarize(newer) };
}

