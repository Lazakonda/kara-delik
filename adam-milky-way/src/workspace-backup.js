import { makeJournalBackup, parseJournalBackup } from './journal-backup.js?v=61';

const format = 'ADAM-Milky-Way-Workspace';
const version = 1;
export const maxWorkspaceBackupBytes = 64_000_000;
export const maxWorkspaceArchives = 512;
export const maxWorkspaceArchiveBars = 160_000;
export const maxWorkspaceTotalBars = 800_000;
const maxTime = 253402300799;

export function validWorkspaceArchiveKey(key) {
  if (typeof key !== 'string' || key.length > 1300) return false;
  const parts = key.split('|');
  if (parts.length !== 2 && parts.length !== 3) return false;
  const [symbol, interval, source] = parts;
  if (!symbol || symbol.length > 80 || symbol !== symbol.trim() ||
      /[\u0000-\u001f\u007f]/.test(symbol) || !/^[1-9]\d{0,4}$/.test(interval) ||
      Number(interval) > 1440) return false;
  if (!source) return parts.length === 2;
  if (!source.startsWith('broker:')) return false;
  try {
    const broker = decodeURIComponent(source.slice(7));
    return broker.length > 0 && broker.length <= 64 && !/[\u0000-\u001f\u007f]/.test(broker) &&
      broker.trim().replace(/\s+/g, ' ').toLowerCase() === broker && encodeURIComponent(broker) === source.slice(7);
  } catch {
    return false;
  }
}

function validBar(bar, previous) {
  return Array.isArray(bar) && bar.length === 5 && Number.isFinite(bar[0]) &&
    bar[0] > previous && bar[0] <= maxTime && Number.isFinite(bar[1]) &&
    Number.isFinite(bar[2]) && Number.isFinite(bar[3]) && Number.isFinite(bar[4]) &&
    bar[2] >= Math.max(bar[1], bar[4]) && bar[3] <= Math.min(bar[1], bar[4]);
}

export function validateWorkspaceArchives(entries) {
  if (!Array.isArray(entries)) throw new Error('archives-format');
  if (entries.length > maxWorkspaceArchives) throw new Error('archives-size');
  const seen = new Set();
  let total = 0;
  for (const entry of entries) {
    const { key, series } = entry ?? {};
    if (!validWorkspaceArchiveKey(key) || seen.has(key)) throw new Error('archive-key');
    seen.add(key);
    if (!Array.isArray(series) || !series.length) throw new Error('archive-rows');
    total += series.length;
    if (series.length > maxWorkspaceArchiveBars || total > maxWorkspaceTotalBars) throw new Error('archives-size');
    let previous = 0;
    for (const bar of series) {
      if (!validBar(bar, previous)) throw new Error('archive-row');
      previous = bar[0];
    }
  }
  return entries;
}

function parseJournalPart(journal) {
  if (!journal || Array.isArray(journal)) throw new Error('journal-format');
  try { return parseJournalBackup(JSON.stringify(journal)); }
  catch (error) { throw new Error('journal-' + error.message); }
}

export function collectBackupArchives(persistent, current) {
  const files = new Map((persistent ?? []).map(({key,series})=>[key,{key,series}]));
  for(const [key,archive] of current){
    if(archive?.memoryOnly && archive.series?.length)files.set(key,{key,series:archive.series});
  }
  return {files:[...files.values()],partial:persistent===null};
}

export function makeWorkspaceBackup(journalBackup, archives, exportedAt = new Date().toISOString()) {
  const parsed = parseJournalPart(journalBackup);
  const journal = makeJournalBackup(parsed.entries, parsed.results, exportedAt, parsed.paper, parsed.paperResults);
  return { format, version, exportedAt, journal, archives: validateWorkspaceArchives(archives).map(({ key, series }) => ({ key, series })) };
}

export function parseWorkspaceBackup(text) {
  if (typeof text !== 'string' || text.length > maxWorkspaceBackupBytes) throw new Error('size');
  // Fast reject oversized files; non-ASCII metadata can take more than one byte.
  if (/[^\u0000-\u007f]/.test(text) && new Blob([text]).size > maxWorkspaceBackupBytes) throw new Error('size');
  let backup;
  try { backup = JSON.parse(text); } catch { throw new Error('json'); }
  if (!backup || Array.isArray(backup) || backup.format !== format || backup.version !== version) throw new Error('format');
  const journalBackup = parseJournalPart(backup.journal);
  const archives = validateWorkspaceArchives(backup.archives).map(({ key, series }) => ({ key, series }));
  return { journalBackup, archives };
}
