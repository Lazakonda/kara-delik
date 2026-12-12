// A fixed starting point, with no outcome-dependent choice of candles.
export function practiceStart(total, hidden = 24, minimum = 12) {
  if (!Number.isSafeInteger(total) || !Number.isSafeInteger(hidden) ||
      !Number.isSafeInteger(minimum) || hidden < 1 || minimum < 1 || total <= minimum) return null;
  return Math.max(minimum, total - hidden);
}

export const minimumStabilityCases = 20;

export function periodStability(segments, minimum = minimumStabilityCases) {
  if (!Array.isArray(segments) || segments.length < 2) return { kind:'none', values:[], resolved:[] };
  const values = segments.map(item => Number.isFinite(item?.meanNet) ? item.meanNet : null);
  const resolved = segments.map(item => Number.isSafeInteger(item?.resolved) && item.resolved >= 0 ? item.resolved : 0);
  if (values.some((value,i) => value === null || resolved[i] < minimum)) return { kind:'small', values, resolved };
  const sign = values.map(v=>Math.sign(v));
  const kind = sign.every(n=>n>0) ? 'positive' : sign.every(n=>n<0) ? 'negative' : sign.every(n=>n===0) ? 'flat' : 'mixed';
  return { kind, values, resolved };
}

export const practiceChecks = [
  ['instrument', 'Check the symbol, timeframe and data source.', 'Sembolü, zaman dilimini ve veri kaynağını kontrol et.'],
  ['plan', 'Write down the planned trigger, invalidation and exit.', 'Tetik, geçersizlik ve çıkış koşulunu not et.'],
  ['cost', 'Consider spread, commissions and gaps separately.', 'Spread, komisyon ve fiyat boşluklarını ayrı düşün.'],
  ['risk', 'Compare a possible loss with your own limit. A stop does not guarantee the fill price.', 'Olası kaybı kendi sınırınla karşılaştır. Stop, gerçekleşme fiyatını garanti etmez.'],
];
