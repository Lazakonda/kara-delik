const maxEpoch = 253402300799;
const seconds = value => Number.isFinite(value) && value > 0 && value <= maxEpoch ? value : null;
const label = (english, _turkish) => english;
const utc = time => new Date(time * 1000).toISOString().replace('T', ' ').replace(/\.\d{3}Z$/, ' UTC');

export function describeMarketReadiness(input = {}, phrase = label, { timeLabel = utc } = {}) {
  const {
    interval, lastOpen, fetchedAt, state, view, replay, panned, online, refreshFailed, paused, marketState, sessionCheckedAt, showSource=true,
  } = input;
  const selectedSource = typeof input.source === 'string' ? input.source.trim() : '';
  const sourceLabel = typeof input.sourceLabel === 'string' ? input.sourceLabel.trim() : '';
  const archived = Boolean(input.archived || selectedSource.toUpperCase() === 'CSV');
  const now = seconds(input.now) ?? Date.now() / 1000;
  const minutes = Number(interval);
  const opened = seconds(lastOpen);
  const end = opened !== null && minutes > 0 && minutes <= 1440 ? seconds(opened + minutes * 60) : null;
  // Do not represent a forming/future candle (or unobserved reception) as closed/received.
  const lastClosed = end !== null && end <= now ? end : null;
  const received = !archived && seconds(fetchedAt) !== null && fetchedAt <= now ? fetchedAt : null;
  const visible = view === undefined || view === 'bars';
  const hasData = lastClosed !== null;
  const closed = selectedSource === 'biquote' && !archived && marketState === 'closed' && online !== false && !paused;
  // Match the closed-candle age used by scan and current-scenario analysis.
  const stale = !closed && !archived && hasData && (Boolean(refreshFailed) || now - lastClosed > (minutes * 60 + 120));
  const offline = !archived && online === false;
  let kind;
  if (!visible) kind = 'hidden';
  else if (!hasData) {
    if (state === 'archive-only') kind = 'archive-empty';
    else if (offline) kind = 'offline-empty';
    else if (closed) kind = 'closed-empty';
    else if (state === 'loading') kind = 'loading';
    else if (state === 'error' || refreshFailed) kind = 'unavailable';
    else kind = 'empty';
  } else if (replay) kind = 'replay';
  else if (panned) kind = 'history';
  else if (archived) kind = 'archive';
  else if (offline) kind = 'offline';
  else if (closed) kind = 'closed';
  else if (state === 'loading') kind = 'refreshing';
  else if (stale) kind = 'stale';
  else if (paused) kind = 'paused';
  else kind = 'latest';

  const headlines = {
    hidden: ['', ''],
    'archive-empty': ['No archive candles loaded', 'Arşiv mumu yüklenmedi'],
    'offline-empty': ['Offline · no candles loaded', 'Çevrimdışı · mum yüklü değil'],
    loading: ['Loading closed candles…', 'Kapanmış mumlar yükleniyor…'],
    unavailable: ['Market data unavailable', 'Piyasa verisine ulaşılamadı'],
    empty: ['No closed candles loaded', 'Kapanmış mum yüklenmedi'],
    replay: ['Replay · not current', 'Mum tekrarı · güncel değil'],
    history: ['Historical view · not current', 'Geçmiş görünüm · güncel değil'],
    archive: ['Local archive · not live', 'Yerel arşiv · canlı değil'],
    offline: ['Offline · last known data', 'Çevrimdışı · son bilinen veri'],
    refreshing: ['Refreshing · keeping last candles', 'Yenileniyor · son mumlar korunuyor'],
    stale: ['Stale · last known data', 'Eski veri · son bilinen mumlar'],
    paused: ['Automatic refresh paused', 'Otomatik yenileme duraklatıldı'],
    closed: ['Market closed · last closed candle', 'Piyasa kapalı · son kapanmış mum'],
    'closed-empty': ['Market closed · candle not available', 'Piyasa kapalı · mum verisi yok'],
    latest: ['Latest available closed candles', 'Eldeki son kapanmış mumlar'],
  };
  const closureLabel = replay || panned ? phrase('Visible close: ', 'Görünen kapanış: ') : phrase('Last closed candle: ', 'Son mum kapanışı: ');
  const displayedSource = showSource && (hasData || kind === 'closed-empty') ? sourceLabel || (archived ? phrase('Local CSV', 'Yerel CSV') : selectedSource) : '';
  const checked = ['closed','closed-empty'].includes(kind) && seconds(sessionCheckedAt) !== null && sessionCheckedAt <= now ? sessionCheckedAt : null;
  const parts = [
    checked !== null ? phrase('Session checked: ', 'Seans kontrolü: ') + timeLabel(checked) : '',
    displayedSource,
    hasData ? closureLabel + timeLabel(lastClosed) : '',
    received !== null && hasData ? phrase('Received: ', 'Verinin alındığı saat: ') + timeLabel(received) : '',
  ];
  if (hasData && !archived && kind !== 'offline' && offline) parts.push(phrase('offline', 'çevrimdışı'));
  if (hasData && !archived && kind !== 'stale' && stale) parts.push(phrase('stale data', 'eski veri'));
  if (hasData && !archived && kind !== 'paused' && paused) parts.push(phrase('auto-refresh paused', 'otomatik yenileme duraklatıldı'));
  if (kind === 'archive-empty') parts.push(phrase('Open an archive or import a CSV.', 'Arşiv aç veya CSV aktar.'));
  return { visible, kind, headline: phrase(...headlines[kind]), detail: visible ? parts.filter(Boolean).join(' · ') : '',
    lastClosed: visible ? lastClosed : null, fetchedAt: visible && hasData ? received : null, stale: visible && stale };
}

export function mountMarketReadiness(anchor) {
  const element = document.createElement('p');
  element.className = 'market-readiness';
  element.setAttribute('role', 'status');
  element.hidden = true;
  const headline = document.createElement('strong');
  const detail = document.createElement('span');
  element.append(headline, detail);
  anchor.after(element);
  return { element, update(input, phrase, formatters) {
    const info = describeMarketReadiness(input, phrase, formatters);
    element.hidden = !info.visible;
    element.dataset.kind = info.kind;
    if (headline.textContent !== info.headline) headline.textContent = info.headline;
    const value = info.detail ? ' · ' + info.detail : '';
    if (detail.textContent !== value) detail.textContent = value;
    return info;
  } };
}

