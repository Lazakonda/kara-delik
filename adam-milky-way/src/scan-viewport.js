const clamp = (value, min, max) => Math.min(max, Math.max(min, value));
export const defaultScanViewport = { zoom: 1, x: .5, y: .5 };
export const scanZoomLevels = [1, 1.35, 1.8, 2.4, 3];
export const scanModes = ['original', 'detected', 'estimated'];

export function scanViewportBounds(width, height, imageWidth, imageHeight, state = defaultScanViewport) {
  if (![width, height, imageWidth, imageHeight].every(value => Number.isFinite(value) && value > 0)) return [0, 0, 0, 0];
  const zoom = clamp(state.zoom || 1, 1, 3);
  const scale = Math.min(width / imageWidth, height / imageHeight) * zoom;
  const w = imageWidth * scale;
  const h = imageHeight * scale;
  const origin = (frame, extent, center) => extent <= frame ? (frame - extent) / 2 : clamp(frame / 2 - center * extent, frame - extent, 0);
  return [origin(width, w, state.x), origin(height, h, state.y), w, h];
}

export function stepScanViewport(state, command, frame, image) {
  if (command === 'reset') return { ...defaultScanViewport };
  const index = scanZoomLevels.indexOf(state.zoom);
  if (command === 'in' || command === 'out') {
    const zoom = scanZoomLevels[clamp(index + (command === 'in' ? 1 : -1), 0, scanZoomLevels.length - 1)];
    return zoom > 1 ? { ...state, zoom } : { ...defaultScanViewport };
  }
  const [dx, dy] = command;
  const [left, top, w, h] = scanViewportBounds(...frame, ...image, state);
  if (!(w && h) || ![dx, dy].every(Number.isFinite)) return state;
  const pan = (origin, delta, size, extent) => extent <= size ? .5 :
    (size / 2 - clamp(origin + delta, size - extent, 0)) / extent;
  return { zoom: state.zoom, x: pan(left, dx, frame[0], w), y: pan(top, dy, frame[1], h) };
}

export function imagePosition(x, y, [left, top, width, height]) {
  return width > 0 && height > 0 ? [(x - left) / width, (y - top) / height] : [NaN, NaN];
}

export function clampImageCursor(point, bounds, [frameWidth, frameHeight]) {
  const start = imagePosition(0, 0, bounds), end = imagePosition(frameWidth, frameHeight, bounds);
  if (![...start, ...end].every(Number.isFinite)) return [.5, .5];
  return point.map((value, index) => clamp(value, Math.max(0, start[index]), Math.min(1, end[index])));
}

export function safeScenarioPlot(area, candles, scale) {
  let span;
  if (Array.isArray(area) && area.length === 4 && area.every(Number.isFinite)) {
    span = { left: area[0], right: area[0] + area[2], top: area[1], bottom: area[1] + area[3] };
  } else {
    // No known chart rectangle: avoid assuming chart axes/toolbars are part of
    // the plot, even if they are inside the uploaded image.
    const valid = candles.filter(c => c && [c.left, c.right, c.upper, c.lower].every(Number.isFinite) &&
      c.right > c.left && c.lower >= c.upper);
    if (valid.length < 12) return null;
    const xs = key => valid.map(c => c[key]);
    span = {
      left: Math.min(...xs('left')), right: Math.max(...xs('right')),
      top: Math.min(...xs('upper')), bottom: Math.max(...xs('lower')),
    };
  }
  span.left = clamp(span.left, 0, 1);
  span.right = clamp(span.right, 0, 1);
  span.top = clamp(span.top, 0, 1);
  span.bottom = clamp(span.bottom, 0, 1);
  if (scale) {
    if (![scale.top, scale.bottom].every(Number.isFinite) || scale.bottom <= scale.top) return null;
    span.top = Math.max(span.top, scale.top);
    span.bottom = Math.min(span.bottom, scale.bottom);
  }
  return span.right > span.left && span.bottom > span.top ? span : null;
}

export function scenarioLevelIsVisible(plot, y) {
  return Boolean(plot && Number.isFinite(y) && y >= plot.top && y <= plot.bottom);
}

export function scanClipRect(plot, bounds, width, height) {
  if (!plot) return null;
  const [left, top, w, h] = bounds;
  const x0 = clamp(left + plot.left * w, 0, width), x1 = clamp(left + plot.right * w, 0, width);
  const y0 = clamp(top + plot.top * h, 0, height), y1 = clamp(top + plot.bottom * h, 0, height);
  return x1 > x0 && y1 > y0 ? [x0, y0, x1, y1] : null;
}

const modeCopy = {
  original: ['Original', 'Orijinal'],
  detected: ['Candle marks', 'Mum izleri'],
  estimated: ['Scenario', 'Senaryo'],
};

export function createScanViewport(anchor, onAction) {
  const box = document.createElement('section');
  box.className = 'scan-viewport';
  box.hidden = true;
  const heading = document.createElement('h3');
  heading.id = 'scan-viewport-heading';
  box.setAttribute('aria-labelledby', heading.id);
  const rows = Object.fromEntries(['mode', 'zoom', 'pan', 'recover'].map(key => {
    const row = document.createElement('div');
    row.className = 'scan-viewport-' + key;
    return [key, row];
  }));
  rows.mode.setAttribute('role', 'group');
  rows.zoom.setAttribute('role', 'group');
  rows.pan.setAttribute('role', 'group');
  rows.recover.setAttribute('role', 'group');
  const detail = document.createElement('p');
  detail.className = 'scan-viewport-detail';
  detail.id = 'scan-viewport-detail';
  box.setAttribute('aria-describedby', detail.id);
  const specs = [
    ...scanModes.map(key => [key, 'mode', modeCopy[key]]),
    ['out', 'zoom', ['−', '−'], ['Zoom out', 'Uzaklaştır']],
    ['reset', 'zoom', ['Reset zoom', 'Yakınlığı sıfırla']],
    ['in', 'zoom', ['+', '+'], ['Zoom in', 'Yakınlaştır']],
    ['left', 'pan', ['←', '←'], ['Look left', 'Sola kaydır']],
    ['right', 'pan', ['→', '→'], ['Look right', 'Sağa kaydır']],
    ['up', 'pan', ['↑', '↑'], ['Look up', 'Yukarı kaydır']],
    ['down', 'pan', ['↓', '↓'], ['Look down', 'Aşağı kaydır']],
    ['crop', 'recover', ['Select chart area', 'Grafik alanını seç']],
    ['clear', 'recover', ['Clear crop', 'Alanı sıfırla']],
    ['calibrate', 'recover', ['Set price scale', 'Fiyat ölçeğini ayarla']],
    ['axis', 'recover', ['Read scale again', 'Ölçeği tekrar oku']],
  ];
  const buttons = {};
  for (const [action, row] of specs) {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-controls', anchor.id);
    button.addEventListener('click', () => {
      if (button.getAttribute('aria-disabled') !== 'true') onAction(action);
    });
    rows[row].append(button);
    buttons[action] = button;
  }
  const tools = document.createElement('details');
  tools.className = 'scan-viewport-tools';
  const toolsLabel = document.createElement('summary');
  toolsLabel.className = 'scan-disclosure-label';
  const toolsBody = document.createElement('div');
  toolsBody.className = 'scan-viewport-tools-body';
  toolsBody.append(detail, rows.zoom, rows.pan, rows.recover);
  tools.append(toolsLabel, toolsBody);
  box.append(heading, rows.mode, tools);
  anchor.before(box);
  return (state, phrase) => {
    box.hidden = !state.visible;
    if (box.hidden) { tools.open = false; return; }
    toolsLabel.textContent = phrase('Image tools', 'Görsel araçları');
    const { mode, zoom, hasCrop, busy, axisBusy, selecting } = state;
    heading.textContent = phrase('Screenshot viewer', 'Görsel görünümü');
    for (const [row, names] of Object.entries({
      mode: ['Layers', 'Katmanlar'], zoom: ['Zoom', 'Yakınlaştırma'],
      pan: ['Move within the image', 'Görselde kaydır'], recover: ['Reading controls', 'Okuma kontrolleri'],
    })) rows[row].setAttribute('aria-label', phrase(...names));
    for (const [action, row, copy, name] of specs) {
      const button = buttons[action];
      button.textContent = action === 'reset' ? Math.round(zoom * 100) + '% · ' + phrase('Reset', 'Sıfırla') :
        action === 'crop' && selecting ? phrase('Cancel selection', 'Seçimi iptal et') : phrase(...copy);
      if (name || action === 'reset') button.setAttribute('aria-label', action === 'reset' ?
        phrase(...copy) + ' · ' + Math.round(zoom * 100) + '%' : phrase(...name));
      if (row === 'mode') button.setAttribute('aria-pressed', String(action === mode));
    }
    const focused=document.activeElement;
    buttons.in.disabled = zoom >= scanZoomLevels.at(-1);
    buttons.out.disabled = buttons.reset.disabled = zoom <= 1;
    rows.pan.hidden = zoom <= 1;
    if(tools.open&&focused){
      // Native disabled or newly hidden buttons cannot keep keyboard focus.
      // Keep the next meaningful zoom action within reach instead of Tab
      // falling back to the top of the page.
      if(focused===buttons.in&&buttons.in.disabled)buttons.out.focus();
      if(zoom<=1&&[buttons.out,buttons.reset,buttons.left,buttons.right,buttons.up,buttons.down].includes(focused))buttons.in.focus();
    }
    // A crop reset triggers an asynchronous image read. Keep its control
    // focused during the read; after a successful reset, offer a new crop.
    if (tools.open && !busy && !hasCrop && focused === buttons.clear) {
      buttons.crop.setAttribute('aria-disabled', 'false');
      buttons.crop.focus();
    }
    buttons.clear.disabled = !hasCrop && !busy;
    buttons.clear.setAttribute('aria-disabled', String(Boolean(busy || !hasCrop)));
    for (const action of ['crop', 'calibrate'])
      buttons[action].setAttribute('aria-disabled', String(Boolean(busy)));
    // OCR is temporarily unavailable while a read is in progress. Keep the
    // initiating control focused, but reject all activation until it returns.
    buttons.axis.setAttribute('aria-disabled', String(Boolean(busy || axisBusy)));
    detail.textContent = mode === 'original' ? phrase('Unchanged image. No overlays.', 'Orijinal görsel. Çizimler kapalı.') :
      mode === 'detected' ? phrase('Detected candles and price marks. These are not confirmed market data.',
        'Örümcek’in gördüğü mumlar. Bunlar doğrulanmış piyasa verisi değil.') :
      phrase('Estimated scenario lines. Levels outside the chart or known price scale are not drawn.',
        'Tahmini senaryo çizgileri. Grafik veya bilinen fiyat ölçeği dışındaki seviyeler çizilmez.');
  };
}
