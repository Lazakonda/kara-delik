import { ensureCompatibleArchivePhases, maxWorkspaceArchiveBars, maxWorkspaceArchives, maxWorkspaceTotalBars, validateWorkspaceArchives } from './workspace-backup.js?v=99896';

let archiveDatabase;

function openArchiveDatabase() {
  if (archiveDatabase) return archiveDatabase;
  const opening = new Promise((resolve, reject) => {
    const request = indexedDB.open('adam-milky-way-history', 1);
    let settled=false;
    const fail=error=>{
      if(settled)return;
      settled=true;clearTimeout(timer);reject(error);
    };
    const timer=setTimeout(()=>fail(new DOMException('Archive database did not open','TimeoutError')),10000);
    request.onupgradeneeded=()=>{
      if(settled){request.transaction.abort();return;}
      request.result.createObjectStore('archives');
    };
    request.onblocked=()=>fail(new Error('archive-database-blocked'));
    request.onsuccess=()=>{
      const database=request.result;
      if(settled){database.close();return;}
      settled=true;clearTimeout(timer);
      database.onversionchange=()=>{
        database.close();
        if(archiveDatabase===opening)archiveDatabase=null;
      };
      resolve(database);
    };
    request.onerror=()=>fail(request.error);
  });
  archiveDatabase=opening;
  opening.catch(()=>{if(archiveDatabase===opening)archiveDatabase=null;});
  return opening;
}

export async function loadArchive(key) {
  const database = await openArchiveDatabase();
  return new Promise((resolve, reject) => {
    const transaction=database.transaction('archives');
    const request=transaction.objectStore('archives').get(key);
    request.onsuccess=()=>{
      const series=request.result;
      try {
        if(series!==undefined&&(!Array.isArray(series)||series.length))validateWorkspaceArchives([{key,series}]);
        resolve(series);
      } catch(error) {
        reject(new Error('archive-invalid',{cause:error}));
      }
    };
    request.onerror=()=>reject(request.error);
    transaction.onabort=()=>reject(transaction.error||new Error('archive-unavailable'));
  });
}

export function mergeCandles(previous, added, limit = Infinity) {
  const candles = new Map();
  for (const group of [previous, added]) {
    for (const bar of group) candles.set(bar[0], bar);
  }
  if (candles.size > limit) throw new Error('size');
  return [...candles.values()].sort((a, b) => a[0] - b[0]);
}

export function mergeArchive(previous, added, limit) {
  const series = mergeCandles(previous, added, limit);
  const former = new Map(previous.map(bar => [bar[0], bar]));
  const changed = series.filter(bar => {
    const old = former.get(bar[0]);
    return old && old.some((value, index) => value !== bar[index]);
  }).length;
  return { series, changed };
}

export async function mergeStoredArchive(key, added, limit) {
  const database = await openArchiveDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('archives', 'readwrite');
    const store = transaction.objectStore('archives');
    let merged;
    let failure;
    const existing = store.get(key);
    existing.onsuccess = () => {
      try {
        merged = mergeArchive(existing.result ?? [], added, limit);
        store.put(merged.series, key);
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    transaction.oncomplete = () => resolve(merged);
    transaction.onabort = () => reject(failure || transaction.error || new DOMException('Archive transaction aborted', 'AbortError'));
  });
}


/** A previewed archive must not overwrite another tab or a concurrent import. */
export async function replaceArchiveIfUnchanged(key, expected, next) {
  const database = await openArchiveDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('archives', 'readwrite');
    const store = transaction.objectStore('archives');
    const request = store.get(key);
    let mismatch = false;
    request.onsuccess = () => {
      const saved = request.result ?? [];
      mismatch = saved.length !== expected.length || saved.some((bar, i) => {
        const prior = expected[i];
        return bar.length !== prior.length || bar.some((value, column) => value !== prior[column]);
      });
      if (mismatch) transaction.abort();
      else if (next.length) store.put(next, key);
      else store.delete(key);
    };
    transaction.oncomplete = () => resolve();
    transaction.onabort = () => reject(mismatch ? new Error('archive-changed') : transaction.error || new Error('archive-unavailable'));
  });
}

export async function listArchiveEntries() {
  const database = await openArchiveDatabase();
  return new Promise((resolve, reject) => {
    const entries = [];
    let totalBars = 0;
    const transaction = database.transaction('archives', 'readonly');
    const request = transaction.objectStore('archives').openCursor();
    let failure;
    request.onsuccess = () => {
      const cursor = request.result;
      if (!cursor) return;
      try {
        const entry = { key: cursor.key, series: cursor.value };
        validateWorkspaceArchives([entry]);
        totalBars += entry.series.length;
        if (entries.length === maxWorkspaceArchives || totalBars > maxWorkspaceTotalBars) throw new Error('archives-size');
        entries.push(entry);
        cursor.continue();
      } catch (error) {
        failure = error;
        transaction.abort();
      }
    };
    transaction.oncomplete = () => resolve(entries);
    transaction.onabort = () => reject(failure || transaction.error || new Error('archive-unavailable'));
  });
}

function combineArchiveRestore(existing, backup, decisions) {
  if (!Array.isArray(existing) || existing.length > maxWorkspaceArchiveBars) throw new Error('archive-rows');
  const rows = new Map(existing.map(bar => [bar[0], bar]));
  let added = 0, kept = 0, conflicts = 0;
  for (let i=0;i<backup.length;i++) {
    const bar=backup[i],old=rows.get(bar[0]);
    if (old) {
      if (bar.every((value, column) => value === old[column])) {decisions[i]=1;kept++;}
      else {decisions[i]=2;conflicts++;}
      continue;
    }
    rows.set(bar[0], bar);
    added++;
    if (rows.size > maxWorkspaceArchiveBars) throw new Error('archives-size');
  }
  return { series: added ? [...rows.values()].sort((a, b) => a[0] - b[0]) : existing, added, kept, conflicts };
}

// A preview's totals are for display. Keep each candle decision privately so
// offsetting changes in another tab cannot make an old approval appear valid.
const archivePreviewDecisions=new WeakMap();

/** Non-destructive, all-or-nothing within IndexedDB, even if an individual archive exceeds its cap. */
export function previewArchiveRestore(entries) {return applyArchiveRestore(entries,false);}
export function restoreArchiveEntries(entries,expected) {return applyArchiveRestore(entries,true,expected);}
async function applyArchiveRestore(entries,write,expected) {
  validateWorkspaceArchives(entries);
  const totals = { archives: entries.length, added: 0, kept: 0, conflicts: 0 };
  if (!entries.length) return totals;
  const baseline=expected?archivePreviewDecisions.get(expected):null;
  if(expected&&(!baseline||baseline.size!==entries.length))throw new Error('archive-preview-changed');
  const preview=write?null:new Map();
  const database = await openArchiveDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('archives', write?'readwrite':'readonly');
    const store = transaction.objectStore('archives');
    let failure, remaining=entries.length;
    for (const { key, series } of entries) {
      const request = store.get(key);
      request.onsuccess = () => {
        if (failure) return;
        try {
          const existing = request.result ?? [];
          if (existing.length) validateWorkspaceArchives([{ key, series: existing }]);
          ensureCompatibleArchivePhases(key,existing,series);
          const decisions=new Uint8Array(series.length);
          const merged = combineArchiveRestore(existing,series,decisions);
          if (baseline) {
            const prior=baseline.get(key);
            if(!prior||prior.length!==decisions.length||decisions.some((value,i)=>value!==prior[i]))
              throw new Error('archive-preview-changed');
          }
          preview?.set(key,decisions);
          totals.added += merged.added;
          totals.kept += merged.kept;
          totals.conflicts += merged.conflicts;
          if(--remaining===0&&expected&&['archives','added','kept','conflicts'].some(key=>totals[key]!==expected[key]))
            throw new Error('archive-preview-changed');
          if (write&&merged.added) store.put(merged.series, key);
        } catch (error) {
          failure = error;
          transaction.abort();
        }
      };
    }
    transaction.oncomplete = () => {
      if(preview)archivePreviewDecisions.set(totals,preview);
      resolve(totals);
    };
    transaction.onabort = () => reject(failure || transaction.error || new Error('archive-unavailable'));
  });
}
