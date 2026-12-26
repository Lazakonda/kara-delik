import { maxPaperJournalEntries, validatePaperEntry } from './journal-backup.js?v=99898';

// Browser-local paper decisions. Never place or route orders.
export const paperReplayKey = 'adam-paper-replay-v1';
export const paperReplayEvent = 'adam:paper-replay-saved';

export function makePaperDecision(context, form, id, now = Date.now()) {
  const { bar, plan, symbol, interval, source, horizon, ruleVersion, broker } = context;
  if (!Array.isArray(bar) || bar.length !== 5 || !bar.every(Number.isFinite) || !symbol || !ruleVersion ||
    !['accept', 'skip'].includes(form.decision) || typeof id !== 'string') return null;
  const riskPlan = plan?.setup && [1, -1].includes(plan.direction) && [plan.entry, plan.stop, plan.target].every(Number.isFinite) ? plan : null;
  if (form.decision === 'accept' && !riskPlan) return null;
  return {
    id, symbol, source, interval: String(interval || ''), time: bar[0], anchor: bar.slice(1),
    ...(source === 'CSV' && broker ? { broker: String(broker).trim().slice(0, 80) } : {}),
    decision: form.decision, note: String(form.note || '').trim().slice(0, 280),
    mode: plan?.mode || context.mode, ruleVersion, horizon, side: riskPlan?.direction ?? 0,
    levels: riskPlan ? [riskPlan.entry, riskPlan.stop, riskPlan.target] : [], createdAt: now,
  };
}

export function matchesPaperAnchor(decision, context) {
  const { bar, symbol, interval, source, broker } = context;
  const norm = value => String(value || '').trim().replace(/\s+/g, ' ').toLowerCase();
  return decision?.symbol === symbol && decision.interval === String(interval || '') &&
    decision.source === source && norm(decision.broker) === norm(broker) && decision.time === bar?.[0] &&
    Array.isArray(decision.anchor) && decision.anchor.length === 4 && decision.anchor.every((price, i) => price === bar[i + 1]);
}

const restoredPaperKey = 'adam-milky-way-journal-v1';

function readPaperArray(storage, key, field) {
  try {
    const raw = JSON.parse(storage.getItem(key) || 'null');
    const entries = field ? raw?.[field] : raw;
    return Array.isArray(entries) ? entries.filter(item => typeof item?.id === 'string') : [];
  } catch {
    return [];
  }
}

export function readPaperDecisions(storage) {
  const native = readPaperArray(storage, paperReplayKey);
  const restored = readPaperArray(storage, restoredPaperKey, 'paper');
  const merged = new Map();
  for (const record of [...native, ...restored]) {
    const valid = validatePaperEntry(record);
    if (valid && !merged.has(valid.id)) merged.set(valid.id, valid);
  }
  return [...merged.values()].sort((a, b) => b.createdAt - a.createdAt);
}

export function storePaperDecision(storage, decision) {
  const safe = validatePaperEntry(decision);
  if (!safe || Number(safe.interval) <= 0) return 'invalid';
  const existing = readPaperDecisions(storage);
  const sameRecord = existing.some(item => item.id === safe.id || matchesPaperAnchor(item, {
    bar: [safe.time, ...safe.anchor], symbol: safe.symbol, source: safe.source, interval: safe.interval, broker: safe.broker,
  }));
  if (sameRecord) return 'duplicate';
  if (existing.length >= maxPaperJournalEntries) return 'capacity';
  const native = readPaperArray(storage, paperReplayKey);
  storage.setItem(paperReplayKey, JSON.stringify([safe, ...native]));
  return 'saved';
}

export function paperOutcome(decision, revealed, context, simulator, anchorHint) {
  const safe = validatePaperEntry(decision);
  if (safe?.decision !== 'accept' || Number(safe.interval) <= 0 || safe.ruleVersion !== context?.ruleVersion ||
    !Array.isArray(revealed) || typeof simulator !== 'function') return null;
  const anchor = Number.isInteger(anchorHint) ?
    (matchesPaperAnchor(safe,{...context,bar:revealed[anchorHint]}) ? anchorHint : -1) :
    revealed.findIndex(bar => matchesPaperAnchor(safe, { ...context, bar }));
  if (anchor < 0) return null;
  const [entry, stop, target] = safe.levels;
  const future = revealed.slice(anchor + 1, anchor + 1 + safe.horizon);
  const cadence = Number(safe.interval) * 60;
  const gap = cadence ? future.findIndex((bar, i) => bar[0] - revealed[anchor + i][0] !== cadence) : -1;
  const visible = gap < 0 ? future : future.slice(0, gap);
  const result = simulator({ entry, stop, target, direction: safe.side, mode: safe.mode }, visible, safe.horizon);
  return { ...result, status: gap >= 0 && ['waiting', 'active'].includes(result.status) ? 'gap' : result.status, observed: visible.length };
}
