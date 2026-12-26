import { structureBreaks } from './market.js?v=99896';

export function confirmedSwings(bars) {
  const points = [];
  for (let index = 2; index + 2 < bars.length; index++) {
    const others = [bars[index - 2], bars[index - 1], bars[index + 1], bars[index + 2]];
    if (others.every((bar) => bar[2] < bars[index][2])) points.push({ index, confirmed: index + 2, side: 1, price: bars[index][2] });
    if (others.every((bar) => bar[3] > bars[index][3])) points.push({ index, confirmed: index + 2, side: -1, price: bars[index][3] });
  }
  return points;
}

export function impulseAt(bars, index, side) {
  const first = Math.max(1, index - 14);
  if (index - first < 5) return false;
  let range = 0;
  for (let offset = first; offset < index; offset++) {
    const bar = bars[offset];
    const previous = bars[offset - 1][4];
    range += Math.max(bar[2] - bar[3], Math.abs(bar[2] - previous), Math.abs(bar[3] - previous));
  }
  const [, open, high, low, close] = bars[index];
  const body = side * (close - open);
  const fromExtreme = side > 0 ? high - close : close - low;
  return body > 1.2 * range / (index - first) && fromExtreme <= (high - low) * .28;
}

export function findSweeps(bars, points = confirmedSwings(bars)) {
  const active = new Map();
  const sweeps = [];
  let cursor = 0;
  bars.forEach((bar, index) => {
    while (cursor < points.length && points[cursor].confirmed <= index) {
      const point = points[cursor++];
      active.set(point.side, point);
    }
    for (const [side, point] of active) {
      const extreme = side > 0 ? bar[2] : bar[3];
      if (side * (extreme - point.price) <= 0) continue;
      if (side * (bar[4] - point.price) < 0 && side * (bars[index - 1][4] - point.price) <= 0) {
        sweeps.push({ index, origin: point.index, level: point.price, extreme, side: -side });
      }
      active.delete(side);
    }
  });
  return sweeps;
}

export function gapsWithLifecycle(bars, start) {
  const result = [];
  for (let index = Math.max(2, start); index < bars.length; index++) {
    const first = bars[index - 2];
    const third = bars[index];
    const side = third[3] > first[2] ? 1 : first[3] > third[2] ? -1 : 0;
    if (!side) continue;
    const high = side > 0 ? third[3] : first[3];
    const low = side > 0 ? first[2] : third[2];
    let state = 'fresh';
    let end = bars.length - 1;
    for (let offset = index + 1; offset < bars.length; offset++) {
      const [, , top, bottom, close] = bars[offset];
      if (side > 0 ? close < low : close > high) {
        state = 'invalidated';
        end = offset;
        break;
      }
      if (side > 0 ? bottom <= low : top >= high) state = 'filled';
      else if (state === 'fresh' && (side > 0 ? bottom <= high : top >= low)) state = 'touched';
    }
    result.push({ index, end, high, low, side, state, middle: (high + low) / 2 });
  }
  return result;
}

const nyClock = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: '2-digit', hourCycle: 'h23' });
const nyDate = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/New_York', year: 'numeric', month: '2-digit', day: '2-digit' });
export function nyWindow(seconds) {
  const hour = Number(nyClock.format(new Date(seconds * 1000)));
  if (hour >= 2 && hour < 5) return 'london';
  if (hour >= 8 && hour < 11) return 'newYork';
  return 'outside';
}

export function previousNyRange(data) {
  const dateOf = (bar) => nyDate.format(new Date(bar[0] * 1000));
  const current = dateOf(data.at(-1));
  let date = '';
  let first = 0;
  let high = -Infinity;
  let low = Infinity;
  for (let index = data.length - 1; index >= 0; index--) {
    const bar = data[index];
    const key = dateOf(bar);
    if (key === current) continue;
    if (date && key !== date) return { first, high, low, date };
    date = key;
    first = index;
    high = Math.max(high, bar[2]);
    low = Math.min(low, bar[3]);
  }
  return null;
}

export function educationFor(data) {
  if (data.length < 15) return null;
  const bars = data.slice(-105);
  const offset = data.length - bars.length;
  const points = confirmedSwings(bars);
  const sweep = findSweeps(bars, points).at(-1);
  const recentSweep = sweep && bars.length - 1 - sweep.index <= 18 ? sweep : null;
  const shift = recentSweep && structureBreaks(bars).find((event) => event.kind === 'CHoCH' && event.end > recentSweep.index &&
    event.end - recentSweep.index <= 10 && event.side === recentSweep.side && impulseAt(bars, event.end, event.side));
  const gaps = gapsWithLifecycle(bars, bars.length - 30);
  const gap = shift && gaps.find((record) => record.side === shift.side && record.index >= shift.end && record.index - shift.end <= 3);
  const last = points.at(-1);
  const opposite = last && points.findLast((point) => point.side !== last.side && point.index < last.index);
  const span = last && opposite ? last.side * (last.price - opposite.price) : 0;
  const ote = span > 0 ? {
    start: last.index + offset, side: last.side,
    values: [.62, .705, .79].map((ratio) => last.price - last.side * span * ratio),
  } : null;
  return {
    offset, sweep: recentSweep, shift, gap, lastGap: gaps.at(-1),
    anchor: last ? { ...last, index: last.index + offset } : null, ote,
    session: nyWindow(bars.at(-1)[0]), day: previousNyRange(data.slice(-720)),
  };
}


