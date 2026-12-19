import {openPinnedOcr,pinnedPSM as PSM} from './pinned-ocr.js?v=99174';

// Preserve separator meaning. OCR of a whole row can contain multiple values;
// joining every whitespace-separated token would fabricate a different price.
export function readPriceLabel(text) {
  if (typeof text !== 'string') return null;
  const value = text.trim().replaceAll('−', '-').replace(/[^\S\r\n]*([.,-])[^\S\r\n]*/g, '$1');
  if (!/^-?\d+(?:[.,]\d+)*$/.test(value)) return null;
  const separators = value.match(/[.,]/g) || [];
  const decimal = separators.at(-1);
  const chunks = decimal ? value.split(decimal) : [value];
  const ambiguous = separators.length === 1 && chunks[1].length === 3 && /^-?[1-9]\d{0,2}$/.test(chunks[0]);
  let normalized = value;
  if (separators.length === 1) {
    normalized = chunks.join('.');
  } else if (separators.length > 1) {
    const group = decimal === '.' ? ',' : '.';
    if (separators.every(part => part === decimal)) {
      if (!/^-?[1-9]\d{0,2}$/.test(chunks[0]) || !chunks.slice(1).every(part => /^\d{3}$/.test(part))) return null;
      normalized = chunks.join('');
    } else {
      const groups = chunks[0].split(group);
      if (chunks.length !== 2 || !/^-?[1-9]\d{0,2}$/.test(groups[0]) ||
          !groups.slice(1).every(part => /^\d{3}$/.test(part))) return null;
      normalized = groups.join('') + '.' + chunks[1];
    }
  }
  const price = Number(normalized);
  return Number.isFinite(price) ? { price, ambiguous } : null;
}

function readWords(tsv) {
  return (tsv || '').split(/\r?\n/).flatMap((row) => {
    const [level, , , , , , left, top, boxWidth, boxHeight, confidence, text] = row.split('\t');
    const score=Number(confidence);
    if (level !== '5' || !Number.isFinite(score) || score<45 || score>100 || !text || !/\d/.test(text)) return [];
    if ([left, top, boxWidth, boxHeight].some(value=>!value?.trim())) return [];
    const [x,y,width,height]=[left,top,boxWidth,boxHeight].map(Number);
    if (![x,y,width,height].every(Number.isFinite)||x<0||y<0||width<=0||height<=0)return [];
    return [{x,y,width,height,text}];
  });
}

export function readAxisTicks(tsv, width, height, threeDecimals = false) {
  if (!(width > 0 && height > 0)) return [];
  return readWords(tsv).flatMap(({ x, y, width: boxWidth, height: boxHeight, text }) => {
    const number = readPriceLabel(text);
    if (!number || (number.ambiguous && !threeDecimals)) return [];
    return [{ price: number.price, x: (x + boxWidth) / width, y: (y + boxHeight / 2) / height }];
  }).filter(({ x, y }) => Number.isFinite(x) && Number.isFinite(y) && y >= .025 && y <= .94)
    .sort((first, second) => first.y - second.y).slice(0, 45);
}

const axisWidth = .20;
const axisTolerance = .012;
const rowSpacing = .024;

export function fitAxis(ticks, diagnostics) {
  const ordered = ticks.filter(tick => Number.isFinite(tick?.x) && Number.isFinite(tick.y) &&
    Number.isFinite(tick.price) && tick.x >= 0 && tick.x <= 1 && tick.y >= 0 && tick.y <= 1)
    .sort((first, second) => first.y - second.y).slice(0, 45);
  const candidates = [];
  for (const top of ordered) for (const bottom of ordered) {
    const span = bottom.y - top.y;
    if (span < axisWidth || bottom.price >= top.price || Math.abs(bottom.x - top.x) > .24) continue;
    const slope = (bottom.price - top.price) / span;
    if (!Number.isFinite(slope) || !(Math.abs(slope) > 0)) continue;
    const predict = y => top.price + (y - top.y) * slope;
    const tolerance = Math.abs(slope) * axisTolerance;
    if (!Number.isFinite(tolerance) || !(tolerance > 0)) continue;
    const matching = [];
    for (const tick of ordered) {
      const error = Math.abs(tick.price - predict(tick.y));
      if (Math.abs(tick.x - top.x) > .24 || !Number.isFinite(error) || error > tolerance) continue;
      const last = matching.at(-1);
      if (last && tick.y - last.tick.y < rowSpacing) {
        // OCR can tokenize one row twice. Its closest reading counts once.
        if (error < last.error) matching[matching.length - 1] = { tick, error };
      } else matching.push({ tick, error });
    }
    if (matching.length < 3) continue;
    const points = matching.map(({ tick }) => ({ y: tick.y, observed: tick.price }));
    if (points.at(-1).y - points[0].y < axisWidth) continue;
    const fitError = matching.reduce((sum, point) => sum + point.error / Math.abs(slope), 0);
    const score = matching.length - fitError * 3 + top.x * .1 + span * .1;
    candidates.push({ score, points, slope, predict });
  }
  candidates.sort((a, b) => b.score - a.score);
  const best = candidates[0];
  if (!best) return null;
  const first = best.points[0];
  const last = best.points.at(-1);
  for (const option of candidates.slice(1)) {
    // Allow minor OCR disagreement. A second well-supported but incompatible
    // scale requires new evidence or manual alignment, not a winning tie-break.
    if (option.points.length < Math.max(3, best.points.length - Math.max(1, Math.floor(best.points.length * .18)))) continue;
    const optionFirst = option.points[0].y;
    const optionLast = option.points.at(-1).y;
    if (optionLast - optionFirst < (last.y - first.y) * .58) continue;
    const optionOnly = option.points.filter(point =>
      Math.abs(point.observed - best.predict(point.y)) > Math.abs(best.slope) * axisTolerance * 1.5);
    if (optionOnly.length < Math.max(2, Math.ceil(option.points.length * .35))) continue;
    const overlapStart = Math.max(first.y, optionFirst);
    const overlapEnd = Math.min(last.y, optionLast);
    const low = overlapEnd - overlapStart >= .10 ? overlapStart : Math.min(first.y, optionFirst);
    const high = overlapEnd - overlapStart >= .10 ? overlapEnd : Math.max(last.y, optionLast);
    const delta = Math.max(Math.abs(best.predict(low) - option.predict(low)), Math.abs(best.predict(high) - option.predict(high)));
    if (!Number.isFinite(delta) || delta > Math.max(Math.abs(best.slope), Math.abs(option.slope)) * .045) {
      if (diagnostics) diagnostics.conflict = true;
      return null;
    }
  }
  // Use all agreeing label positions, rather than stretching the scale across
  // a single pair of OCR boxes. Keep the original robust model if this refit
  // would place any selected tick outside its existing acceptance window.
  const meanY = best.points.reduce((sum, point) => sum + point.y / best.points.length, 0);
  const meanPrice = best.points.reduce((sum, point) => sum + point.observed / best.points.length, 0);
  let covariance = 0, spread = 0;
  for (const { y, observed } of best.points) {
    covariance += (y - meanY) * (observed - meanPrice);
    spread += (y - meanY) ** 2;
  }
  const slope = covariance / spread;
  const estimate = y => meanPrice + slope * (y - meanY);
  const refined = Number.isFinite(slope) && slope < 0 && best.points.every(({ y, observed }) =>
    Math.abs(observed - estimate(y)) <= Math.abs(best.slope) * axisTolerance);
  const predict = refined ? estimate : best.predict;
  const upper = predict(first.y);
  const lower = predict(last.y);
  if (!Number.isFinite(upper) || !Number.isFinite(lower) || upper <= lower) return null;
  return { top: first.y, bottom: last.y, upper, lower, count: best.points.length,
    ticks: best.points.map(({ y, observed }) => ({ y, price: observed })) };
}

async function readAxisLines(worker, mode, panel, tsv, signal, threeDecimals, diagnostics) {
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
    const number = readPriceLabel(text);
    if (number && (!number.ambiguous || threeDecimals) && confidence >= 53) {
      ticks.push({ price: number.price, x: row.right / panel.width, y: (row.y + row.bottom) / (2 * panel.height) });
    }
  }
  return fitAxis(ticks, diagnostics);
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

// On the light-gray MT5 axis, the quote and its time-left share a teal
// backdrop. Neither is a regular scale tick. Exclude the whole banner,
// including its white digit pixels, before thresholding away the color.
export function maskMt5AxisBanner(data, width, height, contentWidth = width) {
  const minInk = Math.max(6, Math.ceil(contentWidth * .18));
  const minRows = Math.max(3, Math.ceil(height * .006));
  const maxRows = Math.ceil(height * .09);
  const markerRow = y => {
    let left = contentWidth, right = -1, ink = 0;
    for (let x = 0; x < contentWidth; x++) {
      const pos = (y * width + x) * 4;
      const r = data[pos], g = data[pos + 1], b = data[pos + 2];
      if (g < 101 || b < 95 || g - r < 38 || b - r < 32 || Math.abs(g - b) > 42) continue;
      left = Math.min(left, x);
      right = x;
      ink++;
    }
    if (right < contentWidth * .68 || ink < minInk || ink < (right - left + 1) * .32) return null;
    return { left, right };
  };
  const median = values => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
  let first = -1;
  let rows = [];
  for (let y = 0; y <= height; y++) {
    const row = y < height ? markerRow(y) : null;
    if (row) {
      if (!rows.length) first = y;
      rows.push(row);
      continue;
    }
    if (!rows.length) continue;
    if (rows.length >= minRows && rows.length <= maxRows) {
      // A thin price line may span the plot on one banner row. Robust bounds
      // keep its full-width extent out of the mask.
      const left = median(rows.map(item => item.left));
      const right = median(rows.map(item => item.right));
      if (left >= contentWidth * .12 && right - left + 1 >= minInk &&
          rows.filter(item => Math.abs(item.left - left) <= contentWidth * .08 &&
            Math.abs(item.right - right) <= contentWidth * .08).length >= rows.length * .65) {
        for (let rowY = first; rowY < y; rowY++) for (let x = left; x <= right; x++) {
          const pos = (rowY * width + x) * 4;
          data[pos] = data[pos + 1] = data[pos + 2] = 158;
        }
      }
    }
    rows = [];
  }
}

function isolateLightInk(canvas, blueInk = false, lightAxisWidth = 0) {
  const ctx = canvas.getContext('2d');
  const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = pixels.data;
  if (lightAxisWidth) maskMt5AxisBanner(d, canvas.width, canvas.height, lightAxisWidth);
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
    isolateLightInk(panel, false, panel.width - 24);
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

const conflictingAxis = Symbol('conflicting OCR price scales');

// Both fits are in the original image's normalized y-coordinate system.
export function imageAxesAgree(first, second) {
  const valid = item => item && [item.top,item.bottom,item.upper,item.lower].every(Number.isFinite) &&
    item.bottom > item.top && item.upper > item.lower;
  if (!valid(first) || !valid(second)) return false;
  const slopeOf = a => (a.lower-a.upper)/(a.bottom-a.top);
  const slope1 = slopeOf(first), slope2 = slopeOf(second);
  if (!Number.isFinite(slope1) || !Number.isFinite(slope2)) return false;
  const start = Math.max(first.top,second.top), end = Math.min(first.bottom,second.bottom);
  // A tiny/shared sliver alone can hide two intersecting but incompatible scales.
  const bounds = end-start >= .12 ? [start,end] :
    [(first.top+first.bottom)/2,(second.top+second.bottom)/2];
  const yDiff = y => Math.abs((first.upper-second.upper)+(y-first.top)*slope1-(y-second.top)*slope2);
  const screenSpan = Math.max(Math.abs(slope1),Math.abs(slope2));
  const epsilon = Math.max(screenSpan*.025,Number.EPSILON*Math.max(1,Math.abs(first.upper),Math.abs(second.upper))*8);
  return Math.abs(slope1-slope2) <= screenSpan*.065 && bounds.every(y=>yDiff(y)<=epsilon);
}

export async function readImageAxisSides(preference, read, signal) {
  const sides = preference==='auto' ? ['right','left'] : ['left','right'].includes(preference) ? [preference] : [];
  let axis = null;
  for (const side of sides) {
    signal?.throwIfAborted();
    const candidate = await read(side,preference==='auto'?4:3);
    signal?.throwIfAborted();
    if (candidate===conflictingAxis || (axis && candidate && !imageAxesAgree(axis,candidate))) {
      return {axis:null,axisReason:'conflicting-scales'};
    }
    if (candidate && (!axis || candidate.count>axis.count)) axis = candidate;
  }
  return {axis,axisReason:axis?null:'insufficient'};
}

async function readSide(worker, modes, image, side, region, minimum, signal, threeDecimals, lightAxis) {
  const panel = axisPanel(image, side, region, lightAxis);
  const position = fit => ({ ...fit, side, top: region[1] + fit.top * region[3], bottom: region[1] + fit.bottom * region[3],
    ticks: fit.ticks.map(({ y, price }) => ({ y: region[1] + y * region[3], price })) });
  let lastTsv = '';
  const diagnostics = {};
  for (const mode of [modes.SINGLE_COLUMN, modes.SPARSE_TEXT]) {
    signal?.throwIfAborted();
    await worker.setParameters({ tessedit_pageseg_mode: mode, tessedit_char_whitelist: '0123456789.,-:' });
    signal?.throwIfAborted();
    const { data: { tsv } } = await worker.recognize(panel, {}, { tsv: true });
    const fit = fitAxis(readAxisTicks(tsv, panel.width, panel.height, threeDecimals), diagnostics);
    if (diagnostics.conflict) return conflictingAxis;
    if (fit?.count >= minimum) return position(fit);
    lastTsv = tsv;
  }
  signal?.throwIfAborted();
  const fit = await readAxisLines(worker, modes.SINGLE_LINE, panel, lastTsv, signal, threeDecimals, diagnostics);
  if (diagnostics.conflict) return conflictingAxis;
  return fit?.count >= minimum ? position(fit) : null;
}

let recognitionQueue = Promise.resolve();

export const imageAxisTimeoutMs = 45000;

export function detectImageAxis(image, preference = 'auto', region = [0, 0, 1, 1], signal) {
  const task = recognitionQueue.then(() => withRecognitionAbort(signal, () => recognizeChart(image, preference, region, signal)));
  recognitionQueue = task.catch(() => {});
  // An aborted request should also settle while it is still waiting its turn.
  return withRecognitionAbort(signal, () => task);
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

// Read the identity only. A market lookup must never create an image workspace.
export function detectChartHeading(image,signal){
  const task=recognitionQueue.then(()=>withRecognitionAbort(signal,()=>recognizeChart(image,'auto',null,signal,true)));
  recognitionQueue=task.catch(()=>{});
  return withRecognitionAbort(signal,()=>task);
}

async function recognizeChart(image, preference, region, signal, headerOnly = false) {
  signal?.throwIfAborted();
  const worker=await openPinnedOcr(signal);
  let stopped = false;
  const terminate = async () => {
    if (stopped) return;
    stopped = true;
    try { await worker.terminate(); } catch {}
  };
  signal?.addEventListener('abort', terminate, { once: true });
  try {
    signal?.throwIfAborted();
    const plotTop = grayPlotTop(image);
    let heading = await readChartHeader(worker, PSM.SPARSE_TEXT, image, plotTop).catch(() => '');
    // MT5's compact labels commonly lose H1's digit. Try the top line once,
    // retaining both readings so disagreement cannot masquerade as certainty.
    if (plotTop !== null && !/\b(?:[MHDW]\s*[1-9]\d{0,2}|[1-9]\d{0,2}\s*(?:MIN|DK|SA|[MHDW]))\b/i.test(heading)) {
      signal?.throwIfAborted();
      const compact = await readChartHeader(worker, PSM.SPARSE_TEXT, image, plotTop, true).catch(() => '');
      if (compact) heading += '\n' + compact;
    }
    if(headerOnly){signal?.throwIfAborted();return heading;}
    const threeDecimals = plotTop !== null && /\b(?:XAU\s*USD\s*M?|GOLD\s+VS\s+US\s+DOLLAR)\b/i.test(heading);
    const output = await readImageAxisSides(preference,(side,minimum)=>{
      const lightAxis = plotTop !== null && side === 'right';
      return readSide(worker,PSM,image,side,lightAxis?[0,0,1,1]:region,
        minimum,signal,threeDecimals,lightAxis);
    },signal);
    return {...output,heading};
  } finally {
    signal?.removeEventListener('abort', terminate);
    await terminate();
  }
}

