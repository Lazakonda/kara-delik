import { validBar } from './market.js?v=45';

export const forwardCount = 12;
const lookback = 24;

export function parseCandleCsv(text, interval, { minimum = 1, coverage = .5 } = {}) {
  const step = Number(interval) * 60;
  if (!(step > 0)) throw new Error('interval');
  const latestClosed = Date.now() / 1000 - step;
  const lines = text.trim().split(/\r?\n/).filter((line) => line.trim());
  if (lines.length > 160001) throw new Error('size');
  const separator = lines[0]?.includes(';') ? ';' : ',';
  const first = lines[0]?.replace(/^\uFEFF/, '').split(separator).map((value) => value.trim().replace(/^"|"$/g, '').toLowerCase()) || [];
  const labels = ['time', 'timestamp', 'datetime', 'date', 'opentime'];
  const hasHeader = labels.includes(first[0]);
  const columns = hasHeader ? [0, ...['open', 'high', 'low', 'close'].map((name) => first.indexOf(name))] : [0, 1, 2, 3, 4];
  if (columns.includes(-1)) throw new Error('columns');
  const rows = lines.slice(Number(hasHeader)).map((line) => {
    const fields = line.split(separator).map((value) => value.trim().replace(/^"|"$/g, ''));
    const [time, ...prices] = columns.map((index) => fields[index]);
    if (!time || prices.some((value) => !value)) throw new Error('row');
    const explicitTime = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?$/.test(time) ? time.replace(' ', 'T') + 'Z' : time;
    let stamp = /^\d+$/.test(time) ? Number(time) : Date.parse(explicitTime) / 1000;
    if (stamp > 100000000000) stamp /= 1000;
    const bar = [stamp, ...prices.map(Number)];
    if (!validBar(bar) || stamp > latestClosed) throw new Error('row');
    return bar;
  }).sort((firstBar, secondBar) => firstBar[0] - secondBar[0]);
  if (rows.length < minimum) throw new Error('short');
  let onInterval = 0;
  for (let index = 1; index < rows.length; index++) {
    const difference = rows[index][0] - rows[index - 1][0];
    if (!difference) throw new Error('duplicate');
    if (difference === step) onInterval++;
    if (difference % step !== 0) throw new Error('interval');
  }
  if (onInterval < (rows.length - 1) * coverage) throw new Error('interval');
  return rows;
}

export function parseArchive(text, interval) {
  return parseCandleCsv(text, interval, { minimum: lookback + forwardCount, coverage: .75 });
}

function describe(data, end) {
  const first = end - lookback + 1;
  if (first < 0) return null;
  let atr = 0, high = -Infinity, low = Infinity;
  for (let index = first; index <= end; index++) {
    const [, , top, bottom] = data[index];
    high = Math.max(high, top);
    low = Math.min(low, bottom);
    if (index > first) {
      const previous = data[index - 1][4];
      atr += Math.max(top - bottom, Math.abs(top - previous), Math.abs(bottom - previous));
    }
  }
  atr /= lookback - 1;
  if (atr <= 0 || high <= low || data[end][4] <= 0) return null;
  const close = data[end][4];
  return {
    atr, close, location: (close - low) / (high - low),
    trend: (close - data[first][4]) / atr,
    impulse: (close - data[end - 6][4]) / atr,
    volatility: atr / close,
  };
}

export function readOutcome(bars, anchor, distance) {
  for (const bar of bars) {
    const upward = bar[2] >= anchor + distance;
    const downward = bar[3] <= anchor - distance;
    if (upward && downward) return 'ambiguous';
    if (upward) return 'up';
    if (downward) return 'down';
  }
  return 'open';
}

export function findHistory(data, reference, options) {
  const now = describe(reference, reference.length - 1);
  if (!now) return { count: 0, matches: [], coverage: [] };
  const cutoff = reference.at(-lookback)[0];
  const referenceDate = new Date(reference.at(-1)[0] * 1000);
  const band = now.atr * .3;
  const hits = [];
  const eligible = data.filter((bar) => bar[0] < cutoff);
  for (let end = lookback - 1; end + forwardCount < eligible.length; end++) {
    const [time, , high, low, close] = eligible[end];
    if (options.season !== 'any') {
      const date = new Date(time * 1000);
      if (options.season === 'month' && date.getUTCMonth() !== referenceDate.getUTCMonth()) continue;
      if (options.season === 'hour' && date.getUTCHours() !== referenceDate.getUTCHours()) continue;
    }
    const later = eligible.slice(end + 1, end + 1 + forwardCount);
    if (later.at(-1)[0] - time > options.interval * 60 * forwardCount * 3) continue;
    if (options.mode === 'zone') {
      const touch = (bar) => bar[3] <= options.price + band && bar[2] >= options.price - band;
      if (low > options.price + band || high < options.price - band || eligible.slice(end - 3, end).some(touch)) continue;
    }
    const profile = describe(eligible, end);
    if (!profile) continue;
    const distance = Math.abs(now.trend - profile.trend) * .26 + Math.abs(now.impulse - profile.impulse) * .32 +
      Math.abs(now.location - profile.location) * 2 + Math.abs(Math.log(now.volatility / profile.volatility)) * .6;
    if (options.mode === 'pattern' && distance > 1.65) continue;
    hits.push({ index: end, time, close, distance, outcome: readOutcome(later, close, profile.atr), change: (later.at(-1)[4] / close - 1) * 100 });
  }
  if (options.mode === 'pattern') hits.sort((first, second) => first.distance - second.distance || second.time - first.time);
  else hits.reverse();
  const selected = [];
  const occupied = new Set();
  for (const hit of hits) {
    if (occupied.has(hit.index)) continue;
    selected.push(hit);
    for (let index = hit.index - forwardCount; index <= hit.index + forwardCount; index++) occupied.add(index);
  }
  const counts = { up: 0, down: 0, open: 0, ambiguous: 0 };
  selected.forEach((hit) => counts[hit.outcome]++);
  return {
    count: selected.length, counts, coverage: [eligible[0]?.[0], eligible.at(-1)?.[0]],
    matches: selected.slice(0, 24).map((hit) => ({
      ...hit, window: eligible.slice(hit.index - lookback + 1, hit.index + forwardCount + 1),
    })),
  };
}

export function aggregateClosed(data, interval, target) {
  const step = interval * 60;
  const width = target * 60;
  if (!step || width % step !== 0 || width <= step) return [];
  const result = [];
  let group = [];
  let period;
  for (const bar of data) {
    const bucket = Math.floor(bar[0] / width) * width;
    if (bucket !== period) {
      group = [];
      period = bucket;
    }
    group.push(bar);
    if (group.length === width / step && group[0][0] === bucket && bar[0] === bucket + width - step) {
      result.push([bucket, group[0][1], Math.max(...group.map((entry) => entry[2])),
        Math.min(...group.map((entry) => entry[3])), bar[4]]);
    }
  }
  return result;
}

