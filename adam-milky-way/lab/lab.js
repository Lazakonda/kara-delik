import {openPinnedOcr,pinnedPSM} from '../src/pinned-ocr.js?v=99174';
import {ocrCancellation} from '../src/ocr-cancellation.js?v=99174';
import { maxReportBytes, summarizeAdamReport } from './report-summary.js?v=99148';
import { detectImageAxis } from '../src/image-axis.js?v=99590';
import { mountOcrComparison } from './ocr-compare.js?v=99187';
import { parseArchive } from '../src/history.js?v=99895';

const models = {
  trocr: 'Xenova/trocr-small-printed',
  search: 'Xenova/multilingual-e5-small',
  speech: 'Xenova/whisper-tiny',
  summary: 'onnx-community/Qwen3-0.6B-ONNX-OPT',
  sentiment: 'Xenova/finbert',
};
const cdn = 'https://cdn.jsdelivr.net/npm/';
const hub = 'https://huggingface.co/';
const modelCache = new Map();

function cached(key, load) {
  if (!modelCache.has(key)) {
    modelCache.set(key, Promise.resolve().then(load).catch(error => {
      modelCache.delete(key);
      throw error;
    }));
  }
  return modelCache.get(key);
}

async function response(url) {
  const result = await fetch(url);
  if (!result.ok) throw new Error('HTTP ' + result.status + ' · ' + new URL(url, location.href).hostname);
  return result;
}

function pipeline(task, model, options = {}) {
  return cached(model, async () => {
    const version = task === 'text-generation' ? '4.3.2' : '3.8.1';
    const { pipeline, env } = await import(cdn + '@huggingface/transformers@' + version + '/dist/transformers.min.js');
    env.allowLocalModels = false;
    return pipeline(task, model, { device: 'wasm', dtype: 'q8', ...options });
  });
}

function runtime() {
  return cached('ort', async () => {
    const prefix = cdn + 'onnxruntime-web@1.22.0/dist/';
    const ort = await import(prefix + 'ort.min.mjs');
    ort.env.wasm.wasmPaths = prefix;
    ort.env.wasm.numThreads = 1;
    return ort;
  });
}

function session(url) {
  return cached(url, async () => {
    const ort = await runtime();
    return ort.InferenceSession.create(await (await response(url)).arrayBuffer(), { executionProviders: ['wasm'] });
  });
}

function readCandles() {
  return cached('m1', async () => parseArchive(await (await response('../data/xauusd-m1-sample.csv')).text(), 1));
}

function number(value) {
  return Number(value).toLocaleString('tr-TR', { maximumFractionDigits: 4 });
}

async function tickSummary() {
  const ticks = await (await response('../data/xauusd-tick-sample.json')).json();
  if (!ticks.length || ticks.some(tick => !Number.isFinite(tick.bid_price) || !Number.isFinite(tick.ask_price) || tick.ask_price < tick.bid_price)) {
    throw new Error('Geçersiz bid/ask örneği');
  }
  const spreads = ticks.map(row => row.ask_price - row.bid_price);
  return ticks.length + ' tick · ' + ticks[0].timestamp + ' → ' + ticks.at(-1).timestamp +
    '\nSpread (USD): min ' + number(Math.min(...spreads)) + ' · ortalama ' +
    number(spreads.reduce((sum, n) => sum + n, 0) / spreads.length) + ' · maks ' + number(Math.max(...spreads));
}

function testImage() {
  const canvas = document.createElement('canvas');
  canvas.width = 390;
  canvas.height = 48;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = 'white';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'black';
  ctx.font = 'bold 28px monospace';
  ctx.fillText('XAUUSD M1 1710.45', 12, 34);
  return canvas;
}

async function imageSource(file) {
  if (!file) return testImage();
  if (file.size > 5_000_000) throw new Error('En fazla 5 MB boyutunda kırpılmış bir görsel seç.');
  return createImageBitmap(file);
}

function asCanvas(image) {
  if (image instanceof HTMLCanvasElement) return image;
  const canvas = document.createElement('canvas');
  canvas.width = image.width;
  canvas.height = image.height;
  canvas.getContext('2d').drawImage(image, 0, 0);
  return canvas;
}

async function paddle(file) {
  const base = hub + 'nakamura196/ppocrv5-mobile-web-onnx/resolve/dc7e2271c00d961a4c0a38dcebe23beb735ba33e/latin_PP-OCRv5_mobile_rec';
  const [ort, net, dict, image] = await Promise.all([
    runtime(), session(base + '.onnx'),
    cached(base, async () => (await response(base + '.dict.json')).json()),
    imageSource(file),
  ]);
  const height = 48;
  const width = 320;
  const resized = Math.min(width, Math.ceil(height * image.width / image.height));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(image, 0, 0, resized, height);
  image.close?.();
  const { data } = ctx.getImageData(0, 0, width, height);
  const layer = width * height;
  const pixels = new Float32Array(layer * 3);
  for (let row = 0; row < height; row++) {
    for (let col = 0; col < resized; col++) {
      const index = row * width + col;
      for (let channel = 0; channel < 3; channel++) pixels[channel * layer + index] = data[index * 4 + 2 - channel] / 127.5 - 1;
    }
  }
  const result = await net.run({ [net.inputNames[0]]: new ort.Tensor('float32', pixels, [1, 3, height, width]) });
  const { data: scores, dims: [, steps, classes] } = result[net.outputNames[0]];
  let previous = 0;
  let text = '';
  for (let step = 0; step < steps; step++) {
    const offset = step * classes;
    let best = 0;
    for (let label = 1; label < classes; label++) {
      if (scores[offset + label] > scores[offset + best]) best = label;
    }
    if (best && best !== previous) text += dict[best - 1] ?? ' ';
    previous = best;
  }
  return text;
}

async function trocr(file) {
  const image = await imageSource(file);
  const url = asCanvas(image).toDataURL('image/png');
  image.close?.();
  const read = await pipeline('image-to-text', models.trocr);
  return (await read(url, { max_new_tokens: 28 }))[0].generated_text;
}

async function tesseract(file) {
  const deadline=ocrCancellation(undefined,40000);
  let worker,image,canvas;
  try {
    image=await imageSource(file);
    if(image.width*image.height>24_000_000)throw new Error('Görsel boyutu çok büyük.');
    canvas=asCanvas(image);
    worker=await openPinnedOcr(deadline.signal);
    await worker.setParameters({tessedit_pageseg_mode:pinnedPSM.SINGLE_LINE});
    return (await worker.recognize(canvas)).data.text.trim();
  } catch(error) {
    if(deadline.timedOut)throw new Error('Tesseract okuması zaman aşımına uğradı.');
    throw error;
  } finally {
    image?.close?.();
    if(canvas)canvas.width=canvas.height=0;
    deadline.dispose();
    worker?.terminate();
  }
}

async function journalSearch(query, text) {
  const notes = text.split('\n').map(note => note.trim()).filter(Boolean).slice(0, 30);
  if (!notes.length || !query.trim()) throw new Error('Bir arama ve en az bir not gir.');
  const embed = await pipeline('feature-extraction', models.search);
  const vectors = (await embed(['query: ' + query, ...notes.map(note => 'passage: ' + note)], { pooling: 'mean', normalize: true })).tolist();
  return notes.map((note, index) => ({ note, score: vectors[0].reduce((sum, value, col) => sum + value * vectors[index + 1][col], 0) }))
    .sort((a, b) => b.score - a.score).slice(0, 5).map(item => number(item.score) + ' · ' + item.note).join('\n');
}

async function forecast() {
  const bars = await readCandles();
  const closes = bars.map(bar => bar[4]);
  const url = hub + 'TSFM-ai/chronos-bolt-tiny-onnx-browser/resolve/0feaee0c7c2919f78e63a843136d1f21aa984eff/model.onnx';
  const [ort, net] = await Promise.all([runtime(), session(url)]);
  const scored = [];
  for (const offset of [120, 60, 12]) {
    const cut = closes.length - offset;
    if (bars[cut + 11][0] - bars[cut - 128][0] !== 139 * 60) continue;
    const context = new Float32Array(512).fill(NaN);
    context.set(closes.slice(cut - 128, cut), 384);
    const result = await net.run({ context: new ort.Tensor('float32', context, [1, 512]) });
    const median = result.quantile_preds.data.slice(4 * 64, 4 * 64 + 12);
    const actual = closes.slice(cut, cut + 12);
    const averageError = predictions => actual.reduce((sum, value, index) => sum + Math.abs(value - predictions[index]), 0) / actual.length;
    scored.push([averageError(median), averageError(actual.map(() => context.at(-1)))]);
  }
  if (!scored.length) throw new Error('Kesintisiz değerlendirme penceresi bulunamadı.');
  const avg = col => scored.reduce((sum, row) => sum + row[col], 0) / scored.length;
  return scored.length + ' geçmiş pencere, 12 mum ileri · Ortalama mutlak hata (USD)\nChronos: ' + number(avg(0)) +
    '\nSon fiyatı sabit tutan referans: ' + number(avg(1));
}

async function runSpeech(file) {
  if (!file || file.size > 10_000_000) throw new Error('En fazla 10 MB boyutunda kısa bir Türkçe ses dosyası seç.');
  const context = new AudioContext({ sampleRate: 16000 });
  let samples;
  try {
    const audio = await context.decodeAudioData(await file.arrayBuffer());
    if (audio.duration > 30) throw new Error('En fazla 30 saniye ses kullan.');
    samples = new Float32Array(audio.length);
    for (let channel = 0; channel < audio.numberOfChannels; channel++) {
      const channelData = audio.getChannelData(channel);
      for (let index = 0; index < samples.length; index++) samples[index] += channelData[index] / audio.numberOfChannels;
    }
  } finally {
    await context.close();
  }
  const transcribe = await pipeline('automatic-speech-recognition', models.speech);
  return (await transcribe(samples, { language: 'turkish', task: 'transcribe' })).text;
}

async function summarizeWithQwen(input) {
  let adapter;
  try {
    adapter = await navigator.gpu?.requestAdapter();
  } catch {
    // Older drivers can expose WebGPU without a usable adapter.
  }
  if (!adapter) throw new Error('Qwen denemesi için WebGPU destekleyen bir tarayıcı ve cihaz gerekiyor.');
  const dtype = adapter.features.has('shader-f16') ? 'q4f16' : 'q4';
  const generate = await pipeline('text-generation', models.summary,
    { device: 'webgpu', dtype, use_external_data_format: true, revision: '4799e655597b49210adb5c1ebe5b9d3bd04005a0' });
  const result = await generate([
    { role: 'system', content: 'Verilen araştırma raporunu Türkçe iki cümlede özetle. Sayıları değiştirme. /no_think' },
    { role: 'user', content: input.slice(0, 2000) },
  ], { max_new_tokens: 100, do_sample: false, enable_thinking: false });
  const value = result[0].generated_text;
  return Array.isArray(value) ? value.at(-1).content : value;
}

async function summarize(input) {
  let deadline;
  try {
    return await Promise.race([
      summarizeWithQwen(input),
      new Promise((_, reject) => {
        deadline = setTimeout(() => reject(new Error('Qwen 120 saniyede sonuç vermedi. Model indirmesi veya cihaz performansı sınırlayıcı olabilir.')), 120000);
      }),
    ]);
  } finally {
    clearTimeout(deadline);
  }
}

async function sentiment(input) {
  const classify = await pipeline('text-classification', models.sentiment);
  const labels = { positive: 'olumlu', negative: 'olumsuz', neutral: 'nötr' };
  return (await classify(input.slice(0, 1500), { top_k: 3 })).map(item =>
    (labels[item.label.toLowerCase()] ?? item.label) + ' · %' + number(item.score * 100)).join('\n');
}

function field(label, value, rows = 3) {
  const wrapper = document.createElement('label');
  wrapper.textContent = label;
  const input = document.createElement('textarea');
  input.rows = rows;
  input.maxLength = 5000;
  input.value = value;
  wrapper.append(input);
  return { wrapper, input };
}

function fileField(label, type) {
  const wrapper = document.createElement('label');
  wrapper.textContent = label;
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = type;
  wrapper.append(input);
  return { wrapper, input };
}

function experiment(root, prefix, id, title, description, fields, actions) {
  const section = document.createElement('section');
  section.id = prefix + id;
  const heading = document.createElement('h2');
  heading.textContent = title;
  const intro = document.createElement('p');
  intro.textContent = description;
  section.append(heading, intro, ...fields.map(item => item.wrapper));
  for (const [label, run, waiting] of actions) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    const output = document.createElement('pre');
    output.setAttribute('role', 'status');
    button.addEventListener('click', async () => {
      button.disabled = true;
      output.textContent = waiting || 'Hazırlanıyor… İlk indirme süreye dahil.';
      const start = performance.now();
      try {
        const value = await run();
        output.textContent = (value || 'Boş sonuç') + '\nSüre: ' + number((performance.now() - start) / 1000) + ' sn';
      } catch (error) {
        const reason = typeof error === 'number' ? 'Model çalışma zamanı hata kodu ' + error : error?.message ?? String(error);
        output.textContent = 'Çalıştırılamadı: ' + reason;
      } finally {
        button.disabled = false;
      }
    });
    section.append(button, output);
  }
  root.append(section);
}

export function mountExperiments(root, { embedded = false } = {}) {
  if (!root || root.dataset.mounted === 'true') return;
  root.dataset.mounted = 'true';
  const add = (...args) => experiment(root, embedded ? 'adam-lab-' : '', ...args);
  const image = fileField('Tek satırlık görüntü kırpımı (boşsa hazır örnek)', 'image/png,image/jpeg,image/webp');
  const audio = fileField('Türkçe ses dosyası', 'audio/*');
  const query = field('Arama', 'Londra açılışında likidite süpürmesi', 1);
  const notes = field('Günlük notları, her satıra bir not', 'London sweep sonrası giriş yaptım.\nAsya seansında yatay piyasa vardı.\nNew York açılışında stop oldum.');
  const fixedReport = fileField('Atölye’den indirdiğin sabit JSON raporu (en fazla 5 MB)', '.json,application/json');
  const report = field('Özetlenecek rapor', 'XAUUSD örnek raporu: 1200 mum, 30 bağımsız pencere, 12 sonuç, net ortalama -0,20 R, en büyük düşüş 3 R.');
  const news = field('İngilizce finans haberi', 'The company reported stronger-than-expected earnings and raised its annual revenue outlook.');

  if (!embedded) add('data', 'XAUUSD tarihsel veri', 'Atölyedeki M1 örneğini ve ayrı bid/ask tick örneğini kontrol et.', [], [
    ['M1 örneğini doğrula', async () => (await readCandles()).length + ' kapanmış mum mevcut. Ana terminalde Atölye üzerinden geçmiş test çalıştırılabilir.'],
    ['Tick spreadini hesapla', tickSummary],
  ]);
  add('ocr', 'Ekran görüntüsü okuma', 'Kırpılmış tek satırı üç motorda dene. Bu deneme ana Örümcek’i değiştirmez.', [image], [
    ['Tesseract', () => tesseract(image.input.files[0]), 'Görsel cihazda okunuyor…'],
    ['TrOCR', () => trocr(image.input.files[0])],
    ['PaddleOCR', () => paddle(image.input.files[0])],
  ]);
  add('journal', 'Anlamla günlük araması', 'Multilingual E5 notları benzerliğe göre sıralar. Aşağıdaki notlar örnek olarak düzenlenebilir.', [query, notes], [
    ['Notları sırala', () => journalSearch(query.input.value, notes.input.value)],
  ]);
  add('speech', 'Türkçe sesli not', 'Deneysel. Metni kaydetmeden önce dinleyerek kontrol et; Türkçe testimizde sonuç güvenilir değildi.', [audio], [
    ['Sesi yazıya çevir', () => runSpeech(audio.input.files[0])],
  ]);
  if (!embedded) add('local-summary', 'Geçmiş test raporu özeti', 'Sabit JSON raporundan sayıları tarayıcında çıkarır. Model veya WebGPU gerekmez; dosya sunucuya gönderilmez.', [fixedReport], [
    ['JSON raporunu özetle', async () => {
      const file = fixedReport.input.files[0];
      if (!file || file.size > maxReportBytes) throw new Error('Atölye’den indirdiğin 5 MB altı JSON raporunu seç.');
      return summarizeAdamReport(await file.text());
    }, 'Rapor okunuyor…'],
  ]);
  add('summary', 'Deneysel Qwen metin özeti', 'Serbest metin içindir. Qwen için WebGPU gerekir. İlk açılışta model indirilir.', [report], [
    ['Qwen ile özetle', () => summarize(report.input.value)],
  ]);
  add('sentiment', 'Finans haberi tonu', 'FinBERT İngilizce metnin tonunu sınıflandırır. Bu model ticari olmayan deneme içindir; alım-satım sinyali değildir.', [news], [
    ['Haber tonunu ölç', () => sentiment(news.input.value)],
  ]);
  if (!embedded) add('forecast', 'Chronos geçmiş test denemesi', 'Modeli aynı geçmiş pencerelerde son fiyatı sabit tutan referansla karşılaştır.', [], [
    ['Tahmin hatalarını karşılaştır', forecast],
  ]);
}

export function mountComparison(root) {
  mountOcrComparison(root, {
  readSpider:(image,signal)=>detectImageAxis(image,'auto',undefined,signal),
  readTrOCR:async canvas=>{
    const read=await pipeline('image-to-text',models.trocr);
    return String((await read(canvas.toDataURL('image/png'),{max_new_tokens:28}))[0]?.generated_text || '');
  },
  });
}

const standalone = typeof document === 'undefined' ? null : document.getElementById('experiments');
if (standalone) {
  mountExperiments(standalone);
  mountComparison(document.getElementById('ocr-compare'));
}
