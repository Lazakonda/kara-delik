const key = value => value.toLowerCase().replaceAll('ı', 'i').normalize('NFD').replace(/[^a-z0-9]/g, '');
const phraseAliases = {
  altin: 'XAU/USD', gold: 'XAU/USD', gumus: 'XAG/USD', silver: 'XAG/USD',
  xau: 'XAU/USD', xag: 'XAG/USD', btc: 'BTC/USD', bitcoin: 'BTC/USD', eth: 'ETH/USD', ethereum: 'ETH/USD', sol: 'SOL/USD',
  dolar: 'USD/TRY', dollar: 'USD/TRY', usd: 'USD/TRY', euro: 'EUR/TRY', eur: 'EUR/TRY',
};

export function parseQuickReading(value, instruments) {
  const writtenPairs = [...value.matchAll(/\b([a-z]{3})\s*[/_-]\s*([a-z]{3})(m)?\b/gi)];
  const tokens = value.match(/[\p{L}\p{N}]+/gu)?.map(key) ?? [];
  if (!tokens.length) return { error: 'empty' };
  const named = new Map(instruments.map(instrument => [instrument.name, instrument]));
  const codes = new Map(instruments.flatMap(instrument =>
    [instrument.name, instrument.code].filter(Boolean).map(code => [key(code), instrument.name])));
  if (writtenPairs.some(([, base, quote]) => !codes.has(key(base + quote)))) return { error: 'unknown' };
  const matches = new Set();
  for (let i = 0; i < tokens.length; i++) {
    const full = codes.get(tokens[i] + (tokens[i+1] ?? '')) || codes.get(tokens[i]) ||
      (/^[a-z]{6}m$/.test(tokens[i]) ? codes.get(tokens[i].slice(0, -1)) : undefined);
    if (full) { matches.add(full); if (codes.has(tokens[i] + tokens[i+1])) i++; }
    else if (phraseAliases[tokens[i]]) matches.add(phraseAliases[tokens[i]]);
  }
  if (matches.size !== 1) return { error: matches.size ? 'multiple' : 'unknown' };
  const instrument = named.get([...matches][0]);
  if (!instrument) return { error: 'unknown' };
  const compact = tokens.join(' ');
  const windows = [...compact.matchAll(/\b(?:h\d+|m\d+|d\d+|w\d+|mn\d+|\d+\s*(?:h|sa|saat\w*|m|dk|dakika\w*|min\w*|gun\w*))\b/g)]
    .map(([window]) => window.replace(/\s+/g, ''));
  const supported = windows.map(window => /^(?:m5|5(?:m|dk|dakika\w*|min\w*))$/.test(window) ? '5' :
    /^(?:h4|4(?:h|sa|saat\w*))$/.test(window) ? '240' :
      /^(?:h1|1(?:h|sa|saat\w*)|m60|60(?:m|dk|dakika\w*|min\w*))$/.test(window) ? '60' : null);
  if (supported.includes(null) || new Set(supported).size > 1) return { error: 'timeframe' };
  return { instrument, interval: supported[0] || '60' };
}

export function mountQuickReading({ terminal, nav, drawer, language, lock, read, file, inspect }) {
  const make = (tag, className = '') => {
    const node = document.createElement(tag);
    node.className = className;
    return node;
  };
  const section = make('section', 'quick-reading');
  section.id = 'quick-reading';
  const label = make('h1');
  label.id = 'quick-reading-title';
  section.setAttribute('aria-labelledby', label.id);
  const form = make('form', 'quick-form');
  const input = make('input');
  input.type = 'text';
  input.autocomplete = 'off';
  input.enterKeyHint = 'send';
  input.maxLength = 160;
  input.setAttribute('aria-labelledby', label.id);
  const attachment = make('button', 'quick-attach');
  attachment.type = 'button';
  attachment.textContent = '+';
  const submit = make('button', 'quick-send');
  submit.type = 'submit';
  submit.textContent = '↑';
  const result = make('div', 'quick-result');
  result.hidden = true;
  const answer = make('p');
  answer.setAttribute('role', 'status');
  const details = make('button', 'quick-details');
  details.type = 'button';
  details.hidden = true;
  result.append(answer, details);
  form.append(attachment, input, submit);
  section.append(label, form, result);
  terminal.before(section);

  const menu = make('details', 'top-nav-more');
  const menuButton = make('summary');
  const items = make('div', 'top-nav-more-links');
  const home = make('button');
  home.type = 'button';
  items.append(home, ...nav.querySelectorAll('a'), language, lock);
  menu.append(menuButton, items);
  nav.append(menu);
  let restore = false;
  const focusMode = (active, focus = false) => {
    document.body.classList.toggle('quick-mode', active);
    if (active) window.scrollTo(0, 0);
    if (focus && active) input.focus({ preventScroll: true });
  };
  const close = () => { menu.open = false; };
  const goHome = event => {
    event.preventDefault();
    close();
    if (drawer.open) drawer.close();
    history.replaceState(null, '', '#terminal');
    focusMode(true, true);
  };
  home.addEventListener('click', goHome);
  document.querySelector('.site-header a.brand')?.addEventListener('click', goHome);
  items.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    close();
    if (link.hash === '#atlas' || link.hash === '#terminal' || link.hash === '#chart-panel') focusMode(false);
    else restore = true;
  }));
  drawer.addEventListener('close', () => {
    if (!restore) return;
    restore = false;
    menuButton.focus({ preventScroll: true });
  });
  language.addEventListener('click', () => { close(); menuButton.focus({ preventScroll: true }); });
  document.addEventListener('click', event => { if (menu.open && !menu.contains(event.target)) close(); });
  document.addEventListener('keydown', event => {
    if (menu.open && event.key === 'Escape') { close(); menuButton.focus({ preventScroll: true }); }
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (input.value.trim()) read(input.value);
  });
  attachment.addEventListener('click', file);
  form.addEventListener('paste', event => {
    const image = [...(event.clipboardData?.files ?? [])].find(item => item.type.startsWith('image/'));
    if (image) { event.preventDefault(); file(image); }
  });
  details.addEventListener('click', () => { focusMode(false); inspect(); });
  const refresh = phrase => {
    label.textContent = phrase('Read a chart', 'Grafik oku');
    input.placeholder = phrase('Try XAU/USD or EUR/JPY', 'Örn. XAU/USD veya EUR/JPY');
    attachment.title = phrase('Add a screenshot', 'Grafik resmi ekle');
    attachment.setAttribute('aria-label', attachment.title);
    submit.title = phrase('Read', 'Oku');
    submit.setAttribute('aria-label', submit.title);
    menuButton.textContent = phrase('Menu', 'Menü');
    home.textContent = phrase('Quick reading', 'Hızlı okuma');
  };
  focusMode(!['#atlas','#stage','#chart-panel'].includes(location.hash));
  return { refresh, focusMode, show(text, action = '') {
    result.hidden = !text;
    if (answer.textContent !== text) answer.textContent = text;
    details.hidden = !action;
    details.textContent = action;
  } };
}
