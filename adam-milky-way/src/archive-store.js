let archiveDatabase;

function openArchiveDatabase() {
  if (!archiveDatabase) {
    archiveDatabase = new Promise((resolve, reject) => {
      const request = indexedDB.open('adam-milky-way-history', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('archives');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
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

export async function saveArchive(key, series) {
  const database = await openArchiveDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction('archives', 'readwrite');
    transaction.objectStore('archives').put(series, key);
    transaction.oncomplete = resolve;
    transaction.onabort = () => reject(transaction.error);
    transaction.onerror = () => reject(transaction.error);
  });
}
