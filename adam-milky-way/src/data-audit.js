export const contextIntervals = [240, 60, 1];

export const sameBar = (a, b) => Boolean(a && b && a.length === b.length && a.every((value, i) => value === b[i]));
export const sameSeries = (a = [], b = []) => a.length === b.length && a.every((bar, i) => sameBar(bar, b[i]));

export function planArchiveImport(previous, files, minutes, limit = 160000) {
  const step = Number(minutes) * 60;
  if (!Number.isSafeInteger(step) || step <= 0) throw new Error('interval');
  let phase = null;
  function validate(bar) {
    if (!Array.isArray(bar) || bar.length !== 5 || ![0, 1, 2, 3, 4].every(i => Number.isFinite(bar[i])) ||
        !Number.isSafeInteger(bar[0]) || bar[0] <= 0 || bar[0] > 253402300799 ||
        bar[2] < Math.max(bar[1], bar[4]) || bar[3] > Math.min(bar[1], bar[4])) throw new Error('row');
    const first = bar[0] % step;
    if (phase !== null && phase !== first) throw new Error('interval-grid');
    phase = first;
  }
  for (const bar of previous) validate(bar);
  const added = new Map();
  const conflicts = new Set();
  let duplicates = 0;
  let batchConflicts = 0;
  let openRows = 0;
  let rows = 0;
  for (const file of files) {
    duplicates += file.quality?.duplicate ?? 0;
    openRows += file.quality?.openRows ?? 0;
    for (const bar of file.series) {
      validate(bar);
      rows++;
      const prior = added.get(bar[0]);
      if (sameBar(prior, bar)) {
        duplicates++;
        continue;
      }
      if (prior) { batchConflicts++; conflicts.add(bar[0]); }
      added.set(bar[0], bar);
    }
  }
  if (!added.size) throw new Error('short');
  const incoming = [...added.values()].sort((a, b) => a[0] - b[0]);
  const result = new Map(previous.map(bar => [bar[0], bar]));
  let newBars = 0, unchanged = 0, changed = 0;
  for (const bar of incoming) {
    const old = result.get(bar[0]);
    if (!old) newBars++;
    else if (sameBar(old, bar)) unchanged++;
    else { changed++; conflicts.add(bar[0]); }
    result.set(bar[0], bar);
  }
  if (result.size > limit) throw new Error('size');
  const series = [...result.values()].sort((a, b) => a[0] - b[0]);
  let gaps = 0, missing = 0;
  for (let i = 1; i < incoming.length; i++) {
    const delta = incoming[i][0] - incoming[i - 1][0];
    if (delta > step) { gaps++; missing += Math.max(0, Math.ceil(delta / step) - 1); }
  }
  const extent = values => [values[0]?.[0] ?? null, values.at(-1)?.[0] ?? null];
  return {
    series, extent: extent(series), incomingExtent: extent(incoming), rows, newBars, unchanged,
    changed, duplicates, batchConflicts, conflicts: [...conflicts].sort((a, b) => a - b).slice(0, 8), openRows, gaps, missing,
  };
}

export function ageState({ source, interval, lastOpen, now, replay, panned, refreshFailed }) {
  if (!Number.isFinite(lastOpen) || !(interval > 0)) return { kind: 'missing', closedAt: null, age: null };
  const closedAt = lastOpen + interval * 60;
  const age = Math.max(0, now - closedAt);
  const stale = source !== 'CSV' && (refreshFailed || age > Math.max(1200, interval * 120));
  const kind = replay ? 'replay' : panned ? 'history' : source === 'CSV' ? 'archive' : stale ? 'stale' : 'live';
  return { kind, closedAt, age, stale };
}

/** Read only data already closed at the same UTC cutoff. The caller supplies one verified source scope. */
export function alignClosedContext(series, cutoff, intervals = contextIntervals) {
  return intervals.map(minutes => {
    const data = series.get(minutes);
    let bar = null;
    for (let low = 0, high = (data?.length ?? 0) - 1; low <= high;) {
      const mid = (low + high) >> 1;
      const candidate = data[mid];
      if (candidate[0] + minutes * 60 <= cutoff) {
        bar = candidate;
        low = mid + 1;
      } else high = mid - 1;
    }
    if (!bar) return { minutes, kind: 'missing' };
    const closedAt = bar[0] + minutes * 60;
    const delay = cutoff - closedAt;
    return { minutes, kind: delay >= minutes * 60 ? 'gap' : 'aligned', openedAt: bar[0], closedAt, delay, close: bar[4] };
  });
}
