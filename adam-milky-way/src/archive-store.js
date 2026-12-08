let archiveDatabase;

function openArchiveDatabase() {
  if (!archiveDatabase) {
    archiveDatabase = new Promise((resolve, reject) => {
      const request = indexedDB.open('adam-milky-way-history', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('archives');
      request.onsuccess = () => {
        const database = request.result;
        database.onversionchange = () => {
          database.close();
          archiveDatabase = null;
        };
        resolve(database);
      };
      request.onerror = () => reject(request.error);
    }).catch(error => {
      archiveDatabase = null;
      throw error;
    });
  }
  return archiveDatabase;
}

export async function loadArchive(key) {
  const database = await openArchiveDatabase();
  return new Promise((resolve, reject) => {
    const request = database.transaction('archives').objectStore('archives').get(key);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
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
