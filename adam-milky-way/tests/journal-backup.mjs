import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const source = readFileSync(new URL('../src/journal-backup.js', import.meta.url), 'utf8');
const {
  journalInterval, makeJournalBackup, mergeJournalBackup, parseJournalBackup,
  validateJournalEntry, validateJournalOutcome, maxJournalEntries, validatePaperEntry, mergePaperBackup,
  indexLinkedJournalRecords, linkedJournalRecords, equivalentJournalScenario,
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
assert.equal(backup.version, 3);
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

const broker = 'Test Broker';
const scenario = validateJournalEntry({ ...entry, broker, horizon: 12, side: 1, ruleVersion: 'rules-1' });
const paper = validatePaperEntry({
  ...scenario, id: 'paper-1', interval: '60', decision: 'accept', createdAt: 1704000000 * 1000, document: 'private',
});
assert(paper);
assert.equal(paper.document, undefined);
assert(equivalentJournalScenario(scenario, paper));
assert(!equivalentJournalScenario(scenario, { ...paper, horizon: 6 }));
const migrated = parseJournalBackup(JSON.stringify({ ...backup, version: 2 }));
assert.equal(migrated.entries.length, 2);
assert.deepEqual(migrated.paper, []);
const complete = makeJournalBackup([scenario], { a: outcome }, undefined, [paper], { 'paper-1': outcome });
const parsed = parseJournalBackup(JSON.stringify(complete));
assert.deepEqual(parsed.paper, [paper]);
assert.deepEqual(parsed.paperResults['paper-1'], outcome);
assert.throws(() => parseJournalBackup(JSON.stringify({ ...complete, paper: [null] })), /paper:1/);
assert.equal(mergePaperBackup([], {}, parsed.paper, parsed.paperResults).restoredResults, 1);
assert.equal(mergePaperBackup([paper], {}, parsed.paper, parsed.paperResults).added, 0);
assert.equal(mergePaperBackup([paper], {}, [{ ...paper, id: 'new-id', decision: 'skip' }], {}).conflicts, 1);
assert.equal(mergePaperBackup([paper], {}, [{ ...paper, id: 'new-id' }], { 'new-id': outcome }).results[paper.id].status, 'target');

const candles = [[entry.time, ...entry.anchor], [entry.time + 3600, 120, 126, 115, 125]];
const same = validateJournalEntry({ ...picture, image: { ...picture.image, broker: 'TEST  BROKER', candles, provenance: 'same-source' } });
assert.deepEqual(same.image.candles, candles);
const paperOther = { ...paper, id: 'paper-2', broker: 'Test Broker 2' };
const altered = { ...scenario, id: 'c', anchor:[120, 125, 118, 122] };
assert.deepEqual(linkedJournalRecords(same, indexLinkedJournalRecords([scenario, paper, paperOther, altered])), [scenario, paper]);
const other = validateJournalEntry({ ...picture, image: { ...same.image, provenance: 'other-source' } });
assert(!Object.hasOwn(other.image, 'candles'));
assert.deepEqual(linkedJournalRecords(other, indexLinkedJournalRecords([scenario])), []);
assert(!JSON.stringify(makeJournalBackup([same], {}, undefined, [paper], {})).includes('private'));
console.log('journal v3 backup: v2 and legacy import, paper outcomes, non-destructive conflicts, privacy, and exact broker/anchor links passed');


const corroborated=validateJournalEntry({...same,image:{...same.image,contextCheck:'consistent'}});
assert.equal(corroborated.image.contextCheck,'consistent');
assert.equal(same.image.contextCheck,undefined,'Old backups do not retroactively become corroborated');
assert.equal(validateJournalEntry({...same,image:{...same.image,candles:[],contextCheck:'consistent'}}).image.contextCheck,undefined);
const {readFileSync}=await import('node:fs');
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
assert.match(app,/entry\.image\.candles\?\.length && entry\.image\.contextCheck === 'consistent'/);
assert.match(app,/candles: matched && imageMatch\.provenance === 'same-source' && imageMatch\.contextCheck === 'consistent'/);
