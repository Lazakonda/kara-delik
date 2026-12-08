import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../src/journal-backup.js', import.meta.url), 'utf8');
const {
  journalInterval, makeJournalBackup, mergeJournalBackup, parseJournalBackup,
  validateJournalEntry, validateJournalOutcome, maxJournalEntries,
} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
const entry = validateJournalEntry({
  id: 'a', symbol: 'XAU/USD', interval: '60m', mode: 'breakout', source: 'CSV',
  time: 1704000000, levels: [123, 121, 127], anchor: [120, 124, 118, 122], note: 'one',
});
const outcome = validateJournalOutcome({ status: 'target', observed: 3, triggerTime: 1704003600, outcomeTime: 1704014400 }, entry);
const picture = validateJournalEntry({
  ...entry, id: 'b', origin: 'image', image: { axis: 'missing', match: 'match', start: 1704000000, end: 1704014400, bodies: 32,
  source: 'archive', screenshot: 'data:private-photo' }, file: 'personal.jpg',
});
assert.deepEqual(picture.levels, []);
assert(!Object.hasOwn(picture, 'anchor'));
assert(!Object.hasOwn(picture.image, 'screenshot'));
assert.equal(validateJournalOutcome(outcome, picture), null);
const backup = makeJournalBackup([entry, picture], { a: outcome, b: outcome }, '2026-01-01T00:00:00.000Z');
assert.equal(backup.version, 2);
assert(!JSON.stringify(backup).includes('private-photo'));
const imported = parseJournalBackup(JSON.stringify(backup));
assert.equal(imported.entries.length, 2);
assert.deepEqual(imported.results.a, outcome);
assert.equal(imported.results.b, undefined);
const restored = mergeJournalBackup([entry], {}, imported);
assert.equal(restored.added, 1);
assert.equal(restored.kept, 1);
assert.equal(restored.restoredResults, 1);
assert.equal(mergeJournalBackup(restored.entries, restored.results, imported).added, 0);
const copy = { ...entry, id: 'duplicate-id' };
const collision = { ...entry, note: 'different entry with same id' };
const merges = mergeJournalBackup([entry], {}, parseJournalBackup(JSON.stringify([copy, collision])));
assert.equal(merges.kept, 2);
assert.equal(merges.conflicts, 1);
assert.deepEqual(merges.entries, [entry]);
assert.deepEqual(parseJournalBackup(JSON.stringify([entry])).entries, [entry]);
assert.equal(journalInterval({ cadence: 300 }), '5m');
assert.throws(() => parseJournalBackup('broken'), /json/);
assert.throws(() => parseJournalBackup('{"format":"other","entries":[]}'), /format/);
assert.throws(() => parseJournalBackup(JSON.stringify([entry, { ...entry, id: 'bad id' }])), /entry:2/);
assert.throws(() => mergeJournalBackup(Array(maxJournalEntries).fill(entry), {}, { entries: [picture], results: {} }), /capacity/);
assert.equal(validateJournalOutcome({ ...outcome, observed: 12345 }, entry), null);
assert.equal(validateJournalOutcome({ ...outcome, outcomeTime: entry.time }, entry), null);
console.log('journal backup: versioned and legacy import, privacy allowlist, chronological outcome validation, conflicts and capacity passed');
