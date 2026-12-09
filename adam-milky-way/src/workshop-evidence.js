// A reading aid for frozen historical reports, not a strategy score.
export const workshopEvidenceRules = Object.freeze({ minimumResolved: 20, unresolvedCaution: .25 });

const count = value => Number.isSafeInteger(value) && value >= 0 ? value : null;
const number = value => Number.isFinite(value) ? value : null;
const validDatePair = dates => Array.isArray(dates) && dates.length === 2 &&
  dates.every(Number.isFinite) && dates[0] <= dates[1];

export function assessWorkshopEvidence(report) {
  const later = report?.periods?.later;
  const earlier = report?.periods?.earlier;
  const resolved = count(later?.resolved);
  const unresolved = count(later?.unresolvable);
  const total = count(later?.total);
  const laterCandles = count(later?.candles);
  const allCandles = count(report?.input?.candles);
  const maximumWindows = count(later?.maximumWindows);
  const comparable = resolved !== null && unresolved !== null ? count(resolved + unresolved) : null;
  const coherent = comparable === null || total === null || comparable <= total;
  // Untriggered setups have an observable no-entry outcome and do not enter this denominator.
  const unresolvedRate = coherent && comparable ? unresolved / comparable : null;
  const meanNet = resolved && coherent ? number(later?.meanNet) : null;
  const rawCost = number(report?.settings?.cost?.total);
  const costBps = rawCost !== null && rawCost >= 0 ? rawCost : null;
  const combined = Array.isArray(later?.stress) ? later.stress.find(row => row?.id === 'combined') : null;
  const combinedBps = number(combined?.totalCostBps);
  const stressedMean = costBps !== null && combinedBps !== null && combinedBps > costBps &&
    count(combined?.resolved) === resolved && resolved > 0 && coherent ? number(combined?.meanNet) : null;
  const chronological = validDatePair(earlier?.dates) && validDatePair(later?.dates) &&
    earlier.dates[1] < later.dates[0];
  const segments = report?.periods?.laterSegments;
  const minimum = workshopEvidenceRules.minimumResolved;
  const signs = Array.isArray(segments) && segments.length >= 2 &&
    segments.every(s => (count(s?.resolved) ?? -1) >= minimum && number(s?.meanNet) !== null) ?
    segments.map(s => Math.sign(s.meanNet)) : [];
  const stability = signs.length ? signs.every(sign => sign === signs[0]) ? 'consistent' : 'mixed' : 'unknown';
  // Values printed below one displayed milli-R are not called positive or negative in the headline.
  const givesWayToCosts = meanNet !== null && meanNet >= .0005 && stressedMean !== null && stressedMean < -.0005;
  const highUnresolved = unresolvedRate !== null && unresolvedRate >= workshopEvidenceRules.unresolvedCaution;
  const reasons = [];
  if (!later) reasons.push('missing-report');
  else {
    if (!coherent) reasons.push('inconsistent-counts');
    if (!chronological) reasons.push('holdout-not-confirmed');
    if (resolved === null || resolved < minimum || meanNet === null) reasons.push('small-sample');
    if (costBps === 0) reasons.push('zero-cost');
    else if (costBps === null) reasons.push('cost-unknown');
    if (givesWayToCosts) reasons.push('cost-sensitive');
    if (highUnresolved) reasons.push('high-unresolved');
    else if (unresolvedRate === null) reasons.push('unresolved-unknown');
    if (stability === 'mixed') reasons.push('mixed-periods');
    else if (stability === 'unknown') reasons.push('periods-not-assessable');
    if (stressedMean === null) reasons.push('stress-unknown');
  }
  const serious = ['missing-report', 'inconsistent-counts', 'holdout-not-confirmed', 'small-sample'];
  const kind = reasons.some(reason => serious.includes(reason)) ? 'insufficient' : reasons.length ? 'limited' : 'historical-only';
  return {
    kind, reasons, resolved, unresolved, total, comparable: coherent ? comparable : null, laterCandles, allCandles,
    maximumWindows, unresolvedRate, costBps, combinedBps: stressedMean === null ? null : combinedBps,
    meanNet, stressedMean, chronological, stability, coherent,
  };
}

export function formatWorkshopEvidence(report, locale = 'tr-TR') {
  const evidence = assessWorkshopEvidence(report);
  const turkish = /^tr\b/i.test(String(locale));
  const language = turkish ? 'tr-TR' : 'en-GB';
  const l = (en, tr) => turkish ? tr : en;
  const fmt = new Intl.NumberFormat(language, { maximumFractionDigits: 3 });
  const pct = new Intl.NumberFormat(language, { style: 'percent', maximumFractionDigits: 1 });
  const f = value => value === null ? '—' : fmt.format(value);
  const r = value => value === null ? '—' : (Math.abs(value) < .0005 && value !== 0 ?
    (value < 0 ? '−' : '') + '< ' + fmt.format(.001) : fmt.format(value)) + 'R';
  const reason = code => evidence.reasons.includes(code);

  const headline = reason('missing-report') ? l('No historical report to assess yet.', 'Henüz değerlendirilecek geçmiş test raporu yok.') :
    reason('inconsistent-counts') ? l('The report counts disagree; do not interpret the result.', 'Raporun örnek sayıları uyuşmuyor. Sonucu yorumlama.') :
    reason('holdout-not-confirmed') ? l('A separate chronological test period could not be confirmed in this report.', 'Bu raporda tarih sırasına göre ayrı bir test dönemi doğrulanamadı.') :
    reason('small-sample') ? l('Too few resolved cases in the later period for a reliable performance interpretation.', 'Sonraki dönemde güvenilir yorum için sonuçlanan örnek sayısı az.') :
    reason('cost-sensitive') ? l('The later-period average turned negative under the combined cost stress.', 'Birleşik maliyet stresinde sonraki dönemin ortalaması eksiye döndü.') :
    reason('zero-cost') ? l('The later-period result assumes zero cost; it does not show performance after costs.', 'Sonraki dönem sonucu sıfır maliyet varsayıyor; maliyet sonrası performansı göstermez.') :
    reason('cost-unknown') ? l('The cost assumption is missing; do not read the result as after-cost performance.', 'Maliyet varsayımı eksik. Sonucu maliyet sonrası performans olarak okuma.') :
    reason('high-unresolved') ? l('Many later-period cases are unresolved; the average covers resolved cases only.', 'Sonraki dönemde çok sayıda örnek belirsiz kaldı. Ortalama yalnızca sonuçlananları kapsar.') :
    reason('mixed-periods') ? l('The result changed sign or reached zero across the later subperiods.', 'Sonraki alt dönemlerde sonuç aynı yönde kalmadı.') :
    evidence.kind === 'limited' ? l('There is a historical measurement, but not enough evidence to judge its consistency.', 'Geçmişe ait bir ölçüm var, ancak tutarlılığı değerlendirmek için kanıt sınırlı.') :
      l('The later-period result can be read as a historical measurement, not a forecast.', 'Sonraki dönem sonucu bir geçmiş ölçümü olarak okunabilir; tahmin değildir.');

  const facts = [];
  if (report?.periods?.later) {
    const sample = l(
      f(evidence.resolved) + ' resolved setups / ' + f(evidence.laterCandles) + ' closed candles in the later period',
      'Sonraki dönemde ' + f(evidence.laterCandles) + ' kapanmış mumda ' + f(evidence.resolved) + ' sonuçlanan kurulum',
    );
    facts.push({ label: l('Sample', 'Örneklem'), value: sample + (evidence.maximumWindows !== null &&
      evidence.maximumWindows < workshopEvidenceRules.minimumResolved ? l(' · at most ', ' · en çok ') +
      f(evidence.maximumWindows) + l(' outcome windows fit', ' sonuç penceresi sığar') : '') });
    facts.push({ label: l('Unresolved', 'Belirsiz kalan'), value: evidence.unresolvedRate === null ?
      l('Not measurable from these counts.', 'Bu sayılardan ölçülemiyor.') :
      pct.format(evidence.unresolvedRate) + ' (' + f(evidence.unresolved) + '/' + f(evidence.comparable) + ')' +
      l(' · no-entry cases excluded', ' · tetiklenmeyenler hariç') });
    facts.push({ label: l('Modeled cost', 'Modellenen maliyet'), value: evidence.costBps === null ? l('Unknown.', 'Bilinmiyor.') :
      f(evidence.costBps) + l(' bp round-trip', ' bp gidiş-dönüş') +
      (evidence.meanNet !== null && evidence.stressedMean !== null ? ' · ' + r(evidence.meanNet) + ' → ' +
        r(evidence.stressedMean) + l(' at ', ' (') + f(evidence.combinedBps) + l(' bp stress', ' bp stres)') : '') });
    const stability = evidence.stability === 'mixed' ? l('Mixed across subperiods.', 'Alt dönemlerde aynı yönde değil.') :
      evidence.stability === 'consistent' ? l('Same sign across measured subperiods.', 'Ölçülen alt dönemler aynı yönde.') :
        l('Not enough evidence for subperiod consistency.', 'Alt dönem tutarlılığı için kanıt yetersiz.');
    facts.push({ label: l('Chronological test', 'Kronolojik test'), value: evidence.chronological ? stability :
      l('Separate dates not confirmed.', 'Ayrı tarihler doğrulanamadı.') });
  }
  const sampleCount=f(evidence.resolved);
  const compactCost=evidence.costBps===null?l('Unknown','Bilinmiyor'):
    f(evidence.costBps)+l(' bp round-trip',' bp gidiş-dönüş');
  const afterCosts=evidence.kind==='insufficient'||!(evidence.costBps>0)||evidence.meanNet===null?
    l('Not enough evidence','Yeterli kanıt yok'):
    r(evidence.meanNet)+' · '+compactCost;
  return { kind: evidence.kind, compact:{sampleCount,afterCosts}, title: l('Evidence at a glance', 'Kanıt özeti'), headline, facts,
    caveat: l('Historical simulation only. Costs are assumptions, R is setup risk, and the report does not prove profitability.',
      'Yalnızca geçmiş simülasyonu. Maliyetler varsayım, R kurulum riski; rapor kârlılığı kanıtlamaz.') };
}

// Quick comparison cards remain descriptive when the observed cases leave
// too little evidence for a standalone percentage.
export function historicalComparisonBasis(review) {
  const total = count(review?.total) ?? 0;
  const target = count(review?.counts?.target) ?? 0;
  const untriggered = count(review?.counts?.untriggered) ?? total;
  const resolved = count(review?.resolved) ?? 0;
  const open = count(review?.counts?.open) ?? 0;
  const ambiguous = count(review?.counts?.ambiguous) ?? 0;
  const judged = Math.max(0,total-untriggered);
  const unsettled = open+ambiguous;
  const consistent = target <= resolved && Number.isSafeInteger(resolved+unsettled) && resolved+unsettled === judged;
  const rate = consistent && resolved >= workshopEvidenceRules.minimumResolved &&
    unsettled/judged < workshopEvidenceRules.unresolvedCaution ? target/judged : null;
  return { judged, resolved, target, unsettled, rate };
}
