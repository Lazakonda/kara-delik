const durations = new Map([['M',1],['MIN',1],['DK',1],['H',60],['SA',60],['D',1440],['W',10080]]);
const supported = new Set([1,5,60,240]);

function periods(text) {
  const values = new Set();
  for (const hit of text.matchAll(/\b([MHDW])\s*([1-9]\d{0,2})\b|\b([1-9]\d{0,2})\s*(MIN|DK|SA|[MHDW])\b/g)) {
    values.add(Number(hit[2] || hit[3]) * durations.get(hit[1] || hit[4]));
  }
  return values;
}

const aliases = new Map([
  ['XAUUSD', /\bGOLD\s+VS\s+US\s+DOLLAR\b/],
  ['BTCUSD', /\bBITCOIN\s+VS\s+US\s+DOLLAR\b/],
]);

function nearlyTicker(token, code) {
  if (!token || token.slice(0, 3) !== code.slice(0, 3)) return false;
  // An isolated M, or a duplicated M from OCR, can be the known broker suffix.
  return [token, token.replace(/M{1,2}$/, '')].some(candidate => {
    if (Math.abs(candidate.length - code.length) > 1) return false;
    const [a,b] = candidate.length > code.length ? [code,candidate] : [candidate,code];
    let x = 0, y = 0, differences = 0;
    while (x < a.length && y < b.length) {
      if (a[x] === b[y]) { x++; y++; continue; }
      if (++differences > 1) return false;
      if (a.length === b.length) x++;
      y++;
    }
    return differences + (b.length-y) <= 1;
  });
}

export function readImageIdentity(heading, instruments) {
  const byCode = new Map(instruments.map(instrument => [instrument.code.toUpperCase(), instrument]));
  const lines = String(heading ?? '').toUpperCase().split(/\r?\n/).slice(0,25).map(line => line.trim()).filter(Boolean);
  function instrumentsOn(line) {
    const hits = new Set();
    if (/\bCOPPER\s*\/?\s*USDT\b/.test(line) && byCode.has('COPPERUSDT')) hits.add(byCode.get('COPPERUSDT'));
    for (const value of line.match(/\b[A-Z]{3}\s*[/]\s*[A-Z]{3}M?\b|\b[A-Z]{3}\s+[A-Z]{3}M?\b|\b[A-Z]{1,7}\b/g) || []) {
      const key = value.replace(/[^A-Z]/g, '');
      const candidate = byCode.get(key) || (key.length === 7 && key.endsWith('M') ? byCode.get(key.slice(0,-1)) : null);
      if (candidate) hits.add(candidate);
    }
    for (const [code, alias] of aliases) if (alias.test(line) && byCode.has(code)) hits.add(byCode.get(code));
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
  // A toolbar/menu can show a timeframe for a different panel. Only accept
  // a timeframe linked to the unique symbol, including a compact header.
  // Permit a one-character OCR typo in the first ticker token only when the
  // immediately following descriptive line independently names the instrument.
  if (instrument && !associated.size) {
    const code = instrument.code.toUpperCase();
    const alias = aliases.get(code);
    for (let i = 0; alias && i + 1 < lines.length; i++) {
      if (!alias.test(lines[i+1])) continue;
      const token = lines[i].match(/^[A-Z]{5,9}\b/)?.[0];
      if (nearlyTicker(token, code)) for (const minutes of rows[i].periods) associated.add(minutes);
    }
  }
  const unbound = periods(lines.join('\n'));
  const minutes = associated.size === 1 ? [...associated][0] : null;
  const candidateMinutes = minutes === null && unbound.size === 1 ? [...unbound][0] : null;
  if (!symbols.size && !unbound.size) return null;
  return { instrument, minutes, interval:supported.has(minutes) ? String(minutes) : '', candidateMinutes,
    unsupported:minutes !== null && !supported.has(minutes),
    symbolReading:symbols.size>1?'conflict':instrument?'image':'missing',
    timeframeReading:associated.size>1||(!associated.size&&unbound.size>1)?'conflict':
      minutes!==null?supported.has(minutes)?'image':'unsupported':candidateMinutes!==null?'unbound':'missing',
    ambiguous: symbols.size > 1 || associated.size > 1 || (!associated.size && unbound.size > 1) };
}

export function imageIdentityScope(detected, symbol, interval) {
  const recognizedSymbol = detected?.instrument?.name || '';
  // An override to another instrument cannot inherit this chart's OCR period.
  const compatible = recognizedSymbol && (!symbol || symbol === recognizedSymbol);
  return { symbol: symbol || recognizedSymbol,
    interval: interval || (compatible ? detected?.interval || '' : '') };
}

export function imageIdentityEvidence(detected, symbol, interval) {
  const compatible = !symbol || symbol === detected?.instrument?.name;
  return {
    symbolReading: symbol ? 'manual' : detected?.symbolReading || 'missing',
    timeframeReading: interval ? 'manual' : !compatible ? 'symbol-changed' : detected?.timeframeReading || 'missing',
  };
}
