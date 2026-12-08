const format = 'ADAM-Milky-Way-Journal';
export const journalSchemaVersion = 2;
export const maxJournalEntries = 4000;
export const maxJournalBytes = 2_000_000;
const maxTimestamp = 253402300799;
const safeId = /^[a-zA-Z0-9][a-zA-Z0-9._-]{0,79}$/;
const modes = new Set(['breakout', 'pullback', 'range-up', 'range-down']);
const outcomes = new Set(['waiting', 'active', 'target', 'stop', 'cancelled', 'ambiguous', 'expired', 'unresolved', 'gap']);
const imageMatches = new Set(['match', 'none', 'ambiguous', 'no-data', 'insufficient', 'timeframe', 'missingTimeframe', 'monochrome']);
const isObject = value => value && typeof value === 'object' && !Array.isArray(value);
const validTime = value => Number.isFinite(value) && value > 0 && value <= maxTimestamp;
const text = (value, length) => typeof value === 'string' ? value.trim().slice(0, length) : '';
const numbers = (values, count) => Array.isArray(values) && values.length === count && values.every(Number.isFinite);

function cleanImage(input) {
  if (!isObject(input)) return null;
  const matched = input.match === 'match' && validTime(input.start) && validTime(input.end) && input.end >= input.start;
  return {
    bodies: Number.isInteger(input.bodies) && input.bodies >= 0 ? Math.min(5000, input.bodies) : 0,
    axis: ['manual', 'auto'].includes(input.axis) ? input.axis : 'missing',
    match: matched ? 'match' : imageMatches.has(input.match) && input.match !== 'match' ? input.match : '',
    ...(matched ? { source: text(input.source, 48), start: input.start, end: input.end } : {}),
  };
}

export function validateJournalEntry(input) {
  if (!isObject(input) || typeof input.id !== 'string' || !safeId.test(input.id) || !validTime(input.time)) return null;
  const symbol = text(input.symbol, 80);
  if (!symbol) return null;
  const interval = text(input.interval, 12);
  if (interval && !/^\d{1,6}m$/.test(interval)) return null;
  const side = [-1, 0, 1].includes(input.side) ? input.side : 0;
  const isImage = input.origin === 'image';
  const image = isImage ? cleanImage(input.image) : null;
  if (isImage && !image) return null;
  const anchor = !isImage && numbers(input.anchor, 4) ? [...input.anchor] : undefined;
  const levels = numbers(input.levels, 3) && (!isImage || image.axis !== 'missing') ? [...input.levels] : [];
  const mode = modes.has(input.mode) ? input.mode : '';
  const cadence = Number.isInteger(input.cadence) && input.cadence > 0 && input.cadence <= 31536000 ? input.cadence : undefined;
  const horizon = Number.isInteger(input.horizon) && input.horizon >= 1 && input.horizon <= 240 ? input.horizon : undefined;
  const ruleVersion = text(input.ruleVersion, 48);
  return {
    id: input.id, symbol, interval, time: input.time, source: text(input.source, 80), mode, side, levels,
    note: text(input.note, 2000),
    ...(cadence === undefined ? {} : { cadence }),
    ...(horizon === undefined ? {} : { horizon }),
    ...(ruleVersion ? { ruleVersion } : {}),
    ...(anchor ? { anchor } : {}),
    ...(isImage ? { origin: 'image', image } : {}),
  };
}

export function validateJournalOutcome(input, entry) {
  if (!isObject(input) || !outcomes.has(input.status) || !validTime(input.outcomeTime) ||
      !Number.isInteger(input.observed) || input.observed < 0 || input.observed > 240 ||
      (input.triggerTime !== null && !validTime(input.triggerTime))) return null;
  if (entry && (entry.origin === 'image' || input.outcomeTime <= entry.time ||
      (input.triggerTime !== null && input.triggerTime <= entry.time))) return null;
  if (input.triggerTime !== null && input.triggerTime > input.outcomeTime) return null;
  return { status: input.status, observed: input.observed, triggerTime: input.triggerTime, outcomeTime: input.outcomeTime };
}

const resultFor = (record, id) => record && Object.hasOwn(record, id) ? record[id] : undefined;

export function parseJournalBackup(source) {
  if (typeof source !== 'string' || source.length > maxJournalBytes) throw new Error('size');
  let raw;
  try { raw = JSON.parse(source); } catch { throw new Error('json'); }
  if (!Array.isArray(raw) && (!isObject(raw) || raw.format !== format || raw.version !== journalSchemaVersion)) throw new Error('format');
  const entries = Array.isArray(raw) ? raw : raw.entries;
  if (!Array.isArray(entries)) throw new Error('format');
  if (entries.length > maxJournalEntries) throw new Error('size');
  const results = Object.create(null);
  const sanitized = entries.map((input, i) => {
    const entry = validateJournalEntry(input);
    if (!entry) throw new Error('entry:' + (i + 1));
    const outcome = validateJournalOutcome(resultFor(raw.results, entry.id), entry);
    if (outcome) results[entry.id] = outcome;
    return entry;
  });
  return { entries: sanitized, results };
}

export function makeJournalBackup(entries, outcomesById, exportedAt = new Date().toISOString()) {
  const clean = entries.map(validateJournalEntry).filter(Boolean);
  const results = Object.create(null);
  for (const entry of clean) {
    const outcome = validateJournalOutcome(resultFor(outcomesById, entry.id), entry);
    if (outcome) results[entry.id] = outcome;
  }
  return { format, version: journalSchemaVersion, exportedAt, entries: clean, results };
}

function fingerprint(record) {
  const clean = validateJournalEntry(record);
  if (!clean || clean.origin === 'image') return '';
  const { id, ...content } = clean;
  return JSON.stringify(content);
}

export function mergeJournalBackup(existing, priorResults, imported) {
  const entries = [...existing];
  const byId = new Map(existing.map(entry => [entry.id, entry]));
  const byFingerprint = new Map();
  for (const entry of existing) {
    const key = fingerprint(entry);
    if (key) byFingerprint.set(key, entry);
  }
  const results = Object.assign(Object.create(null), priorResults);
  let kept = 0, added = 0, conflicts = 0, restoredResults = 0;
  for (const entry of imported.entries) {
    const key = fingerprint(entry);
    const sameId = byId.get(entry.id);
    const duplicate = sameId || (key && byFingerprint.get(key));
    if (duplicate) {
      kept++;
      const equivalent = key ? key === fingerprint(duplicate) : JSON.stringify(validateJournalEntry(duplicate)) === JSON.stringify(entry);
      if (!equivalent) {
        conflicts++;
        continue;
      }
    } else {
      if (entries.length >= maxJournalEntries) throw new Error('capacity');
      entries.push(entry);
      byId.set(entry.id, entry);
      if (key) byFingerprint.set(key, entry);
      added++;
    }
    const recipient = duplicate || entry;
    const old = validateJournalOutcome(resultFor(results, recipient.id), recipient);
    const incoming = validateJournalOutcome(resultFor(imported.results, entry.id), recipient);
    if (!old && incoming) {
      results[recipient.id] = incoming;
      restoredResults++;
    }
  }
  entries.sort((a, b) => b.time - a.time);
  return { entries, results, kept, added, conflicts, restoredResults };
}

export function journalInterval(entry) {
  if (entry.interval) return entry.interval;
  return Number.isInteger(entry.cadence) && entry.cadence > 0 && entry.cadence % 60 === 0 ? entry.cadence / 60 + 'm' : '';
}
