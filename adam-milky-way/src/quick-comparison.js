const token = value => String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
const asMinutes = value => Number.isFinite(Number(value)) && Number(value) > 0 ? Number(value) : 0;
const asText = value => typeof value === 'string' ? value.trim() : '';
const isTime = value => Number.isFinite(value) && value > 0 && value <= 253402300799;
const tr = (en, turkish) => turkish;
const number = value => Number(value).toLocaleString(undefined, { maximumFractionDigits: 8 });
const utc = value => new Date(value * 1000).toISOString().replace('T',' ').replace(/\.000Z$/, ' UTC');
const comparableBounds = candidate => isTime(candidate?.start) && isTime(candidate?.end) && candidate.end > candidate.start;

export function comparisonIntent(question) {
  const text = String(question ?? '').slice(0, 240).toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '').replaceAll('ı','i');
  if (!text.trim()) return '';
  if (/\b(alayim|satayim|almali|satmali|alis|satis|trade|buy|sell|signal|sinyal|tahmin|predict|tavsiye|entry|take profit|stop loss)\w*/.test(text)) return 'unsupported';
  if (/\b(guncel|canli|latest|live|su an|simdi|current)\b/.test(text)) return 'latest';
  if (/\b(fark|difference|error|delta|sapma|uyum|uyusma)\w*/.test(text)) return 'difference';
  if (/\b(kaynak|source|broker|arsiv|provider|veri|kurum)\w*/.test(text)) return 'source';
  if (/\b(tarih|ne zaman|hangi gun|saat|date|time|when|zaman)\w*/.test(text)) return 'time';
  if (/\b(kapanis|close|price|fiyat)\w*/.test(text)) return 'difference';
  if (/\b(match|same|compare|esles|karsilastir|ayni|benzer|neden|kesin|guvenilir|reliable|guarantee)\w*/.test(text)) return 'status';
  return 'unsupported';
}

export function describeQuickComparison(state, phrase = tr, formatters = {}, question = '') {
  const { scope = {}, match, axis, live, visible = true } = state || {};
  const formatTime = formatters.timeLabel || utc;
  const price = formatters.formatPrice || number;
  const symbol = asText(scope.symbol);
  const interval = asMinutes(scope.interval);
  const broker = asText(scope.broker);
  const matchCompatible = symbol && interval && (!match?.market || match.market === symbol) &&
    (!match?.interval || asMinutes(match.interval) === interval);
  const phase = matchCompatible ? (match?.state || '') : '';
  // A price/date candidate is never retained across changed symbol, interval or declared broker.
  const aligned = ['manual','auto'].includes(axis) && phase === 'match' && match.market === symbol && asMinutes(match.interval) === interval &&
    comparableBounds(match) && asText(match.label) &&
    (match.provenance !== 'same-source' || (broker && token(match.label) === token(broker)));
  const same = aligned && match.provenance === 'same-source';
  const latest = live?.requested === true && symbol && interval &&
    live.symbol === symbol && asMinutes(live.interval) === interval && asText(live.source) &&
    Number.isFinite(live.close) && isTime(live.lastClosed) ? live : null;
  const candidateText = phase === 'ambiguous' ? (match.candidates || []).filter(comparableBounds).slice(0, 2).map(candidate =>
    [formatTime(candidate.start) + ' → ' + formatTime(candidate.end), asText(candidate.label)].filter(Boolean).join(' · ')) : [];
  const position = Number.isInteger(state?.position) ? state.position : Array.isArray(match?.candles) ? match.candles.length - 1 : -1;
  const candle = aligned && position >= 0 && Array.isArray(match?.candles) ? match.candles[position] : null;
  const observed = aligned && position >= 0 && Array.isArray(match?.observed) ? match.observed[position]?.[3] : null;
  const candleEvidence = aligned && candle && isTime(candle[0]) && candle[0] >= match.start && candle[0] <= match.end &&
    Number.isFinite(candle[4]) && Number.isFinite(observed) && Number.isFinite(observed - candle[4]);
  let headline = phrase('Ready to compare', 'Karşılaştırmaya hazır');
  let detail = phrase('Search available candles for the screenshot pattern.', 'Görseldeki yapıyı mevcut mumlarda ara.');
  let action = 'match';
  const noLive = phrase('No latest quote from the same symbol and interval is loaded.', 'Aynı sembol ve zaman dilimi için güncel referans yüklü değil.');
  const latestNote = latest && [
    phrase('Latest reference only; screenshot time is unverified.', 'Yalnızca son veri referansı; görselin zamanı doğrulanmadı.'),
    latest.source, formatTime(latest.lastClosed), price(latest.close, symbol),
    latest.stale ? phrase('stale','eski veri') : '',
  ].filter(Boolean).join(' · ');
  if (!visible) return { visible:false, headline:'', detail:'', context:'', candidateText:[], action:null, answer:'' };
  if (!symbol || !interval || ['missingSymbol','missingTimeframe','timeframe'].includes(phase)) {
    headline = phrase('Comparison scope missing', 'Karşılaştırma kapsamı eksik');
    detail = phase === 'timeframe' || scope.unsupported ? phrase('The image timeframe is not supported. Do not substitute another one.', 'Görselin zaman dilimi desteklenmiyor; başka bir aralığı varsayma.') :
      phrase('Confirm the screenshot symbol and timeframe first.', 'Önce görselin sembolünü ve zaman dilimini doğrula.');
    action = 'scope';
  } else if (phase === 'searching' || axis === 'reading') {
    headline = phase === 'searching' ? phrase('Comparing candles…', 'Mumlar karşılaştırılıyor…') : phrase('Reading price scale…', 'Fiyat ölçeği okunuyor…');
    detail = phrase('Wait for the result.', 'Sonucu bekle.');
    action = null;
  } else if (axis === 'missing') {
    headline = phrase('Price scale missing', 'Fiyat ölçeği eksik');
    detail = phrase('Two readable price levels are needed. No price comparison is possible yet.', 'Okunabilir iki fiyat seviyesi gerekli. Henüz fiyatlar karşılaştırılamıyor.');
    action = 'calibrate';
  } else if (aligned) {
    headline = same ? phrase('Likely historical match', 'Olası geçmiş eşleşmesi') : phrase('Similar pattern only', 'Yalnızca benzer yapı');
    detail = [match.label, formatTime(match.start) + ' → ' + formatTime(match.end),
      same ? phrase('The screenshot date is not independently verified.', 'Görselin tarihi bağımsız olarak doğrulanmadı.') :
        phrase('The original source and screenshot date are unverified.', 'Asıl kaynak ve görselin tarihi doğrulanmadı.')].join(' · ');
    action = 'review';
  } else if (phase === 'ambiguous') {
    headline = phrase('Several dates fit', 'Birden fazla tarih uyuyor');
    detail = phrase('These are candidates. No date was selected.', 'Bunlar aday; bir tarih seçilmedi.');
    action = null;
  } else if (phase === 'no-data') {
    headline = phrase('No usable series', 'Kullanılabilir mum verisi yok');
    detail = phrase('Import matching broker data for this symbol and interval.', 'Bu sembol ve zaman dilimi için aracı kurum CSV’sini aktar.');
    action = 'archive';
  } else if (phase === 'none' || phase === 'match') {
    headline = phrase('No reliable match', 'Güvenilir eşleşme yok');
    detail = phrase('Available data does not confirm the screenshot date.', 'Mevcut veri, ekran görüntüsünün tarihini doğrulamıyor.');
    action = 'archive';
  } else if (phase === 'insufficient' || phase === 'monochrome') {
    headline = phrase('Candle evidence is insufficient', 'Mum kanıtı yetersiz');
    detail = phase === 'monochrome' ? phrase('Use an image where rising and falling candles can be told apart.', 'Yükseliş ve düşüş mumlarının ayırt edildiği bir görsel kullan.') :
      phrase('The scale and consecutive candle bodies must be readable.', 'Ölçek ve art arda gelen mum gövdeleri okunmalı.');
    action = null;
  }
  const context = [symbol, interval ? interval + phrase(' min',' dk') : '', broker].filter(Boolean).join(' · ');
  const intent = comparisonIntent(question);
  const unsupported = phrase('I can explain the match, dates, source, or price difference in the displayed data. I do not give trade calls.', 'Görünen veride eşleşmeyi, tarihi, kaynağı veya fiyat farkını açıklayabilirim. Al-sat önerisi vermem.');
  let answer = '';
  if (intent === 'unsupported') answer = unsupported;
  else if (intent === 'latest') answer = latestNote || noLive;
  else if (intent === 'difference') answer = candleEvidence ?
    (same ? phrase('At this candidate candle', 'Bu aday mumda') : phrase('At this similar candle, not an aligned market move', 'Bu benzer mumda; eşzamanlı piyasa farkı değil')) + ': ' +
    [formatTime(candle[0]), phrase('image ≈ ','görsel ≈ ') + price(observed, symbol),
      match.label + ' ' + price(candle[4], symbol),
      phrase('approximate difference ','yaklaşık fark ') + price(observed - candle[4], symbol)].join(' · ') :
    phrase('No aligned candle prices are available to calculate a difference.', 'Fark hesaplamak için eşleştirilmiş mum fiyatları yok.');
  else if (intent === 'time') answer = aligned ? detail :
    candidateText.length ? phrase('No verified date. Candidates:', 'Doğrulanmış tarih yok. Adaylar:') + ' ' + candidateText.join(' / ') :
    phrase('The screenshot date is unknown.', 'Görselin tarihi bilinmiyor.');
  else if (intent === 'source') answer = aligned ?
    (same ? phrase('Selected archive: ','Seçili arşiv: ') : phrase('Comparison source only: ','Yalnızca karşılaştırma kaynağı: ')) + match.label + '. ' +
      phrase('A screenshot does not prove its source.', 'Ekran görüntüsü kaynağı kanıtlamaz.') :
    [broker ? phrase('Selected broker: ','Seçilen aracı kurum: ') + broker + '.' : '', phrase('No matched source was established.', 'Eşleşen bir kaynak belirlenmedi.')].filter(Boolean).join(' ');
  else if (intent === 'status') answer = headline + '. ' + detail;
  return { visible:true, headline, detail, context, candidateText, action, answer, latestNote: aligned ? '' : latestNote || '' };
}

const create = (tag, className) => Object.assign(document.createElement(tag), { className });

export function mountQuickComparison(anchor, handlers = {}) {
  const element = create('section', 'quick-comparison');
  element.hidden = true;
  const heading = create('h3', 'quick-comparison-heading');
  const headline = create('strong', '');
  const context = create('p', 'quick-comparison-context');
  const detail = create('p', '');
  const latest = create('p', 'quick-comparison-context');
  const candidates = create('ol', '');
  const action = create('button', '');
  action.type = 'button';
  const form = create('form', 'quick-comparison-form');
  const input = create('input', '');
  input.type = 'search';
  input.maxLength = 240;
  const ask = create('button', '');
  ask.type = 'submit';
  const answer = create('p', 'quick-comparison-answer');
  answer.setAttribute('role','status');
  form.append(input, ask);
  element.append(heading, headline, context, detail, latest, candidates, action, form, answer);
  anchor.after(element);

  let current = {}, phrase = tr, formatters = {}, question = '', actionName = null;
  const updateView = () => {
    const info = describeQuickComparison(current, phrase, formatters, question);
    element.hidden = !info.visible;
    if (element.hidden) { question = ''; input.value = ''; answer.textContent = ''; return; }
    heading.textContent = phrase('Image and market comparison', 'Görsel ve piyasa karşılaştırması');
    headline.textContent = info.headline;
    context.textContent = info.context;
    context.hidden = !info.context;
    detail.textContent = info.detail;
    latest.textContent = info.latestNote;
    latest.hidden = !info.latestNote;
    candidates.replaceChildren(...info.candidateText.map(line => Object.assign(create('li', ''), {textContent:line})));
    candidates.hidden = !info.candidateText.length;
    ask.textContent = phrase('Ask', 'Sor');
    input.placeholder = phrase('Example: why no match?', 'Örnek: Neden eşleşmedi?');
    input.setAttribute('aria-label', phrase('Ask about this comparison', 'Bu karşılaştırma hakkında soru sor'));
    if (answer.textContent !== info.answer) answer.textContent = info.answer;
    answer.hidden = !info.answer;
    const labels = {
      match: phrase('Find in candle history', 'Mum geçmişinde ara'), scope: phrase('Confirm symbol and timeframe', 'Sembolü ve zaman dilimini doğrula'),
      review: phrase('Show candidate candles', 'Aday mumları göster'), calibrate: phrase('Set price scale', 'Fiyat ölçeğini ayarla'),
      archive: phrase('Open CSV archive', 'CSV arşivini aç'),
    };
    actionName = info.action;
    action.hidden = !actionName || !handlers[actionName];
    if (!action.hidden) action.textContent = labels[actionName];
  };
  action.addEventListener('click', () => handlers[actionName]?.());
  form.addEventListener('submit', event => { event.preventDefault(); question = input.value; updateView(); });
  return { element, update(state, labels, formats) {
    if (current.imageId !== state.imageId) {
      question = '';
      input.value = '';
    }
    current = state;
    phrase = labels || tr;
    formatters = formats || {};
    updateView();
  } };
}

