import { mountComposerSpider } from './composer-spider.js?v=54';

export function imagePlotPoints(points, width, height, naturalWidth, naturalHeight) {
  if (!(width > 0 && height > 0 && naturalWidth > 0 && naturalHeight > 0)) return [];
  const scale=Math.min(width/naturalWidth,height/naturalHeight);
  const dx=(width-naturalWidth*scale)/2, dy=(height-naturalHeight*scale)/2;
  return points.filter(([x,y])=>[x,y].every(Number.isFinite)&&x>=0&&x<=1&&y>=0&&y<=1)
    .map(([x,y])=>[(dx+x*naturalWidth*scale)/width,(dy+y*naturalHeight*scale)/height]);
}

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
    const viewport = document.createElement('div');
    viewport.className='composer-viewport';
    caption.append(title, detail);
    viewport.append(chart,image);
    root.append(caption, viewport, explanation);
    cards.append(root);
    const record = { root, title, detail, chart, image, explanation, viewport, bars: null, format: null,
      minutes: null, spider: mountComposerSpider(viewport), spiderState:null, traceKey:null, frame:0, progress:0 };
    panes.push(record);
    new ResizeObserver(() => draw(record)).observe(viewport);
    image.addEventListener('load', ()=>draw(record));
    return record;
  }

  return { update(data = []) {
    cards.hidden = !data.length;
    cards.classList.toggle('has-pair', data.length === 2);
    data.forEach(({ title, detail = '', bars, format, sourceImage, alt, text, interval, spider }, index) => {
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
      entry.spiderState = spider ?? null;
      entry.viewport.classList.toggle('is-scanning',
        Boolean(spider?.phase==='reading' && !bars?.length && !sourceImage));
      entry.viewport.hidden = !(bars?.length || sourceImage || spider?.phase==='reading');
      draw(entry);
    });
    for (let index = data.length; index < panes.length; index++) {
      const entry = panes[index];
      entry.root.hidden = true;
      entry.bars = null;
      entry.image.removeAttribute('src');
      entry.spiderState = null;
      if(entry.frame) cancelAnimationFrame(entry.frame);
      entry.frame = 0;
      entry.traceKey = null;
      entry.spider.update({phase:'idle'});
    }
  }};
}

function draw(entry) {
  const sizeKey=entry.chart.clientWidth+'/'+entry.chart.clientHeight;
  if(entry.bars!==entry.paintedBars||entry.format!==entry.paintedFormat||entry.sizeKey!==sizeKey) {
    entry.paintedBars=entry.bars; entry.paintedFormat=entry.format; entry.sizeKey=sizeKey;
    entry.marketPoints=paint(entry)||[];
  }
  const marketPoints=entry.marketPoints||[];
  const state=entry.spiderState;
  if (!state || entry.root.hidden) { entry.spider.update({phase:'idle'}); return; }
  const points=state.points ? imagePlotPoints(state.points,entry.image.clientWidth,entry.image.clientHeight,
    entry.image.naturalWidth,entry.image.naturalHeight) : marketPoints;
  if (entry.traceKey!==state.key) {
    entry.traceKey=state.key;
    entry.progress=0;
    if(entry.frame) cancelAnimationFrame(entry.frame);
    entry.frame=0;
  }
  if(state.phase==='reading' && points.length<2) {
    entry.spider.update({phase:'reading',points:[],progress:0,status:state.status});
    return;
  }
  if (points.length<2 || (state.phase!=='tracing' && state.phase!=='reading')) {
    entry.spider.update({phase:state.phase,points,progress:1,status:state.status});
    return;
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const emit=progress=>entry.spider.update({phase:progress>=1 ?
    (state.phase==='reading'?'reading':'complete') : 'tracing',points,progress,status:state.status});
  if (reduced || entry.progress>=1) { emit(1); return; }
  emit(entry.progress);
  if(entry.frame) return;
  const start=performance.now()-entry.progress*1250;
  const key=entry.traceKey;
  const tick=now=>{
    if(entry.traceKey!==key || entry.root.hidden) {entry.frame=0;return;}
    entry.progress=Math.min(1,(now-start)/1250);
    entry.frame=entry.progress<1?requestAnimationFrame(tick):0;
    // Plot resize or a status update can change the letterbox/phase during the trace.
    draw(entry);
  };
  entry.frame=requestAnimationFrame(tick);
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
  const points = [];
  rows.forEach(([time, open, high, low, close], index) => {
    const x = 8 + (index + .5) * step;
    points.push([x/width,priceY(close)/height]);
    if (index && minutes && time - rows[index-1][0] > minutes * 90) {
      ctx.fillStyle = '#b6a4cb48';
      ctx.fillRect(x - step / 2, 12, 1, height-27);
    }
    ctx.fillStyle = close >= open ? '#81ecc8' : '#ff9eaf';
    ctx.fillRect(x-.5, priceY(high), 1, Math.max(1, priceY(low)-priceY(high)));
    const body = Math.max(1.2, step * .58);
    ctx.fillRect(x-body/2, priceY(Math.max(close, open)), body, Math.max(1, Math.abs(priceY(close)-priceY(open))));
  });
  return points;
}
