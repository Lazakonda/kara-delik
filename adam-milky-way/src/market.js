const intervals = { '5': '5m', '60': '1h', '240': '4h' };

export function validBar(bar) {
  return Array.isArray(bar) && bar.length === 5 && bar.every(Number.isFinite) && bar[0] > 0 && bar[0] <= 253402300799 &&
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
export const scenarioRuleVersion = 'adam-rules-1';
export const reviewHorizons = Object.freeze([6, 12, 24, 48]);

export function resolveReviewHorizon(value) {
  return reviewHorizons.includes(Number(value)) ? Number(value) : reviewHorizon;
}

export function reviewCosts(legacy = 0, spread = null, fee = null, slippage = null) {
  const bps = value => Math.max(0, Math.min(1000, Number.isFinite(Number(value)) ? Number(value) : 0));
  const split = [spread, fee, slippage].some(value => value != null && String(value).trim() !== '');
  const parts = split ? [bps(spread), bps(fee), bps(slippage)] : [0, 0, 0];
  return { split, spread: parts[0], fee: parts[1], slippage: parts[2], total: split ? parts.reduce((sum, x) => sum + x, 0) : bps(legacy) };
}

export function screenshotScenarios(points, marks) {
  if (points.length < 12 || marks.length !== 3) return null;
  const upper = marks[0][2];
  const lower = marks[2][2];
  const span = lower - upper;
  const coverage = points.at(-1)[0] - points[0][0];
  if (!(span > 0) || coverage < .28) return null;

  const sample = Math.max(3, Math.floor(points.length / 5));
  const typical = (subset) => subset.map((point) => point[1]).sort((a, b) => a - b)[Math.floor(subset.length / 2)];
  const early = typical(points.slice(0, sample));
  const recent = typical(points.slice(-sample));
  const drift = (early - recent) / span;
  const strongEvidence = points.length >= 20 && coverage >= .52;
  const bias = drift >= .45 ? 'up' : drift <= -.45 ? 'down' : 'wait';
  const pullback = span * .25;
  return {
    bias: strongEvidence ? bias : 'wait', strongEvidence, count: points.length,
    up: [upper, upper + pullback, upper - span * .5, upper - span],
    down: [lower, lower - pullback, lower + span * .5, lower + span],
  };
}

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
  const structure = { recent, high, low, atr, highShift, lowShift, mode };
  if (mode === 'range-up' || mode === 'range-down') {
    const side = mode === 'range-up' ? 1 : -1;
    const entry = (side > 0 ? high : low) + side * atr * .1;
    const stop = entry - side * atr;
    const target = entry + side * atr * 1.8;
    const distance = side * (entry - last);
    const rangeReady = recent.length === 24 && direction === 0 && high - low >= atr * 2 && atr > 0;
    return { ...structure, direction: side, entry, stop, target, distance,
      ratio: 1.8, rangeReady, setup: rangeReady && distance > 0 && distance <= atr * 3.5 };
  }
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
  return { ...structure, direction, entry, stop, target, distance, setup, ratio };
}

export function followScenario(plan, forward, horizon = 12, { conservativeGaps = false } = {}) {
  let triggerTime = null;
  const seen = forward.slice(0, horizon);
  for (const bar of seen) {
    const [time, open, high, low] = bar;
    const stop = plan.direction > 0 ? low <= plan.stop : high >= plan.stop;
    const target = plan.direction > 0 ? high >= plan.target : low <= plan.target;
    if (triggerTime === null) {
      const entrySide = plan.mode === 'pullback' ? -plan.direction : plan.direction;
      const touchesEntry = entrySide > 0 ? high >= plan.entry : low <= plan.entry;
      if (!touchesEntry) {
        if (stop) return { status: 'cancelled', triggerTime, outcomeTime: time };
        continue;
      }
      if (stop || target || entrySide * (open - plan.entry) > 0) return { status: 'ambiguous', triggerTime, outcomeTime: time };
      triggerTime = time;
      continue;
    }
    const openBeyondExit = plan.direction > 0 ? open < plan.stop || open > plan.target : open > plan.stop || open < plan.target;
    if ((stop && target) || (conservativeGaps && openBeyondExit)) return { status: 'ambiguous', triggerTime, outcomeTime: time };
    if (target) return { status: 'target', triggerTime, outcomeTime: time };
    if (stop) return { status: 'stop', triggerTime, outcomeTime: time };
  }
  const expired = seen.length >= horizon;
  return {
    status: expired ? (triggerTime === null ? 'expired' : 'unresolved') : (triggerTime === null ? 'waiting' : 'active'),
    triggerTime, outcomeTime: expired ? seen.at(-1)[0] : null,
  };
}

export function classifyScenario(plan, forward) {
  const { status } = followScenario(plan, forward, forward.length || 12, { conservativeGaps: true });
  if (status === 'unresolved' || status === 'active') return 'open';
  if (status === 'expired' || status === 'cancelled' || status === 'waiting') return 'untriggered';
  return status;
}

export function scenarioHistory(data, direction, mode, cadence, horizon, onOutcome) {
  if (!Array.isArray(data) || !onOutcome) return;
  const step = Number.isFinite(cadence) && cadence > 0 ? cadence : 0;
  // Gates missing candles using the selected cadence; longer windows are not
  // allowed to disguise a missing section in the middle of either period.
  const gaps = new Int32Array(data.length);
  for (let i = 1; step && i < data.length; i++) {
    const gap = data[i][0] - data[i - 1][0];
    gaps[i] = gaps[i - 1] + Number(gap !== step);
  }
  for (let end = 24; end + horizon <= data.length; end++) {
    if (step && gaps[end + horizon - 1] !== gaps[end - 24]) continue;
    const plan = scenarioFor(data.slice(end - 24, end), mode);
    if (!plan.setup || (direction && plan.direction !== direction)) continue;
    const result = classifyScenario(plan, data.slice(end, end + horizon));
    onOutcome(plan, result);
    end += horizon - 1;
  }
}

export function reviewScenarios(data, direction, mode = 'breakout', costBps = 0, cadence = 0, options = {}) {
  const horizon = resolveReviewHorizon(options.horizon);
  const candidateCost = Number(costBps);
  const allIn = Number.isFinite(candidateCost) ? Math.max(0, Math.min(3000, candidateCost)) : 0;
  const counts = { target: 0, stop: 0, open: 0, untriggered: 0, ambiguous: 0 };
  let total = 0;
  let netRiskUnits = 0;
  let peak = 0;
  let maxDrawdown = 0;
  scenarioHistory(data, direction, mode, cadence, horizon, (plan, outcome) => {
    counts[outcome]++;
    total++;
    if (outcome === 'target' || outcome === 'stop') {
      // All-in basis points are measured against absolute entry price.
      const cost = Math.abs(plan.entry) * allIn / 10000;
      netRiskUnits += (outcome === 'target' ? plan.ratio : -1) - cost / Math.abs(plan.entry - plan.stop);
      peak = Math.max(peak, netRiskUnits);
      maxDrawdown = Math.max(maxDrawdown, peak - netRiskUnits);
    }
  });
  const resolved = counts.target + counts.stop;
  const triggered = total - counts.untriggered;
  return { counts, total, resolved, triggered, horizon, candles: data.length,
    maximumWindows: Math.max(0, Math.floor((data.length - 24) / horizon)),
    meanNet: resolved ? netRiskUnits / resolved : null, maxDrawdown: resolved ? maxDrawdown : null };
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

export function validateScenarios(data, direction, mode, costBps, cadence, options = {}) {
  const split = Math.floor(data.length * 7 / 10);
  const older = data.slice(0, split);
  const newer = data.slice(split);
  const summarize = (period) => {
    const review = reviewScenarios(period, direction, mode, costBps, cadence, options);
    const judged = review.total - review.counts.untriggered;
    const hitRate = judged ? review.counts.target / judged : null;
    return { ...review, judged, hitRate, bounds: wilsonBounds(review.counts.target, judged),
      dates: period.length ? [period[0][0], period.at(-1)[0]] : [] };
  };
  // Predeclared chronological thirds of the later holdout. Each segment
  // evaluates the frozen rule independently and cannot read the next segment.
  const cuts = [0, Math.floor(newer.length / 3), Math.floor(newer.length * 2 / 3), newer.length];
  const laterSegments = cuts.slice(1).map((end, i) => summarize(newer.slice(cuts[i], end)));
  return { earlier: summarize(older), later: summarize(newer), laterSegments, splitIndex: split, ruleVersion: scenarioRuleVersion };
}

