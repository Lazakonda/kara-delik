const durations = new Map([['M',1],['MIN',1],['DK',1],['H',60],['SA',60],['D',1440],['W',10080]]);
const supported = new Set([1,5,60,240]);

function periods(text) {
  const values = new Set();
  for (const hit of text.matchAll(/\b([MHDW])\s*([1-9]\d{0,2})\b|\b([1-9]\d{0,2})\s*(MIN|DK|SA|[MHDW])\b/g)) {
    values.add(Number(hit[2] || hit[3]) * durations.get(hit[1] || hit[4]));
  }
  return values;
}

export function readImageIdentity(heading, instruments) {
  const byCode = new Map(instruments.map(instrument => [instrument.code.toUpperCase(), instrument]));
  const lines = String(heading ?? '').toUpperCase().split(/\r?\n/).slice(0,25);
  function instrumentsOn(line) {
    const hits = new Set();
    for (const value of line.match(/\b[A-Z]{3}\s*[/]\s*[A-Z]{3}\b|\b[A-Z]{3}\s+[A-Z]{3}M?\b|\b[A-Z]{1,7}\b/g) || []) {
      const key = value.replace(/[^A-Z]/g, '');
      const candidate = byCode.get(key) || (key.length === 7 && key.endsWith('M') ? byCode.get(key.slice(0,-1)) : null);
      if (candidate) hits.add(candidate);
    }
    if (/\bGOLD\s+VS\s+US\s+DOLLAR\b/.test(line) && byCode.has('XAUUSD')) hits.add(byCode.get('XAUUSD'));
    if (/\bBITCOIN\s+VS\s+US\s+DOLLAR\b/.test(line) && byCode.has('BTCUSD')) hits.add(byCode.get('BTCUSD'));
    return hits;
  }
  const rows = lines.map(text => {
    const row = { instruments:instrumentsOn(text), periods:periods(text) };
    const compact = text.trim().match(/^([A-Z]{3}\/?[A-Z]{3})M?([MHDW])([1-9]\d{0,2})$/);
    const found = compact && byCode.get(compact[1].replace('/', ''));
    if (found) {
      row.instruments.add(found);
      row.periods.add(Number(compact[3]) * durations.get(compact[2]));
    }
    return row;
  });
  const symbols = new Set(rows.flatMap(row => [...row.instruments]));
  const instrument = symbols.size === 1 ? [...symbols][0] : null;
  const associated = new Set(rows.filter(row => instrument && row.instruments.has(instrument)).flatMap(row => [...row.periods]));
  // A timeframe beside the symbol is stronger evidence than toolbar/menu text.
  const candidates = associated.size ? associated : periods(lines.join('\n'));
  const minutes = candidates.size === 1 ? [...candidates][0] : null;
  if (!instrument && minutes === null && !symbols.size && !candidates.size) return null;
  return { instrument, minutes, interval:supported.has(minutes) ? String(minutes) : '',
    unsupported:minutes !== null && !supported.has(minutes), ambiguous: symbols.size > 1 || candidates.size > 1 };
}

export function imageIdentityScope(detected, symbol, interval) {
  return { symbol: symbol || detected?.instrument?.name || '',
    interval: interval || detected?.interval || '' };
}
