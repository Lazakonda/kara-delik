const windowLength = 16;

function median(values) {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

export function readImageSequence(candles, priceAt) {
  const bodies = candles.filter(Boolean);
  if (bodies.length < windowLength + 1) return [];
  const centers = bodies.map(candle => (candle.left + candle.right) / 2);
  const step = median(centers.slice(1).map((x, i) => x - centers[i]));
  if (!(step > 0)) return [];
  let run = [];
  let latest = [];
  // The last candle can still be forming.
  for (let i = 0; i < bodies.length - 1; i++) {
    const { bodyTop, bodyBottom, upper, lower, up } = bodies[i];
    const body = [priceAt(up ? bodyBottom : bodyTop), priceAt(upper),
      priceAt(lower), priceAt(up ? bodyTop : bodyBottom)];
    const gap = centers[i] - centers[i - 1];
    if (gap < step * .55 || gap > step * 1.45) run = [];
    if (up === null || !body.every(Number.isFinite)) {
      run = [];
      continue;
    }
    run.push(body);
    if (run.length >= windowLength) latest = run.slice(-windowLength);
  }
  return latest;
}

export function matchImageSequence(observed, feeds, seconds) {
  if (observed.length !== windowLength || !(seconds > 0)) return { state: 'insufficient' };
  const unit = median(observed.map(([, high, low]) => high - low));
  if (!(unit > 0)) return { state: 'insufficient' };
  const tolerance = unit * .62;
  const byTime = new Map();
  let checked = 0;
  let eligible = false;

  for (const { label, candles } of feeds) {
    if (candles.length >= windowLength) eligible = true;
    for (let start = 0; start <= candles.length - windowLength; start++) {
      const end = candles[start + windowLength - 1];
      const first = candles[start];
      if (end[0] - first[0] !== seconds * (windowLength - 1)) continue;
      checked++;
      if (Math.abs(first[4] - observed[0][3]) > tolerance ||
          Math.abs(end[4] - observed.at(-1)[3]) > tolerance) continue;
      let total = 0;
      let agreement = 0;
      let complete = true;
      for (let j = 0; j < windowLength; j++) {
        const bar = candles[start + j];
        if (bar[0] !== first[0] + j * seconds ||
            Math.abs(bar[4] - observed[j][3]) > tolerance) {
          complete = false;
          break;
        }
        if (Math.sign(bar[4] - bar[1]) === Math.sign(observed[j][3] - observed[j][0])) agreement++;
        for (let price = 0; price < 4; price++) total += Math.abs(bar[price + 1] - observed[j][price]);
      }
      const error = total / (windowLength * 4) / unit;
      if (!complete || agreement < windowLength - 2 || error > .28) continue;
      const match = { start: first[0], end: end[0], label, agreement, error, candles, startIndex: start, count: windowLength };
      if ((byTime.get(first[0])?.error ?? Infinity) > error) byTime.set(first[0], match);
    }
  }

  const ranked = [...byTime.values()].sort((a, b) => a.error - b.error || a.start - b.start);
  const search = { checked, matches: ranked.length };
  const candidates = ranked.slice(0, 4).map(({ start, end, label, agreement, count, error }) =>
    ({ start, end, label, agreement, count, error }));
  if (!eligible) return { state: 'no-data', search, candidates };
  const [best, second] = ranked;
  if (!best) return { state: 'none', search, candidates };
  if (second && second.error - best.error < .08) return { state: 'ambiguous', search, candidates };
  const { candles, startIndex, ...details } = best;
  return { state: 'match', ...details, search, candidates, candles: candles.slice(startIndex, startIndex + windowLength) };
}


/** Prefer the declared archive source without treating an image match as a verified observation. */
export function matchImageSources(observed, feeds, seconds) {
  const ready = feeds.filter(feed => (feed.candles?.length ?? 0) >= windowLength);
  const same = ready.filter(feed => feed.sameSource);
  const other = ready.filter(feed => !feed.sameSource);
  const preferred = same.length ? matchImageSequence(observed, same, seconds) : null;
  if (preferred && !['none','no-data'].includes(preferred.state)) {
    return { ...preferred, provenance: 'same-source' };
  }
  if (!other.length) return preferred ?? { state: 'no-data' };
  return { ...matchImageSequence(observed, other, seconds), provenance: 'other-source' };
}
