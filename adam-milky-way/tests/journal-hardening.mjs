import assert from 'node:assert/strict';
import { makeJournalBackup, parseJournalBackup, maxJournalBytes } from '../src/journal-backup.js';
import { parseWorkspaceBackup } from '../src/workspace-backup.js';

const scenario = {
  id:'scenario-1', symbol:'XAU/USD', source:'CSV', broker:'Synthetic', interval:'1m',
  time:60, anchor:[100,102,98,101], levels:[100,95,110], side:1, horizon:6, ruleVersion:'test', mode:'breakout',
};
const decision = { ...scenario, id:'paper-1', interval:'1', decision:'accept', createdAt:1000 };
const result = {status:'target',observed:2,triggerTime:120,outcomeTime:180};
const backup = makeJournalBackup([scenario], {'scenario-1':result}, undefined, [decision], {'paper-1':result});
const encode = JSON.stringify;

// An outcome is keyed by ID. Two distinct records with one ID make its provenance ambiguous.
assert.throws(() => parseJournalBackup(encode({...backup,entries:[scenario,{...scenario, note:'conflicting'}]})), /^Error: entry:2$/);
assert.throws(() => parseJournalBackup(encode({...backup,paper:[decision,{...decision,decision:'skip'}]})), /^Error: paper:2$/);
assert.throws(() => parseJournalBackup(encode([scenario,{...scenario,time:120}])), /^Error: entry:2$/);
const duplicate = parseJournalBackup(encode({...backup,entries:[scenario,scenario],paper:[decision,decision]}));
assert.equal(duplicate.entries.length,1);
assert.equal(duplicate.paper.length,1);
assert.deepEqual(duplicate.results['scenario-1'],result);
assert.deepEqual(duplicate.paperResults['paper-1'],result);

const excessive = {...result,observed:7};
const invalidResult = parseJournalBackup(encode({...backup,results:{'scenario-1':excessive},paperResults:{'paper-1':excessive}}));
assert.equal(invalidResult.entries.length,1);
assert.equal(invalidResult.paper.length,1);
assert.equal(invalidResult.results['scenario-1'],undefined);
assert.equal(invalidResult.paperResults['paper-1'],undefined);

const nearLimit = encode({...backup,comment:'ğ'.repeat(1_100_000)});
assert(nearLimit.length < maxJournalBytes);
assert(Buffer.byteLength(nearLimit,'utf8') > maxJournalBytes);
assert.throws(()=>parseJournalBackup(nearLimit),/^Error: size$/);
const workspace = {format:'ADAM-Milky-Way-Workspace',version:1,journal:JSON.parse(nearLimit),archives:[]};
assert.throws(()=>parseWorkspaceBackup(encode(workspace)),/^Error: journal-size$/);
assert.equal(parseJournalBackup(encode({...backup,comment:'ğ'.repeat(40)})).entries.length,1);
console.log('Journal hardening: atomic duplicate-ID rejection, benign duplicate dedup, outcome horizon, true UTF-8 cap, and nested workspace validation passed.');
