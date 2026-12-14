export function labelLocalBackup({heading, journalTitle, workspaceTitle, journalNote, workspaceNote, transferNote,
  journalExport, journalImport, workspaceExport, workspaceImport}, phrase) {
  heading.textContent = phrase('Back up or move records', 'Kayıtları yedekle veya taşı');
  journalTitle.textContent = phrase('Journal only', 'Sadece günlük');
  workspaceTitle.textContent = phrase('Full workspace', 'Tüm çalışma alanı');
  journalNote.textContent = phrase('Notes, saved screenshot readings, paper decisions and saved outcomes.',
    'Notlar, kayıtlı görsel okumaları, deneme kararları ve kayıtlı sonuçlar.');
  workspaceNote.textContent = phrase(
    'Includes the journal, candle archives, watched scenarios, favorites, language, chart layout and review settings. The scanner pause, Milky Way auto-open and motion preferences stay in this browser.',
    'Günlük, mum arşivleri, takipteki senaryolar, favoriler, dil, grafik düzeni ve inceleme ayarları dahildir. Tarama duraklatma, Samanyolu’nun otomatik açılması ve hareket tercihleri bu tarayıcıda kalır.');
  transferNote.textContent = phrase(
    'To move records, download JSON here, transfer the file privately, then choose the matching restore button on the other device. Restore adds missing records and keeps existing ones on conflicts. JSON is not encrypted. Original screenshots, connection keys and passwords are not included.',
    'Kayıtları taşımak için JSON dosyasını burada indir, güvenli bir yolla diğer cihaza aktar ve orada uygun geri yükleme düğmesini seç. Geri yükleme eksikleri ekler, çakışmada mevcut kayıtları korur. JSON şifreli değildir. Orijinal görseller, bağlantı anahtarları ve şifreler dahil değildir.');
  journalExport.textContent = phrase('Download journal JSON', 'Günlük JSON dosyasını indir');
  journalImport.textContent = phrase('Restore journal JSON', 'Günlük JSON dosyasını geri yükle');
  workspaceExport.textContent = phrase('Download workspace JSON', 'Çalışma alanı JSON dosyasını indir');
  workspaceImport.textContent = phrase('Restore workspace JSON', 'Çalışma alanı JSON dosyasını geri yükle');
}

export function mountLocalBackupShortcut(anchor, { open, phrase } = {}) {
  if (!anchor || typeof open !== 'function') return () => {};
  const button = anchor.ownerDocument.createElement('button');
  button.type = 'button';
  button.addEventListener('click', open);
  const refresh = nextPhrase => {
    button.textContent = nextPhrase('Backup / transfer', 'Yedekle / taşı');
  };
  refresh(phrase);
  const controls = anchor.ownerDocument.createElement('div');
  controls.className = 'journal-backup-controls';
  controls.append(button);
  anchor.append(controls);
  return refresh;
}
