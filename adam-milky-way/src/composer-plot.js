export function alignComposerBars(left, right, limit = 96) {
  const timestamps = new Map(right.map(bar => [bar[0], bar]));
  const shared = left.filter(bar => timestamps.has(bar[0])).slice(-limit);
  return [shared, shared.map(bar => timestamps.get(bar[0]))];
}

export function mountComposerPlot(parent) {
  const cards = document.createElement('div');
  cards.className = 'composer-plot-grid';
  cards.hidden = true;
  parent.append(cards);
  const panes = [];
  function pane(index) {
    if (panes[index]) return panes[index];
    const root = document.createElement('figure');
    root.className = 'composer-plot';
    const caption = document.createElement('figcaption');
    const title = document.createElement('strong');
    const detail = document.createElement('span');
    const chart = document.createElement('canvas');
    chart.setAttribute('aria-hidden', 'true');
    const image = document.createElement('img');
    image.decoding = 'async';
    const explanation = document.createElement('p');
    caption.append(title, detail);
    root.append(caption, chart, image, explanation);
    cards.append(root);
    const record = { root, title, detail, chart, image, explanation, bars: null, format: null, minutes: null, key: null };
    panes.push(record);
    new ResizeObserver(() => paint(record)).observe(chart);
    return record;
  }

  return { update(data = []) {
    cards.hidden = !data.length;
    cards.classList.toggle('has-pair', data.length === 2);
    data.forEach(({ title, detail = '', bars, format, sourceImage, alt, text, interval }, index) => {
      const entry = pane(index);
      entry.root.hidden = false;
      entry.title.textContent !== title && (entry.title.textContent = title);
      entry.detail.textContent !== detail && (entry.detail.textContent = detail);
      entry.chart.hidden = !bars?.length;
      entry.image.hidden = !sourceImage;
      entry.explanation.hidden = !text;
      entry.explanation.textContent !== (text || '') && (entry.explanation.textContent = text || '');
      if (sourceImage) {
        if (entry.image.getAttribute('src') !== sourceImage) entry.image.src = sourceImage;
        entry.image.alt = alt || title;
      } else if (entry.image.hasAttribute('src')) entry.image.removeAttribute('src');
      entry.bars = bars;
      entry.format = format;
      entry.minutes = Number(interval);
      paint(entry);
    });
    for (let index = data.length; index < panes.length; index++) {
      const entry = panes[index];
      entry.root.hidden = true;
      entry.bars = null;
      entry.image.removeAttribute('src');
    }
  }};
}

function paint({ chart, bars, format, minutes }) {
  if (!bars?.length || !format) return;
  const width = chart.clientWidth, height = chart.clientHeight;
  if (!width || !height) return;
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const w = Math.round(width * ratio), h = Math.round(height * ratio);
  if (chart.width !== w) chart.width = w;
  if (chart.height !== h) chart.height = h;
  const ctx = chart.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const rows = bars.slice(-96);
  const low = Math.min(...rows.map(bar => bar[3])), high = Math.max(...rows.map(bar => bar[2]));
  const span = high - low || (Math.abs(high || 1) * .005);
  const top = high + span * .08, bottom = low - span * .08;
  const priceY = price => 12 + (top - price) / (top - bottom) * (height - 27);
  const ticks = [high, (high+low)/2, low];
  ctx.font = '11px system-ui';
  const boundary = width - 11 - Math.max(...ticks.map(price => ctx.measureText(format(price)).width));
  const step = (boundary - 10) / Math.max(1, rows.length);
  if (step <= 0) return;
  ctx.lineWidth = 1;
  for (const price of ticks) {
    const y = priceY(price);
    ctx.fillStyle = '#af88d339';
    ctx.fillRect(8, y, boundary - 8, 1);
    ctx.fillStyle = '#e5d9f0';
    ctx.fillText(format(price), boundary + 4, y+4);
  }
  rows.forEach(([time, open, high, low, close], index) => {
    const x = 8 + (index + .5) * step;
    if (index && minutes && time - rows[index-1][0] > minutes * 90) {
      ctx.fillStyle = '#b6a4cb48';
      ctx.fillRect(x - step / 2, 12, 1, height-27);
    }
    ctx.fillStyle = close >= open ? '#81ecc8' : '#ff9eaf';
    ctx.fillRect(x-.5, priceY(high), 1, Math.max(1, priceY(low)-priceY(high)));
    const body = Math.max(1.2, step * .58);
    ctx.fillRect(x-body/2, priceY(Math.max(close, open)), body, Math.max(1, Math.abs(priceY(close)-priceY(open))));
  });
}
