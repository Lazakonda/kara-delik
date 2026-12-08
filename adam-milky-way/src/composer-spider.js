/* The spider may move only along caller-provided, measured chart coordinates. */
const SVG = 'http://www.w3.org/2000/svg';
const pathForSpider = {
  shape: 'M12 9.1c-2.1 0-3.4 1.5-3.4 3.4 0 2.3 1.3 4.2 3.4 4.2s3.4-1.9 3.4-4.2c0-1.9-1.3-3.4-3.4-3.4Z',
  head: 'M10 8a2 2 0 0 1 4 0v1.3h-4V8Z',
  legs: 'M9 9.9 5.7 7.8 3 8.8m5.6 2.3-4.2-.6-2 2.2m6.1.1-3.7 1.7-1.3 2.7m5.8-3-2.4 3.2-.5 2.7m8.6-10.2 3.3-2.1 2.7 1m-5.6 2.3 4.2-.6 2 2.2m-6.1.1 3.7 1.7 1.3 2.7m-5.8-3 2.4 3.2.5 2.7',
};
const defaultLabels = {
  reading: 'Reading the uploaded chart; no traces yet.',
  tracing: 'The spider is following detected chart traces.',
  complete: 'Chart trace complete.',
  unavailable: 'No reliable chart traces available.',
};
const validPhases = new Set(['idle','reading','tracing','complete','unavailable']);

export function tracePointAt(points, progress, size = [1,1]) {
  if (!Array.isArray(points)) return null;
  const clean = points.flatMap(p => {
    const pair = Array.isArray(p) ? p : [p?.x,p?.y];
    const [x,y] = pair;
    return Number.isFinite(x) && Number.isFinite(y) && x >= 0 && x <= 1 && y >= 0 && y <= 1 ? [[x,y]] : [];
  });
  if (!clean.length) return null;
  const [width,height] = size;
  const value = typeof progress === 'number' && Number.isFinite(progress) ? Math.min(1,Math.max(0,progress)) : 1;
  if (clean.length === 1) return { point:clean[0], trail:clean };
  const position = value*(clean.length-1);
  const i = Math.floor(position), mix = position-i;
  const from = clean[i], to = clean[Math.min(clean.length-1,i+1)];
  const point = from.map((v,k)=>v+(to[k]-v)*mix);
  // Keep only an indicative partial trace, not a second duplicate candle series.
  const trail = clean.slice(Math.max(0,i-4),i+1);
  if (mix) trail.push(point);
  const clipped = trail.map(([x,y]) => [Math.round(x*width*10)/10,Math.round(y*height*10)/10]);
  return { point, trail:clipped };
}

const instances = new WeakMap();
export function mountComposerSpider(anchor, {labels = {}, announce = true} = {}) {
  if (!anchor?.ownerDocument) throw new TypeError('A chart frame is required');
  if (instances.has(anchor)) return instances.get(anchor);
  const doc = anchor.ownerDocument;
  const reduced = doc.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)');
  const layer = doc.createElement('div');
  layer.className = 'composer-spider-layer';
  layer.setAttribute('aria-hidden','true');
  layer.hidden = true;
  const trailSVG = doc.createElementNS(SVG,'svg');
  trailSVG.setAttribute('class','composer-spider-trail');
  const line = doc.createElementNS(SVG,'polyline');
  trailSVG.append(line);
  const token = doc.createElement('span');
  token.className = 'composer-spider-token';
  const svg = doc.createElementNS(SVG,'svg');
  svg.setAttribute('viewBox','0 0 24 24');
  for (const [name,d] of Object.entries(pathForSpider)) {
    const path = doc.createElementNS(SVG,'path');
    path.setAttribute('class','composer-spider-'+name);
    path.setAttribute('d',d);
    svg.append(path);
  }
  token.append(svg);
  layer.append(trailSVG,token);
  const live = doc.createElement('span');
  live.className = 'composer-spider-status';
  if (announce) {
    live.setAttribute('role','status');
    live.setAttribute('aria-atomic','true');
  } else live.setAttribute('aria-hidden','true');
  anchor.classList.add('composer-spider-frame');
  anchor.append(layer,live);
  let state = {};
  let signature = '';
  let destroyed = false;
  function draw() {
    if (destroyed) return;
    const {phase='idle', points, progress, status} = state;
    const current = validPhases.has(phase) ? phase : 'idle';
    const rect = anchor.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;
    const reading = current === 'reading';
    const trace = (current === 'tracing' || current === 'complete') && width > 0 && height > 0 ?
      tracePointAt(points, current === 'complete' || reduced?.matches ? 1 : progress, [width,height]) : null;
    const meaningful = trace ? current : (current === 'tracing' || current === 'complete') ? 'unavailable' : current;
    const newSignature = meaningful + '|' + (status || '');
    if (signature !== newSignature) {
      signature = newSignature;
      live.textContent = status || labels[meaningful] || defaultLabels[meaningful] || '';
    }
    layer.hidden = !reading && !trace && !(meaningful==='unavailable' && status && width>0 && height>0);
    layer.dataset.phase = meaningful;
    if (layer.hidden) {
      line.removeAttribute('points');
      return;
    }
    const margin = Math.min(10,width/2,height/2);
    const place = (v,size) => Math.max(margin,Math.min(size-margin,v*size));
    const at = trace ? trace.point : [.96,.12];
    token.style.left = place(at[0],width)+'px';
    token.style.top = place(at[1],height)+'px';
    if (trace?.trail.length > 1) {
      trailSVG.setAttribute('viewBox','0 0 '+width+' '+height);
      line.setAttribute('points',trace.trail.map(p=>p.join(',')).join(' '));
    } else line.removeAttribute('points');
  }
  const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(draw) : null;
  observer?.observe(anchor);
  reduced?.addEventListener?.('change',draw);
  const controller = {
    update(next) {
      state = next && typeof next === 'object' ? next : {};
      draw();
    },
    destroy() {
      destroyed = true;
      observer?.disconnect();
      reduced?.removeEventListener?.('change',draw);
      layer.remove();live.remove();
      anchor.classList.remove('composer-spider-frame');
      instances.delete(anchor);
    },
  };
  instances.set(anchor,controller);
  return controller;
}
