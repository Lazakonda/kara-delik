const windowLength = 16;

function median(values) {
  return [...values].sort((a, b) => a - b)[Math.floor(values.length / 2)];
}

// Keep the anchor the same size as before. A separate contiguous segment checks
// whether a visually similar 16-candle window has the right preceding context.
export function readImageEvidence(candles, priceAt) {
  const bodies = candles.filter(Boolean);
  const notes = { visibleBodies:bodies.length, unpriced:0, directionUnknown:0, breaks:0, longestRun:0, olderAnchor:false };
  const result = (anchor=[],context=[],reason=null)=>({anchor,context,reason,...notes});
  if (bodies.length < windowLength + 1) return result([],[],'too-few-bodies');
  // The rightmost trace may still be forming. Omit its geometry too: a
  // partial trace can otherwise move the median cadence and select an older run.
  const prior = bodies.slice(0,-1);
  const centers = prior.map(candle => (candle.left + candle.right) / 2);
  const step = median(centers.slice(1).map((x, i) => x - centers[i]));
  if (!(step > 0)) return result([],[],'discontinuous');
  let run = [], latest = [], endIndex=-1;
  for (let i = 0; i < prior.length; i++) {
    const { bodyTop, bodyBottom, upper, lower, up } = prior[i];
    const body = [priceAt(up ? bodyBottom : bodyTop), priceAt(upper),
      priceAt(lower), priceAt(up ? bodyTop : bodyBottom)];
    const gap = centers[i] - centers[i - 1];
    if (i && (gap < step * .55 || gap > step * 1.45)) { notes.breaks++; run = []; }
    const priced=body.every(Number.isFinite);
    const directional=typeof up==='boolean';
    if(!priced)notes.unpriced++;
    if(!directional)notes.directionUnknown++;
    if (!directional || !priced) { run=[]; continue; }
    run.push(body);
    notes.longestRun=Math.max(notes.longestRun,run.length);
    if (run.length > windowLength*2) run.shift();
    if (run.length >= windowLength) { latest = run.slice(); endIndex=i; }
  }
  notes.olderAnchor=endIndex>=0&&endIndex<prior.length-1;
  const reason=latest.length?null:notes.unpriced?'outside-scale':notes.directionUnknown?'direction-unreadable':'discontinuous';
  return result(latest.slice(-windowLength),latest.length>=windowLength+8?latest.slice(0,-windowLength):[],reason);
}

export function readImageSequence(candles, priceAt) {
  return readImageEvidence(candles,priceAt).anchor;
}

export function checkCandidateContext(candidate, evidence, feeds, seconds) {
  if (candidate?.state!=='match') return candidate;
  const observed=evidence?.context;
  const unchecked={...candidate, contextCheck:'single-window', contextCount:0};
  if (!Number.isFinite(seconds)||seconds<=0||!Array.isArray(observed)||observed.length<8||observed.length>16) return unchecked;
  const unit=median(evidence.anchor.map(([,hi,lo])=>hi-lo));
  if (!(unit>0)) return unchecked;
  // An archive and the open CSV can share the same broker label and timestamp.
  // Verify preceding candles on the exact feed that supplied the winning anchor.
  const feed=feeds[candidate.feedIndex];
  if(feed?.label!==candidate.label||Boolean(feed?.sameSource)!==(candidate.provenance==='same-source'))
    return {...unchecked,contextCheck:'context-unavailable'};
  const cursor=feed.candles.findIndex(row=>row[0]===candidate.start);
  if(cursor<observed.length)return {...unchecked,contextCheck:'context-unavailable'};
  const segment=feed.candles.slice(cursor-observed.length,cursor);
  if(!segment.every((row,i)=>row[0]===candidate.start-seconds*(segment.length-i)))
    return {...unchecked,contextCheck:'context-unavailable'};
  let error=0, direction=0;
  for(let i=0;i<segment.length;i++){
    for(let field=0;field<4;field++)error+=Math.abs(segment[i][field+1]-observed[i][field]);
    if(Math.sign(segment[i][4]-segment[i][1])===Math.sign(observed[i][3]-observed[i][0]))direction++;
  }
  if(error/(segment.length*4*unit)<=.36 && direction>=Math.ceil(segment.length*.78))
    return {...candidate,contextCheck:'consistent',contextCount:observed.length};
  // Do not present a price overlay or selected date for a known conflict.
  return {state:'context-conflict',contextCheck:'conflict',contextCount:observed.length,search:candidate.search};
}

export function matchImageSequence(observed, feeds, seconds) {
  if (observed.length !== windowLength || !(seconds > 0)) return { state: 'insufficient' };
  const unit = median(observed.map(([, high, low]) => high - low));
  if (!(unit > 0)) return { state: 'insufficient' };
  const tolerance = unit * .62;
  const byTime = new Map();
  let checked = 0;
  let eligible = false;

  for (const { label, candles, feedIndex } of feeds) {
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
      const match = { start: first[0], end: end[0], label, feedIndex, agreement, error, candles, startIndex: start, count: windowLength };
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
  const ready = feeds.map((feed,feedIndex)=>({...feed,feedIndex})).filter(feed => (feed.candles?.length ?? 0) >= windowLength);
  const same = ready.filter(feed => feed.sameSource);
  const other = ready.filter(feed => !feed.sameSource);
  const preferred = same.length ? matchImageSequence(observed, same, seconds) : null;
  if (preferred && !['none','no-data'].includes(preferred.state)) {
    return { ...preferred, provenance: 'same-source' };
  }
  if (!other.length) return preferred ?? { state: 'no-data' };
  return { ...matchImageSequence(observed, other, seconds), provenance: 'other-source' };
}
