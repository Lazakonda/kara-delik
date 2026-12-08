const key = value => value.toLowerCase().replaceAll('ı', 'i').normalize('NFD').replace(/[^a-z0-9]/g, '');
const words = value => String(value ?? '').match(/[\p{L}\p{N}]+/gu)?.map(key).filter(Boolean) ?? [];
const phraseAliases = {
  altin: 'XAU/USD', altini: 'XAU/USD', gold: 'XAU/USD', gumus: 'XAG/USD', gumusu: 'XAG/USD', silver: 'XAG/USD',
  xau: 'XAU/USD', xag: 'XAG/USD', btc: 'BTC/USD', bitcoin: 'BTC/USD', eth: 'ETH/USD', ethereum: 'ETH/USD', sol: 'SOL/USD', solana: 'SOL/USD',
  dolar: 'USD/TRY', dolari: 'USD/TRY', dollar: 'USD/TRY', usd: 'USD/TRY', euro: 'EUR/TRY', eur: 'EUR/TRY',
};

function requestedInterval(tokens, allowM1 = false) {
  const compact = tokens.join(' ');
  const windows = [...compact.matchAll(/\b(?:h\d+|m\d+|d\d+|w\d+|mn\d+|\d+\s*(?:h|sa|saat\w*|m|dk|dakika\w*|min\w*|hour\w*|gun\w*|day\w*))\b/g)]
    .map(([window]) => window.replace(/\s+/g, ''));
  const supported = windows.map(window => allowM1 && /^(?:m1|1(?:m|dk|dakika\w*|min\w*))$/.test(window) ? '1' :
    /^(?:m5|5(?:m|dk|dakika\w*|min\w*))$/.test(window) ? '5' :
    /^(?:h4|4(?:h|sa|saat\w*|hour\w*))$/.test(window) ? '240' :
    /^(?:h1|1(?:h|sa|saat\w*|hour\w*)|m60|60(?:m|dk|dakika\w*|min\w*))$/.test(window) ? '60' : null);
  return supported.includes(null) || new Set(supported).size > 1 ? null : supported[0] || '60';
}

function resolveInstruments(value, tokens, instruments) {
  const writtenPairs = [...String(value).matchAll(/\b([a-z]{3})\s*[/_-]\s*([a-z]{3})(m)?\b/gi)];
  const named = new Map(instruments.map(instrument => [instrument.name, instrument]));
  const codes = new Map(instruments.flatMap(instrument =>
    [instrument.name, instrument.code].filter(Boolean).map(code => [key(code), instrument.name])));
  if (writtenPairs.some(([, base, quote]) => !codes.has(key(base + quote)))) return null;
  const aliases = new Map();
  const addAlias = (alias, name) => {
    const canonical = words(alias).join(' ');
    if (!canonical) return;
    if (!aliases.has(canonical)) aliases.set(canonical, name);
    else if (aliases.get(canonical) !== name) aliases.set(canonical, null);
  };
  for (const instrument of instruments) {
    addAlias(instrument.name, instrument.name);
    for (const alias of instrument.aliases ?? []) addAlias(alias, instrument.name);
  }
  for (const [alias, name] of Object.entries(phraseAliases)) if (named.has(name)) aliases.set(alias, name);
  const matches = new Set();
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i], joined = token + (tokens[i + 1] ?? '');
    const pair = /^[a-z]{3}$/.test(token) && /^[a-z]{3}m?$/.test(tokens[i + 1] ?? '') ?
      codes.get(joined) || (joined.length === 7 && joined.endsWith('m') ? codes.get(joined.slice(0, -1)) : undefined) : undefined;
    if (pair) { matches.add(pair); i++; continue; }
    let found = codes.get(token) ||
      (/^[a-z]{6}m$/.test(token) ? codes.get(token.slice(0, -1)) : undefined);
    if (!found) for (let count = Math.min(5, tokens.length - i); count > 0; count--) {
      found = aliases.get(tokens.slice(i, i + count).join(' '));
      if (found) { i += count - 1; break; }
    }
    if (found) matches.add(found);
  }
  return [...matches].map(name => named.get(name));
}

export function parseQuickReading(value, instruments) {
  const tokens = words(value);
  if (!tokens.length) return { error: 'empty' };
  const found = resolveInstruments(value, tokens, instruments);
  if (found?.length !== 1) return { error: found?.length ? 'multiple' : 'unknown' };
  const interval = requestedInterval(tokens);
  return interval ? { instrument: found[0], interval } : { error: 'timeframe' };
}

const panels = new Map([
  ['archive', ['arsiv', 'arsivi', 'arsivler', 'arsivleri', 'veri arsivi', 'archive', 'archives', 'history']],
  ['journal', ['gunluk', 'gunlugu', 'islem gunlugu', 'notlar', 'journal', 'trading journal']],
  ['backtest', ['gecmis testi', 'gecmis testini', 'gecmis test', 'geriye donuk test', 'backtest', 'backtests', 'backtesting', 'historical test']],
  ['replay', ['tekrar', 'mum tekrari', 'mum tekrarini', 'tekrar oynat', 'replay', 'chart replay']],
  ['analysis', ['analiz', 'analizi', 'risk', 'risk analizi', 'risk ayarlari', 'risk yonetimi', 'analysis', 'risk analysis', 'risk settings']],
  ['pair', ['kiyaslama ayarlari', 'karsilastirma ayarlari', 'cift grafik', 'eslestirme ayarlari', 'pair settings', 'comparison settings', 'pair setup', 'pair']],
  ['files', ['dosya', 'dosyalari', 'dosyalar', 'ice aktar', 'ice aktarma', 'csv', 'csv yukle', 'file', 'files', 'import', 'import csv']],
  ['drawing', ['cizim', 'cizimler', 'cizim araclari', 'grafik araclari', 'tam grafik', 'tam ekran grafik', 'drawing', 'drawing tools', 'full chart']],
  ['settings', ['ayarlar', 'ayarlari', 'ayar', 'settings', 'preferences']],
  ['catalog', ['samanyolu', 'samanyolunu', 'samanyolu katalog', 'samanyolu katalogu', 'katalog', 'katalogu',
    'piyasalar', 'piyasalarin listesi', 'piyasa listesi', 'varliklar', 'semboller', 'milky way', 'atlas', 'catalog', 'catalogue', 'markets', 'assets', 'symbols']],
]);
const comparison = /\b(?:k[iı]yas\w*|karsilas\w*|compare|comparison|vs|versus|ile|ve|and)\b/;
const divergence = /\b(?:ayris\w*|fark\w*|diverg\w*|differ\w*|smt)\b/;
const image = /\b(?:resm\w*|resim\w*|gorsel\w*|fotograf\w*|screenshot\w*|image\w*|photo\w*)\b/;
const graph = /\b(?:grafik\w*|grafig\w*|chart\w*|graph\w*)\b/;

export function parseQuickCommand(value, instruments) {
  const tokens = words(value);
  if (!tokens.length) return { error: 'empty' };
  const normalized = tokens.join(' ');
  const short = normalized.replace(/^lutfen\s+/, '').replace(/\s+(?:lutfen|please)$/, '');
  const command = short.replace(/^(?:please |open |show |go to )/, '')
    .replace(/\s+(?:ac|acar misin|goster|gosterebilir misin|gor|ver|git|gec|yap|open|show|please)$/, '');

  if (/^(?:kilitle|kilidi acma|terminali kilitle|oturumu kilitle|lock|lock terminal|lock session)$/.test(short)) return { type: 'lock' };
  if (/^(?:kapat|geri|geri don|ana ekran|ana sayfa|anasayfa|basa don|ana (?:ekrana|sayfaya) don|eve don|home|close|back|go home|clear|temizle|(?:grafigi|paneli|sonucu|grafikleri) kapat|close (?:panel|chart|result))$/.test(short)) return { type: 'home' };
  if (/^(?:dil|dili degistir|dil degistir|language|change language|switch language)$/.test(short)) return { type: 'language' };
  if (/^(?:tr|turkce(?:ye)?(?: (?:gec|yap|cevir))?|turkish|switch to turkish|use turkish|dil turkce)$/.test(short)) return { type: 'language', language: 'tr' };
  if (/^(?:en|ingilizce(?:ye)?(?: (?:gec|yap|cevir))?|english|switch to english|use english|dil ingilizce)$/.test(short)) return { type: 'language', language: 'en' };
  if (/^(?:sessiz mod(?:u ac)?|hareketi durdur|animasyonu durdur|hareketi kapat|reduced motion|reduce motion|turn motion off|motion off|pause motion)$/.test(short))
    return { type: 'motion', enabled: false };
  if (/^(?:sessiz modu kapat|hareketi baslat|animasyonu baslat|hareketi ac|turn motion on|motion on|resume motion)$/.test(short))
    return { type: 'motion', enabled: true };
  for (const [panel, aliases] of panels) {
    if (aliases.includes(command)) return { type: 'panel', panel };
  }

  const found = resolveInstruments(value, tokens, instruments);
  if (found === null) return { error: 'unknown' };
  const wantsComparison = comparison.test(short) || divergence.test(short);
  if (found.length > 2 || (found.length > 1 && !wantsComparison)) return { error: 'multiple' };
  if (found.length) {
    const imageScope = found.length === 1 && /^(?:gorsel|resim|fotoraf|fotograf|screenshot|image|photo)\b/.test(short);
    const interval = requestedInterval(tokens, imageScope);
    if (imageScope) return interval ? { type: 'image-scope', instrument: found[0], interval } : { error: 'timeframe' };
    if (!interval) return { error: 'timeframe' };
    if (found.length === 2) return { type: 'compare', instruments: found, interval,
      ...(divergence.test(short) ? { topic: 'divergence' } : {}) };
    if (wantsComparison) return { error: 'comparison' };
    return { type: 'read', instrument: found[0], interval };
  }

  if (image.test(short) && /\b(?:ekle|yukle|sec|at|gonder|upload|attach|choose|add)\b/.test(short)) return { type: 'upload' };
  if (/^(?:gorsel (?:ince ayar|ince ayarlari|ayarlari|ayrintisi|inceleme|detayi)|resim (?:ayarlari|inceleme)|image (?:fine tuning|settings|details)|inspect image)$/.test(command))
    return { type: 'followup', topic: 'image' };
  if (image.test(short) && /\b(?:incele|oku|goster|analiz|nedir|anlat|inspect|read|show|analy[sz]e|summari[sz]e)\b/.test(short)) return { type: 'followup', topic: 'image' };
  if (divergence.test(short)) return { type: 'followup', topic: 'divergence' };
  if (/\b(?:kiyas\w*|karsilas\w*|compare|comparison)\b/.test(short)) return { type: 'followup', topic: 'compare' };
  if (/^(?:ozet|ozetle|kisa ozet|ne goruyorsun|acikla|anlat|sonucu goster|summary|summari[sz]e|explain|what do you see)$/.test(short))
    return { type: 'followup', topic: 'summary' };
  if (graph.test(short) && /^(?:(?:bu|mevcut|son|acik|current|last) )?(?:grafigi|grafik|grafikleri|chart|charts|graph)(?: (?:ac|goster|incele|oku|don|oku lutfen))?$/.test(command))
    return { type: 'followup', topic: 'graph' };
  return { error: 'unknown' };
}

export function mountQuickReading({ terminal, drawer, read, file, inspect }) {
  const make = (tag, className = '') => {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  };
  const section = make('section', 'quick-reading');
  section.id = 'quick-reading';
  const form = make('form', 'quick-form');
  form.setAttribute('role', 'search');
  const input = make('input');
  input.type = 'text';
  input.autocomplete = 'off';
  input.enterKeyHint = 'send';
  input.maxLength = 160;
  const attachment = make('button', 'quick-attach');
  attachment.type = 'button';
  attachment.textContent = '+';
  const submit = make('button', 'quick-send');
  submit.type = 'submit';
  submit.textContent = '↑';
  const result = make('div', 'quick-result');
  result.id = 'quick-result';
  result.hidden = true;
  const answer = make('p');
  answer.setAttribute('role', 'status');
  answer.hidden = true;
  const content = make('div', 'quick-content');
  content.id = 'quick-content';
  const details = make('button', 'quick-details');
  details.type = 'button';
  details.hidden = true;
  result.append(answer, content, details);
  form.append(attachment, input, submit);
  section.append(form, result);
  terminal.before(section);

  const syncVisibility = () => { result.hidden = !answer.textContent && ![...content.childNodes].some(node => !node.hidden) && details.hidden; };
  if (typeof MutationObserver === 'function') new MutationObserver(syncVisibility).observe(content, { childList: true });
  const focusInput = () => input.focus({ preventScroll: true });
  const focusMode = (active, focus = false) => {
    document.body.classList.toggle('quick-mode', active);
    if (active) window.scrollTo(0, 0);
    if (focus && active) focusInput();
  };
  const show = (text = '', action = '') => {
    if (answer.textContent !== text) answer.textContent = text;
    answer.hidden = !text;
    details.hidden = !action;
    details.textContent = action;
    syncVisibility();
  };
  const clearResult = () => {
    content.replaceChildren();
    show();
  };
  form.addEventListener('submit', event => {
    event.preventDefault();
    const value = input.value.trim();
    if (value) read(value);
  });
  attachment.addEventListener('click', () => file());
  form.addEventListener('paste', event => {
    const attached = [...(event.clipboardData?.files ?? [])].find(item => item.type.toLowerCase().startsWith('image/'));
    if (attached) { event.preventDefault(); file(attached); }
  });
  details.addEventListener('click', () => { focusMode(false); inspect?.(); });
  drawer?.addEventListener('close', () => { if (document.body.classList.contains('quick-mode')) focusInput(); });
  const refresh = phrase => {
    const label = phrase('Enter a chart command', 'Grafik komutu yaz');
    input.placeholder = phrase('Try Gold H4 or Compare charts', 'Örn. Altın H4 veya Grafikleri kıyasla');
    input.setAttribute('aria-label', label);
    form.setAttribute('aria-label', label);
    attachment.title = phrase('Add a screenshot', 'Grafik resmi ekle');
    attachment.setAttribute('aria-label', attachment.title);
    submit.title = phrase('Send command', 'Komutu gönder');
    submit.setAttribute('aria-label', submit.title);
  };
  focusMode(!['#atlas', '#stage', '#chart-panel'].includes(location.hash));
  return {
    refresh, focusMode, focusInput, show, clearResult,
    resultMount: content,
    getResultMount() { return content; },
    updateResultVisibility: syncVisibility,
    setInput(value = '', focus = false) { input.value = String(value).slice(0, input.maxLength); if (focus) focusInput(); },
  };
}
