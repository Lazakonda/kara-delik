const byId = (id) => document.getElementById(id);
const chart = byId('chart');
const sky = byId('galaxy');
const stage = byId('stage');
const capture = byId('capture');
const spider = byId('spider');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const markets = [
  { name: 'Crypto', tr: 'Kripto', position: [65, 29], symbols: [['BTC/USD', 'XBTUSD', 'KRAKEN:BTCUSD'], ['ETH/USD', 'ETHUSD', 'KRAKEN:ETHUSD'], ['SOL/USD', 'SOLUSD', 'KRAKEN:SOLUSD']] },
  { name: 'Forex', tr: 'Döviz', position: [79, 47], symbols: [['EUR/USD', '', 'FX:EURUSD'], ['GBP/USD', '', 'FX:GBPUSD'], ['USD/JPY', '', 'FX:USDJPY'], ['AUD/USD', '', 'FX:AUDUSD'], ['USD/CAD', '', 'FX:USDCAD'], ['USD/CHF', '', 'FX:USDCHF'], ['NZD/USD', '', 'FX:NZDUSD']] },
  { name: 'Metals', tr: 'Metaller', position: [57, 56], symbols: [['XAU/USD', '', 'OANDA:XAUUSD'], ['XAG/USD', '', 'OANDA:XAGUSD']] },
  { name: 'Indices', tr: 'Endeksler', position: [72, 72], symbols: [['S&P 500', '', 'SP:SPX'], ['NASDAQ 100', '', 'NASDAQ:NDX']] },
  { name: 'Stocks', tr: 'Hisseler', position: [39, 74], symbols: [['AAPL', '', 'NASDAQ:AAPL'], ['NVDA', '', 'NASDAQ:NVDA'], ['MSFT', '', 'NASDAQ:MSFT']] },
];
const layerNames = { fib: ['Fibonacci', 'Fibonacci'], fvg: ['FVG', 'FVG'], ob: ['Order block', 'Emir bloğu'], structure: ['Structure', 'Yapı'], liquidity: ['Liquidity', 'Likidite'], levels: ['Entry / SL / TP', 'Giriş / SL / TP'] };
const colors = { fib: '#b698eb', fvg: '#caa4ff', ob: '#ffb578', structure: '#e8dbf8', liquidity: '#f2ca8e', levels: '#77e5bf' };
const enabled = new Set(Object.keys(layerNames));
let language = 0;
let groupIndex = 0;
let symbolIndex = 0;
let bars = [];
let source = '';
let request = 0;
let upload = 0;
let imageUrl = '';
let imageMarks = [];
let manualLines = [];
let view = 'bars';
let state = 'loading';
let hovered = null;
let animation = 0;
let progress = 1;
let events = [];
let imageBias = 0;
const phrase = (english, turkish) => language ? turkish : english;
const currentSymbol = () => markets[groupIndex].symbols[symbolIndex];
const format = (value) => Number(value).toLocaleString(language ? 'tr-TR' : 'en-US', { maximumFractionDigits: Math.abs(value) < 10 ? 6 : 2 });
const timeLabel = (seconds) => new Date(seconds * 1000).toLocaleString(language ? 'tr-TR' : 'en-GB', { timeZone: 'UTC' }) + ' UTC';

function log(english, turkish) {
  events = [[english, turkish], ...events].slice(0, 4);
  renderEvents();
}

function renderEvents() {
  byId('events').replaceChildren(...events.map((entry) => Object.assign(document.createElement('li'), { textContent: entry[language] })));
}

function surface(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const pixelWidth = Math.round(width * ratio);
  const pixelHeight = Math.round(height * ratio);
  if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
    canvas.width = pixelWidth;
    canvas.height = pixelHeight;
  }
  const context = canvas.getContext('2d');
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return { context, width, height };
}

const stars = Array.from({ length: 700 }, (_, index) => {
  const angle = index * 2.399963;
  const radius = ((index * 0.618034) % 1) ** .63;
  return [angle, radius, (index % 17) / 17];
});

function drawGalaxy(timestamp) {
  const { context, width, height } = surface(sky);
  const centerX = width * .64;
  const centerY = height * .53;
  const span = Math.min(width * .57, height * 1.04);
  const spin = reduced.matches ? 0 : timestamp / 58000;
  context.save();
  context.translate(centerX, centerY);
  context.rotate(-.34);
  for (const [angle, radius, brightness] of stars) {
    const arm = Math.floor(angle % 3) * Math.PI * 2 / 3;
    const phase = arm + radius * 6 + Math.sin(angle) * .47 + spin;
    const horizontal = Math.cos(phase) * radius * span;
    const vertical = Math.sin(phase) * radius * span * .43;
    context.fillStyle = brightness > .77 ? '#ffc09b' : brightness > .31 ? '#bd8bf6' : '#f2deff';
    context.globalAlpha = .18 + brightness * .66;
    context.beginPath();
    context.arc(horizontal, vertical, .36 + brightness ** 4 * 2.5, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
  const radius = Math.max(22, span * .105);
  const halo = context.createRadialGradient(centerX, centerY, radius * .73, centerX, centerY, radius * 2.4);
  halo.addColorStop(0, '#0a0810');
  halo.addColorStop(.11, '#fff0c7');
  halo.addColorStop(.22, '#da745fc7');
  halo.addColorStop(.47, '#803da96b');
  halo.addColorStop(1, '#803da900');
  context.fillStyle = halo;
  context.fillRect(centerX - radius * 3, centerY - radius * 3, radius * 6, radius * 6);
  context.beginPath();
  context.arc(centerX, centerY, radius * .78, 0, Math.PI * 2);
  context.fillStyle = '#0a0810';
  context.fill();
  markets.forEach((market) => {
    const [horizontal, vertical] = market.position;
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.lineTo(width * horizontal / 100, height * vertical / 100);
    context.strokeStyle = '#cba2ff38';
    context.stroke();
  });
}

let skyFrame = 0;
function animateSky(timestamp) {
  drawGalaxy(timestamp);
  skyFrame = reduced.matches || document.hidden ? 0 : requestAnimationFrame(animateSky);
}
function resumeSky() {
  if (!skyFrame && !document.hidden) animateSky(performance.now());
}
document.addEventListener('visibilitychange', resumeSky);
reduced.addEventListener('change', resumeSky);
new ResizeObserver(resumeSky).observe(sky);

function validBar(bar) {
  return bar.every(Number.isFinite) && bar[0] > 0 && bar[0] <= 253402300799 &&
    bar[2] >= Math.max(bar[1], bar[4]) && bar[3] <= Math.min(bar[1], bar[4]);
}

function analyze(data) {
  if (data.length < 12) return null;
  const recent = data.slice(-24);
  const highs = recent.map((bar) => bar[2]);
  const lows = recent.map((bar) => bar[3]);
  const high = Math.max(...highs);
  const low = Math.min(...lows);
  const last = recent.at(-1)[4];
  const atr = recent.slice(1).reduce((total, bar, index) => total + Math.max(bar[2] - bar[3], Math.abs(bar[2] - recent[index][4]), Math.abs(bar[3] - recent[index][4])), 0) / (recent.length - 1);
  const midpoint = Math.floor(recent.length / 2);
  const older = recent.slice(0, midpoint);
  const newer = recent.slice(midpoint);
  const highShift = Math.max(...newer.map((bar) => bar[2])) - Math.max(...older.map((bar) => bar[2]));
  const lowShift = Math.min(...newer.map((bar) => bar[3])) - Math.min(...older.map((bar) => bar[3]));
  const direction = highShift > atr * .25 && lowShift > atr * .25 ? 1 : highShift < -atr * .25 && lowShift < -atr * .25 ? -1 : 0;
  const marks = [
    ['liquidity', high, 'Range high'], ['liquidity', low, 'Range low'],
    ['structure', (high + low) / 2, 'Range midpoint'],
  ];
  for (const ratio of [.382, .5, .618]) marks.push(['fib', high - (high - low) * ratio, 'Fib ' + ratio]);
  const offset = data.length - recent.length;
  for (let index = recent.length - 1; index >= 2; index--) {
    const first = recent[index - 2];
    const third = recent[index];
    const gap = third[3] > first[2] ? [third[3], first[2]] : first[3] > third[2] ? [first[3], third[2]] : null;
    if (gap && gap[0] - gap[1] > atr * .15) {
      marks.push(['fvg', gap[0], 'FVG', offset + index - 2, gap[1]]);
      break;
    }
  }
  const impulse = recent.findLastIndex((bar, index) => index > 0 && direction * (bar[4] - bar[1]) > atr * 1.2 && direction * (recent[index - 1][4] - recent[index - 1][1]) < 0);
  if (impulse > 0) {
    const base = recent[impulse - 1];
    marks.push(['ob', base[2], 'OB candidate', offset + impulse - 1, base[3]]);
  }
  const entry = direction > 0 ? high - atr * .65 : low + atr * .65;
  const stop = entry - direction * atr * 1.2;
  const target = entry + direction * atr * 2.4;
  const setup = direction && atr > 0 && Math.abs(last - entry) <= atr * 2;
  if (setup) marks.push(['levels', entry, 'ENTRY'], ['levels', stop, 'SL'], ['levels', target, 'TP']);
  return { direction, setup, marks };
}

function report(info) {
  const screenshot = view === 'image';
  const facts = byId('facts');
  const bias = byId('bias');
  const reason = byId('reason');
  facts.replaceChildren();
  function fact(name, value) {
    const row = document.createElement('div');
    row.append(Object.assign(document.createElement('dt'), { textContent: name }), Object.assign(document.createElement('dd'), { textContent: value }));
    facts.append(row);
  }
  if (screenshot) {
    bias.textContent = imageMarks.length ? phrase('Image structure', 'Görsel yapısı') : phrase('No readable candle pattern', 'Okunabilir mum deseni yok');
    reason.textContent = imageMarks.length ? phrase('A color-based estimate of visible candle positions. Price labels and trading levels require OHLC data.', 'Görünen mumların konumu renge göre tahmin edildi. Fiyat etiketleri ve işlem seviyeleri için OHLC verisi gerekir.') : phrase('Try a clean screenshot with contrasting red and green candles, or click to draw your own levels.', 'Belirgin kırmızı ve yeşil mumlar içeren bir grafik dene veya tıklayarak kendi seviyeni çiz.');
    fact(phrase('Input', 'Girdi'), phrase('Local screenshot', 'Yerel ekran görüntüsü'));
    if (imageMarks.length) fact(phrase('Visible direction', 'Görsel yön'), imageBias > .07 ? phrase('Rising', 'Yukarı') : imageBias < -.07 ? phrase('Falling', 'Aşağı') : phrase('Mixed', 'Karışık'));
    return;
  }
  bias.textContent = info?.setup ? (info.direction > 0 ? phrase('Bullish scenario', 'Yükseliş senaryosu') : phrase('Bearish scenario', 'Düşüş senaryosu')) : phrase('Wait for a clear setup', 'Net bir kurulum bekle');
  reason.textContent = info?.setup ? phrase('Range pullback model using recent highs, lows and average true range.', 'Son tepeler, dipler ve ortalama gerçek aralıkla hesaplanan geri çekilme senaryosu.') : phrase('A close near a qualifying level and consistent highs and lows are required.', 'Uyumlu tepe ve dipler ile uygun seviyeye yakın bir kapanış gerekiyor.');
  if (!bars.length) return;
  fact(phrase('Source', 'Kaynak'), source === 'CSV' ? phrase('Local CSV · user selected', 'Yerel CSV · kullanıcı seçimi') : 'Kraken · OHLC');
  fact(phrase('Last candle opened', 'Son mumun açılışı'), timeLabel(bars.at(-1)[0]));
  fact(phrase('Candles', 'Mumlar'), String(bars.length));
  if (info?.setup) {
    info.marks.filter(([kind]) => kind === 'levels').forEach(([, value, label]) => fact(label === 'ENTRY' ? phrase('Entry', 'Giriş') : label, format(value)));
    fact(phrase('Model reward/risk', 'Model getiri/risk'), '2 : 1');
  }
}

function imageBounds(width, height) {
  const scale = Math.min(width / capture.naturalWidth, height / capture.naturalHeight);
  const imageWidth = capture.naturalWidth * scale;
  const imageHeight = capture.naturalHeight * scale;
  return [(width - imageWidth) / 2, (height - imageHeight) / 2, imageWidth, imageHeight];
}

let analysis = null;
let tracePoints = [];
function draw() {
  const { context, width, height } = surface(chart);
  tracePoints = [];
  context.font = '11px ui-monospace, monospace';
  if (view === 'image' && capture.naturalWidth) {
    const [left, top, imageWidth, imageHeight] = imageBounds(width, height);
    imageMarks.forEach(([start, end, vertical, label]) => tracePoints.push([left + start * imageWidth, top + vertical * imageHeight, left + end * imageWidth, '#ffd291', label[language]]));
    manualLines.forEach((vertical) => tracePoints.push([left, top + vertical * imageHeight, left + imageWidth, '#d8a8fe', phrase('Manual', 'Manuel')]));
  } else if (bars.length) {
    const right = Math.max(110, width - (width < 420 ? 68 : 94));
    const bottom = height - 28;
    const visibleMarks = (analysis?.marks || []).filter(([kind]) => enabled.has(kind));
    const high = Math.max(...bars.map((bar) => bar[2]), ...visibleMarks.map((mark) => mark[1]));
    const low = Math.min(...bars.map((bar) => bar[3]), ...visibleMarks.map((mark) => mark[4] ?? mark[1]));
    const span = high - low || Math.abs(high) * .01 || 1;
    const priceY = (value) => 14 + ((high + span * .05 - value) / (span * 1.1)) * (bottom - 14);
    const step = (right - 16) / bars.length;
    const position = (index) => 16 + (index + .5) * step;
    for (let row = 0; row < 6; row++) {
      const value = high - span * row / 5;
      const vertical = priceY(value);
      context.fillStyle = '#b9adc9';
      context.fillText(format(value), right + 5, vertical + 4);
      context.fillStyle = '#292237';
      context.fillRect(10, vertical, right - 10, 1);
    }
    visibleMarks.forEach(([kind, value, label, start = 0, bottomValue]) => {
      const from = position(start);
      const vertical = priceY(value);
      if (bottomValue !== undefined && progress === 1) {
        context.fillStyle = colors[kind] + '21';
        context.fillRect(from, vertical, right - from, priceY(bottomValue) - vertical);
      }
      tracePoints.push([from, vertical, right, colors[kind], label]);
    });
    bars.forEach(([, open, highValue, lowValue, close], index) => {
      const horizontal = position(index);
      const top = priceY(Math.max(open, close));
      context.fillStyle = close >= open ? '#81e0bc' : '#ff829f';
      context.fillRect(horizontal - .5, priceY(highValue), 1, Math.max(1, priceY(lowValue) - priceY(highValue)));
      const bodyWidth = Math.max(1.25, step * .66);
      context.fillRect(horizontal - bodyWidth / 2, top, bodyWidth, Math.max(1.5, priceY(Math.min(open, close)) - top));
    });
    [0, Math.floor(bars.length / 2), bars.length - 1].forEach((index) => {
      context.fillStyle = '#b9adc9';
      const label = new Date(bars[index][0] * 1000).toISOString().slice(5, 16).replace('T', ' ');
      context.fillText(label, Math.min(Math.max(10, position(index) - 35), width - 84), height - 9);
    });
    if (hovered !== null) {
      const index = Math.min(bars.length - 1, Math.max(0, Math.floor((hovered - 16) / step)));
      const bar = bars[index];
      context.fillStyle = '#d9c9ed66';
      context.fillRect(position(index), 12, 1, bottom - 12);
      byId('quote').textContent = ['O', 'H', 'L', 'C'].map((label, offset) => label + ' ' + format(bar[offset + 1])).join(' · ');
    }
  }
  const cursor = progress * tracePoints.length;
  tracePoints.forEach(([from, vertical, to, color, label], index) => {
    const fraction = Math.max(0, Math.min(1, cursor - index));
    if (!fraction) return;
    const end = from + (to - from) * fraction;
    context.strokeStyle = color;
    context.fillStyle = color;
    context.setLineDash([5, 4]);
    context.beginPath();
    context.moveTo(from, vertical);
    context.lineTo(end, vertical);
    context.stroke();
    context.setLineDash([]);
    if (fraction === 1) {
      const labelWidth = context.measureText(label).width;
      const labelX = Math.max(4, end - labelWidth - 7);
      const labelY = Math.max(12, vertical - 5);
      context.fillStyle = '#110b1be8';
      context.fillRect(labelX - 3, labelY - 10, labelWidth + 6, 13);
      context.fillStyle = color;
      context.fillText(label, labelX, labelY);
    }
    if (fraction < 1) {
      spider.style.left = end + 'px';
      spider.style.top = vertical + 'px';
    }
  });
  byId('trace').disabled = !tracePoints.length;
}

function trace() {
  cancelAnimationFrame(animation);
  if (view === 'image' && !tracePoints.length && !reduced.matches) {
    const [left, top, width, height] = imageBounds(chart.clientWidth, chart.clientHeight);
    const token = upload;
    const started = performance.now();
    spider.classList.add('active');
    function scout(timestamp) {
      if (view !== 'image' || token !== upload) {
        spider.classList.remove('active');
        return;
      }
      const phase = Math.min(1, (timestamp - started) / 1600);
      spider.style.left = left + width * (.1 + phase * .8) + 'px';
      spider.style.top = top + height * (.5 + Math.sin(phase * Math.PI * 3) * .15) + 'px';
      if (phase < 1) animation = requestAnimationFrame(scout);
      else spider.classList.remove('active');
    }
    animation = requestAnimationFrame(scout);
    return;
  }
  if (!tracePoints.length || reduced.matches) {
    progress = 1;
    spider.classList.remove('active');
    draw();
    return;
  }
  spider.classList.add('active');
  const started = performance.now();
  const duration = Math.min(4600, 550 + tracePoints.length * 420);
  function frame(timestamp) {
    progress = Math.min(1, (timestamp - started) / duration);
    draw();
    if (progress < 1) animation = requestAnimationFrame(frame);
    else spider.classList.remove('active');
  }
  animation = requestAnimationFrame(frame);
}

function render() {
  const messages = {
    loading: phrase('Loading candles…', 'Mumlar yükleniyor…'),
    missing: phrase('Import OHLC CSV or open the external chart for this market.', 'Bu piyasa için OHLC CSV aktar veya harici grafiği aç.'),
    error: phrase('Kraken data unavailable. Retry or import OHLC CSV.', 'Kraken verisine ulaşılamadı. Tekrar dene veya OHLC CSV aktar.'),
  };
  capture.hidden = view !== 'image';
  stage.classList.toggle('capture-mode', view === 'image');
  byId('empty').hidden = view === 'image' || !messages[state];
  byId('empty').textContent = messages[state] || '';
  byId('quote').textContent = view === 'image' ? phrase('Click the image to mark a level', 'Seviye çizmek için görsele tıkla') : bars.length ? 'C ' + format(bars.at(-1)[4]) : '';
  analysis = analyze(bars);
  report(analysis);
  draw();
}

function resetTrace() {
  cancelAnimationFrame(animation);
  progress = 1;
  spider.classList.remove('active');
}

async function loadMarket() {
  const selected = ++request;
  ++upload;
  resetTrace();
  const [name, pair, external] = currentSymbol();
  byId('symbol-title').textContent = name;
  byId('external').href = 'https://www.tradingview.com/chart/?symbol=' + encodeURIComponent(external);
  view = 'bars';
  bars = [];
  hovered = null;
  state = pair ? 'loading' : 'missing';
  render();
  if (!pair) return;
  try {
    const response = await fetch('https://api.kraken.com/0/public/OHLC?' + new URLSearchParams({ pair, interval: byId('lens').value }), { signal: AbortSignal.timeout(10000) });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const data = await response.json();
    const rows = Object.values(data.result || {}).find(Array.isArray);
    if (data.error?.length || !rows) throw new Error('Empty feed');
    const closed = rows.slice(0, -1).slice(-90).map((row) => row.slice(0, 5).map(Number));
    if (!closed.length || !closed.every(validBar)) throw new Error('Invalid OHLC');
    if (selected !== request) return;
    bars = closed;
    source = 'Kraken';
    state = 'ready';
    log('Closed candles received from Kraken', 'Kraken kapanmış mumları alındı');
  } catch {
    if (selected !== request) return;
    state = 'error';
    log('Market feed unavailable', 'Piyasa verisine ulaşılamadı');
  }
  render();
  if (state === 'ready') trace();
}

function fillSymbols() {
  byId('symbols').replaceChildren(...markets[groupIndex].symbols.map(([symbol], index) => new Option(symbol, index)));
}

function refreshLabels() {
  document.querySelectorAll('[data-tr]').forEach((element) => {
    element.dataset.en ??= element.textContent;
    element.textContent = language ? element.dataset.tr : element.dataset.en;
  });
  document.documentElement.lang = language ? 'tr' : 'en';
  byId('language').textContent = language ? 'EN' : 'TR';
  byId('language').setAttribute('aria-label', language ? 'English' : 'Türkçe');
  document.querySelectorAll('.cluster').forEach((button, index) => {
    button.textContent = language ? markets[index].tr : markets[index].name;
    button.setAttribute('aria-pressed', String(groupIndex === index));
  });
  document.querySelectorAll('#layers button').forEach((button) => {
    button.textContent = layerNames[button.dataset.layer][language];
  });
  renderEvents();
  render();
}

markets.forEach((market, index) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'cluster';
  button.style.left = market.position[0] + '%';
  button.style.top = market.position[1] + '%';
  button.addEventListener('click', () => {
    groupIndex = index;
    symbolIndex = 0;
    fillSymbols();
    loadMarket();
    refreshLabels();
    byId('terminal').scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth' });
  });
  byId('constellations').append(button);
});

Object.keys(layerNames).forEach((layer) => {
  const button = document.createElement('button');
  button.type = 'button';
  button.dataset.layer = layer;
  button.setAttribute('aria-pressed', 'true');
  button.addEventListener('click', () => {
    if (enabled.has(layer)) enabled.delete(layer);
    else enabled.add(layer);
    button.setAttribute('aria-pressed', String(enabled.has(layer)));
    resetTrace();
    draw();
  });
  byId('layers').append(button);
});

byId('csv').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const selected = ++upload;
  try {
    if (file.size > 3000000) throw new Error('File too large');
    const lines = (await file.text()).trim().split(/\r?\n/).filter((line) => line.trim());
    const header = lines.shift()?.replace(/^\uFEFF/, '').trim().toLowerCase();
    if (header !== 'time,open,high,low,close') throw new Error('Invalid columns');
    const data = lines.map((line) => {
      const fields = line.split(',').map((value) => value.trim());
      if (fields.length !== 5 || fields.some((value) => !value)) throw new Error('Invalid row');
      const timestamp = /^\d+$/.test(fields[0]) ? Number(fields[0]) : Date.parse(fields[0]) / 1000;
      return [timestamp, ...fields.slice(1).map(Number)];
    }).sort((first, second) => first[0] - second[0]);
    if (!data.length || !data.every((bar, index) => validBar(bar) && (!index || bar[0] !== data[index - 1][0]))) throw new Error('Invalid OHLC');
    if (selected !== upload) return;
    ++request;
    resetTrace();
    view = 'bars';
    state = 'ready';
    source = 'CSV';
    hovered = null;
    bars = data.slice(-90);
    log('CSV loaded for ' + currentSymbol()[0], currentSymbol()[0] + ' için CSV yüklendi');
    render();
    trace();
  } catch {
    if (selected === upload) log('CSV rejected: check header, dates, duplicates and OHLC values', 'CSV okunamadı. Başlığı, tarihleri, tekrarları ve OHLC değerlerini kontrol et.');
  }
});

function readImage(image) {
  const work = document.createElement('canvas');
  const scale = Math.min(1, 640 / Math.max(image.naturalWidth, image.naturalHeight));
  work.width = Math.max(1, Math.round(image.naturalWidth * scale));
  work.height = Math.max(1, Math.round(image.naturalHeight * scale));
  const { width, height } = work;
  const context = work.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height).data;
  const candidates = [];
  const bins = 32;
  for (let bin = 0; bin < bins; bin++) {
    const points = [];
    const left = Math.floor((.08 + .79 * bin / bins) * width);
    const right = Math.floor((.08 + .79 * (bin + 1) / bins) * width);
    for (let vertical = Math.floor(height * .12); vertical < height * .86; vertical++) {
      for (let horizontal = left; horizontal < right; horizontal++) {
        const offset = (vertical * width + horizontal) * 4;
        const [red, green, blue, alpha] = pixels.subarray(offset, offset + 4);
        const colored = red > green + 42 && red > blue * 1.12 || green > red + 38 && green > blue * 1.04;
        if (alpha > 200 && colored && Math.max(red, green) > 92) points.push(vertical / height);
      }
    }
    if (points.length >= 8 && points.length < (right - left) * height * .22) {
      const median = points[Math.floor(points.length / 2)];
      if (points.at(-1) - points[0] < .42) candidates.push([bin, median]);
    }
  }
  if (candidates.length < 14 || candidates.at(-1)[0] - candidates[0][0] < 20) return { marks: [], direction: 0 };
  const sorted = candidates.map((point) => point[1]).sort((first, second) => first - second);
  const upper = sorted[Math.floor(sorted.length * .15)];
  const lower = sorted[Math.floor(sorted.length * .85)];
  if (lower - upper < .07) return { marks: [], direction: 0 };
  const average = (values) => values.reduce((total, point) => total + point[1], 0) / values.length;
  return {
    marks: [[.08, .87, upper, ['Approx. upper structure', 'Yaklaşık üst yapı']], [.08, .87, (upper + lower) / 2, ['Approx. midpoint', 'Yaklaşık orta çizgi']], [.08, .87, lower, ['Approx. lower structure', 'Yaklaşık alt yapı']]],
    direction: average(candidates.slice(0, 5)) - average(candidates.slice(-5)),
  };
}

byId('image').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const selected = ++upload;
  let url;
  try {
    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type) || file.size > 12000000) throw new Error('Unsupported image');
    url = URL.createObjectURL(file);
    const preview = new Image();
    preview.src = url;
    await preview.decode();
    if (selected !== upload) return;
    const result = readImage(preview);
    ++request;
    resetTrace();
    if (imageUrl) URL.revokeObjectURL(imageUrl);
    imageUrl = url;
    url = undefined;
    capture.src = imageUrl;
    view = 'image';
    imageMarks = result.marks;
    imageBias = result.direction;
    manualLines = [];
    log('Screenshot inspected on this device', 'Ekran görüntüsü bu cihazda incelendi');
    stage.classList.remove('incoming');
    await capture.decode();
    if (selected !== upload) return;
    progress = reduced.matches ? 1 : 0;
    render();
    stage.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
    stage.classList.add('incoming');
    setTimeout(() => {
      if (selected !== upload) return;
      stage.classList.remove('incoming');
      trace();
    }, reduced.matches ? 0 : 1000);
  } catch {
    if (selected === upload) log('Image rejected. Use PNG, JPEG or WebP under 12 MB.', 'Görsel okunamadı. 12 MB altında PNG, JPEG veya WebP kullan.');
  } finally {
    if (url) URL.revokeObjectURL(url);
  }
});

chart.addEventListener('pointermove', (event) => {
  if (view !== 'bars' || !bars.length) return;
  hovered = event.offsetX;
  draw();
});
chart.addEventListener('pointerleave', () => {
  hovered = null;
  if (view === 'bars' && bars.length) byId('quote').textContent = 'C ' + format(bars.at(-1)[4]);
  draw();
});
chart.addEventListener('click', (event) => {
  if (view !== 'image' || !capture.naturalWidth) return;
  const [left, top, width, height] = imageBounds(chart.clientWidth, chart.clientHeight);
  if (event.offsetX < left || event.offsetX > left + width || event.offsetY < top || event.offsetY > top + height) return;
  manualLines = [...manualLines, (event.offsetY - top) / height].slice(-8);
  draw();
  trace();
});
byId('trace').addEventListener('click', trace);
byId('refresh').addEventListener('click', loadMarket);
byId('lens').addEventListener('change', loadMarket);
byId('symbols').addEventListener('change', (event) => {
  symbolIndex = Number(event.target.value);
  loadMarket();
});
byId('language').addEventListener('click', () => {
  language = 1 - language;
  refreshLabels();
});
new ResizeObserver(draw).observe(chart);
fillSymbols();
refreshLabels();
loadMarket();

