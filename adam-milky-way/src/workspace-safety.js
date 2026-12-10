const markerKey = 'adam-backup-download-v1';
const kinds = ['journal', 'workspace', 'workspace-partial'];
const trOrEn = en => en;
const stamp = (value, now = Date.now()) => Number.isSafeInteger(value) && value > 0 && value <= now + 300000;
const titles = { journal: ['Journal backup','Günlük yedeği'], workspace: ['Workspace backup','Çalışma alanı yedeği'],
  'workspace-partial': ['Partial workspace backup','Kısmi çalışma alanı yedeği'] };

export function describeWorkspaceSafety({ marker, markerUnavailable, journalAvailable, archiveAvailable } = {}, phrase = trOrEn) {
  const local = phrase('Records live in this browser, not an account. Export a backup here and restore the file on your other device.',
    'Kayıtlar hesaba değil, bu tarayıcıya bağlıdır. Başka cihazda kullanmak için burada yedek indirip orada geri yükle.');
  const issue = journalAvailable === false && archiveAvailable === false ?
    phrase('Journal and archive storage are unavailable.', 'Günlük ve arşiv depolamasına erişilemiyor.') :
    journalAvailable === false ? phrase('Journal storage is unavailable.', 'Günlük depolamasına erişilemiyor.') :
    archiveAvailable === false ? phrase('Stored archives are unavailable; a workspace backup may be incomplete.',
      'Saklanan arşivlere erişilemiyor; çalışma alanı yedeği eksik olabilir.') : '';
  const current = marker && kinds.includes(marker.kind) && stamp(marker.at);
  const date = current ? new Intl.DateTimeFormat(phrase('en','tr-TR'), {
    dateStyle:'medium', timeStyle:'short',
  }).format(marker.at) : '';
  const history = current ? phrase('Last download started: ', 'Son başlatılan indirme: ') +
    phrase(...titles[marker.kind]) + ' · ' + date + '. ' +
    phrase('Check that the JSON file is in Downloads.', 'JSON dosyasının İndirilenler’de olduğunu kontrol et.') :
    markerUnavailable ? '' : phrase('No backup download is recorded in this browser.',
      'Bu tarayıcıda kayıtlı yedek indirmesi yok.');
  const persistence = markerUnavailable ? phrase('Download history may not be saved by this browser.',
    'Bu tarayıcı indirme geçmişini saklayamayabilir.') : '';
  return [local, issue, history, persistence].filter(Boolean).join(' ');
}

export function mountWorkspaceSafety(anchor, options = {}) {
  const node = anchor?.ownerDocument?.createElement?.('p');
  if (node) {
    node.className = 'workspace-safety-note';
    anchor.after(node);
  }
  let store, last, failed = false, readFailed = false, phrase = trOrEn, availability = {};
  try {
    store = Object.hasOwn(options, 'storage') ? options.storage : globalThis.localStorage;
    if (!store) readFailed = true;
  } catch { readFailed = true; }
  function recall() {
    if (!store) return;
    try {
      const saved = JSON.parse(store.getItem(markerKey) || 'null');
      readFailed = false;
      if (saved && kinds.includes(saved.kind) && stamp(saved.at) && (!last || saved.at >= last.at))
        last = { kind:saved.kind, at:saved.at };
    } catch { readFailed = true; }
  }
  function render() {
    if (!node) return;
    const next = describeWorkspaceSafety({ ...availability, marker:last, markerUnavailable:failed || readFailed }, phrase);
    if (node.textContent !== next) node.textContent = next;
  }
  return {
    refresh(nextPhrase = trOrEn, view = {}) {
      phrase = nextPhrase;
      availability = view;
      recall();
      render();
    },
    recordDownload(kind, now = Date.now()) {
      if (!kinds.includes(kind) || !stamp(now)) return false;
      // Invoke only after the existing download link's click succeeds. A click cannot confirm file completion.
      last = { kind, at:now };
      try {
        if (!store) throw new Error('storage-unavailable');
        store.setItem(markerKey, JSON.stringify(last));
        failed = false;
      } catch { failed = true; }
      render();
      return true;
    },
  };
}
