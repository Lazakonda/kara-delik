import {decisionSnapshotText} from './chart-decision-summary.js?v=99343';

const format = 'ADAM-Milky-Way-Journal';
export const journalSchemaVersion = 3;
export const maxPaperJournalEntries = 1000;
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
const safeCandle = values => numbers(values, 4) && values[1] >= Math.max(values[0], values[3]) &&
  values[2] <= Math.min(values[0], values[3]);
const numbers = (values, count) => Array.isArray(values) && values.length === count && values.every(Number.isFinite);

function cleanImage(input) {
  if (!isObject(input)) return null;
  const matched = input.match === 'match' && validTime(input.start) && validTime(input.end) && input.end >= input.start;
  const sameSource = matched && input.provenance === 'same-source' && Boolean(text(input.broker, 80));
  const candles = sameSource && Array.isArray(input.candles) && input.candles.length <= 32 ?
    input.candles.filter(bar => numbers(bar, 5) && validTime(bar[0]) && bar[0] >= input.start && bar[0] <= input.end && safeCandle(bar.slice(1))) : [];
  const ordered = candles.length >= 2 && candles.every((bar, index) => !index || bar[0] > candles[index - 1][0]);
  return {
    bodies: Number.isInteger(input.bodies) && input.bodies >= 0 ? Math.min(5000, input.bodies) : 0,
    axis: ['manual', 'auto'].includes(input.axis) ? input.axis : 'missing',
    match: matched ? 'match' : imageMatches.has(input.match) && input.match !== 'match' ? input.match : '',
    ...(matched ? { source: text(input.source, 80), start: input.start, end: input.end,
      provenance: sameSource ? 'same-source' : input.provenance === 'other-source' ? 'other-source' : '' } : {}),
    ...(sameSource ? { broker: text(input.broker, 80) } : {}),
    ...(ordered ? { candles, ...(input.contextCheck==='consistent'?{contextCheck:'consistent'}:{}) } : {}),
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
  const d=input.decisionContext;
  const decisionContext=!isImage&&side===0&&levels.length===0&&isObject(d)&&
    Number.isSafeInteger(d.savedAt)&&validTime(d.savedAt)&&typeof d.data==='string'&&typeof d.entry==='string'&&
    decisionSnapshotText(d)?{data:d.data,entry:d.entry,savedAt:d.savedAt}:null;
  return {
    id: input.id, symbol, interval, time: input.time, source: text(input.source, 80), mode, side, levels,
    note: text(input.note, 2000),
    ...(cadence === undefined ? {} : { cadence }),
    ...(horizon === undefined ? {} : { horizon }),
    ...(ruleVersion ? { ruleVersion } : {}),
    ...(input.source === 'CSV' && text(input.broker, 80) ? { broker: text(input.broker, 80) } : {}),
    ...(anchor ? { anchor } : {}),
    ...(decisionContext ? { decisionContext } : {}),
    ...(isImage ? { origin: 'image', image } : {}),
  };
}

// A saved chart decision context is provenance, not a trackable trade.
const readOnlyDecisionNote = entry => entry?.side===0 && Array.isArray(entry.levels) &&
  entry.levels.length===0 && Boolean(entry.decisionContext);

export function validateJournalOutcome(input, entry) {
  if (!isObject(input) || !outcomes.has(input.status) || !validTime(input.outcomeTime) ||
      !Number.isInteger(input.observed) || input.observed < 0 || input.observed > 240 ||
      (input.triggerTime !== null && !validTime(input.triggerTime))) return null;
  if (entry && (entry.origin === 'image' || readOnlyDecisionNote(entry) || input.outcomeTime <= entry.time ||
      (Number.isInteger(entry.horizon) && entry.horizon > 0 && input.observed > entry.horizon) ||
      (input.triggerTime !== null && input.triggerTime <= entry.time))) return null;
  if (input.triggerTime !== null && input.triggerTime > input.outcomeTime) return null;
  return { status: input.status, observed: input.observed, triggerTime: input.triggerTime, outcomeTime: input.outcomeTime };
}

const resultFor = (record, id) => record && Object.hasOwn(record, id) ? record[id] : undefined;

function parseUniqueRecords(records, validate, issue) {
  const seen = new Map();
  const clean = [];
  for (let index = 0; index < records.length; index++) {
    const entry = validate(records[index]);
    if (!entry) throw new Error(issue + ':' + (index + 1));
    const previous = seen.get(entry.id);
    if (previous) {
      // The outcomes map cannot disambiguate two different records sharing one ID.
      if (JSON.stringify(previous) !== JSON.stringify(entry)) throw new Error(issue + ':' + (index + 1));
      continue;
    }
    seen.set(entry.id, entry);
    clean.push(entry);
  }
  return clean;
}

export function parseJournalBackup(source) {
  if (typeof source !== 'string' || source.length > maxJournalBytes ||
      (/[^\u0000-\u007f]/.test(source) && new TextEncoder().encode(source).byteLength > maxJournalBytes)) throw new Error('size');
  let raw;
  try { raw = JSON.parse(source); } catch { throw new Error('json'); }
  if (!Array.isArray(raw) && (!isObject(raw) || raw.format !== format || ![2, journalSchemaVersion].includes(raw.version))) throw new Error('format');
  const entries = Array.isArray(raw) ? raw : raw.entries;
  if (!Array.isArray(entries)) throw new Error('format');
  if (entries.length > maxJournalEntries) throw new Error('size');
  const results = Object.create(null);
  const sanitized = parseUniqueRecords(entries, validateJournalEntry, 'entry');
  for (const entry of sanitized) {
    const outcome = validateJournalOutcome(resultFor(raw.results, entry.id), entry);
    if (outcome) results[entry.id] = outcome;
  }
  const paper = raw.version === 3 ? raw.paper ?? [] : [];
  if (!Array.isArray(paper) || paper.length > maxPaperJournalEntries) throw new Error('paper');
  const paperResults = Object.create(null);
  const decisions = parseUniqueRecords(paper, validatePaperEntry, 'paper');
  for (const decision of decisions) {
    const result = decision.decision === 'accept' ? validateJournalOutcome(resultFor(raw.paperResults, decision.id), decision) : null;
    if (result) paperResults[decision.id] = result;
  }
  return { entries: sanitized, results, paper: decisions, paperResults };
}

export function makeJournalBackup(entries, outcomesById, exportedAt = new Date().toISOString(), paper = [], paperOutcomes) {
  const clean = entries.map(validateJournalEntry).filter(Boolean);
  const results = Object.create(null);
  for (const entry of clean) {
    const outcome = validateJournalOutcome(resultFor(outcomesById, entry.id), entry);
    if (outcome) results[entry.id] = outcome;
  }
  const decisions = paper.map(validatePaperEntry).filter(Boolean);
  const paperResults = Object.create(null);
  for (const decision of decisions) {
    const result = decision.decision === 'accept' ? validateJournalOutcome(resultFor(paperOutcomes, decision.id), decision) : null;
    if (result && result.observed <= decision.horizon) paperResults[decision.id] = result;
  }
  return { format, version: journalSchemaVersion, exportedAt, entries: clean, results, paper: decisions, paperResults };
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
  // Keep the receipt, but do not carry an old invalid outcome forward.
  for(const entry of existing)if(readOnlyDecisionNote(entry))delete results[entry.id];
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


export function validatePaperEntry(input) {
  if (!isObject(input) || typeof input.id !== 'string' || !safeId.test(input.id) || !validTime(input.time) ||
      !safeCandle(input.anchor) || !['accept', 'skip'].includes(input.decision) ||
      !Number.isInteger(input.horizon) || input.horizon < 1 || input.horizon > 240 ||
      !Number.isFinite(input.createdAt) || input.createdAt <= 0 || input.createdAt > maxTimestamp * 1000) return null;
  const symbol = text(input.symbol, 80), interval = text(input.interval, 8), source = text(input.source, 80);
  const ruleVersion = text(input.ruleVersion, 48), mode = modes.has(input.mode) ? input.mode : '';
  if (!symbol || !/^\d{1,6}$/.test(interval) || !source || !ruleVersion || !mode) return null;
  const side = [-1, 1].includes(input.side) ? input.side : 0;
  const levels = numbers(input.levels, 3) ? [...input.levels] : [];
  if (input.decision === 'accept' && (!side || !levels.length ||
      (levels[0] - levels[1]) * side <= 0 || (levels[2] - levels[0]) * side <= 0)) return null;
  return {
    id: input.id, symbol, interval, source, time: input.time, anchor: [...input.anchor], decision: input.decision,
    note: text(input.note, 280), mode, ruleVersion, horizon: input.horizon, side, levels, createdAt: input.createdAt,
    ...(source === 'CSV' && text(input.broker, 80) ? { broker: text(input.broker, 80) } : {}),
  };
}

const brokerName = value => (value || '').trim().replace(/\s+/g, ' ').toLowerCase();
const anchorKey = record => JSON.stringify([record.symbol, String(record.interval || '').replace(/m$/, ''), record.source,
  brokerName(record.broker), record.time, record.anchor]);

export function mergePaperBackup(existing, priorResults, imported, incomingResults) {
  const paper = [...existing];
  const idIndex = new Map(paper.map(record => [record.id, record]));
  const anchorIndex = new Map(paper.map(record => [anchorKey(record), record]));
  const results = Object.assign(Object.create(null), priorResults);
  let added = 0, kept = 0, conflicts = 0, restoredResults = 0;
  for (const decision of imported) {
    const key = anchorKey(decision);
    const prior = idIndex.get(decision.id) || anchorIndex.get(key);
    if (prior) {
      kept++;
      const equivalent = anchorKey(prior) === key && ['decision','mode','side','ruleVersion','horizon','note','levels']
        .every(field => JSON.stringify(prior[field]) === JSON.stringify(decision[field]));
      if (!equivalent) { conflicts++; continue; }
    } else {
      if (paper.length >= maxPaperJournalEntries) throw new Error('paper-capacity');
      added++;
      paper.push(decision);
      idIndex.set(decision.id, decision);
      anchorIndex.set(key, decision);
    }
    const to = prior || decision;
    const outcome = to.decision === 'accept' ? validateJournalOutcome(resultFor(incomingResults, decision.id), to) : null;
    if (outcome && outcome.observed <= to.horizon && !validateJournalOutcome(resultFor(results, to.id), to)) {
      results[to.id] = outcome;
      restoredResults++;
    }
  }
  paper.sort((a, b) => b.createdAt - a.createdAt);
  return { paper, results, kept, added, conflicts, restoredResults };
}

export function indexLinkedJournalRecords(records) {
  const index = new Map();
  for (const record of records) {
    if (!record?.broker || record.origin === 'image' || !safeCandle(record.anchor)) continue;
    const key = anchorKey(record);
    if (!index.has(key)) index.set(key, []);
    index.get(key).push(record);
  }
  return index;
}

export function linkedJournalRecords(reading, index) {
  const image = reading?.image;
  if (image?.provenance !== 'same-source' || !image.broker || !image.candles?.length || !reading.interval) return [];
  const found = new Map();
  for (const [time, ...anchor] of image.candles) {
    const key = anchorKey({ symbol: reading.symbol, interval: reading.interval, source: 'CSV', broker: image.broker, time, anchor });
    for (const record of index.get(key) || []) found.set(record.id, record);
  }
  return [...found.values()];
}

export function equivalentJournalScenario(scenario, paper) {
  if (!scenario || !paper || anchorKey(scenario) !== anchorKey(paper) || !scenario.ruleVersion) return false;
  return ['mode','side','ruleVersion','horizon','levels']
    .every(field => JSON.stringify(scenario[field]) === JSON.stringify(paper[field]));
}
