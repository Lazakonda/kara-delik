import {reviewAdaptation} from './adaptation-review.js?v=99130';
import { followScenario, resolveReviewHorizon, scenarioFor, scenarioOutcomeR, scenarioRuleVersion, validBar } from './market.js?v=99125';

export const researchVersion = 'adam-research-1';
export const maxResearchCandles = 30000;
export const lookbackCandles = 24;
export const stressProfiles = Object.freeze([
  Object.freeze({ id: 'spread', spread: 2, fee: 0, slippage: 0 }),
  Object.freeze({ id: 'fee', spread: 0, fee: 1, slippage: 0 }),
  Object.freeze({ id: 'slippage', spread: 0, fee: 0, slippage: 3 }),
  Object.freeze({ id: 'combined', spread: 2, fee: 1, slippage: 3 }),
]);
const outcomeNames = ['target', 'stop', 'untriggered', 'open', 'ambiguous', 'gap'];

export function researchSampleCeiling(length, window) {
  const horizon = resolveReviewHorizon(window);
  const width = Math.max(0, Math.trunc(Number(length) || 0));
  const split = Math.floor(width * 7 / 10);
  const opportunities = candles => ({ candles, maxCases: Math.max(0, Math.floor((candles - lookbackCandles) / horizon)) });
  const laterCandles = width - split;
  const cuts = [0, Math.floor(laterCandles / 3), Math.floor(laterCandles * 2 / 3), laterCandles];
  return { horizon, earlier: opportunities(split), later: opportunities(laterCandles),
    laterSegments: cuts.slice(1).map((end, index) => opportunities(end - cuts[index])) };
}

// In the last 30%, the shortest third must fit the entire warm-up and every outcome window.
export function minResearchStabilityCandles(window, cases) {
  if (!Number.isSafeInteger(cases) || cases < 1 || cases > maxResearchCandles) return null;
  const horizon = resolveReviewHorizon(window);
  const later = 3 * (lookbackCandles + cases * horizon);
  return Math.floor((later - 1) * 10 / 3) + 1;
}

// All regime inputs come from closed candles before the simulated setup's first possible fill.
export function classifyRegime(lookback) {
  if (lookback.length < lookbackCandles) return { trend: 'unknown', volatility: 'unknown' };
  const trailing = lookback.slice(-lookbackCandles);
  const drift = trailing.at(-1)[4] - trailing[0][4];
  const path = trailing.slice(1).reduce((sum, bar, i) => sum + Math.abs(bar[4] - trailing[i][4]), 0);
  const efficiency = path ? Math.abs(drift) / path : 0;
  const trend = efficiency < .35 ? 'range' : drift > 0 ? 'up' : 'down';
  const trueRanges = trailing.slice(1).map((bar, i) =>
    Math.max(bar[2] - bar[3], Math.abs(bar[2] - trailing[i][4]), Math.abs(bar[3] - trailing[i][4])));
  const mean = values => values.reduce((sum, value) => sum + value, 0) / values.length;
  const reference = mean(trueRanges);
  const ratio = reference ? mean(trueRanges.slice(-8)) / reference : 1;
  return { trend, volatility: ratio >= 1.25 ? 'high' : ratio <= .75 ? 'low' : 'normal' };
}

const bps = value => Number.isFinite(Number(value)) ? Math.max(0, Number(value)) : 0;
export function netResearchR(grossR, entry, initialRisk, cost) {
  if (!Number.isFinite(grossR) || !Number.isFinite(initialRisk) || !(initialRisk > 0)) return null;
  const result = grossR - (Math.abs(entry) / initialRisk) * (bps(cost) / 10000);
  return Number.isFinite(result) ? result : null;
}

export function collectResearchCases(data, { horizon: rawHorizon, cadence, mode, ruleVersion=scenarioRuleVersion, acceptPlan, transformPlan }) {
  const horizon = resolveReviewHorizon(rawHorizon);
  const step = Number(cadence);
  if (!Number.isSafeInteger(step) || step <= 0) throw new Error('cadence');
  const gaps = new Uint32Array(data.length);
  for (let index = 1; index < data.length; index++) {
    if (data[index][0] <= data[index - 1][0]) throw new Error('order');
    gaps[index] = gaps[index - 1] + Number(data[index][0] - data[index - 1][0] !== step);
  }
  const cases = [];
  let skippedLookbacks = 0;
  let nextEligible = -Infinity;
  for (let end = lookbackCandles; end + horizon <= data.length; end++) {
    if (data[end - 1][0] < nextEligible) continue;
    if (gaps[end - 1] !== gaps[end - lookbackCandles]) {
      skippedLookbacks++;
      continue;
    }
    const past = data.slice(end - lookbackCandles, end);
    const model = scenarioFor(past, mode,{cadence:step,ruleVersion});
    if (!model?.setup || (acceptPlan && !acceptPlan(model,end-1))) continue;
    const plan=transformPlan?transformPlan(model,end-1):model;
    if(!plan?.setup)continue;
    const plannedRisk = Math.abs(plan.entry - plan.stop);
    if (!(plannedRisk > 0) || !Number.isFinite(plannedRisk)) continue;
    const anchor = past.at(-1)[0];
    const start = anchor + step;
    const finish = start + (horizon - 1) * step;
    const incomplete = gaps[end + horizon - 1] !== gaps[end - 1];
    const window = data.slice(end,end+horizon);
    const gapAt = incomplete ? window.findIndex((bar,index)=>bar[0]!==anchor+(index+1)*step) : -1;
    const forward = gapAt<0?window:window.slice(0,gapAt);
    const timing = followScenario(plan,forward,horizon,{conservativeGaps:true,cadence:step,anchorTime:anchor,ruleVersion});
    const status = timing.status;
    // Already observed terminal outcomes are not invalidated by a later gap.
    const unknown = status==='gap'||(incomplete && ['waiting','active','retested','unresolved'].includes(status));
    const outcome = unknown ? 'gap' : ['expired', 'cancelled', 'waiting', 'invalid'].includes(status) ? 'untriggered' :
      ['unresolved', 'active'].includes(status) ? 'open' : status;
    // Use a reproducible always-long control over the predeclared calendar window.
    // It has no discretionary entries/stops; its own open price supplies its costs.
    // Per-case risk normalization is the same price unit as the reference setup.
    const observedTrigger=Number.isFinite(timing.triggerPrice)?timing.triggerPrice:null;
    const initialRisk=observedTrigger!==null?Math.abs(observedTrigger-plan.stop):plannedRisk;
    const baseline = incomplete ? null : {
      entry: forward[0][1], exit: forward.at(-1)[4], entryTime: start, exitTime: finish,
      grossR: (forward.at(-1)[4] - forward[0][1]) / initialRisk,
    };
    cases.push({ anchor, start, finish, regime: classifyRegime(past), direction: plan.direction,
      entry: plan.entry, stop: plan.stop, target: plan.target, initialRisk,
      outcome, simulatorStatus: unknown ? 'gap' : status, observedCandles:forward.length, triggerPrice:observedTrigger, triggerTime: timing.triggerTime ?? null, outcomeTime: timing.outcomeTime ?? null,
      grossR: scenarioOutcomeR(plan,outcome,observedTrigger), baseline });
    // Reserve the entire calendar horizon even when no trigger or a gap is observed.
    // The next slot does not depend on future prices or on the outcome's identity.
    nextEligible = finish;
  }
  return { cases, skippedLookbacks };
}

const scoredCase = (row, cost) => netResearchR(row.grossR, row.triggerPrice ?? row.entry, row.initialRisk, cost);

export function summarizeResearchCases(cases, cost) {
  const counts = Object.fromEntries(outcomeNames.map(key => [key, 0]));
  let net = 0, peak = 0, maxDrawdown = 0, lossStreak = 0, maxLossStreak = 0;
  let baselineNet = 0, baselineCount = 0, pairedBase = 0, pairedRule = 0, pairedCount = 0;
  const disposition = { target:0, stop:0, invalidatedBeforeConfirmation:0, timeoutWithoutConfirmation:0,
    timeoutAfterConfirmation:0, ambiguousBeforeConfirmation:0, ambiguousAfterConfirmation:0,
    gapBeforeConfirmation:0, gapAfterConfirmation:0, other:0 };
  let n = 0, triggered = 0;
  for (const row of cases) {
    const confirmed = Number.isFinite(row.triggerTime) && row.triggerTime > 0;
    if (confirmed) triggered++;
    const phase = confirmed ? 'AfterConfirmation' : 'BeforeConfirmation';
    if (row.outcome === 'target' || row.outcome === 'stop') disposition[row.outcome]++;
    else if (row.outcome === 'gap' || row.outcome === 'ambiguous') disposition[row.outcome+phase]++;
    else if (row.simulatorStatus === 'cancelled') disposition.invalidatedBeforeConfirmation++;
    else if (row.simulatorStatus === 'expired') disposition.timeoutWithoutConfirmation++;
    else if (row.simulatorStatus === 'unresolved') disposition.timeoutAfterConfirmation++;
    else disposition.other++;
    counts[row.outcome]++;
    const score = scoredCase(row, cost);
    const control = row.baseline ? netResearchR(row.baseline.grossR, row.baseline.entry, row.initialRisk, cost) : null;
    if (control !== null) { baselineCount++; baselineNet += control; }
    if (score !== null) {
      n++;
      net += score;
      peak = Math.max(peak, net);
      maxDrawdown = Math.max(maxDrawdown, peak - net);
      lossStreak = score < 0 ? lossStreak + 1 : 0;
      maxLossStreak = Math.max(maxLossStreak, lossStreak);
      if (control !== null) { pairedCount++; pairedBase += control; pairedRule += score; }
    } else if (row.outcome !== 'untriggered') lossStreak = 0; // unknown outcome breaks the observable streak
  }
  return { counts, disposition, total: cases.length, resolved: n, triggered,
    unresolvable: counts.gap + counts.ambiguous + counts.open,
    meanNet: n ? net / n : null, maxDrawdown: n ? maxDrawdown : null, maxLossStreak: n ? maxLossStreak : null,
    baseline: { windows: baselineCount, meanNet: baselineCount ? baselineNet / baselineCount : null },
    paired: { windows: pairedCount, meanBaseline: pairedCount ? pairedBase / pairedCount : null,
      meanRule: pairedCount ? pairedRule / pairedCount : null } };
}

function estimatePeriod(data, settings, maximum, detailed = true) {
  const { cases, skippedLookbacks } = collectResearchCases(data, settings);
  const base = summarizeResearchCases(cases, settings.cost.total);
  const dates = data.length ? [data[0][0], data.at(-1)[0]] : [];
  const interval = { ...base, candles: data.length, maximumWindows: maximum, dates, skippedLookbacks };
  if (!detailed) return interval;
  const regime = Object.fromEntries(Object.entries({ trend: ['up', 'range', 'down'], volatility: ['low', 'normal', 'high'] })
    .map(([dimension, values]) => [dimension, Object.fromEntries(values.map(value => [value,
      summarizeResearchCases(cases.filter(row => row.regime[dimension] === value), settings.cost.total)]))]));
  return { ...interval, regime,
    stress: stressProfiles.map(profile => {
      const cost = settings.cost.total + profile.spread + profile.fee + profile.slippage;
      return { ...profile, totalCostBps: cost, ...summarizeResearchCases(cases, cost) };
    }),
    cases: cases.map(row => ({ ...row, netR: scoredCase(row, settings.cost.total),
      baseline: row.baseline ? { ...row.baseline, netR: netResearchR(row.baseline.grossR, row.baseline.entry, row.initialRisk, settings.cost.total) } : null })),
  };
}

const freeze = item => {
  if (item && typeof item === 'object' && !Object.isFrozen(item)) {
    Object.values(item).forEach(freeze);
    Object.freeze(item);
  }
  return item;
};

export function buildResearchReport(sample, { symbol, source, broker, interval, mode, horizon, cost, fingerprint, cap, cutoff, createdAt }) {
  if (!Array.isArray(sample) || sample.length > maxResearchCandles || !sample.every(validBar)) throw new Error('candles');
  const settings = { mode, horizon: resolveReviewHorizon(horizon), cadence: Number(interval) * 60,
    cost: { total: bps(cost.total), split: Boolean(cost.split), spread: bps(cost.spread), fee: bps(cost.fee), slippage: bps(cost.slippage),
      ...(cost.specified===true||cost.specified===false&&bps(cost.total)===0?{specified:cost.specified}:{}) } };
  const size = researchSampleCeiling(sample.length, settings.horizon);
  const later = sample.slice(size.earlier.candles);
  const earlier = sample.slice(0, size.earlier.candles);
  const cuts = [0, Math.floor(later.length / 3), Math.floor(later.length * 2 / 3), later.length];
  return freeze({
    version: researchVersion, ruleVersion: scenarioRuleVersion, createdAt, source: { symbol, provider: source, broker: broker || null,
      intervalMinutes: Number(interval), timestampBasis: 'UTC candle open, Unix seconds' },
    input: { candles: sample.length, dates: sample.length ? [sample[0][0], sample.at(-1)[0]] : [],
      sha256: fingerprint || null, cap, replayCutoff: cutoff ?? null },
    settings: { ...settings, lookback: lookbackCandles, splitEarlierPercent: 70, outcomeWindows: 'nonoverlapping-calendar',
      baseline: 'always-long-next-open-to-scheduled-last-close, same eligible windows and round-trip bps; distinct entry/exit timing',
      riskUnit: 'per-window initial strategy stop distance; not account return',
      confirmationCountBasis: 'observed closed confirmation; may be followed by unresolved, ambiguous or missing outcome',
      regimeDefinition: { trend: 'closed trailing 24 closes; absolute net change / total absolute changes: trending at 0.35 or higher',
        volatility: 'last 8 true ranges / mean of trailing 23; low <= 0.75, high >= 1.25, normal otherwise' },
      stressProfiles },
    adaptation: reviewAdaptation(later,settings,collectResearchCases),
    periods: { earlier: estimatePeriod(earlier, settings, size.earlier.maxCases),
      later: estimatePeriod(later, settings, size.later.maxCases),
      laterSegments: cuts.slice(1).map((end, i) => estimatePeriod(later.slice(cuts[i], end), settings, size.laterSegments[i].maxCases, false)) },
  });
}

export async function fingerprintCandles(sample, subtle = globalThis.crypto?.subtle) {
  if (!subtle) return null;
  try {
    const bytes = new TextEncoder().encode(JSON.stringify(sample));
    const digest = await subtle.digest('SHA-256', bytes);
    return [...new Uint8Array(digest)].map(byte => byte.toString(16).padStart(2, '0')).join('');
  } catch { return null; }
}

export function researchSampleRange(dataset, cutoff, cap = maxResearchCandles) {
  if (!Array.isArray(dataset)) return { start: 0, end: 0, candles: 0, available: 0, dates: [] };
  let low = 0, high = dataset.length;
  if (Number.isFinite(cutoff)) {
    while (low < high) {
      const mid = Math.floor((low + high) / 2);
      if (dataset[mid][0] <= cutoff) low = mid + 1;
      else high = mid;
    }
  } else low = high;
  const end = low;
  const start = Math.max(0, end - Math.max(0, Math.trunc(cap)));
  return { start, end, candles: end - start, available: end, dates: end > start ? [dataset[start][0], dataset[end - 1][0]] : [] };
}
