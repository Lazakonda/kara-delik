import assert from 'node:assert/strict';
import { makeJournalBackup } from '../src/journal-backup.js';
import { makeWorkspaceBackup, parseWorkspaceBackup, validWorkspaceArchiveKey, validateWorkspaceArchives,
  collectBackupArchives, maxWorkspaceArchiveBars } from '../src/workspace-backup.js';
import { listArchiveEntries, previewArchiveRestore, restoreArchiveEntries } from '../src/archive-store.js';

const first = 'XAU/USD|1|broker:exness%20demo';
const second = 'BTC/USD|60';
const third = 'Natural Gas|240';
const bar = (t, p = 100) => [t,p,p+2,p-2,p+1];
const journal = makeJournalBackup([
  { id:'demo-1', symbol:'XAU/USD', source:'CSV', broker:'Exness Demo', time:60, interval:'1m' },
], {});
const archives = [{key:first,series:[bar(60),bar(120)]},{key:second,series:[bar(3600)]}];
const backup = makeWorkspaceBackup(journal, archives, '2026-12-08T19:00:00.000Z');
const parsed = parseWorkspaceBackup(JSON.stringify(backup));
assert.deepEqual(parsed.archives, archives);
const fractional={...backup,archives:[{key:first,series:[bar(60),bar(120.25)]}]};
assert.throws(()=>parseWorkspaceBackup(JSON.stringify(fractional)),error=>
  error.message==='archive-row'&&error.reason==='full-second'&&error.archiveNumber===1&&error.rowNumber===2);
assert.deepEqual(parseWorkspaceBackup(JSON.stringify(backup)).archives,archives);
const shiftedH4=[{key:third,series:[bar(18000),bar(46800)]}];
assert.deepEqual(parseWorkspaceBackup(JSON.stringify(makeWorkspaceBackup(journal,shiftedH4))).archives,shiftedH4,
  'a consistent non-zero H4 phase roundtrips; whole-timeframe gaps are valid');
const misaligned={...backup,archives:[archives[0],{key:third,series:[bar(18000),bar(43200)]}]};
assert.throws(()=>parseWorkspaceBackup(JSON.stringify(misaligned)),error=>
  error.message==='archive-row'&&error.reason==='interval-grid'&&error.archiveNumber===2&&error.rowNumber===2,
  'backups cannot bypass the same candle-grid rule used by CSV import');

assert.equal(parsed.journalBackup.entries[0].broker,'Exness Demo');
assert.equal(parsed.journalBackup.paper.length,0);
for (const key of [first,second,third,'EUR/USD|5|broker:%C3%B6zel']) assert(validWorkspaceArchiveKey(key));
for (const key of ['XAU/USD|1|broker:%XX','XAU/USD|1|broker:%00','XAU/USD|0','XAU/USD|1|source:evil','XAU/USD|1|broker:Mixed','XAU/USD|1|','XAU/USD|01','XAU/USD|1|broker:a|b']) assert(!validWorkspaceArchiveKey(key));
assert.throws(()=>validateWorkspaceArchives([...archives,archives[0]]),/archive-key/);
assert.throws(()=>validateWorkspaceArchives([{key:first,series:[bar(120),bar(60)]}]),/archive-row/);
assert.throws(()=>validateWorkspaceArchives([{key:first,series:[[60,100,97,98,101]]}]),/archive-row/);
assert.throws(()=>validateWorkspaceArchives([{key:first,series:[bar(60,Infinity)]}]),/archive-row/);
assert.throws(()=>parseWorkspaceBackup(JSON.stringify({...backup,version:2})),/^Error: format$/);
assert.throws(()=>parseWorkspaceBackup(JSON.stringify({...backup,journal:[]})),/journal-format/);

// Same-key durable and session records must survive a full export/import.
const session = new Map([
  [first, { memoryOnly:true, series:[bar(120),bar(180)] }],
  [third, { memoryOnly:true, series:[bar(14400)] }],
  [second, { memoryOnly:false, series:[bar(7200)] }], // stale cached copy
]);
const collected = collectBackupArchives(archives, session);
assert.equal(collected.partial,false);
assert.deepEqual(parseWorkspaceBackup(JSON.stringify(makeWorkspaceBackup(journal,collected.files))).archives, [
  {key:first,series:[bar(60),bar(120),bar(180)]}, archives[1], {key:third,series:[bar(14400)]},
]);
assert.deepEqual(archives[0].series,[bar(60),bar(120)]);
assert.deepEqual(session.get(first).series,[bar(120),bar(180)]);
assert.throws(()=>collectBackupArchives(archives,new Map([[first,{memoryOnly:true,series:[bar(120,80)]}]])), /archive-backup-conflict/);
assert.throws(()=>collectBackupArchives([{key:third,series:[bar(14400)]}],new Map([[third,{memoryOnly:true,series:[bar(18000)]}]])),
  /archive-phase-conflict/,'backup must not merge incompatible durable/session schedules');
assert.deepEqual(collectBackupArchives(null,session),{partial:true,files:[
  {key:first,series:[bar(120),bar(180)]},{key:third,series:[bar(14400)]},
]});

// Each fake transaction stages its changes and commits only after all requests succeed.
let failWriteKey;
const disk = new Map([[first,[bar(60,80),bar(120)]],[third,[bar(14400)]]]);
const clone = x => structuredClone(x);
function makeStore() {
  const staged = new Map(disk);
  let aborted=false, pending=0;
  const tx={error:null, abort() {
    aborted=true;
    tx.onabort?.();
  }, objectStore() {
    return {
      get(key) {
        const req={};
        enqueue(()=>{
          req.result=clone(staged.get(key)); req.onsuccess?.();
        });
        return req;
      },
      put(val,key) {
        enqueue(()=>{
          if (key===failWriteKey) {tx.error=new Error('simulated-quota');tx.abort();}
          else staged.set(key,clone(val));
        });
      },
      openCursor() {
        const req={};
        const entries=[...staged];
        const next=()=>{
          const pair=entries.shift();
          enqueue(()=>{
            req.result=pair ? { key:pair[0],value:clone(pair[1]),continue:next } : null;
            req.onsuccess?.();
          });
        };
        next();
        return req;
      },
    };
  }};
  function enqueue(cb) {
    pending++;
    queueMicrotask(()=>{
      if(aborted)return;
      cb();
      if(--pending===0 && !aborted) {
        disk.clear(); for(const pair of staged)disk.set(...pair);
        tx.oncomplete?.();
      }
    });
  }
  return tx;
}
globalThis.indexedDB={open(){
  const req={result:{transaction:makeStore}};
  queueMicrotask(()=>req.onsuccess?.());
  return req;
}};
assert.deepEqual(await listArchiveEntries(), [
  { key:first,series:[bar(60,80),bar(120)] },{ key:third,series:[bar(14400)] },
]);
const result=await restoreArchiveEntries(parsed.archives);
assert.deepEqual(result,{archives:2,added:1,kept:1,conflicts:1});
assert.deepEqual(disk.get(first),[bar(60,80),bar(120)]);
assert.deepEqual(disk.get(second),[bar(3600)]);
const incomingDuringPreview=[{key:first,series:[bar(180)]},{key:third,series:[bar(28800)]}];
const oldPreview=await previewArchiveRestore(incomingDuringPreview);
assert.equal(oldPreview.added,2);
disk.set(third,[bar(14400),bar(28800,80)]);
const afterOtherTab=clone([...disk]);
await assert.rejects(restoreArchiveEntries(incomingDuringPreview,oldPreview),/archive-preview-changed/);
assert.deepEqual([...disk],afterOtherTab,'a changed preview aborts all writes, including the other archive');
const freshPreview=await previewArchiveRestore(incomingDuringPreview);
assert.equal(freshPreview.added,1);
assert.equal(freshPreview.conflicts,1);
assert.deepEqual(await restoreArchiveEntries(incomingDuringPreview,freshPreview),freshPreview);
disk.set(first,[bar(60,80),bar(120)]);
disk.set(third,[bar(14400),bar(28800,80)]);
const sameTotalsInput=[{key:first,series:[bar(180)]},{key:third,series:[bar(28800),bar(43200)]}];
const oldSameTotals=await previewArchiveRestore(sameTotalsInput);
disk.set(third,[bar(14400),bar(43200,80)]);
const afterSameTotals=clone([...disk]);
const refreshedSameTotals=await previewArchiveRestore(sameTotalsInput);
assert.deepEqual(refreshedSameTotals,oldSameTotals,'same total, different candle would be imported');
await assert.rejects(restoreArchiveEntries(sameTotalsInput,oldSameTotals),/archive-preview-changed/);
assert.deepEqual([...disk],afterSameTotals,'no write from a preview with switched candle outcomes');
assert.deepEqual(await restoreArchiveEntries(sameTotalsInput,refreshedSameTotals),refreshedSameTotals);
disk.set(first,[bar(60,80),bar(120)]);
disk.set(third,[bar(14400)]);
const priorPhase=clone([...disk]);
await assert.rejects(previewArchiveRestore([{key:third,series:[bar(18000)]}]),/archive-phase-conflict/);
await assert.rejects(restoreArchiveEntries([{key:first,series:[bar(180)]},{key:third,series:[bar(18000)]}]),/archive-phase-conflict/);
assert.deepEqual([...disk],priorPhase,'different phase aborts the whole transaction, including earlier staged additions');
failWriteKey=third;
await assert.rejects(restoreArchiveEntries([{key:first,series:[bar(180)]},{key:third,series:[bar(28800)]}]),/simulated-quota/);
assert.equal(disk.get(first).length,2); // the other write was rolled back as well
assert.equal(disk.get(third).length,1);
failWriteKey=null;
const atLimit=Array.from({length:maxWorkspaceArchiveBars},(_,i)=>bar((i+1)*3600));
disk.set(second,atLimit);
assert.throws(()=>collectBackupArchives([{key:second,series:atLimit}],
  new Map([[second,{memoryOnly:true,series:[bar((maxWorkspaceArchiveBars+1)*3600)]}]])), /archives-size/);
await assert.rejects(restoreArchiveEntries([{key:first,series:[bar(180)]},{key:second,series:[bar((maxWorkspaceArchiveBars+1)*3600)]}]),/archives-size/);
assert.equal(disk.get(first).length,2);
assert.equal(disk.get(second).length,maxWorkspaceArchiveBars);
assert.deepEqual(await restoreArchiveEntries([]),{archives:0,added:0,kept:0,conflicts:0});
console.log('Workspace JSON, archive key/row validation, atomic restore, conflicts and cap tests passed.');

const {freezeTradePlan}=await import('../src/trade-follow.js');
const item={plan:freezeTradePlan('BTC/USD','5',{
  source:'Kraken',closedAt:1740000000,mode:'breakout',direction:1,entry:100,stop:98,target:105},12),savedAt:1740000001};
const withWatch=makeWorkspaceBackup(journal,archives,'2026-12-08T19:00:00.000Z',undefined,[item]);
assert.deepEqual(parseWorkspaceBackup(JSON.stringify(withWatch)).tradeWatch[0].plan,item.plan);
assert.equal(parsed.tradeWatch,undefined,'Older backups remain compatible');
for(const items of [[item,item],[{...item,savedAt:0}],[{...item,lastOutcome:{status:'target'}}],{}]){
  assert.throws(()=>parseWorkspaceBackup(JSON.stringify({...withWatch,tradeWatch:items})),/trade-watch-format/);
}
