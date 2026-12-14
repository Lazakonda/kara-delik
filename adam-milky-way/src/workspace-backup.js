import { normalizeReviewSettings } from './review-settings.js?v=99149';
import { makeJournalBackup, parseJournalBackup } from './journal-backup.js?v=99177';

import { cleanTradeWatchItems } from './trade-watch.js?v=99270';

const format = 'ADAM-Milky-Way-Workspace';
const legacyVersion = 1, preferencesVersion = 2;
const maximumFavorites = 512;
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
  return Array.isArray(bar) && bar.length === 5 && Number.isSafeInteger(bar[0]) &&
    bar[0] > previous && bar[0] <= maxTime && Number.isFinite(bar[1]) &&
    Number.isFinite(bar[2]) && Number.isFinite(bar[3]) && Number.isFinite(bar[4]) &&
    bar[2] >= Math.max(bar[1], bar[4]) && bar[3] <= Math.min(bar[1], bar[4]);
}

const archiveStep = key => Number(key.split('|')[1]) * 60;

export function ensureCompatibleArchivePhases(key, first, second) {
  if (!first.length || !second.length) return;
  const step = archiveStep(key);
  if (first[0][0] % step !== second[0][0] % step) throw new Error('archive-phase-conflict');
}

export function validateWorkspaceArchives(entries) {
  if (!Array.isArray(entries)) throw new Error('archives-format');
  if (entries.length > maxWorkspaceArchives) throw new Error('archives-size');
  const seen = new Set();
  let total = 0;
  for (const [archiveIndex,entry] of entries.entries()) {
    const { key, series } = entry ?? {};
    if (!validWorkspaceArchiveKey(key) || seen.has(key)) throw new Error('archive-key');
    seen.add(key);
    if (!Array.isArray(series) || !series.length) throw new Error('archive-rows');
    total += series.length;
    if (series.length > maxWorkspaceArchiveBars || total > maxWorkspaceTotalBars) throw new Error('archives-size');
    const step = archiveStep(key);
    let previous = 0, phase;
    for (const [row,bar] of series.entries()) {
      if (!validBar(bar, previous)) throw Object.assign(new Error('archive-row'), {
        archiveNumber:archiveIndex+1,rowNumber:row+1,reason:
          Array.isArray(bar)&&Number.isFinite(bar[0])&&!Number.isSafeInteger(bar[0])?'full-second':'invalid-candle',
      });
      const phaseAtRow = bar[0] % step;
      if (row > 0 && phaseAtRow !== phase) throw Object.assign(new Error('archive-row'), {
        archiveNumber:archiveIndex+1,rowNumber:row+1,reason:'interval-grid',
      });
      phase = phaseAtRow;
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

function mergeBackupArchiveSeries(saved, session) {
  const merged = [];
  let i = 0, j = 0;
  while (i < saved.length || j < session.length) {
    const durable = saved[i], temporary = session[j];
    if (!temporary || (durable && durable[0] < temporary[0])) {
      merged.push(durable);
      i++;
    } else if (!durable || temporary[0] < durable[0]) {
      merged.push(temporary);
      j++;
    } else {
      // A workspace backup can carry only one candle per archive/timestamp.
      // Do not silently choose a value or mark an incomplete file complete.
      if (!durable.every((value, column) => value === temporary[column])) throw new Error('archive-backup-conflict');
      merged.push(durable);
      i++;
      j++;
    }
    if (merged.length > maxWorkspaceArchiveBars) throw new Error('archives-size');
  }
  return merged;
}

export function collectBackupArchives(persistent, current) {
  const saved = validateWorkspaceArchives(persistent ?? []);
  const files = new Map(saved.map(({key,series})=>[key,{key,series}]));
  let total = saved.reduce((sum, {series}) => sum + series.length, 0);
  for (const [key,archive] of current) {
    if (!archive?.memoryOnly || !archive.series?.length) continue;
    const session = {key,series:archive.series};
    validateWorkspaceArchives([session]);
    const previous = files.get(key);
    if (previous) ensureCompatibleArchivePhases(key,previous.series,session.series);
    const series = previous ? mergeBackupArchiveSeries(previous.series, session.series) : session.series;
    total += series.length - (previous?.series.length ?? 0);
    if ((!previous && files.size >= maxWorkspaceArchives) || total > maxWorkspaceTotalBars) throw new Error('archives-size');
    files.set(key,{key,series});
  }
  return {files:[...files.values()],partial:persistent===null};
}

export function sanitizeWorkspacePreferences(input) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const normalized = {};
  if (Array.isArray(input.favorites)) {
    const favorites = [...new Set(input.favorites.slice(0, maximumFavorites).filter(value =>
      typeof value === 'string' && value.length > 0 && value.length <= 80 && value.trim() === value &&
      !/[\u0000-\u001f\u007f]/.test(value)))];
    if (!input.favorites.length || favorites.length) normalized.favorites = favorites;
  }
  const review=normalizeReviewSettings(input.reviewSettings);
  if(review)normalized.reviewSettings=review;
  if (['tr','en'].includes(input.language)) normalized.language = input.language;
  const display = input.chartDisplay;
  if (display && typeof display === 'object' && !Array.isArray(display) && typeof display.wide === 'boolean' &&
      (display.height === null || (Number.isFinite(display.height) && display.height >= 280 && display.height <= 1400))) {
    normalized.chartDisplay = { height: display.height, wide: display.wide };
  }
  return Object.keys(normalized).length ? normalized : null;
}

/** Copy only recognized settings; never replace an explicit destination language/layout or remove favorites. */
export function planWorkspacePreferencesRestore(preferences, saved = {}, knownSymbol = () => true) {
  const input = sanitizeWorkspacePreferences(preferences);
  const patch = {};
  const skipped = [];
  if (!input) return { patch, skipped };
  if (input.favorites) {
    const incoming = input.favorites.filter(knownSymbol);
    if (!saved.hasFavorites && (incoming.length || !input.favorites.length)) {
      patch.favorites = incoming;
    } else if (saved.hasFavorites && Array.isArray(saved.favorites)) {
      const retained = new Set(saved.favorites);
      const additions = incoming.filter(name => !retained.has(name));
      if (additions.length) patch.favorites = [...saved.favorites, ...additions];
    } else if (saved.hasFavorites) skipped.push('favorites');
  }
  if (input.language) {
    if (saved.hasLanguage) skipped.push('language');
    else patch.language = input.language;
  }
  if (input.chartDisplay) {
    if (saved.hasChartDisplay) skipped.push('chartDisplay');
    else patch.chartDisplay = input.chartDisplay;
  }
  if(input.reviewSettings){
    if(saved.hasReviewSettings)skipped.push('reviewSettings');
    else patch.reviewSettings=input.reviewSettings;
  }
  return { patch, skipped };
}

export function makeWorkspaceBackup(journalBackup, archives, exportedAt = new Date().toISOString(), preferences, tradeWatch) {
  const parsed = parseJournalPart(journalBackup);
  const journal = makeJournalBackup(parsed.entries, parsed.results, exportedAt, parsed.paper, parsed.paperResults);
  const settings = sanitizeWorkspacePreferences(preferences);
  return { format, version: settings ? preferencesVersion : legacyVersion, exportedAt, journal,
    archives: validateWorkspaceArchives(archives).map(({ key, series }) => ({ key, series })),
    ...(settings ? { preferences: settings } : {}),
    ...(tradeWatch===undefined?{}:{tradeWatch:cleanTradeWatchItems(tradeWatch)}) };
}

export function parseWorkspaceBackup(text) {
  if (typeof text !== 'string' || text.length > maxWorkspaceBackupBytes) throw new Error('size');
  // Fast reject oversized files; non-ASCII metadata can take more than one byte.
  if (/[^\u0000-\u007f]/.test(text) && new Blob([text]).size > maxWorkspaceBackupBytes) throw new Error('size');
  let backup;
  try { backup = JSON.parse(text); } catch { throw new Error('json'); }
  if (!backup || Array.isArray(backup) || backup.format !== format || ![legacyVersion, preferencesVersion].includes(backup.version) ||
      (backup.version === preferencesVersion && (!backup.preferences || typeof backup.preferences !== 'object' || Array.isArray(backup.preferences)))) throw new Error('format');
  const journalBackup = parseJournalPart(backup.journal);
  const archives = validateWorkspaceArchives(backup.archives).map(({ key, series }) => ({ key, series }));
  const preferences = backup.version === preferencesVersion ? sanitizeWorkspacePreferences(backup.preferences) : null;
  const tradeWatch=backup.tradeWatch===undefined?undefined:cleanTradeWatchItems(backup.tradeWatch);
  return { journalBackup, archives, ...(preferences ? { preferences } : {}),
    ...(tradeWatch===undefined?{}:{tradeWatch}) };
}
