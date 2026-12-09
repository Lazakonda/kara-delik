// Text only. This module does not access storage, archives, or the network.
const defaultPhrase = english => english;
const knownCount = value => Number.isSafeInteger(value) && value >= 0;
const safeText = value => typeof value === 'string' ? value.trim().slice(0, 90) : '';
const formatCount = (value, singular, plural) => value + ' ' + (value === 1 ? singular : plural);

function viewScope(facts, phrase) {
  const interval = safeText(String(facts.interval ?? ''));
  return [safeText(facts.symbol), interval ? interval + (/^\d+$/.test(interval) ? phrase('m', ' dk') : '') : '',
    safeText(facts.broker)].filter(Boolean).join(' · ');
}

export function describeLocalWorkspaceStatus(kind, facts = {}, phrase = defaultPhrase) {
  const archive = kind === 'archive';
  const location = facts.sessionOnly === true ? phrase('This session only.', 'Yalnızca bu oturumda.') :
    phrase('Stored in this browser; no cloud sync.', 'Bu tarayıcıda yerel; bulut eşitlemesi yok.');
  const backup = archive ? phrase('Keep the original CSV or export a workspace backup.', 'Orijinal CSV’yi sakla veya çalışma alanı yedeğini dışa aktar.') :
    phrase('Keep a JSON backup before clearing browser data.', 'Tarayıcı verilerini temizlemeden önce JSON yedeği al.');
  const status = facts.status;
  if (status === 'loading') return archive ? phrase('Checking the local archive…', 'Yerel arşiv kontrol ediliyor…') :
    phrase('Checking the local journal…', 'Yerel günlük kontrol ediliyor…');
  if (['error', 'unavailable'].includes(status)) return archive ?
    phrase('Local archive could not be checked. If you have the original CSV or a workspace backup, keep it.',
      'Yerel arşiv kontrol edilemedi. Varsa orijinal CSV’yi veya çalışma alanı yedeğini sakla.') :
    phrase('Local journal could not be checked. Keep any JSON backup you already have.',
      'Yerel günlük kontrol edilemedi. Varsa mevcut JSON yedeğini sakla.');

  const tail = facts.sessionOnly === true
    ? archive ? phrase('Keep the original CSV to reopen it later.', 'Daha sonra açmak için orijinal CSV’yi sakla.')
      : phrase('Keep a JSON backup if you want to retain these records.', 'Bu kayıtları saklamak istiyorsan JSON yedeği al.')
    : backup;
  if (status !== 'ready') return [location, tail].join(' ');

  const parts = [];
  if (archive) {
    const scope = viewScope(facts, phrase);
    if (knownCount(facts.archiveCount)) {
      parts.push(formatCount(facts.archiveCount, phrase('local archive', 'yerel arşiv'), phrase('local archives', 'yerel arşiv')));
    }
    if (knownCount(facts.candleCount) && facts.candleCount > 0) {
      parts.push((scope ? scope + ': ' : '') +
        formatCount(facts.candleCount, phrase('closed candle', 'kapanmış mum'), phrase('closed candles', 'kapanmış mum')));
    }
    const display = parts.length ? parts.join(' · ') + '.' : '';
    const empty = facts.candleCount === 0 ? (scope ? scope + ': ' : '') +
      (facts.filtered ? phrase('No candles match the current selection. Change the selection or import the matching CSV.',
        'Seçime uyan mum yok. Seçimi değiştir veya eşleşen CSV’yi içe aktar.') :
        phrase('No candles loaded. Import a broker CSV to begin.', 'Yüklü mum yok. Başlamak için aracı kurum CSV’si içe aktar.')) :
      facts.archiveCount === 0 && !knownCount(facts.candleCount) ? phrase('Import a broker CSV to start an archive.',
        'Arşiv oluşturmak için aracı kurum CSV’si içe aktar.') : '';
    return [display, empty, location, tail].filter(Boolean).join(' ');
  }

  if (knownCount(facts.journalCount)) parts.push(formatCount(facts.journalCount,
    phrase('journal entry', 'günlük kaydı'), phrase('journal entries', 'günlük kaydı')));
  if (knownCount(facts.paperCount)) parts.push(formatCount(facts.paperCount,
    phrase('paper decision', 'deneme kararı'), phrase('paper decisions', 'deneme kararı')));
  if (facts.filtered && knownCount(facts.visibleCount) && facts.visibleCount > 0) parts.push(
    phrase('Visible: ', 'Görünen: ') + facts.visibleCount);
  const display = parts.length ? parts.join(' · ') + '.' : '';
  const empty = facts.filtered && facts.visibleCount === 0 ?
    phrase('No records match these filters. Clear the filters to see other records.',
      'Bu filtrelere uyan kayıt yok. Diğer kayıtları görmek için filtreleri temizle.') :
    facts.journalCount === 0 && facts.paperCount === 0 ?
      phrase('Save a reading or paper decision, or restore a JSON backup to begin.',
        'Başlamak için bir okuma veya deneme kararı kaydet ya da JSON yedeğini geri yükle.') : '';
  return [display, empty, location, tail].filter(Boolean).join(' ');
}

export function createLocalWorkspaceStatus(anchor, { kind = 'journal', after = true } = {}) {
  if (!anchor?.ownerDocument || !anchor.parentNode) return () => {};
  const panel = anchor.ownerDocument.createElement('p');
  panel.className = 'local-workspace-status';
  panel.setAttribute('role', 'status');
  panel.setAttribute('aria-atomic', 'true');
  panel.hidden = true;
  if (after) anchor.after(panel);
  else if (String(anchor.tagName).toLowerCase() === 'summary') anchor.after(panel);
  else anchor.before(panel);
  return (facts, phrase) => {
    const next = describeLocalWorkspaceStatus(kind, facts, phrase);
    if (panel.textContent !== next) panel.textContent = next;
    panel.hidden = !next;
  };
}
