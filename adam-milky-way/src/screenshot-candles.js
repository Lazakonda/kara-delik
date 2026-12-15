function grayChartBackground(pixels, width, height) {
  const bins = new Uint32Array(32);
  let samples = 0;
  for (let y = Math.floor(height * .15); y < height * .85; y += 13) {
    for (let x = Math.floor(width * .12); x < width * .85; x += 13) {
      const p = (y * width + x) * 4;
      const r = pixels[p], g = pixels[p + 1], b = pixels[p + 2];
      if (r >= 105 && r <= 195 && Math.max(r, g, b) - Math.min(r, g, b) <= 7) bins[r >> 3]++;
      samples++;
    }
  }
  const peak = Math.max(...bins);
  return samples && peak > samples * .42 ? bins.indexOf(peak) * 8 + 4 : null;
}

// On MetaTrader phone screenshots, the gray chart may include a top toolbar
// and a dark divider before the price scale. Do not count those as candles.
function grayPlotBounds(pixels,width,height,gray) {
  const isGray=p=>Math.max(pixels[p],pixels[p+1],pixels[p+2])-Math.min(pixels[p],pixels[p+1],pixels[p+2])<=9 &&
    Math.abs(pixels[p]-gray)<=10;
  let top=Math.floor(height*.035), right=Math.ceil(width*.92);
  const plotRow=y=>{
    let count=0;
    for(let i=0;i<20;i++){
      const x=Math.floor(width*(.20+i*.026));
      if(isGray((y*width+x)*4))count++;
    }
    return count>=14;
  };
  for(let y=1;y<height*.23;y++){
    if(plotRow(y)&&plotRow(y+3)&&plotRow(y+8)){top=Math.max(top,y+2);break;}
  }
  const padding=Math.max(5,Math.ceil(width*.005));
  for(let x=Math.floor(width*.76);x<right;x++){
    let dark=0,graySides=0,n=0;
    for(let y=Math.floor(height*.22);y<height*.82;y+=4){
      const p=(y*width+x)*4;
      if(Math.max(pixels[p],pixels[p+1],pixels[p+2])<gray-33)dark++;
      if(isGray(p-padding*4)&&isGray(p+padding*4))graySides++;
      n++;
    }
    if(n&&dark>=n*.90&&graySides>=n*.70){right=x;break;}
  }
  return {top,right};
}

function rasterize(image, area) {
  const [left, top, areaWidth, areaHeight] = area;
  const cropWidth = image.naturalWidth * areaWidth;
  const cropHeight = image.naturalHeight * areaHeight;
  const work = document.createElement('canvas');
  const scale = Math.min(1, 2048 / Math.max(cropWidth, cropHeight));
  work.width = Math.max(1, Math.round(cropWidth * scale));
  work.height = Math.max(1, Math.round(cropHeight * scale));
  const { width, height } = work;
  const context = work.getContext('2d', { willReadFrequently: true });
  context.drawImage(image, left * image.naturalWidth, top * image.naturalHeight, cropWidth, cropHeight, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height).data;
  return { pixels, width, height };
}

function normalizeResult(result, [left, top, areaWidth, areaHeight]) {
  return {
    marks: result.marks.map(([start, end, vertical, label]) => [left + start * areaWidth, left + end * areaWidth, top + vertical * areaHeight, label]),
    points: result.points.map(([horizontal, vertical]) => [left + horizontal * areaWidth, top + vertical * areaHeight]),
    candles: result.points.map(([, , , body]) => body && {
      left: left + body.left * areaWidth, right: left + body.right * areaWidth,
      upper: top + body.upper * areaHeight, lower: top + body.lower * areaHeight,
      bodyTop: top + body.bodyTop * areaHeight, bodyBottom: top + body.bodyBottom * areaHeight,
      up: body.up,
    }),
  };
}


// Keep the synchronous entry point for callers without workers and tests.
export function readImage(image, area = [0, 0, 1, 1], palette = 'standard') {
  const { pixels, width, height } = rasterize(image, area);
  return normalizeResult(detectCandles(pixels, width, height, palette), area);
}

// Abort must terminate the worker: ignoring its answer alone still burns phone CPU.
export function runCandleWorker(worker, frame, palette, signal, timeout = 7000) {
  return new Promise((resolve, reject) => {
    let complete = false, timer;
    const finish = (settle, result) => {
      if (complete) return;
      complete = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      worker.terminate();
      settle(result);
    };
    const abort = () => finish(reject, signal.reason);
    if (signal?.aborted) { abort(); return; }
    signal?.addEventListener('abort', abort, { once: true });
    worker.onmessage = ({ data }) => data?.result ? finish(resolve, data.result) :
      finish(reject, new Error('scan-worker'));
    worker.onerror = () => finish(reject, new Error('scan-worker'));
    worker.onmessageerror = () => finish(reject, new Error('scan-worker'));
    // A worker that neither responds nor throws must not strand the reader.
    timer = setTimeout(() => finish(reject, new Error('scan-worker-timeout')), timeout);
    try { worker.postMessage({ ...frame, palette }, [frame.pixels.buffer]); }
    catch (error) { finish(reject, error); }
  });
}

export async function scanScreenshot(image, area = [0, 0, 1, 1], palette = 'standard', signal) {
  // Yield before rasterization so the upload state can reach the screen.
  await new Promise(resolve => setTimeout(resolve, 0));
  signal?.throwIfAborted();
  if (typeof Worker === 'function') {
    try {
      const frame = rasterize(image, area);
      const worker = new Worker(new URL('./screenshot-worker.js?v=99341', import.meta.url), { type: 'module' });
      const result = await runCandleWorker(worker, frame, palette, signal);
      signal?.throwIfAborted();
      return normalizeResult(result, area);
    } catch {
      signal?.throwIfAborted();
      // CSP or older browsers may deny module workers; keep a bounded fallback.
    }
  }
  return readImage(image, area, palette);
}

export function measureImageStructure(candles) {
  const minimum = 12;
  const visible = candles.filter(Boolean);
  if (visible.length < minimum || visible.length / candles.length < .65) return null;
  const middle = values => values.sort((a, b) => a - b)[Math.floor(values.length / 2)];
  const centers = visible.map(candle => (candle.left + candle.right) / 2);
  const spacing = centers.slice(1).map((center, index) => center - centers[index]);
  const typicalSpacing = middle([...spacing]);
  const regular = spacing.filter(gap => gap >= typicalSpacing * .6 && gap <= typicalSpacing * 1.45).length / spacing.length;
  const wicks = visible.filter(candle => candle.upper < candle.bodyTop || candle.lower > candle.bodyBottom).length;
  if (regular < .62) return null;
  const hasWickCoverage = wicks / visible.length >= .35;

  // The rightmost trace may be a forming candle. Exclude it from directional analysis.
  const prior = visible.slice(0, -1).slice(-32);
  const hasPriorWickCoverage = prior.filter(candle => candle.upper < candle.bodyTop || candle.lower > candle.bodyBottom).length / prior.length >= .35;
  const size = Math.floor(prior.length / 2);
  const before = prior.slice(0, size);
  const after = prior.slice(-size);
  const bodySize = middle(prior.map(candle => candle.bodyBottom - candle.bodyTop));
  const highShift = middle(before.map(candle => candle.upper)) - middle(after.map(candle => candle.upper));
  const lowShift = middle(before.map(candle => candle.lower)) - middle(after.map(candle => candle.lower));
  const threshold = bodySize * .65;
  const bias = highShift > threshold && lowShift > threshold ? 'up' :
    highShift < -threshold && lowShift < -threshold ? 'down' : 'wait';
  return { bias: hasPriorWickCoverage ? bias : 'wait', bodies: visible.length, wicks, hasWickCoverage, hasPriorWickCoverage };
}

export function detectCandles(pixels, width, height, palette = 'standard') {
  const mono = palette === 'mono';
  const gray = palette === 'standard' ? grayChartBackground(pixels, width, height) : null;
  let light = false;
  if (mono) {
    let white = 0;
    let samples = 0;
    for (let y = 3; y < height; y += 17) {
      for (let x = 5; x < width; x += 19) {
        const p = (y * width + x) * 4;
        if ((pixels[p] + pixels[p + 1] + pixels[p + 2]) / 3 > 155) white++;
        samples++;
      }
    }
    light = white > samples / 2;
  }
  const mask = new Uint8Array(width * height);
  const plot = gray === null ? {top:Math.floor(height*.08),right:Math.ceil(width*.92)} : grayPlotBounds(pixels,width,height,gray);
  for (let row = Math.max(1,plot.top); row < height * (gray === null ? .87 : .94); row++) {
    for (let column = Math.max(1, Math.floor(width * (gray === null ? .045 : .005))); column < plot.right; column++) {
      const pixel = row * width + column;
      const offset = pixel * 4;
      const red = pixels[offset];
      const green = pixels[offset + 1];
      const blue = pixels[offset + 2];
      if (pixels[offset + 3] < 200) continue;
      if (mono) {
        const value = (red + green + blue) / 3;
        if (light ? value < 105 : value > 170) mask[pixel] = 1;
      } else if (gray !== null) {
        const greenFill = green > red + 12 && green > blue + 23 && green < gray + 65;
        const darkOutline = Math.max(red, green, blue) < gray - 33;
        if (greenFill || darkOutline) mask[pixel] = 1;
      } else if (palette === 'blue-orange') {
        if (red > 135 && red > green + 26 && red > blue + 45) mask[pixel] = 1;
        else if (blue > 100 && blue > red + 46 && blue > green + 14) mask[pixel] = 2;
      } else {
        if (red > 96 && red > green + 39 && red > blue + 24) mask[pixel] = 1;
        else if (green > 75 && green > red + 30 && green >= blue * .87) mask[pixel] = 2;
      }
    }
  }
  const candidates = [];
  for (let start = width; start < mask.length - width; start++) {
    const color = mask[start];
    if (!color) continue;
    const queue = [start];
    mask[start] = 0;
    let left = width, right = 0, top = height, bottom = 0;
    for (let head = 0; head < queue.length; head++) {
      const pixel = queue[head];
      const column = pixel % width;
      const row = Math.floor(pixel / width);
      left = Math.min(left, column);
      right = Math.max(right, column);
      top = Math.min(top, row);
      bottom = Math.max(bottom, row);
      for (const next of [pixel - 1, pixel + 1, pixel - width, pixel + width]) {
        if (mask[next] !== color) continue;
        mask[next] = 0;
        queue.push(next);
      }
    }
    const boxWidth = right - left + 1;
    const boxHeight = bottom - top + 1;
    if (queue.length < 6 || boxHeight < 3 || boxWidth > Math.max(8, width * .027) ||
        boxHeight > height * .31 || boxWidth > boxHeight * 3.2) continue;
    const band = new Uint16Array(boxHeight);
    if (mono) {
      const rowLeft = new Int32Array(boxHeight).fill(width);
      const rowRight = new Int32Array(boxHeight).fill(-1);
      for (const pixel of queue) {
        const row = Math.floor(pixel / width) - top;
        const x = pixel % width;
        rowLeft[row] = Math.min(rowLeft[row], x);
        rowRight[row] = Math.max(rowRight[row], x);
      }
      for (let row = 0; row < boxHeight; row++) band[row] = Math.max(0, rowRight[row] - rowLeft[row] + 1);
    } else {
      for (const pixel of queue) band[Math.floor(pixel / width) - top]++;
    }
    const peak = Math.max(...band);
    const minimum = Math.max(2, Math.ceil(peak * .55));
    let bodyStart = band.indexOf(peak);
    let bodyEnd = bodyStart;
    while (bodyStart > 0 && band[bodyStart - 1] >= minimum) bodyStart--;
    while (bodyEnd + 1 < band.length && band[bodyEnd + 1] >= minimum) bodyEnd++;
    let direction = mono ? null : color === 2;
    if (gray !== null) {
      let greenPixels = 0;
      for (const pixel of queue) {
        const row = Math.floor(pixel / width) - top;
        if (row < bodyStart || row > bodyEnd) continue;
        const p = pixel * 4;
        if (pixels[p + 1] > pixels[p] + 12 && pixels[p + 1] > pixels[p + 2] + 23) greenPixels++;
      }
      direction = greenPixels >= 2;
    }
    const body = bodyEnd > bodyStart && peak >= minimum ? {
      left: left / width, right: right / width,
      upper: top / height, lower: bottom / height,
      bodyTop: (top + bodyStart) / height, bodyBottom: (top + bodyEnd) / height, up: direction,
    } : null;
    candidates.push([(left + right) / (2 * width), (top + bottom) / (2 * height), queue.length, body]);
  }
  const columns = [];
  for (const point of candidates.sort((first, second) => first[0] - second[0])) {
    const last = columns.at(-1);
    if (last && point[0] - last[0] < 2.5 / width) {
      if (point[2] > last[2]) columns[columns.length - 1] = point;
    } else columns.push(point);
  }
  const empty = { marks: [], points: [] };
  if (columns.length < 8) return empty;
  const points = columns.filter((point, index) => {
    return [columns[index - 1], columns[index + 1]].some((neighbor) => neighbor &&
      Math.abs(point[0] - neighbor[0]) < .09 && Math.abs(point[1] - neighbor[1]) < .16);
  });
  if (points.length < 8 || points.at(-1)[0] - points[0][0] < .28) return empty;
  const median = (values) => values.sort((first, second) => first - second)[Math.floor(values.length / 2)];
  // Keep the full trace visible, but never build estimated scenario bands from a possibly forming body.
  const prior = points.slice(0, -1);
  if (prior.length < 8 || prior.at(-1)[0] - prior[0][0] < .28) return { marks: [], points };
  const sorted = prior.map((point) => point[1]).sort((first, second) => first - second);
  const upper = sorted[Math.floor(sorted.length * .13)];
  const lower = sorted[Math.floor(sorted.length * .87)];
  const start = Math.max(.04, points[0][0] - .014);
  const end = Math.min(.95, points.at(-1)[0] + .03);
  const marks = lower - upper >= .035 ? [
    [start, end, upper, ['Upper structure (est.)', 'Üst yapı (tahmini)']],
    [start, end, (upper + lower) / 2, ['Midpoint', 'Orta çizgi']],
    [start, end, lower, ['Lower structure (est.)', 'Alt yapı (tahmini)']],
  ] : [[start, end, median(sorted), ['Compressed range', 'Dar fiyat aralığı']]];
  return { marks, points };
}


