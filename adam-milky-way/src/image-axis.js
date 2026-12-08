const ocrModule = 'https://cdn.jsdelivr.net/npm/tesseract.js@6.0.1/dist/tesseract.esm.min.js';

function readNumber(text) {
  const value = text.trim().replaceAll('−', '-');
  if (!/^-?\d+(?:[.,]\d+)*$/.test(value)) return null;
  const separators = value.match(/[.,]/g) || [];
  if (!separators.length) return { price: Number(value), ambiguous: false };
  const decimal = separators.at(-1);
  const chunks = value.split(decimal);
  const ambiguous = separators.length === 1 && chunks[1].length === 3;
  const grouped = separators.length > 1 && separators.every((part) => part === decimal) &&
    chunks.slice(1).every((part) => part.length === 3);
  const normalized = grouped ? chunks.join('') : chunks.slice(0, -1).join('').replace(/[.,]/g, '') + '.' + chunks.at(-1);
  const price = Number(normalized);
  return Number.isFinite(price) ? { price, ambiguous } : null;
}

function readWords(tsv) {
  return (tsv || '').split(/\r?\n/).flatMap((row) => {
    const [level, , , , , , left, top, boxWidth, boxHeight, confidence, text] = row.split('\t');
    if (level !== '5' || Number(confidence) < 45 || !text || !/\d/.test(text)) return [];
    return [{ x: Number(left), y: Number(top), width: Number(boxWidth), height: Number(boxHeight), text }];
  });
}

export function readAxisTicks(tsv, width, height, threeDecimals = false) {
  if (!(width > 0 && height > 0)) return [];
  return readWords(tsv).flatMap(({ x, y, width: boxWidth, height: boxHeight, text }) => {
    const number = readNumber(text);
    if (!number || (number.ambiguous && !threeDecimals)) return [];
    return [{ price: number.price, x: (x + boxWidth) / width, y: (y + boxHeight / 2) / height }];
  }).filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y) && y >= .025 && y <= .94)
    .sort((first, second) => first.y - second.y).slice(0, 45);
}

export function fitAxis(ticks) {
  let best = null;
  for (const top of ticks) for (const bottom of ticks) {
    const span = bottom.y - top.y;
    if (span < .20 || bottom.price >= top.price || Math.abs(bottom.x - top.x) > .24) continue;
    const slope = (bottom.price - top.price) / span;
    const predict = (y) => top.price + (y - top.y) * slope;
    const matching = ticks.filter((tick) => Math.abs(tick.x - top.x) <= .24 &&
      Math.abs(tick.price - predict(tick.y)) <= Math.abs(slope) * .012);
    const distinct = matching.filter((tick, index) => index === 0 || tick.y - matching[index - 1].y >= .025);
    if (distinct.length < 3) continue;
    const fitError = distinct.reduce((sum, tick) => sum + Math.abs(tick.price - predict(tick.y)) / Math.abs(slope), 0);
    const score = distinct.length - fitError * 3 + top.x * .1 + span * .1;
    if (best && score <= best.score) continue;
    best = { score, points: distinct.map((tick) => ({ y: tick.y, price: predict(tick.y), observed: tick.price })) };
  }
  if (!best) return null;
  const first = best.points[0];
  const last = best.points.at(-1);
  return { top: first.y, bottom: last.y, upper: first.price, lower: last.price, count: best.points.length, ticks: best.points.map(({ y, observed }) => ({ y, price: observed })) };
}

async function readAxisLines(worker, mode, panel, tsv, signal, threeDecimals) {
  const rows = [];
  const words = readWords(tsv).filter((word) => word.x + word.width > panel.width * .22)
    .sort((first, second) => first.y - second.y);
  for (const word of words) {
    const row = rows.at(-1);
    if (row && Math.abs(row.y - word.y) <= word.height * .43) {
      row.left = Math.min(row.left, word.x);
      row.right = Math.max(row.right, word.x + word.width);
      row.bottom = Math.max(row.bottom, word.y + word.height);
    } else rows.push({ left: word.x, right: word.x + word.width, y: word.y, bottom: word.y + word.height });
  }
  if (rows.length < 3 || rows.length > 20) return null;
  await worker.setParameters({ tessedit_pageseg_mode: mode });
  const ticks = [];
  for (const row of rows) {
    signal?.throwIfAborted();
    const left = Math.max(0, row.left - 10);
    const top = Math.max(0, row.y - 8);
    const width = Math.min(panel.width, row.right + 10) - left;
    const height = Math.min(panel.height, row.bottom + 8) - top;
    if (!(width > 0 && height > 0)) continue;
    const { data: { text, confidence } } = await worker.recognize(panel, { rectangle: { left, top, width, height } });
    const number = readNumber(text.replace(/\s+/g, ''));
    if (number && (!number.ambiguous || threeDecimals) && confidence >= 53) {
      ticks.push({ price: number.price, x: row.right / panel.width, y: (row.y + row.bottom) / (2 * panel.height) });
    }
  }
  return fitAxis(ticks);
}

// Locate the light-gray MetaTrader plot below the phone's toolbar.
function grayPlotTop(image) {
  const probe = document.createElement('canvas');
  probe.width = 100;
  probe.height = 100;
  const ctx = probe.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(image, 0, 0, 100, 100);
  const { data } = ctx.getImageData(0, 0, 100, 100);
  const isGray = (x, y) => {
    const p = (y * 100 + x) * 4;
    const r = data[p], g = data[p + 1], b = data[p + 2];
    return r >= 135 && r <= 180 && Math.max(r, g, b) - Math.min(r, g, b) <= 8;
  };
  let count = 0;
  for (let y = 20; y < 75; y++) for (let x = 18; x < 52; x++) if (isGray(x, y)) count++;
  if (count < 55 * 34 * .55) return null;
  for (let y = 0; y < 28; y++) {
    let row = 0;
    for (let x = 18; x < 52; x++) if (isGray(x, y)) row++;
    if (row >= 28) return Math.max(0, (y - 1) / 100);
  }
  return null;
}

function isolateLightInk(canvas, blueInk = false) {
  const ctx = canvas.getContext('2d');
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = pixels.data;
  for (let p = 0; p < d.length; p += 4) {
    const value = (d[p] + d[p + 1] + d[p + 2]) / 3;
    const ink = value > (blueInk ? 187 : 183) || (blueInk && d[p + 2] - d[p] > 25 && d[p + 2] > 165);
    d[p] = d[p + 1] = d[p + 2] = ink ? 0 : 255;
  }
  ctx.putImageData(pixels, 0, 0);
}

async function readChartHeader(worker, psm, image, plotTop, compact = false) {
  const width = Math.max(1, Math.floor(image.naturalWidth * (plotTop === null ? .74 : .45)));
  const height = Math.max(1, Math.floor(image.naturalHeight * (plotTop === null ? .14 : compact ? .036 : .077)));
  const scale = Math.min(2, 1250 / width);
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  canvas.getContext('2d').drawImage(image, 0, Math.round((plotTop ?? 0) * image.naturalHeight), width, height, 0, 0, canvas.width, canvas.height);
  if (plotTop !== null) isolateLightInk(canvas, true);
  await worker.setParameters({ tessedit_pageseg_mode: psm, tessedit_char_whitelist: compact ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/' : '' });
  const { data: { text } } = await worker.recognize(canvas);
  return text;
}

function axisPanel(image, side, region, lightAxis) {
  const [x, y, regionWidth, regionHeight] = region;
  const croppedWidth = regionWidth * image.naturalWidth;
  const crop = Math.max(1, Math.round(croppedWidth * (lightAxis ? .17 : .22)));
  const left = x * image.naturalWidth + (side === 'left' ? 0 : croppedWidth - crop);
  const height = Math.max(1, Math.round(regionHeight * image.naturalHeight));
  const scale = Math.min(2.7, Math.max(1, 1050 / height), 1500 / height, 800 / crop);
  const panel = document.createElement('canvas');
  panel.width = Math.round(crop * scale) + 24;
  panel.height = Math.max(1, Math.round(height * scale));
  const context = panel.getContext('2d', { willReadFrequently: true });
  context.fillStyle = '#111827';
  context.fillRect(0, 0, panel.width, panel.height);
  context.drawImage(image, left, y * image.naturalHeight, crop, height, 0, 0, Math.max(1, Math.round(crop * scale)), panel.height);
  if (lightAxis) {
    isolateLightInk(panel);
    return panel;
  }
  // Invert a dark axis for text recognition while keeping the original y coordinates.
  const pixels = context.getImageData(0, 0, panel.width, panel.height);
  const { data } = pixels;
  const sampleX = Math.floor((panel.width - 24) * (side === 'left' ? .14 : .86));
  let light = 0;
  for (let row = 0; row < panel.height; row++) {
    const index = (row * panel.width + sampleX) * 4;
    light += (data[index] + data[index + 1] + data[index + 2]) / 3;
  }
  const invert = light / panel.height < 125;
  for (let index = 0; index < data.length; index += 4) {
    const signal = data[index] * .299 + data[index + 1] * .587 + data[index + 2] * .114;
    const gray = (index / 4) % panel.width >= panel.width - 24 ? 255 : invert ? 255 - signal : signal;
    data[index] = data[index + 1] = data[index + 2] = gray;
  }
  context.putImageData(pixels, 0, 0);
  return panel;
}

async function readSide(worker, modes, image, side, region, minimum, signal, threeDecimals, lightAxis) {
  const panel = axisPanel(image, side, region, lightAxis);
  const position = fit => ({ ...fit, side, top: region[1] + fit.top * region[3], bottom: region[1] + fit.bottom * region[3],
    ticks: fit.ticks.map(({ y, price }) => ({ y: region[1] + y * region[3], price })) });
  let lastTsv = '';
  for (const mode of [modes.SINGLE_COLUMN, modes.SPARSE_TEXT]) {
    signal?.throwIfAborted();
    await worker.setParameters({ tessedit_pageseg_mode: mode, tessedit_char_whitelist: '0123456789.,-' });
    signal?.throwIfAborted();
    const { data: { tsv } } = await worker.recognize(panel, {}, { tsv: true });
    const fit = fitAxis(readAxisTicks(tsv, panel.width, panel.height, threeDecimals));
    if (fit?.count >= minimum) return position(fit);
    lastTsv = tsv;
  }
  signal?.throwIfAborted();
  const fit = await readAxisLines(worker, modes.SINGLE_LINE, panel, lastTsv, signal, threeDecimals);
  return fit?.count >= minimum ? position(fit) : null;
}

let recognitionQueue = Promise.resolve();

export function detectImageAxis(image, preference = 'auto', region = [0, 0, 1, 1], signal) {
  const task = recognitionQueue.then(() => withRecognitionAbort(signal, () => recognizeChart(image, preference, region, signal)));
  recognitionQueue = task.catch(() => {});
  return task;
}

// A terminated Tesseract worker can leave a pending recognize promise. Settle the
// request ourselves on abort so a replacement image is not stuck in the queue.
export function withRecognitionAbort(signal, run) {
  if (!signal) return Promise.resolve().then(run);
  return new Promise((resolve, reject) => {
    const abort = () => {
      signal.removeEventListener('abort', abort);
      reject(signal.reason);
    };
    if (signal.aborted) { abort(); return; }
    signal.addEventListener('abort', abort, { once: true });
    Promise.resolve().then(() => {
      signal.throwIfAborted();
      return run();
    }).then(resolve, reject).finally(() => signal.removeEventListener('abort', abort));
  });
}

async function recognizeChart(image, preference, region, signal) {
  signal?.throwIfAborted();
  const { default: { createWorker, PSM, OEM } } = await import(ocrModule);
  signal?.throwIfAborted();
  const worker = await createWorker('eng', OEM.LSTM_ONLY);
  let stopped = false;
  const terminate = async () => {
    if (stopped) return;
    stopped = true;
    try { await worker.terminate(); } catch {}
  };
  signal?.addEventListener('abort', terminate, { once: true });
  try {
    signal?.throwIfAborted();
    const sides = preference === 'auto' ? ['right', 'left'] : [preference];
    const plotTop = grayPlotTop(image);
    let heading = await readChartHeader(worker, PSM.SPARSE_TEXT, image, plotTop).catch(() => '');
    // MT5's compact labels commonly lose H1's digit. Try the top line once,
    // retaining both readings so disagreement cannot masquerade as certainty.
    if (plotTop !== null && !/\b(?:[MHDW]\s*[1-9]\d{0,2}|[1-9]\d{0,2}\s*(?:MIN|DK|SA|[MHDW]))\b/i.test(heading)) {
      signal?.throwIfAborted();
      const compact = await readChartHeader(worker, PSM.SPARSE_TEXT, image, plotTop, true).catch(() => '');
      if (compact) heading += '\n' + compact;
    }
    const threeDecimals = plotTop !== null && /\b(?:XAU\s*USD\s*M?|GOLD\s+VS\s+US\s+DOLLAR)\b/i.test(heading);
    let axis = null;
    for (const side of sides) {
      signal?.throwIfAborted();
      const lightAxis = plotTop !== null && side === 'right';
      axis = await readSide(worker, PSM, image, side, lightAxis ? [0, 0, 1, 1] : region,
        preference === 'auto' ? 4 : 3, signal, threeDecimals, lightAxis);
      if (axis) break;
    }
    signal?.throwIfAborted();
    return { axis, heading };
  } finally {
    signal?.removeEventListener('abort', terminate);
    await terminate();
  }
}

