import { mountQuickReading, parseQuickCommand } from './quick-reading.js?v=52';
import { mountCosmicScene } from './cosmic-scene.js?v=53';
import { alignComposerBars, mountComposerPlot } from './composer-plot.js?v=54';
import { answerGroundedQuestion } from './grounded-questions.js?v=55';
import { interpretContextual, planContextualFollowup } from './contextual-intents.js?v=55';
import { possibleAction, actionSuggestionPrompt, decodeActionSuggestion } from './intent-suggestion.js?v=55';
import { planComposerRequest } from './composer-planner.js?v=54';
import { comparisonIntent, describeQuickComparison, mountQuickComparison } from './quick-comparison.js?v=52';
import { mountWorkshopLab } from './workshop-lab.js?v=50';
import { formatAdamReport } from '../lab/report-summary.js?v=4';
import { makeWorkspaceBackup, parseWorkspaceBackup, maxWorkspaceBackupBytes } from './workspace-backup.js?v=50';
import { imageIdentityScope, readImageIdentity } from './image-identity.js?v=52';
import { mountResearchCases } from './research-cases.js?v=50';
import { periodStability, practiceChecks, practiceStart } from './research-practice.js?v=50';
import { finishTerminalBoot, releaseVersion } from './release.js?v=56';
import { loadWorkspace, saveWorkspace, mountWorkspaceShortcuts } from './workspace-shortcuts.js?v=50';
import { measureImageStructure, scanScreenshot } from './screenshot-candles.js?v=50';
import { checkScreenshotFile, checkScreenshotDimensions, moveImageCursor } from './screenshot-input.js?v=50';
import { matchImageSources, readImageSequence } from './screenshot-match.js?v=50';
import { readTradingStyle } from './style-study.js?v=50';
import { compareRanges, fetchBars as fetchPublicBars, followScenario, reviewHorizon, reviewScenarios, scenarioFor, screenshotScenarios, structureBreaks, reviewCosts, resolveReviewHorizon, reviewHorizons, scenarioRuleVersion } from './market.js?v=50';
import { aggregateClosed } from './history.js?v=50';
import { parseCsvFile } from './csv-import.js?v=50';
import { educationFor, nyWindow } from './education.js?v=50';
import { energySymbols, forexSymbols, marketSnapshots, metalSymbols, symbolCode } from './instruments.js?v=50';
import { detectImageAxis } from './image-axis.js?v=50';
import { alignedCandles, createPairCharts } from './pair-chart.js?v=50';
import { loadArchive, mergeCandles, replaceArchiveIfUnchanged, listArchiveEntries, restoreArchiveEntries } from './archive-store.js?v=50';
import { drawScanInspection, inspectionGuides, scanGaps } from './scan-inspection.js?v=50';
import { createScanReview } from './scan-review.js?v=50';
import { brokerArchiveKey, isLiveInterval, normalizeBroker } from './broker-data.js?v=50';
import { localizeBrokerControls, mountBrokerControls } from './broker-controls.js?v=50';
import { makePaperDecision, matchesPaperAnchor, paperOutcome, paperReplayEvent, readPaperDecisions, storePaperDecision } from './paper-replay.js?v=50';
import { equivalentJournalScenario, indexLinkedJournalRecords, journalInterval, linkedJournalRecords, makeJournalBackup,
  maxJournalBytes, maxJournalEntries, mergeJournalBackup, mergePaperBackup, parseJournalBackup, validateJournalEntry,
  validateJournalOutcome } from './journal-backup.js?v=50';

import { ageState, alignClosedContext, contextIntervals, planArchiveImport, sameSeries } from './data-audit.js?v=50';
import { mountDataAudit, updateImportAudit, updateMatchAudit, updateProvenance } from './data-audit-view.js?v=50';

import { buildResearchReport, fingerprintCandles, maxResearchCandles, researchSampleCeiling, researchSampleRange } from './research-review.js?v=50';

const fetchBars = (symbol, interval, signal) => isLiveInterval(interval) ?
  fetchPublicBars(symbol, interval, signal) : Promise.reject(new Error('archive-only'));

import { clampImageCursor, createScanViewport, defaultScanViewport, imagePosition, safeScenarioPlot, scanClipRect, scanModes,
  scanViewportBounds, scenarioLevelIsVisible, stepScanViewport } from './scan-viewport.js?v=50';

const byId = (id) => document.getElementById(id);
mountBrokerControls(byId);
const importUI = mountDataAudit(byId, {
  accept: applyDataImport, cancel: cancelDataImport, export: exportPreImport,
  undo: undoDataImport, context: () => updateNavigation(),
});
const pendingImports = { chart: null, archive: null };
let lastArchiveImport = null;
const contextSeries = new Map();
const chart = byId('chart');
const sky = byId('galaxy');
const universeSky = byId('universe-stars');
const stage = byId('stage');
const chartPanel = byId('chart-panel');
const capture = byId('capture');
const spider = byId('spider');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const markets = [
  { name: 'Crypto', tr: 'Kripto', position: [65, 28], symbols: [['BTC/USD', 'XBTUSD', 'KRAKEN:BTCUSD'], ['ETH/USD', 'ETHUSD', 'KRAKEN:ETHUSD'], ['SOL/USD', 'SOLUSD', 'KRAKEN:SOLUSD']] },
  { name: 'Forex', tr: 'Döviz', position: [84, 43], symbols: forexSymbols },
  { name: 'Metals', tr: 'Metaller', position: [74, 63], symbols: metalSymbols },
  { name: 'Indices', tr: 'Endeksler', position: [87, 73], symbols: [['S&P 500 CFD', '', 'SP:SPX', 'US500'], ['NASDAQ 100 CFD', '', 'NASDAQ:NDX', 'USTEC']] },
  { name: 'Stocks', tr: 'Hisseler', position: [57, 73], symbols: [['AAPL', '', 'NASDAQ:AAPL'], ['NVDA', '', 'NASDAQ:NVDA'], ['MSFT', '', 'NASDAQ:MSFT']] },
  { name: 'Energy', tr: 'Enerji', position: [54, 49], filter: 'energy', symbols: energySymbols },
];
const layerNames = { fib: ['Fibonacci', 'Fibonacci'], fvg: ['FVG', 'FVG'], ob: ['Order block', 'Emir bloğu'], structure: ['Structure', 'Yapı'], breaks: ['BOS / CHoCH', 'BOS / CHoCH'], liquidity: ['Liquidity', 'Likidite'], levels: ['Entry / SL / TP', 'Giriş / SL / TP'] };
const colors = { fib: '#b698eb', fvg: '#caa4ff', ob: '#ffb578', structure: '#e8dbf8', breaks: '#95d5ff', liquidity: '#f2ca8e', levels: '#77e5bf' };
layerNames.smt = ['SMT', 'SMT'];
colors.smt = '#f8a6d3';
layerNames.density = ['Price touches', 'Fiyat temasları'];
Object.assign(layerNames, {
  sweep: ['Sweeps', 'Likidite süpürmesi'], mss: ['MSS', 'Yapı değişimi (MSS)'],
  gapLife: ['FVG status', 'FVG durumu'], ote: ['OTE zone', 'OTE bölgesi'],
  sessions: ['Sessions (NY)', 'Seanslar (NY)'], gann: ['Gann fan', 'Gann fanı'], prior: ['Prior NY range', 'Önceki NY aralığı'],
});
Object.assign(colors, { sweep: '#ffd597', mss: '#8fccf8', gapLife: '#bcaffb', ote: '#f8b6d7', gann: '#81d6c9', prior: '#dfc49a' });
const lessonKeys = ['sweep', 'mss', 'gapLife', 'ote', 'smt', 'gann', 'sessions', 'prior'];
const lessons = {
  sweep: ['A wick pierces a confirmed high or low and the candle closes back inside. A continued close beyond the level is not a sweep here.', 'Fitil, teyitli tepeyi veya dibi aşar, mum tekrar içeride kapanır. Mum sınırın dışında kapanırsa ADAM bunu süpürme olarak işaretlemez.'],
  mss: ['After a sweep, a strong candle must break the opposite structure in the reaction direction. ADAM checks both the body and the close.', 'Süpürmeden sonra güçlü bir mum, tepki yönünde karşı yapıyı kırmalı. ADAM hem mum gövdesini hem kapanışı kontrol eder.'],
  gapLife: ['A gap between candle 1 and candle 3. ADAM marks its midpoint and tracks whether price touched, filled, or closed through the gap.', 'Birinci ve üçüncü mum arasındaki boşluk. ADAM orta çizgiyi gösterir ve fiyatın bölgeye değip değmediğini, doldurup doldurmadığını veya bölgenin ötesinde kapanıp kapanmadığını izler.'],
  ote: ['The 62–79% retracement zone of the last confirmed swing leg. It is a place to check other conditions.', 'Son teyitli salınımın %62–79 geri çekilme bölgesi. Diğer koşulları kontrol etmek için kullanılır.'],
  smt: ['Two aligned markets are compared at highs and lows. Divergence is supporting context; check direction and structure before using it.', 'Zamanı eşleşen iki piyasanın tepe ve dipleri karşılaştırılır. Ayrışma destekleyici bir bulgudur; önce yönü ve yapıyı kontrol et.'],
  gann: ['Price-per-candle rays from the latest confirmed swing. The 1×1 scale controls all rays and does not change with screen zoom.', 'Son teyitli salınımdan çıkan fiyat–zaman çizgileri. 1×1 ölçeği tüm ışınları belirler ve grafik yakınlaştırılınca değişmez.'],
  sessions: ['These study windows use New York local time: London 02–05 and New York 08–11. Shading supplies time context.', 'Bu çalışma pencereleri New York yerel saatini kullanır: Londra 02–05, New York 08–11. Gölge yalnızca zaman bağlamını gösterir.'],
  prior: ['High and low of the previous New York date. ADAM shows them when the loaded candles cover both sides of that date; missing provider bars can still affect the range.', 'Önceki New York gününün tepesi ve dibi. ADAM bunları veri o günün iki yanını da kapsıyorsa gösterir; kaynakta eksik mum varsa seviye etkilenebilir.'],
};
const gapNames = { fresh: ['Untouched', 'Dokunulmadı'], touched: ['Touched', 'Temas etti'], filled: ['Filled', 'Doldu'], invalidated: ['Closed through', 'Aşılarak kapandı'] };
const peers = [
  [1, 0, 0], [1, 0, 4, 6, 2, 2, 3], [1, 0], [1, 0], [1, 0, 0], [1, 0],
];
const annotations = { note: ['Note', 'Not', '#d8a8fe'], entry: ['Entry', 'Giriş', '#91d5ff'], stop: ['Stop loss', 'Zarar durdur', '#ff829f'], target: ['Take profit', 'Hedef', '#81e0bc'] };
const chartPresets = {
  basic: ['levels'],
  structure: ['structure', 'breaks', 'liquidity', 'prior'],
  ict: ['sweep', 'mss', 'gapLife', 'ote', 'smt'],
  gann: ['gann', 'fib', 'structure'],
};
const enabled = new Set(chartPresets.basic);
let activePreset = 'basic';
const majorCurrencies = new Set(['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD']);
const instruments = markets.flatMap((market, group) => market.symbols.map((instrument, symbol) => {
  const [name, , , , aliases = []] = instrument;
  const currencies = name.split('/');
  const filter = market.filter || (group === 2 ? 'metals' : group !== 1 ? '' : currencies.includes('TRY') ? 'try' :
    currencies.every((currency) => majorCurrencies.has(currency)) ? (currencies.includes('USD') ? 'major' : 'cross') : 'other');
  return { name, group, symbol, aliases, filter, category: [market.name, market.tr], code: symbolCode(instrument) };
}));
const instrumentsByName = new Map(instruments.map((instrument) => [instrument.name, instrument]));
const knownWorkspaceSymbol = name => instrumentsByName.has(name);
let lastWorkspace = null;
try { lastWorkspace = loadWorkspace(localStorage, knownWorkspaceSymbol); } catch {}
let updateWorkspaceShortcuts = () => {};
let localizeWorkshopLab = () => {};
let quickReading;
let quickRequest;
let composerPlot;
let composerComparison;
let cosmicScene;
let pairQuery;
let needsImageReference = false;
let lastImageReference = null;
let imageRefQuery = null;
let composerNote = '';
let composerCompareVisible = false;
let pendingScreenshotPreview = '';
let composerQuestion = '';
let generalAnswer = '';
let generalRequest;
let pendingGeneralQuestion = '';
let allowLocalGeneral = false;
let pendingIntentProposal;

function rememberWorkspace(symbol, interval, broker = '') {
  const entry = { symbol, interval: String(interval), broker };
  try {
    if (saveWorkspace(localStorage, entry, knownWorkspaceSymbol)) lastWorkspace = loadWorkspace(localStorage, knownWorkspaceSymbol);
  } catch {}
  updateWorkspaceShortcuts(phrase, lastWorkspace);
}

function restoreWorkspace() {
  if (!lastWorkspace) return;
  updateWorkspaceShortcuts.setStatus?.('');
  const { symbol, interval, broker } = lastWorkspace;
  const instrument = instrumentsByName.get(symbol);
  if (!instrument) return;
  byId('lens').value = interval;
  const brokerField = byId('broker-archive-name');
  if (brokerField) brokerField.value = broker;
  if (broker) {
    groupIndex = instrument.group;
    symbolIndex = instrument.symbol;
    const key = archiveKey();
    const selected = renewMarketRequest();
    updateWorkspaceShortcuts.setStatus?.(phrase('Opening the saved local archive…', 'Kayıtlı yerel arşiv açılıyor…'));
    const show = series => {
      if (request !== selected) return;
      if (series?.length) {
        byId('symbol-title').textContent = symbol;
        showBrokerChart(series, broker, interval);
        updateWorkspaceShortcuts.setStatus?.('');
      } else {
        updateWorkspaceShortcuts.setStatus?.(phrase(
          'The saved archive is no longer available. The chart below does not use that broker archive.',
          'Kayıtlı arşiv artık bulunamıyor. Aşağıdaki grafik o aracı kurumun arşivini kullanmıyor.'));
        loadMarket({ remember: false });
      }
      refreshLabels();
    };
    const stored = archives.get(key)?.series;
    if (stored) show(stored);
    else loadArchive(key).then(show, () => show(null));
  } else selectInstrument(instrument);
  byId('terminal').scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
}
let marketFilter = 'major';
let snapshotKind = '';
let snapshot = null;
let snapshotRequest = 0;
let chartQuestion = null;
const watchKey = 'adam-milky-way-watchlist-v1';
let watchlist = ['XAU/USD', 'EUR/USD', 'BTC/USD'];
try {
  const saved = JSON.parse(localStorage.getItem(watchKey) || 'null');
  if (Array.isArray(saved)) watchlist = saved.filter((name) => instruments.some((instrument) => instrument.name === name));
} catch {}
let language = 0;
try { language = localStorage.getItem('adam-language') === 'tr' ? 1 : 0; } catch {}
let spotlight = '';
let groupIndex = 0;
let symbolIndex = 0;
let bars = [];
let comparisonBars = [];
let comparisonState = '';
let pairCharts = null;
let pairLoading = false;
let pairError = false;
let pairDataKey = '';
let pairChoice = '';
let customPair = null;
let loadedInterval = '';
let replayEnd = null;
let chartOffset = 0;
let chartDrag = null;
let chartStep = 1;
let chartType = 'candles';
let focusArea = null;
let focusCorner = null;
let focusCursor = null;
let priceAnchors = [];
let automaticAxis = null;
let axisReason = null;
let axisState = '';
let imageAxisRequest = null;
let screenshotMarket = null;
let imageMatch = null;
let spiderTravel = 0;
let previousSpiderPosition = null;
let source = '';
let chartBroker = '';
let request = 0;
let marketRequest = new AbortController();
let upload = 0;
let imageUrl = '';
let uploadMessage = null;
let uploadState = '';
let candleRequest = null;
let scanPending = false;
let scanError = false;
let keyboardImagePoint = null;
let updateScreenshotReview = () => {};
let csvMessage = null;
let replayTimer = null;
let imageMarks = [];
let imageEvidence = [];
let imageStructure = null;
let styleRange = null;
let showStyleRange = false;
let imageCandles = [];
let evidenceVisible = true;
let inspectingImage = true;
let imageDisplayMode = 'detected';
let screenshotViewport = { ...defaultScanViewport };
let updateScanViewport = () => {};
let viewportDrag = null;
let suppressImageClickUntil = 0;
let imageGaps = [];
let scanPhase = 'ready';
let scanFraction = 1;
let evidenceFraction = 1;
let manualLines = [];
let view = 'bars';
let state = 'loading';
let feedWarning = false;
let hovered = null;
let animation = 0;
let progress = 1;
let events = [];
let imageScenarios = null;
let imageSide = 'wait';
const imageLevelNames = [['Trigger', 'Tetik'], ['Invalidation', 'Geçersizlik'], ['Target 1', 'Hedef 1'], ['Target 2', 'Hedef 2']];
const journalKey = 'adam-milky-way-journal-v1';
let journal = [];
let restoredJournalOutcomes = Object.create(null);
let backedUpPaperDecisions = [];
let journalPaperOutcomes = Object.create(null);
let journalControls = null;
let journalBackupStatus = null;
let activeTrackId = '';
let tracked = null;
let autoFollow = false;
let refreshBusy = false;
let refreshDue = 0;
let refreshFailures = 0;
try { autoFollow = localStorage.getItem('adam-follow-candles') === 'on'; } catch {}
const archives = new Map();
const archiveReads = new Set();
let archiveRead = 0;
let historyResult = null;
let historySearch = null;
let historyMatch = null;
let historyMessage = null;
try {
  const stored = JSON.parse(localStorage.getItem(journalKey) || '[]');
  if (Array.isArray(stored)) journal = stored.filter((entry) => typeof entry?.symbol === 'string' && Number.isFinite(entry.time));
  else {
    if ([2, 3].includes(stored?.version) && Array.isArray(stored.entries)) {
      journal = stored.entries.filter((entry) => typeof entry?.symbol === 'string' && Number.isFinite(entry.time));
      if (stored.results && typeof stored.results === 'object') {
        restoredJournalOutcomes = Object.assign(Object.create(null), stored.results);
      }
      if (stored.version === 3 && Array.isArray(stored.paper)) backedUpPaperDecisions = stored.paper;
      if (stored.version === 3 && stored.paperResults && typeof stored.paperResults === 'object') {
        journalPaperOutcomes = Object.assign(Object.create(null), stored.paperResults);
      }
    }
  }
} catch {}
const phrase = (english, turkish) => language ? turkish : english;
const chartDisplayKey = 'adam-chart-display-v1';
const minChartHeight = 280;
const maxChartHeight = 1400;
let chartHeight = null;
let wideChart = false;
let resizeDrag = null;
try {
  const saved = JSON.parse(localStorage.getItem(chartDisplayKey) || '{}');
  if (Number.isFinite(saved.height)) chartHeight = Math.max(minChartHeight, Math.min(maxChartHeight, saved.height));
  wideChart = saved.wide === true;
} catch {}

function persistChartDisplay() {
  try { localStorage.setItem(chartDisplayKey, JSON.stringify({ height: chartHeight, wide: wideChart })); } catch {}
}

function renderChartDisplay() {
  const focused = document.fullscreenElement === chartPanel || chartPanel.classList.contains('chart-focus');
  chartPanel.classList.toggle('custom-height', chartHeight !== null);
  if (chartHeight !== null) chartPanel.style.setProperty('--chart-height', chartHeight + 'px');
  else chartPanel.style.removeProperty('--chart-height');
  byId('terminal-grid').classList.toggle('chart-wide', wideChart);
  byId('chart-wide').setAttribute('aria-pressed', String(wideChart));
  byId('chart-fullscreen').setAttribute('aria-pressed', String(focused));
  byId('chart-fullscreen').textContent = focused ? phrase('Exit full screen', 'Tam ekrandan çık') : phrase('Full screen', 'Tam ekran');
  const height = Math.round(stage.getBoundingClientRect().height);
  byId('chart-size').textContent = height + ' px';
  byId('height-down').disabled = height <= minChartHeight;
  byId('height-up').disabled = height >= maxChartHeight;
  byId('height-reset').disabled = chartHeight === null && !wideChart;
  const grip = byId('resize-chart');
  grip.setAttribute('aria-valuenow', String(Math.max(minChartHeight, Math.min(maxChartHeight, height))));
  grip.setAttribute('aria-valuetext', height + phrase(' pixels', ' piksel'));
}

function setChartHeight(height, persist = true) {
  chartHeight = Math.max(minChartHeight, Math.min(maxChartHeight, Math.round(height)));
  if (persist) persistChartDisplay();
  renderChartDisplay();
}

function closeChartFocus() {
  chartPanel.classList.remove('chart-focus');
  chartPanel.removeAttribute('role');
  chartPanel.removeAttribute('aria-modal');
  chartPanel.removeAttribute('aria-label');
  document.body.classList.remove('chart-focus-open');
  renderChartDisplay();
}

byId('chart-wide').addEventListener('click', () => {
  wideChart = !wideChart;
  persistChartDisplay();
  renderChartDisplay();
});
byId('height-down').addEventListener('click', () => setChartHeight(stage.offsetHeight - 100));
byId('height-up').addEventListener('click', () => setChartHeight(stage.offsetHeight + 100));
byId('height-reset').addEventListener('click', () => {
  chartHeight = null;
  wideChart = false;
  persistChartDisplay();
  renderChartDisplay();
});

const chartGrip = byId('resize-chart');
chartGrip.addEventListener('pointerdown', (event) => {
  if (!event.isPrimary || event.button !== 0) return;
  resizeDrag = { pointer: event.pointerId, startY: event.clientY, height: stage.offsetHeight };
  chartGrip.setPointerCapture(event.pointerId);
});
chartGrip.addEventListener('pointermove', (event) => {
  if (resizeDrag?.pointer === event.pointerId) setChartHeight(resizeDrag.height + event.clientY - resizeDrag.startY, false);
});
chartGrip.addEventListener('lostpointercapture', () => {
  if (!resizeDrag) return;
  resizeDrag = null;
  persistChartDisplay();
});
chartGrip.addEventListener('keydown', (event) => {
  const sizes = { ArrowUp: stage.offsetHeight - 50, ArrowDown: stage.offsetHeight + 50, Home: minChartHeight, End: maxChartHeight };
  if (!(event.key in sizes)) return;
  event.preventDefault();
  setChartHeight(sizes[event.key]);
});

byId('chart-fullscreen').addEventListener('click', async () => {
  if (document.fullscreenElement === chartPanel) await document.exitFullscreen();
  else if (chartPanel.classList.contains('chart-focus')) closeChartFocus();
  else {
    try {
      if (!chartPanel.requestFullscreen) throw new Error('Unavailable');
      await chartPanel.requestFullscreen();
    } catch {
      chartPanel.classList.add('chart-focus');
      chartPanel.setAttribute('role', 'dialog');
      chartPanel.setAttribute('aria-modal', 'true');
      chartPanel.setAttribute('aria-label', phrase('Full screen chart', 'Tam ekran grafik'));
      document.body.classList.add('chart-focus-open');
    }
  }
  renderChartDisplay();
});
document.addEventListener('fullscreenchange', renderChartDisplay);
document.addEventListener('keydown', (event) => {
  if (!chartPanel.classList.contains('chart-focus')) return;
  if (event.key === 'Escape') {
    closeChartFocus();
    byId('chart-fullscreen').focus();
  } else if (event.key === 'Tab') {
    const controls = [...chartPanel.querySelectorAll('button, select, input, [tabindex="0"]')].filter((control) => !control.disabled && control.getClientRects().length);
    if (event.shiftKey && document.activeElement === controls[0]) {
      event.preventDefault();
      controls.at(-1)?.focus();
    } else if (!event.shiftKey && document.activeElement === controls.at(-1)) {
      event.preventDefault();
      controls[0]?.focus();
    }
  }
});
new ResizeObserver(renderChartDisplay).observe(stage);
const currentSymbol = () => markets[groupIndex].symbols[symbolIndex];
function peerSymbol() {
  const symbols = markets[groupIndex].symbols;
  const peerIndex = peers[groupIndex][symbolIndex];
  if (peerIndex !== undefined) return symbols[peerIndex];
  const [base, quote] = currentSymbol()[0].split('/');
  const candidates = symbols.filter((symbol) => symbol !== currentSymbol());
  return candidates.find(([name]) => name.endsWith('/' + quote)) ||
    candidates.find(([name]) => name.startsWith(base + '/')) || candidates[0];
}
const format = (value) => Number(value).toLocaleString(language ? 'tr-TR' : 'en-US', { maximumFractionDigits: Math.abs(value) < 10 ? 6 : 2 });
function priceText(value, symbol = currentSymbol()[0], scale = value) {
  if (instrumentsByName.get(symbol)?.group !== 1) return Number(value).toLocaleString(language ? 'tr-TR' : 'en-US', {
    maximumFractionDigits: Math.abs(scale) < 10 ? 6 : 2,
  });
  return Number(value).toLocaleString(language ? 'tr-TR' : 'en-US', {
    maximumFractionDigits: symbol.endsWith('/JPY') ? 3 : 5,
  });
}
const timeLabel = (seconds) => new Date(seconds * 1000).toLocaleString(language ? 'tr-TR' : 'en-GB', { timeZone: 'UTC' }) + ' UTC';
const axisTime = ['en-GB', 'tr-TR'].map((locale) => new Intl.DateTimeFormat(locale, {
  timeZone: 'UTC', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
}));
const revealed = () => replayEnd === null ? bars : bars.slice(0, replayEnd);
const chartWindow = () => Number(byId('zoom').value);
const maximumOffset = () => Math.max(0, (replayEnd ?? bars.length) - chartWindow());
const setupMode = () => byId('setup-model').value;
const setupLabels = {
  breakout: ['Trend breakout', 'Trend kırılımı'], pullback: ['Pullback', 'Geri çekilme'],
  'range-up': ['Range breakout up', 'Bant üstü kırılım'], 'range-down': ['Range breakout down', 'Bant altı kırılım'],
};
const setupName = (mode) => (Object.hasOwn(setupLabels, mode) ? setupLabels[mode] : setupLabels.breakout)[language];
const higherIntervals = { 5: 60, 60: 240, 240: 1440 };
const archiveBroker = () => byId('broker-archive-name')?.value.trim() || '';
const archiveKey = () => brokerArchiveKey(currentSymbol()[0], byId('lens').value, archiveBroker());
const timeSource = (value) => value ? value + ' · CSV' : phrase('Local CSV', 'Yerel CSV');
function brokerFields(role) {
  return [byId('broker-' + role + '-name').value.trim(), byId('broker-' + role + '-offset').value.trim()];
}
const brokerImportIssue = (error) => ({
  encoding: ['Use UTF-8 or UTF-16 with a byte-order mark.', 'UTF-8 ya da BOM işaretli UTF-16 biçiminde dışa aktar.'],
  quotes: ['Check the quotes around values on CSV row ', 'CSV satırındaki tırnakları kontrol et: '],
  timedout: ['This CSV took too long to read. Try a shorter export.', 'CSV çok uzun sürdü. Daha kısa bir dosya dene.'],
  broker: ['Enter the MT5 broker or server as shown in the export source.', 'MT5 aracı kurumunu veya sunucusunu, verinin geldiği adla yaz.'],
  timezone: ['Enter the broker UTC offset for the exported period, for example +03:00.', 'Dışa aktarılan dönem için aracı kurumun UTC farkını yaz: örneğin +03:00.'],
  duplicate: ['Conflicting OHLC values share a timestamp; check row ', 'Aynı saatte çelişkili OHLC değerleri var; satırı kontrol et: '],
  row: ['Invalid timestamp or OHLC row: ', 'Geçersiz tarih/saat veya OHLC satırı: '],
})[error.message]?.map(text => text + (error.row ?? ''));
const historyReferenceBars = () => revealed().length >= 24 ? revealed() : archives.get(archiveKey())?.series.slice(-24) || [];
const historyReference = () => archiveKey() + '|' + source + '|' + historyReferenceBars().at(-1)?.[0];

let journeyFrame = 0;
function updateJourney() {
  journeyFrame = 0;
  const root = document.documentElement;
  const length = Math.max(1, root.scrollHeight - innerHeight);
  root.style.setProperty('--journey', String(Math.min(1, Math.max(0, scrollY / length))));
}
function requestJourney() {
  if (!journeyFrame) journeyFrame = requestAnimationFrame(updateJourney);
}
addEventListener('scroll', requestJourney, { passive: true });
addEventListener('resize', requestJourney);
new ResizeObserver(requestJourney).observe(document.body);
requestJourney();

function log(english, turkish) {
  events = [[english, turkish], ...events].slice(0, 4);
  renderEvents();
}

function renderEvents() {
  byId('events').replaceChildren(...events.map((entry) => Object.assign(document.createElement('li'), { textContent: entry[language] })));
}

function showPhase(phase, fraction) {
  const phases = {
    intake: ['Bringing the chart into orbit', 'Grafik yörüngeye alınıyor'],
    hunt: ['Checking visible candle traces', 'Görünen mum izleri taranıyor'],
    weave: ['Drawing structure levels', 'Yapı seviyeleri çiziliyor'],
    ready: ['Scan complete', 'Tarama tamamlandı'],
    unclear: ['Scan complete · unclear pattern', 'Tarama tamamlandı · desen belirsiz'],
  };
  scanPhase = phase;
  chartPanel.dataset.scanPhase = phase;
  scanFraction = Number.isFinite(fraction) ? Math.min(1, Math.max(0, fraction)) : 0;
  const label = phases[phase][language];
  if (byId('scan-phase').textContent !== label) byId('scan-phase').textContent = label;
  byId('scan-progress').value = Math.round(scanFraction * 100);
  byId('scan-orbit').hidden = !(view === 'image' && phase === 'ready');
}

function moveSpider(horizontal, vertical, heading = 0) {
  if (previousSpiderPosition) {
    spiderTravel += Math.min(20, Math.hypot(horizontal - previousSpiderPosition[0], vertical - previousSpiderPosition[1]));
  }
  previousSpiderPosition = [horizontal, vertical];
  const step = Math.sin(spiderTravel / 5);
  spider.style.setProperty('--leg-step', (step * 13) + 'deg');
  spider.style.setProperty('--leg-lift', (step * 1.6) + 'px');
  spider.style.transform = 'translate(' + horizontal + 'px,' + vertical + 'px)';
  spider.style.setProperty('--heading', heading + 'deg');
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

const stars = Array.from({ length: 470 }, (_, index) => {
  const angle = index * 2.399963;
  const radius = ((index * 0.618034) % 1) ** .63;
  return [angle, radius, (index % 17) / 17];
});

const fieldStars = Array.from({ length: 260 }, (_, index) => ({
  x: (index * .6180339887) % 1,
  y: (index * .7548776662) % 1,
  depth: .2 + (index % 11) / 12,
  phase: index * 2.399963,
}));
const skyPointer = { x: 0, y: 0 };
const skyOffset = { x: 0, y: 0 };

function drawStarfield(timestamp) {
  const { context, width, height } = surface(universeSky);
  const seconds = timestamp / 1000;
  const scroll = window.scrollY;
  const wrap = (position) => position - Math.floor(position);
  skyOffset.x += (skyPointer.x - skyOffset.x) * .08;
  skyOffset.y += (skyPointer.y - skyOffset.y) * .08;
  const count = width < 680 ? 140 : fieldStars.length;
  context.fillStyle = '#e6edf9';
  for (let index = 0; index < count; index++) {
    const star = fieldStars[index];
    const offsetX = (seconds * (3 + star.depth * 8) + skyOffset.x * 22) / Math.max(1, width);
    const offsetY = (seconds * star.depth * 2 + skyOffset.y * 14 + scroll * .08) / Math.max(1, height);
    const x = wrap(star.x + offsetX * star.depth) * width;
    const y = wrap(star.y - offsetY * star.depth) * height;
    const glint = .43 + .24 * Math.sin(seconds * (.44 + star.depth * .68) + star.phase);
    context.globalAlpha = glint * star.depth;
    const radius = .46 + star.depth * .9;
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
  }
  context.globalAlpha = 1;
}

function drawGalaxy(timestamp) {
  const { context, width, height } = surface(sky);
  const fittedWidth = Math.max(width, height * 2);
  const fittedHeight = fittedWidth / 2;
  const centerX = (width - fittedWidth) * (width <= 680 ? .64 : .68) + fittedWidth * .72;
  const centerY = (height - fittedHeight) * .52 + fittedHeight * .495;
  const span = Math.min(width * .46, height * .97);
  const spin = timestamp / 145000;
  context.save();
  context.translate(centerX, centerY);
  context.rotate(-.34);
  for (const [angle, radius, brightness] of stars) {
    const arm = Math.floor(angle % 3) * Math.PI * 2 / 3;
    const phase = arm + radius * 6 + Math.sin(angle * 1.39) * (.28 + radius * .55) + spin;
    const horizontal = Math.cos(phase) * radius * span;
    const vertical = Math.sin(phase) * radius * span * .43;
    context.fillStyle = brightness > .77 ? '#ffe3b3' : brightness > .31 ? '#cad3ed' : '#efeaff';
    context.globalAlpha = .028 + brightness ** 1.7 * .20;
    context.beginPath();
    context.arc(horizontal, vertical, .36 + brightness ** 4 * 2.5, 0, Math.PI * 2);
    context.fill();
  }
  context.restore();
  // The accretion arc uses the same center as the photographic layer.
  context.save();
  context.translate(centerX, centerY);
  context.rotate(-.36);
  const ring = Math.max(17, fittedWidth * .022);
  for (let index = 0; index < 3; index++) {
    const angle = timestamp / (1250 + index * 370) + index * Math.PI * 2 / 3;
    context.beginPath();
    context.ellipse(0, 0, ring * (1 + index * .16), ring * (.24 + index * .06), 0, angle, angle + .48);
    context.lineWidth = 1.1 - index * .16;
    context.strokeStyle = ['#ffe5b1a6', '#f3a96b87', '#cac5f374'][index];
    context.shadowColor = '#eab67f';
    context.shadowBlur = 9;
    context.stroke();
  }
  context.restore();
  if (width < 680) return;
  markets.forEach((market) => {
    const [horizontal, vertical] = market.position;
    context.beginPath();
    context.moveTo(centerX, centerY);
    context.lineTo(width * horizontal / 100, height * vertical / 100);
    context.setLineDash([2, 5]);
    context.strokeStyle = '#c9c4f550';
    context.stroke();
  });
}

let skyFrame = 0;
let skyInView = true;
let motionPaused = false;
let sceneTime = 0;
let sceneFrameTime = 0;
const motionAllowed = () => !motionPaused && !reduced.matches;

function animateSky(timestamp) {
  skyFrame = 0;
  if (document.hidden || document.body.classList.contains('composer-mode')) return;
  const motion = motionAllowed();
  if (!sceneFrameTime || timestamp - sceneFrameTime >= 32 || !motion) {
    if (motion && sceneFrameTime) sceneTime += Math.min(100, timestamp - sceneFrameTime);
    sceneFrameTime = motion ? timestamp : 0;
    drawStarfield(sceneTime);
    if (skyInView) drawGalaxy(sceneTime);
  }
  if (motion) skyFrame = requestAnimationFrame(animateSky);
}
function resumeSky() {
  if (!skyFrame && !document.hidden && !document.body.classList.contains('composer-mode')) animateSky(performance.now());
}
function renderSceneMotion() {
  const button = byId('scene-motion');
  button.hidden = reduced.matches;
  button.textContent = motionPaused ? phrase('Resume motion', 'Hareketi başlat') : phrase('Pause motion', 'Hareketi duraklat');
  button.setAttribute('aria-pressed', String(motionPaused));
  document.documentElement.classList.toggle('motion-paused', !motionAllowed());
  if (!motionAllowed()) {
    skyPointer.x = skyPointer.y = skyOffset.x = skyOffset.y = 0;
    if (skyFrame) cancelAnimationFrame(skyFrame);
    skyFrame = 0;
  }
  sceneFrameTime = 0;
  resumeSky();
}
document.addEventListener('visibilitychange', resumeSky);
document.addEventListener('pointermove', (event) => {
  if (document.body.classList.contains('composer-mode') || !motionAllowed() || event.pointerType !== 'mouse') return;
  skyPointer.x = event.clientX / Math.max(1, innerWidth) - .5;
  skyPointer.y = event.clientY / Math.max(1, innerHeight) - .5;
}, { passive: true });
reduced.addEventListener('change', () => {
  renderSceneMotion();
  if (reduced.matches && view === 'image') trace();
});
byId('scene-motion').addEventListener('click', () => {
  motionPaused = !motionPaused;
  renderSceneMotion();
  if (motionPaused && view === 'image') trace();
});
new IntersectionObserver(([entry]) => {
  skyInView = entry.isIntersecting;
  resumeSky();
}).observe(sky);
new ResizeObserver(resumeSky).observe(sky);
new ResizeObserver(resumeSky).observe(universeSky);

function analyze(data) {
  const scenario = scenarioFor(data, setupMode());
  if (!scenario) return null;
  const { recent, high, low, atr, direction, entry, stop, target, setup } = scenario;
  const offset = data.length - recent.length;
  const marks = [
    ['liquidity', high, 'Price range high', offset], ['liquidity', low, 'Price range low', offset],
    ['structure', (high + low) / 2, 'Price range midpoint', offset],
  ];
  for (const ratio of [.382, .5, .618]) marks.push(['fib', high - (high - low) * ratio, 'Fib ' + ratio]);
  for (let index = recent.length - 1; index >= 2; index--) {
    const first = recent[index - 2];
    const third = recent[index];
    const gap = third[3] > first[2] ? [third[3], first[2]] : first[3] > third[2] ? [first[3], third[2]] : null;
    const later = recent.slice(index + 1);
    const unfilled = gap && !later.some((bar) => third[3] > first[2] ? bar[3] <= gap[1] : bar[2] >= gap[0]);
    if (unfilled && gap[0] - gap[1] > atr * .15) {
      marks.push(['fvg', gap[0], 'FVG', offset + index - 2, gap[1]]);
      break;
    }
  }
  const impulse = recent.findLastIndex((bar, index) => index > 0 && direction * (bar[4] - bar[1]) > atr * 1.2 && direction * (recent[index - 1][4] - recent[index - 1][1]) < 0);
  if (impulse > 0) {
    const base = recent[impulse - 1];
    marks.push(['ob', base[2], 'OB candidate', offset + impulse - 1, base[3]]);
  }
  if (setup) marks.push(['levels', entry, 'ENTRY'], ['levels', stop, 'SL'], ['levels', target, 'TP']);
  const breaks = structureBreaks(data.slice(-120));
  const breakOffset = Math.max(0, data.length - 120);
  breaks.slice(-4).forEach(({ kind, price, index, end, side }) => {
    marks.push(['breaks', price, kind + (side > 0 ? ' ↑' : ' ↓'), index + breakOffset, undefined, end + breakOffset]);
  });
  const lastBreak = breaks.at(-1);
  const higherInterval = higherIntervals[loadedInterval];
  const higher = source !== 'CSV' && higherInterval ? scenarioFor(aggregateClosed(data, Number(loadedInterval), higherInterval)) : null;
  const comparison = comparisonBars.length ? compareRanges(data, comparisonBars) : null;
  if (comparison?.high) marks.push(['smt', comparison.highBar[2], 'SMT ↑', data.indexOf(comparison.highBar)]);
  if (comparison?.low) marks.push(['smt', comparison.lowBar[3], 'SMT ↓', data.indexOf(comparison.lowBar)]);
  const lab = educationFor(data);
  if (lab?.sweep) {
    const { index, origin, level, side } = lab.sweep;
    marks.push(['sweep', level, side > 0 ? phrase('Low swept', 'Dip süpürüldü') : phrase('High swept', 'Tepe süpürüldü'), origin + lab.offset, undefined, index + lab.offset]);
  }
  if (lab?.shift) {
    const { index, end, price, side } = lab.shift;
    marks.push(['mss', price, 'MSS ' + (side > 0 ? '↑' : '↓'), index + lab.offset, undefined, end + lab.offset]);
  }
  const gap = lab?.gap || lab?.lastGap;
  if (gap) {
    const status = gapNames[gap.state][language];
    const end = gap.end + lab.offset;
    const start = gap.index + lab.offset;
    marks.push(['gapLife', gap.high, 'FVG · ' + status, start, gap.low, end]);
    marks.push(['gapLife', gap.middle, phrase('FVG midpoint', 'FVG orta çizgisi'), start, undefined, end]);
  }
  if (lab?.ote) {
    const [near, middle, far] = lab.ote.values;
    marks.push(['ote', Math.max(near, far), phrase('OTE retracement', 'OTE geri çekilmesi'), lab.ote.start, Math.min(near, far)]);
    marks.push(['ote', middle, 'OTE 70.5%', lab.ote.start]);
  }
  if (lab?.day) {
    const { first, high: dayHigh, low: dayLow } = lab.day;
    const start = Math.max(0, data.length - 720) + first;
    marks.push(['prior', dayHigh, phrase('Prior day high', 'Önceki gün tepesi'), start],
      ['prior', dayLow, phrase('Prior day low', 'Önceki gün dibi'), start]);
  }
  return { ...scenario, marks, count: recent.length, lastBreak, comparison, higher, higherInterval, lab };
}

function chartLabel(label) {
  const translated = {
    'Price range high': 'Fiyat bandı üst sınırı', 'Price range low': 'Fiyat bandı alt sınırı',
    'Price range midpoint': 'Fiyat bandı ortası',
    'OB candidate': 'Olası emir bloğu', ENTRY: 'GİRİŞ', SL: 'STOP', TP: 'HEDEF',
  };
  return language ? translated[label] || label : label;
}

function renderLab(info) {
  const data = info?.lab;
  const toolSlot = byId('lab-tools');
  const showConcept = (key) => {
    if (spotlight === key) spotlight = '';
    else {
      spotlight = key;
      enabled.add(key);
    }
    chartOffset = 0;
    hovered = null;
    resetTrace();
    render();
    if (view === 'bars' && spotlight) {
      closeChartDrawer();
      stage.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'center' });
      trace();
    }
  };
  if (!toolSlot.childElementCount) {
    lessonKeys.forEach((key) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.dataset.lesson = key;
      button.addEventListener('click', () => showConcept(key));
      toolSlot.append(button);
    });
  }
  toolSlot.querySelectorAll('button').forEach((button) => {
    button.textContent = layerNames[button.dataset.lesson][language];
    button.setAttribute('aria-pressed', String(spotlight === button.dataset.lesson));
  });
  document.querySelectorAll('#layers button').forEach((button) => button.setAttribute('aria-pressed', String(enabled.has(button.dataset.layer))));
  byId('chart-presets').querySelectorAll('button').forEach((button) => button.setAttribute('aria-pressed', String(!spotlight && button.dataset.preset === activePreset)));
  const count = spotlight ? 1 : enabled.size;
  byId('chart-layer-count').textContent = view === 'bars' ? count + phrase(count === 1 ? ' active layer' : ' active layers', ' aktif katman') : '';
  const stamp = (index) => timeLabel(revealed()[data.offset + index][0]);
  const checklist = [
    [data?.sweep, phrase('Swing swept', 'Teyitli seviye süpürüldü'), data?.sweep && stamp(data.sweep.index)],
    [data?.shift, phrase('Displacement confirmed the opposite break', 'Güçlü mum karşı yapıyı kırdı'), data?.shift && stamp(data.shift.end)],
    [data?.gap, phrase('Matching three-candle gap', 'Yapıyla uyumlu üç mum boşluğu'), data?.gap && gapNames[data.gap.state][language]],
    [info?.comparison?.high || info?.comparison?.low, phrase('SMT divergence', 'SMT ayrışması'), info?.comparison && peerSymbol()[0]],
  ];
  byId('lab-steps').replaceChildren(...checklist.map(([ready, label, detail]) => {
    const item = document.createElement('li');
    item.dataset.ready = String(Boolean(ready));
    item.textContent = (ready ? '✓ ' : '○ ') + label + ' · ' + (ready ? detail : phrase('not confirmed', 'teyit yok'));
    return item;
  }));
  const session = data?.session === 'london' ? phrase('London study window', 'Londra çalışma penceresi') :
    data?.session === 'newYork' ? phrase('New York study window', 'New York çalışma penceresi') :
      data ? phrase('Outside the study windows', 'Çalışma pencereleri dışında') : phrase('Load at least 15 candles.', 'En az 15 mum yükle.');
  byId('lab-context').textContent = session + (data?.anchor ? ' · ' + phrase('Gann anchor ', 'Gann başlangıcı ') + format(data.anchor.price) : '');
  byId('chart-explainer').hidden = view !== 'bars' || !spotlight;
  if (spotlight) {
    byId('chart-guide-title').textContent = layerNames[spotlight][language];
    const hasMark = info?.marks.some(([kind]) => kind === spotlight);
    const none = !hasMark && spotlight !== 'sessions' && (spotlight !== 'gann' || !data?.anchor);
    byId('chart-guide-detail').textContent = lessons[spotlight][language] + (none ? ' ' + phrase('No matching mark in this view.', 'Bu görünümde eşleşen işaret yok.') : '');
  }
}

function scenarioReason(info) {
  if (!info) return phrase('At least 12 closed candles are needed to evaluate structure.', 'Yapıyı değerlendirmek için en az 12 kapanmış mum gerekiyor.');
  if (info.rangeReady === false) return phrase('This model needs a sideways band with room to move across 24 closed candles.',
    'Bu model, 24 kapanmış mumda yeterli genişlikte yatay bir bant arıyor.');
  if (info.rangeReady && info.setup) return info.direction > 0 ?
    phrase('Watch for price to reach the trigger above the band.', 'Fiyatın bandın üstündeki tetiğe ulaşması bekleniyor.') :
    phrase('Watch for price to reach the trigger below the band.', 'Fiyatın bandın altındaki tetiğe ulaşması bekleniyor.');
  if (!info.direction) return phrase('Recent highs and lows do not agree on a direction.', 'Son tepeler ve dipler aynı yönü doğrulamıyor.');
  if (info.setup && info.mode === 'pullback') return phrase('The highs and lows agree. This scenario waits for a retest of the marked level.', 'Tepeler ve dipler aynı yönde. Bu senaryo işaretlenen seviyeye geri çekilmeyi bekliyor.');
  if (info.setup) return phrase('The highs and lows agree. This scenario waits for price to cross the marked trigger.', 'Tepeler ve dipler aynı yönde. Bu senaryo fiyatın işaretli tetiği geçmesini bekliyor.');
  if (info.distance < 0) return phrase('The last close is already beyond the model entry. Wait for a fresh setup.', 'Son kapanış model girişini geçmiş. Yeni bir kurulum bekle.');
  if (info.ratio < 1.5) return phrase('The recent swing leaves less than 1.5R of room to the target.', 'Son salınım hedefe kadar 1,5R’den az alan bırakıyor.');
  return phrase('The last close is too far from this model’s entry.', 'Son kapanış bu modelin giriş seviyesine fazla uzak.');
}

function renderScenarioComparison() {
  const panel = byId('scenario-compare');
  const data = revealed();
  panel.hidden = view !== 'bars' || data.length < 12;
  if (panel.hidden) return;
  const selected = setupMode();
  const models = Object.keys(setupLabels).map((mode) => scenarioFor(data, mode));
  const ready = models.filter((model) => model.setup).length;
  byId('scenario-ready').textContent = ready ? ready + phrase(' to watch', ' izlenebilir') : phrase('Waiting', 'Beklemede');
  if (!panel.open || !byId('chart-drawer').open || activeDrawer !== 'analysis-panel') return;
  const cadence = Number(loadedInterval) * 60;
  const costs = historicalSettings();
  const list = byId('scenario-list');
  list.replaceChildren(...models.sort((a, b) => Number(b.setup) - Number(a.setup)).map((model) => {
    const { mode } = model;
    const review = reviewScenarios(data, model.direction, mode, costs.total, cadence, costs);
    const judged = review.total - review.counts.untriggered;
    const percent = judged >= 20 ? new Intl.NumberFormat(language ? 'tr-TR' : 'en', {
      style: 'percent', maximumFractionDigits: 1,
    }).format(review.counts.target / judged) : '';
    const article = document.createElement('article');
    const button = Object.assign(document.createElement('button'), { type: 'button', textContent: setupName(mode) });
    button.dataset.mode = mode;
    button.setAttribute('aria-pressed', String(mode === selected));
    const status = document.createElement('strong');
    status.textContent = model.setup ? (model.direction > 0 ? phrase('↑ Watch trigger', '↑ Tetiği izle') :
      phrase('↓ Watch trigger', '↓ Tetiği izle')) : phrase('Wait', 'Bekle');
    const copy = Object.assign(document.createElement('p'), { textContent: scenarioReason(model) });
    article.append(button, status, copy);
    if (model.setup) {
      const levels = [
        [phrase('Entry', 'Giriş'), model.entry], [phrase('Stop', 'Stop'), model.stop],
        [phrase('Target', 'Hedef'), model.target],
      ].map(([label, value]) => label + ' ' + priceText(value));
      article.append(Object.assign(document.createElement('p'), {
        className: 'scenario-prices', textContent: [...levels, format(model.ratio) + 'R'].join(' · '),
      }));
    }
    const history = judged ? [
      phrase('Historical', 'Geçmiş') + ' · ' + review.counts.target + '/' + judged + phrase(' hit target', ' hedefe ulaştı'),
      review.resolved + phrase(' resolved', ' sonuçlandı'), percent || phrase('small sample', 'örneklem küçük'),
    ] : [phrase('No triggered historical cases', 'Geçmişte tetiklenen örnek yok')];
    article.append(Object.assign(document.createElement('p'), {
      className: 'scenario-sample', textContent: history.join(' · '),
    }));
    return article;
  }));
}

function report(info) {
  const screenshot = view === 'image';
  renderImageScenarios();
  renderScenarioComparison();
  const facts = byId('facts');
  const bias = byId('bias');
  const reason = byId('reason');
  facts.replaceChildren();
  const plan = byId('plan');
  plan.hidden = screenshot || !info?.setup || Boolean(tracked);
  byId('track-setup').hidden = plan.hidden;
  plan.replaceChildren();
  if (!plan.hidden) {
    [[info.mode === 'pullback' ? phrase('Retest level', 'Geri çekilme seviyesi') : phrase('Breakout trigger', 'Kırılım tetiği'), priceText(info.entry)], [phrase('Invalidation', 'Geçersizlik'), priceText(info.stop)],
      [phrase('Target', 'Hedef'), priceText(info.target)], [phrase('Reward / risk', 'Getiri / risk'), format(info.ratio) + ' : 1']].forEach(([label, value]) => {
      const card = document.createElement('div');
      card.append(Object.assign(document.createElement('span'), { textContent: label }), Object.assign(document.createElement('b'), { textContent: value }));
      plan.append(card);
    });
  }
  function fact(name, value) {
    const row = document.createElement('div');
    row.append(Object.assign(document.createElement('dt'), { textContent: name }), Object.assign(document.createElement('dd'), { textContent: value }));
    facts.append(row);
  }
  if (screenshot) {
    bias.textContent = imageMarks.length ? phrase('Image structure', 'Görsel yapısı') : phrase('No readable candle pattern', 'Okunabilir mum deseni yok');
    reason.textContent = imageMarks.length ? phrase('The spider traced candle shapes and mapped the visible price band.', 'Örümcek mum izlerini takip edip grafikteki fiyat bandını belirledi.') :
      phrase('Select just the chart area or try a clear image with contrasting candles.', 'Yalnızca grafik alanını seç veya mumları belirgin bir görsel dene.');
    fact(phrase('Input', 'Girdi'), phrase('Local screenshot', 'Yerel ekran görüntüsü'));
    fact(phrase('Candle-like traces', 'Muma benzeyen izler'), String(imageEvidence.length));
    return;
  }
  bias.textContent = info?.setup ? (info.direction > 0 ? phrase('Bullish scenario', 'Yükseliş senaryosu') : phrase('Bearish scenario', 'Düşüş senaryosu')) : phrase('Wait for a clear setup', 'Net bir kurulum bekle');
  reason.textContent = scenarioReason(info);
  if (!bars.length) return;
  const data = revealed();
  fact(phrase('Source', 'Kaynak'), source === 'CSV' ? timeSource(chartBroker) + ' · ' + phrase('user selected', 'kullanıcı seçimi') : source + ' · OHLC');
  if (source !== 'CSV' || chartBroker) {
    fact(phrase('Interval', 'Zaman dilimi'), loadedInterval + 'm');
  }
  if (source !== 'CSV') {
    const age = Date.now() / 1000 - data.at(-1)[0] - Number(loadedInterval) * 60;
    if (replayEnd === null && age > Math.max(20 * 60, Number(loadedInterval) * 60 * 2)) {
      fact(phrase('Freshness', 'Güncellik'), phrase('Older feed · check market hours', 'Eski veri · piyasa saatlerini kontrol et'));
    }
  }
  fact(replayEnd === null ? phrase('Last candle opened', 'Son mumun açılışı') : phrase('Replay candle opened', 'Tekrar mumunun açılışı'), timeLabel(data.at(-1)[0]));
  if (info) {
    fact(phrase('Lookback', 'İncelenen mum'), String(info.count));
    const anchor = timeLabel(data.at(-1)[0]);
    fact(phrase('Rule version · anchor candle', 'Kural sürümü · dayanak mum'), scenarioRuleVersion + ' · ' + anchor);
    fact(phrase('Scenario basis', 'Senaryonun dayanağı'), info.rangeReady !== undefined ?
      phrase('Sideways band across up to 24 closed candles; trigger beyond the band', 'En çok 24 kapanmış mumun yatay bandı; tetik bandın dışında') :
      info.mode === 'pullback' ? phrase('High/low shift plus a retest within the last 24 closed candles', 'En çok 24 kapanmış mumda tepe/dip değişimi ve banda geri çekilme') :
      phrase('High/low shift and a directional trigger near the band edge', 'Tepe/dip değişimi ve bant kenarına yakın yönlü tetik'));
    fact(phrase('Price range · low / midpoint / high', 'Fiyat bandı · alt / orta / üst'),
      [info.low, (info.high + info.low) / 2, info.high].map((price) => priceText(price)).join(' / '));
    fact(phrase('High shift', 'Tepe farkı'), format(info.highShift));
    fact(phrase('Low shift', 'Dip farkı'), format(info.lowShift));
    fact(phrase('Average true range', 'Ortalama gerçek aralık'), format(info.atr));
    const lastBreak = info.lastBreak;
    fact(phrase('Latest confirmed break', 'Son teyitli kırılım'), lastBreak ? lastBreak.kind + ' ' + (lastBreak.side > 0 ? '↑ ' : '↓ ') + format(lastBreak.price) : '—');
    if (source !== 'CSV') {
      const higher = info.higher;
      const higherLabel = higher?.direction > 0 ? phrase('upward', 'yukarı') : higher?.direction < 0 ? phrase('downward', 'aşağı') :
        higher ? phrase('mixed', 'karışık') : phrase('insufficient closed candles', 'yeterli kapanmış mum yok');
      const conflict = higher?.direction && info.direction && higher.direction !== info.direction;
      fact(phrase('Higher timeframe', 'Üst zaman dilimi'), info.higherInterval + 'm · ' + higherLabel + (conflict ? phrase(' · conflicts with setup', ' · senaryoyla çelişiyor') : ''));
      const comparison = info.comparison;
      const summary = comparison ? [
        comparison.high ? phrase('high diverges', 'tepeler ayrışıyor') : '',
        comparison.low ? phrase('low diverges', 'dipler ayrışıyor') : '',
      ].filter(Boolean).join(' / ') || phrase('no range divergence', 'aralık ayrışması yok') :
        comparisonState === 'loading' ? phrase('loading', 'yükleniyor') : phrase('insufficient matching candles', 'yeterli eşleşen mum yok');
      fact('SMT · ' + peerSymbol()[0], summary + (comparison ? ' · ' + comparison.count : ''));
    }
  }
}

const reviewParts = [
  ['review-spread', 'Spread', 'Spread'],
  ['review-fee', 'Fees', 'Komisyon'],
  ['review-slippage', 'Slippage', 'Kayma'],
];

function historicalSettings() {
  const legacy = byId('review-cost')?.value;
  const costs = reviewCosts(legacy, ...reviewParts.map(([id]) => byId(id)?.value));
  return { ...costs, horizon: resolveReviewHorizon(byId('review-horizon')?.value) };
}

function reviewInputs(onChange) {
  const legacy = byId('review-cost');
  const bridge = document.createElement('fieldset');
  const heading = document.createElement('legend');
  bridge.id = 'review-assumptions';
  bridge.className = 'review-assumptions';
  heading.id = 'review-assumptions-label';
  bridge.append(heading);
  const fields = document.createElement('div');
  fields.className = 'review-assumption-fields';
  for (const [id] of reviewParts) {
    const label = document.createElement('label');
    const caption = document.createElement('span');
    caption.id = id + '-label';
    const input = document.createElement('input');
    Object.assign(input, { id, type: 'number', min: 0, max: 1000, step: 'any', inputMode: 'decimal', placeholder: '0' });
    label.append(caption, input);
    fields.append(label);
    input.addEventListener('input', onChange);
  }
  const label = document.createElement('label');
  const caption = document.createElement('span');
  caption.id = 'review-horizon-label';
  const select = document.createElement('select');
  select.id = 'review-horizon';
  for (const n of reviewHorizons) select.append(Object.assign(document.createElement('option'), { value: String(n), textContent: String(n) }));
  select.value = String(reviewHorizon);
  select.addEventListener('change', onChange);
  label.append(caption, select);
  fields.append(label);
  bridge.append(fields, Object.assign(document.createElement('p'), { id: 'review-assumptions-note' }));
  const legacyField = legacy.closest('label') || legacy;
  const advanced = document.createElement('details');
  advanced.className = 'focus-disclosure';
  const title = Object.assign(document.createElement('summary'), { id: 'review-details-title' });
  legacyField.before(advanced);
  advanced.append(title, legacyField, bridge);
}

function reviewCostSummary(cost) {
  const value = amount => format(amount) + ' bp';
  return cost.split ?
    [value(cost.total) + phrase(' round trip', ' toplam gidiş-dönüş'), 'spread ' + value(cost.spread),
      phrase('fees ', 'komisyon ') + value(cost.fee), phrase('slippage ', 'kayma ') + value(cost.slippage)].join(' · ') :
    value(cost.total) + phrase(' round trip, all-in field', ' toplam gidiş-dönüş, tek maliyet alanı');
}

function renderReviewControls() {
  const label = byId('review-assumptions-label');
  if (!label) return;
  label.textContent = phrase('Simulation assumptions', 'Simülasyon varsayımları');
  byId('review-details-title').textContent = phrase('Cost and test settings', 'Maliyet ve test ayarları');
  for (const [id, english, turkish] of reviewParts) byId(id + '-label').textContent = phrase(english, turkish) + ' (bp)';
  byId('review-horizon-label').textContent = phrase('Outcome window (candles)', 'Sonuç penceresi (mum)');
  byId('review-assumptions-note').textContent = phrase(
    'Basis points are round-trip. Filling any breakdown field replaces the single all-in cost above. Blank settings use that field (default: zero).',
    'Baz puanlar gidiş-dönüş içindir. Ayrı kalemlerden biri girilirse üstteki tek maliyet alanının yerine toplamları kullanılır. Alanlar boşsa tek maliyet geçerlidir (varsayılan: sıfır).');
}

function renderReview(info, data) {
  const target = byId('validation-counts');
  const bar = byId('validation-bar');
  const summary = byId('validation-summary');
  const net = byId('review-net');
  target.replaceChildren();
  bar.replaceChildren();
  net.textContent = '';
  if (!info?.direction) {
    summary.textContent = phrase('Waiting for a directional structure', 'Yönlü yapı bekleniyor');
    return;
  }
  const costs = historicalSettings();
  const { counts, total, resolved, meanNet } = reviewScenarios(data, info.direction, info.mode, costs.total, Number(loadedInterval) * 60, costs);
  const labels = [
    ['target', 'Target', 'Hedef', '#73daba'], ['stop', 'Invalidated', 'Geçersiz', '#fa8aa5'],
    ['open', 'Unresolved', 'Sonuçlanmadı', '#a8a7e7'], ['untriggered', 'No trigger', 'Tetiklenmedi', '#64748b'],
    ['ambiguous', 'Ambiguous', 'Belirsiz', '#ffd49d'],
  ];
  const side = info.direction > 0 ? phrase('Bullish', 'Yükseliş') : phrase('Bearish', 'Düşüş');
  summary.textContent = setupName(info.mode) + ' · ' + side + ' · ' + total + phrase(' historical cases', ' geçmiş örnek') +
    ' · ' + costs.horizon + phrase(' candle window', ' mumluk pencere') + (total < 20 ? phrase(' · small sample', ' · küçük örneklem') : '');
  net.textContent = meanNet === null ? phrase('No resolved examples for a net result.', 'Net sonuç için tamamlanmış örnek yok.') :
    phrase('Estimated net average: ', 'Tahmini net ortalama: ') + format(meanNet) + 'R · ' + resolved + phrase(' resolved', ' tamamlanan örnek');
  labels.forEach(([key, english, turkish, color]) => {
    const count = counts[key];
    const group = document.createElement('div');
    const value = total >= 20 ? count + ' · ' + Math.round(count / total * 100) + '%' : String(count);
    group.append(Object.assign(document.createElement('dt'), { textContent: phrase(english, turkish) }), Object.assign(document.createElement('dd'), { textContent: value }));
    target.append(group);
    if (!count) return;
    const segment = document.createElement('span');
    segment.style.flexGrow = count;
    segment.style.background = color;
    bar.append(segment);
  });
}

let researchControls = null;
let researchSaved = null;
let researchBusy = false;
let researchError = false;

function researchElement(tag, text = '') {
  return Object.assign(document.createElement(tag), { textContent: text });
}

function prepareResearch(data) {
  const archive = archives.get(archiveKey());
  const control = byId('benchmark-archive');
  control.disabled = !archive?.series?.length;
  const useArchive = !control.disabled && control.checked;
  const viewable = view === 'bars';
  const cutoff = replayEnd === null ? null : data.at(-1)?.[0] ?? null;
  const dataset = !viewable || (replayEnd !== null && cutoff === null) ? [] :
    useArchive ? archive.series : state === 'ready' ? bars : [];
  const size = researchSampleRange(dataset, cutoff);
  const costs = historicalSettings();
  const interval = useArchive ? byId('lens').value : loadedInterval || byId('lens').value;
  const broker = useArchive ? archiveBroker() : source === 'CSV' ? chartBroker : '';
  const provider = useArchive ? 'CSV archive' : source || 'OHLC';
  const symbol = currentSymbol()[0];
  const mode = setupMode();
  const ceiling = researchSampleCeiling(size.candles, costs.horizon);
  const key = JSON.stringify([symbol, provider, broker, interval, mode, cutoff, costs, size.start, size.end, size.dates]);
  return { size, dataset, key, ceiling, valid: viewable && Number(interval) > 0 && ceiling.earlier.maxCases + ceiling.later.maxCases > 0,
    settings: { symbol, source: provider, broker, interval, mode, horizon: costs.horizon, cost: costs, cap: maxResearchCandles, cutoff } };
}

function mountResearchControls(target) {
  if (researchControls) return researchControls;
  const block = document.createElement('section');
  block.className = 'review-assumptions research-controls';
  const preview = researchElement('p');
  preview.setAttribute('role', 'status');
  const load = researchElement('button');
  const save = researchElement('button');
  load.type = save.type = 'button';
  const actions = document.createElement('div');
  actions.className = 'paper-replay-actions';
  actions.append(load, save);
  block.append(preview, actions);
  target.before(block);
  load.addEventListener('click', runResearchFromChart);
  save.addEventListener('click', exportResearchReport);
  researchControls = { preview, load, save };
  return researchControls;
}

async function runResearchFromChart() {
  if (researchBusy) return;
  const job = prepareResearch(revealed());
  if (!job.valid) return;
  researchBusy = true;
  researchError = false;
  renderBenchmark(revealed());
  try {
    // Copy the selected candles/settings once. Price refreshes and control edits
    // cannot change the running report or a previously calculated result.
    const candles = Object.freeze(job.dataset.slice(job.size.start, job.size.end).map(bar => Object.freeze(bar.slice())));
    const createdAt = new Date().toISOString();
    const fingerprint = await fingerprintCandles(candles);
    const report = buildResearchReport(candles, { ...job.settings, fingerprint, createdAt });
    researchSaved = { key: job.key, dataset: job.dataset, report, candles };
  } catch {
    researchError = true;
  } finally {
    researchBusy = false;
    renderBenchmark(revealed());
  }
}

function exportResearchReport() {
  const report = researchSaved?.report;
  if (!report) return;
  const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const instrument = report.source.symbol.replace(/[^a-zA-Z0-9-]/g, '-').slice(0, 40);
  Object.assign(link, { href: url, download: 'adam-test-' + instrument + '-' + report.createdAt.replace(/[:.]/g, '-') + '.json' });
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function renderResearchReport(target, report) {
  const asR = n => n === null ? '—' : format(n) + 'R';
  const text = researchElement;
  const dates = stamps => stamps.length ? stamps.map(dateOnly).join(' → ') + ' UTC' : '—';
  const stability = periodStability(report.periods.laterSegments);
  if (stability.kind !== 'none') {
    const labels = {
      small: ['Too few resolved setups for a stable comparison.', 'Tutarlılığı değerlendirmek için sonuçlanan örnek sayısı az.'],
      positive: ['Net means were positive in all later segments.', 'Sonraki bölümlerin tümünde net ortalama pozitif.'],
      negative: ['Net means were negative in all later segments.', 'Sonraki bölümlerin tümünde net ortalama negatif.'],
      mixed: ['Net means varied across later segments.', 'Net ortalama sonraki bölümlerde farklılaştı.'],
      flat: ['Net means were zero across the later segments.', 'Sonraki bölümlerin net ortalaması sıfır.'],
    };
    const overview = text('section');
    overview.className = 'panel review-period research-stability';
    overview.append(text('strong', phrase('Consistency by period', 'Dönemlere göre tutarlılık')),
      text('p', phrase(...labels[stability.kind])),
      text('p', stability.values.map((v,i) => (i+1) + ': ' + asR(v) + ' · n=' + stability.resolved[i]).join(' / ')),
      text('p', phrase('Later-period sections, minimum 20 resolved setups per section. Historical evidence, not a forecast.',
        'Sonraki dönemin bölümleri, bölüm başına en az 20 sonuçlanan örnek. Bu bir geçmiş ölçümüdür, tahmin değildir.')));
    target.append(overview);
  }
  const instantSummary = text('details');
  instantSummary.className = 'panel review-period research-local-summary';
  instantSummary.open = true;
  instantSummary.append(text('summary', phrase('Show report summary', 'Rapor özetini gör')),
    text('pre', formatAdamReport(report, language ? 'tr-TR' : 'en-GB')));
  target.prepend(instantSummary);
  const groups = [
    [report.periods.earlier, phrase('Earlier period · 70%', 'Önceki dönem · %70')],
    [report.periods.later, phrase('Later holdout · 30%', 'Sonraki bağımsız test · %30')],
  ];
  const periodDetails = text('details');
  periodDetails.className = 'panel research-method';
  periodDetails.append(text('summary', phrase('Period breakdown','Dönem ayrıntıları')));
  for (const [period, label] of groups) {
    const card = document.createElement('article');
    card.className = 'panel review-period';
    const counts = period.counts;
    card.append(text('strong', label),
      text('p', dates(period.dates) + ' · ' + period.candles + phrase(' closed candles', ' kapanmış mum')),
      text('p', period.total + phrase(' setups · ', ' kurulum · ') + period.triggered + phrase(' triggered including uncertain entries · ', ' tetiklenen (belirsiz giriş dâhil) · ') +
        period.resolved + phrase(' resolved · ', ' sonuçlanan · ') + period.unresolvable + phrase(' unresolvable', ' sonucu belirlenemeyen')),
      text('p', [counts.target + phrase(' target', ' hedef'), counts.stop + ' stop', counts.open + phrase(' open', ' açık'),
        counts.ambiguous + phrase(' ambiguous', ' belirsiz'), counts.gap + phrase(' with missing candles', ' eksik mumlu'),
        counts.untriggered + phrase(' untriggered', ' tetiklenmedi')].join(' · ')),
      text('p', phrase('Net mean (resolved only): ', 'Net ortalama (yalnız sonuçlananlar): ') + asR(period.meanNet) + ' · ' +
        phrase('Drawdown: ', 'En büyük düşüş: ') + asR(period.maxDrawdown) + ' · ' +
        phrase('Consecutive net losses: ', 'Arka arkaya net kayıp: ') + (period.maxLossStreak ?? '—')),
      text('p', phrase('Long-only control, same windows: ', 'Yalnız alış kontrolü, aynı zaman pencereleri: ') + asR(period.baseline.meanNet) + ' · n=' + period.baseline.windows),
      text('p', phrase('Only windows with both results (rule / control): ', 'Yalnız iki sonucu da olan pencereler (kural / kontrol): ') +
        asR(period.paired.meanRule) + ' / ' + asR(period.paired.meanBaseline) + ' · n=' + period.paired.windows));
    if (period.resolved < 20) card.append(text('p', phrase('Small sample; no robust comparison.', 'Örneklem küçük; güvenilir kıyas için yetersiz.')));
    periodDetails.append(card);
  }
  target.append(periodDetails);
  const methods = document.createElement('details');
  methods.className = 'panel review-period research-method';
  methods.append(text('summary', phrase('How to read the control and assumptions', 'Kontrolü ve varsayımları nasıl okumalı?')),
    text('p', phrase('The control takes a hypothetical long at the next bar open and exits at the last close of the scheduled window. It uses the same eligible time windows, initial risk dimension and round-trip basis points, but not the rule’s entry, exit or holding time.',
      'Kontrol, sonraki mumun açılışında varsayımsal alış yapar ve planlanan pencerenin son kapanışında çıkar. Aynı zaman pencereleri, başlangıç risk birimi ve gidiş-dönüş baz puanları kullanılır; kuralın giriş, çıkış veya pozisyonda kalma süresi kopyalanmaz.')),
    text('p', phrase('Missing candles, ambiguous fills and unresolved windows do not receive a fabricated return. Paired results omit unknown rule outcomes. Missing or unknown outcomes interrupt the observable loss streak.',
      'Eksik mumlu, belirsiz veya açık kalan örneklere getiri uydurulmaz. İkili karşılaştırmada kuralın bilinmeyen sonuçları yoktur. Belirsiz sonuçlar gözlemlenebilen kayıp serisini keser.')),
    text('p', phrase('R is a unit of the setup’s initial stop distance, not an account return. Historical outcomes are not a forecast.',
      'R, kurulumun ilk stop uzaklığıdır; hesap getirisi değildir. Geçmiş sonuçlar tahmin değildir.')));
  mountResearchCases(target,{report,candles:researchSaved?.candles,phrase,timeLabel,format});
  target.append(methods);

  const later = report.periods.later;
  const diagnostics = document.createElement('details');
  diagnostics.className = 'panel review-period research-method';
  const names = {
    up: ['Trending up', 'Yükseliş yönlü'], down: ['Trending down', 'Düşüş yönlü'], range: ['Range', 'Yatay'],
    low: ['Low relative volatility', 'Düşük göreli oynaklık'], normal: ['Normal relative volatility', 'Normal göreli oynaklık'],
    high: ['High relative volatility', 'Yüksek göreli oynaklık'],
  };
  const stress = { spread: ['Spread', 'Spread'], fee: ['Fees', 'Komisyon'], slippage: ['Slippage', 'Kayma'], combined: ['Combined', 'Birleşik'] };
  diagnostics.append(text('summary', phrase('Later period: regime, cost stress and consistency', 'Sonraki dönem: piyasa koşulu, maliyet stresi ve tutarlılık')),
    text('p', phrase('Regime uses only the 24 previous closed candles. Direction measures price efficiency; volatility compares recent ranges with that same lookback.',
      'Piyasa koşulu yalnızca önceki 24 kapanmış mumdan hesaplanır. Yön hareketin tutarlılığına, oynaklık son aralıkların aynı geçmişe oranına bakar.')));
  for (const group of [later.regime.trend, later.regime.volatility]) {
    for (const [name, row] of Object.entries(group)) {
      diagnostics.append(text('p', phrase(...names[name]) + ' · n=' + row.resolved + ' · ' +
        phrase('net ', 'net ') + asR(row.meanNet) + ' · ' + phrase('unresolvable ', 'belirsiz/açık/eksik ') + row.unresolvable));
    }
  }
  for (const row of later.stress) {
    diagnostics.append(text('p', phrase(...stress[row.id]) + ' +' + (row.spread + row.fee + row.slippage) + ' bp · ' +
      phrase('total cost ', 'toplam maliyet ') + row.totalCostBps + ' bp · ' + phrase('rule net ', 'kural net ') + asR(row.meanNet) +
      ' · ' + phrase('control net ', 'kontrol net ') + asR(row.baseline.meanNet) + ' · ' +
      phrase('drawdown ', 'düşüş ') + asR(row.maxDrawdown)));
  }
  report.periods.laterSegments.forEach((row, i) => diagnostics.append(text('p', (i + 1) + '. ' + dates(row.dates) + ' · n=' + row.resolved + ' · ' +
    phrase('net ', 'net ') + asR(row.meanNet) + ' · ' + phrase('drawdown ', 'düşüş ') + asR(row.maxDrawdown))));
  target.append(diagnostics);
}

function renderBenchmark(data) {
  renderReviewControls();
  if (!byId('validation').open) return;
  const target = byId('benchmark-periods');
  const status = byId('benchmark-status');
  const fields = mountResearchControls(target);
  const input = prepareResearch(data);
  const ceiling = input.ceiling;
  const wanted = Math.ceil((24 + 20 * ceiling.horizon) * 10 / 3);
  const sourceLabel = input.settings.source === 'CSV archive' ? phrase('Local CSV archive', 'Yerel CSV arşivi') : input.settings.source;
  fields.load.textContent = researchBusy ? phrase('Running…', 'Hesaplanıyor…') : phrase('Run historical test', 'Geçmiş testi çalıştır');
  fields.save.textContent = phrase('Export frozen report (JSON)', 'Sabit raporu indir (JSON)');
  fields.load.disabled = researchBusy || !input.valid;
  fields.save.disabled = !researchSaved;
  fields.preview.textContent = !input.size.candles ? phrase('Load closed candles or select a local CSV archive.', 'Kapanmış mumları yükle veya yerel CSV arşivini seç.') :
    [input.settings.symbol, input.settings.broker || sourceLabel, input.settings.interval + phrase(' min', ' dk'), input.size.candles + phrase(' closed candles', ' kapanmış mum')].join(' · ') +
    '. ' + phrase('Before filtering, at most ', 'Filtrelerden önce en fazla ') + ceiling.earlier.maxCases + ' / ' + ceiling.later.maxCases +
    phrase(' complete outcome windows fit in earlier / later data.', ' sonuç penceresi önceki / sonraki döneme sığar.') +
    (ceiling.later.maxCases < 20 ? ' ' + phrase('Try a longer same-source CSV archive; roughly ', 'Aynı kaynaktan daha uzun bir CSV arşivi dene; yaklaşık ') +
      wanted + phrase(' candles are needed even to fit 20 later windows. Actual resolved cases may be fewer.', ' mum, sonraki döneme 20 pencere sığdırmak için bile gerekir. Çözülebilen örnek daha az olabilir.') : '') +
    (input.size.available > input.size.candles ? ' ' + phrase('Only the latest ', 'Yalnızca en son ') + maxResearchCandles + phrase(' candles are included.', ' mum dahil edilir.') : '');
  const report = researchSaved?.report;
  const stale = report && (researchSaved.key !== input.key || researchSaved.dataset !== input.dataset);
  status.textContent = [researchError ? phrase('Could not calculate this sample.', 'Bu örneklem hesaplanamadı.') : '',
    stale ? phrase('Inputs have changed; the result below is the previous frozen report.', 'Girdiler değişti; aşağıdaki sonuç önceki sabit rapora ait.') : '',
    !report ? phrase('Settings are frozen when you run the test. No files are uploaded.', 'Testi başlatınca ayarlar sabitlenir. Dosyalar yüklenmez.') :
      [report.source.symbol, report.source.broker || report.source.provider, setupName(report.settings.mode), report.ruleVersion,
        report.settings.horizon + phrase(' candle window', ' mumluk pencere'), reviewCostSummary(report.settings.cost),
        report.createdAt].join(' · ')].filter(Boolean).join(' ');
  const renderedLanguage = String(language) + '|' + (report?.createdAt || '');
  if (target.dataset.researchRendered === renderedLanguage) return;
  target.dataset.researchRendered = renderedLanguage;
  target.replaceChildren();
  if (report) renderResearchReport(target, report);
}

function imageBounds(width, height) {
  return scanViewportBounds(width, height, capture.naturalWidth, capture.naturalHeight, screenshotViewport);
}

function currentScenarioPlot() {
  return safeScenarioPlot(focusArea, imageCandles, effectivePriceScale());
}

function scenarioImagePrice(vertical, plot) {
  return scenarioLevelIsVisible(plot, vertical) ? scalePrice(vertical) : null;
}

function refreshScanViewport() {
  updateScanViewport({
    visible: view === 'image' && !capture.hidden, mode: imageDisplayMode, zoom: screenshotViewport.zoom,
    hasCrop: Boolean(focusArea), busy: uploadState === 'reading' || scanPending,
    axisBusy: axisState === 'reading', selecting: byId('focus').getAttribute('aria-pressed') === 'true',
  }, phrase);
}

function syncCaptureBounds([left, top, width, height]) {
  for (const [property, value] of Object.entries({ left, top, width, height })) {
    const next = value + 'px';
    if (capture.style[property] !== next) capture.style[property] = next;
  }
  const initialized = capture.naturalWidth + ' / ' + capture.naturalHeight;
  if (stage.style.getPropertyValue('--scan-ratio') !== initialized) stage.style.setProperty('--scan-ratio', initialized);
  stage.classList.toggle('scan-zoomed', screenshotViewport.zoom > 1);
}

function changeScreenshotViewport(command) {
  screenshotViewport = stepScanViewport(screenshotViewport, command, [chart.clientWidth, chart.clientHeight],
    [capture.naturalWidth, capture.naturalHeight]);
  refreshScanViewport();
  draw();
}

function chooseScreenshotLayer(mode) {
  if (!scanModes.includes(mode)) return;
  imageDisplayMode = mode;
  keyboardImagePoint = null;
  inspectingImage = mode === 'detected';
  if (inspectingImage) {
    evidenceVisible = true;
    byId('evidence').setAttribute('aria-pressed', 'true');
  }
  resetTrace();
  if (view === 'image') showPhase(imageMarks.length ? 'ready' : 'unclear', 1);
  renderScreenshotReview();
  renderImageScenarios();
  draw();
}

function effectivePriceScale() {
  const upper = byId('upper-price').valueAsNumber;
  const lower = byId('lower-price').valueAsNumber;
  if (priceAnchors.length === 2 && upper > lower) {
    const [top, bottom] = priceAnchors;
    return { upper, lower, top, bottom };
  }
  return automaticAxis;
}

function scalePrice(vertical) {
  const scale = effectivePriceScale();
  if (!scale) return null;
  const { upper, lower, top, bottom } = scale;
  if (vertical < top || vertical > bottom) return null;
  return upper - (upper - lower) * ((vertical - top) / (bottom - top));
}

function scaledLabel(label, vertical) {
  const price = scalePrice(vertical);
  return price === null ? label : label + ' · ' + format(price);
}

function appendImageLevel(list, index, text) {
  const row = document.createElement('div');
  row.append(Object.assign(document.createElement('dt'), { textContent: imageLevelNames[index][language] }),
    Object.assign(document.createElement('dd'), { textContent: text }));
  list.append(row);
}

function renderMarketBrief(info) {
  const panel = byId('market-brief');
  panel.hidden = view !== 'bars' || state !== 'ready' || !bars.length;
  if (panel.hidden) return;
  const hasSetup = chartOffset === 0 && Boolean(info?.setup) && !tracked;
  const direction = info?.direction > 0 ? 'up' : 'down';
  panel.dataset.state = hasSetup ? direction : 'waiting';
  const status = chartOffset ? phrase('Historical view', 'Geçmiş görünüm') :
    tracked ? phrase('Watching saved scenario', 'Kayıtlı senaryo izleniyor') :
    hasSetup ? direction === 'up' ? phrase('Upside trigger pending', 'Yükseliş tetiği bekleniyor') :
      phrase('Downside trigger pending', 'Düşüş tetiği bekleniyor') : phrase('Wait', 'Bekle');
  byId('market-brief-title').textContent = status;
  byId('market-brief-model').textContent = [replayEnd !== null ? phrase('Replay', 'Mum tekrarı') : '', setupName(setupMode())].filter(Boolean).join(' · ');
  byId('market-brief-reason').textContent = chartOffset ?
    phrase('Return to the latest visible candle to see its scenario.', 'Senaryoyu görmek için son görünen muma dön.') :
    tracked ? phrase('Open analysis to see the tracked entry, invalidation and target.', 'İzlenen giriş, geçersizlik ve hedef için analizi aç.') :
    scenarioReason(info);
  byId('market-brief-levels').hidden = !hasSetup;
  if (!hasSetup) return;
  byId('market-brief-trigger-label').textContent = info.mode === 'pullback' ? phrase('Retest', 'Geri çekilme') : phrase('Trigger', 'Tetik');
  byId('market-brief-trigger').textContent = priceText(info.entry);
  byId('market-brief-stop').textContent = priceText(info.stop);
  byId('market-brief-target').textContent = priceText(info.target);
}

function renderImageNextStep() {
  const button = byId('image-next-step');
  const scale = effectivePriceScale();
  const searching = axisState === 'reading';
  byId('image-scale-summary').textContent = searching ? phrase('Reading scale', 'Ölçek okunuyor') :
    scale ? priceAnchors.length === 2 && scale !== automaticAxis ? phrase('Manual scale', 'Elle ayarlanan ölçek') :
      automaticAxis.count + phrase(' scale labels', ' fiyat etiketi') : phrase('Scale unclear', 'Ölçek belirsiz');
  button.dataset.action = !imageScenarios ? 'crop' : !scale && !searching ? 'calibrate' : 'review';
  const selecting = byId('focus').getAttribute('aria-pressed') === 'true';
  button.textContent = button.dataset.action === 'crop' ? selecting ? phrase('Cancel area selection', 'Alan seçimini iptal et') : phrase('Select chart area', 'Grafik alanını seç') :
    button.dataset.action === 'calibrate' ? phrase('Set price scale', 'Fiyat ölçeğini ayarla') :
      phrase('View scenarios', 'Senaryoları gör');
  button.disabled = searching && button.dataset.action !== 'crop';
  button.setAttribute('aria-controls', button.dataset.action === 'review' ? 'chart-drawer' : 'stage');
  if (button.dataset.action === 'review') button.setAttribute('aria-haspopup', 'dialog');
  else button.removeAttribute('aria-haspopup');
}

function renderImageScenarios() {
  renderScreenshotReview();
  const panel = byId('image-scenarios');
  panel.hidden = view !== 'image';
  if (panel.hidden) return;
  const summary = byId('image-quick-reading');
  const levelsQuick = byId('image-quick-levels');
  const plot = currentScenarioPlot();
  levelsQuick.replaceChildren();
  if (axisState === 'reading') {
    summary.textContent = phrase('Checking price scale…', 'Fiyat ölçeği kontrol ediliyor…');
  } else if (!imageScenarios) {
    summary.textContent = phrase('Candle structure unclear. Select just the candle area to rescan.',
      'Mum yapısı belirsiz. Yeniden taramak için yalnızca mumların olduğu alanı seç.');
  } else if (imageSide === 'wait') {
    summary.textContent = phrase('Wait for a close outside the marked band.', 'İşaretli bandın dışında mum kapanışı bekle.');
  } else {
    summary.textContent = imageSide === 'up' ?
      phrase('Upside scenario after a close above the band.', 'Bant üstü kapanışta yükseliş senaryosu.') :
      phrase('Downside scenario after a close below the band.', 'Bant altı kapanışta düşüş senaryosu.');
    const scenario = imageScenarios[imageSide];
    scenario.forEach((vertical, index) => {
      const price = scenarioImagePrice(vertical, plot);
      if (price === null) return;
      appendImageLevel(levelsQuick, index, '≈ ' + format(price));
    });
    if (scenario.some(vertical => !scenarioLevelIsVisible(plot, vertical))) {
      summary.textContent += phrase(' Levels outside the chart or its price scale are hidden.',
        ' Grafik veya fiyat ölçeği dışındaki seviyeler gizlendi.');
    } else if (!levelsQuick.childElementCount) {
      summary.textContent += phrase(' Set the price scale to see approximate prices.',
        ' Yaklaşık fiyatları görmek için fiyat ölçeğini ayarla.');
    }
  }
  const projected = imageScenarios?.[imageSide]?.[2];
  const planetPrice = scenarioImagePrice(projected, plot);
  byId('scan-orbit-target').textContent = planetPrice === null ? phrase('Scan complete', 'Tarama tamamlandı') :
    phrase('Target 1', 'Hedef 1') + ' ≈ ' + format(planetPrice);
  const controls = byId('image-scenario-controls');
  const evidence = byId('image-evidence-summary');
  const note = byId('image-scenario-note');
  const levels = byId('image-scenario-levels');
  const structure = byId('image-structure-reading');
  const quality = byId('image-quality');
  quality.textContent = imageStructure?.hasWickCoverage ? phrase('Candle geometry looks consistent', 'Mum geometrisi tutarlı') : imageStructure ? phrase('Bodies found · wicks limited', 'Gövdeler okundu · fitiller sınırlı') :
    phrase('Limited candle evidence', 'Mum izleri yetersiz');
  renderImageNextStep();
  structure.textContent = imageStructure ?
    imageStructure.bodies + phrase(' bodies · ', ' gövde · ') + imageStructure.wicks + phrase(' wicks · rightmost candle excluded from structure',
      ' fitil · sağdaki son mum yapı hesabına dahil edilmedi') : '';
  controls.hidden = !imageScenarios;
  levels.replaceChildren();
  if (!imageScenarios) {
    evidence.textContent = imageEvidence.length + phrase(' candle traces', ' mum izi');
    note.textContent = phrase('Wait for clearer evidence. Crop to the candle area with Select area, and keep the price axis visible in the original image.',
      'Daha net veri bekle. Alan seç ile mum bölgesine odaklan. Asıl görselde fiyat ekseni görünür kalsın.');
    return;
  }
  const { strongEvidence, count } = imageScenarios;
  const bias = byId('image-palette').value !== 'mono' && imageScenarios.bias === imageStructure.bias ? imageStructure.bias : 'wait';
  const reading = bias === 'up' ? phrase('Leaning up', 'Yukarı yön ağır basıyor') :
    bias === 'down' ? phrase('Leaning down', 'Aşağı yön ağır basıyor') : phrase('Direction unclear', 'Yön belirsiz');
  evidence.textContent = reading + ' · ' + count + phrase(' traces · ', ' iz · ') +
    (strongEvidence && imageStructure.hasWickCoverage ? phrase('clearer scan', 'daha net tarama') : phrase('limited scan', 'sınırlı tarama'));
  controls.querySelectorAll('button').forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.imageSide === imageSide)));
  if (imageSide === 'wait') {
    note.textContent = phrase('Wait for a confirmed candle close outside the marked band. Change direction above to preview the levels.',
      'Mumun işaretli bandın dışında kapanmasını bekle. Seviyeleri görmek için yukarıdan yönü seç.');
    return;
  }
  const scenario = imageScenarios[imageSide];
  const condition = imageSide === 'up' ? phrase('If a candle closes above the band', 'Mum bandın üstünde kapanırsa') :
    phrase('If a candle closes below the band', 'Mum bandın altında kapanırsa');
  const calibrated = Boolean(effectivePriceScale());
  note.textContent = condition + ' · ' + (calibrated ? phrase('estimated prices', 'yaklaşık fiyatlar') :
    phrase('set the price scale to see prices', 'fiyatları görmek için ölçeği ayarla'));
  scenario.forEach((vertical, index) => {
    const visible = scenarioLevelIsVisible(plot, vertical);
    const price = scenarioImagePrice(vertical, plot);
    const value = !visible ? phrase('Outside chart or scale · not drawn', 'Grafik veya ölçek dışında · çizilmedi') :
      price !== null ? '≈ ' + format(price) : phrase('Visual only · no price', 'Yalnızca görsel işaret · fiyat yok');
    appendImageLevel(levels, index, value);
  });
}

function calibrationStatus(updateScenarios = true) {
  const active = byId('calibrate').getAttribute('aria-pressed') === 'true';
  const status = byId('calibration-status');
  if (priceAnchors.length === 2 && byId('upper-price').valueAsNumber > byId('lower-price').valueAsNumber) {
    status.textContent = phrase('Linear scale applied between the anchors', 'İki işaret arasına doğrusal fiyat ölçeği uygulandı');
  } else if (active) {
    status.textContent = priceAnchors.length ? phrase('Click the lower price tick', 'Alt fiyat çizgisine tıkla') :
      phrase('Click the upper price tick first', 'Önce üst fiyat çizgisine tıkla');
  } else {
    status.textContent = phrase('Enter both prices, with the upper price greater than the lower.', 'İki fiyatı gir. Üst fiyat alt fiyattan yüksek olmalı.');
  }
  if (updateScenarios) renderImageScenarios();
}

function resetCalibration() {
  clearImageMatch();
  priceAnchors = [];
  byId('calibrate').setAttribute('aria-pressed', 'false');
  byId('price-calibration').hidden = true;
  byId('upper-price').value = '';
  byId('lower-price').value = '';
}

function imageMatchScope() {
  return imageIdentityScope(screenshotMarket, byId('image-match-symbol').value, byId('image-match-interval').value);
}

function drawImageMatch() {
  const review = byId('image-match-review');
  if (review.hidden || !review.open || imageMatch?.state !== 'match') return;
  const { candles, observed, market } = imageMatch;
  const canvas = byId('image-match-chart');
  const { context, width, height } = surface(canvas);
  if (width < 90 || height < 80) return;

  const closes = observed.map(candle => candle[3]);
  const top = Math.max(...candles.map(candle => candle[2]), ...closes);
  const bottom = Math.min(...candles.map(candle => candle[3]), ...closes);
  const y = price => 10 + (top - price) / (top - bottom || 1) * (height - 30);
  const price = value => priceText(value, market);
  const ticks = [top, (top + bottom) / 2, bottom];
  context.font = '11px system-ui';
  const plotEnd = width - 9 - Math.max(...ticks.map(tick => context.measureText(price(tick)).width));
  const step = (plotEnd - 10) / candles.length;
  const x = index => 10 + (index + .5) * step;
  const slider = byId('image-match-position');
  const index = Number(slider.value);
  const [time, , , , close] = candles[index];
  const estimated = closes[index];

  context.fillStyle = '#222e48';
  context.fillRect(x(index) - step * .5, 0, step, height - 17);
  for (const value of ticks) {
    context.fillStyle = '#28354d';
    context.fillRect(10, y(value), plotEnd - 10, 1);
    context.fillStyle = '#bac4e0';
    context.fillText(price(value), plotEnd + 3, y(value) + 4);
  }
  candles.forEach(([, open, high, low, end], offset) => {
    const center = x(offset);
    context.fillStyle = end >= open ? '#7bdbb8' : '#fa91a5';
    context.fillRect(center - .5, y(high), 1, Math.max(1, y(low) - y(high)));
    context.fillRect(center - step * .22, y(Math.max(open, end)), step * .44, Math.max(1, Math.abs(y(end) - y(open))));
  });

  context.strokeStyle = '#d5bdff';
  context.beginPath();
  closes.forEach((value, offset) => offset ? context.lineTo(x(offset), y(value)) : context.moveTo(x(offset), y(value)));
  context.stroke();
  context.fillStyle = '#eedbff';
  context.beginPath();
  context.arc(x(index), y(estimated), 3, 0, Math.PI * 2);
  context.fill();
  context.font = '11px system-ui';
  const stamp = time => axisTime[language].format(time * 1000);
  context.fillText(stamp(candles[0][0]), 10, height - 4);
  const last = stamp(candles.at(-1)[0]);
  context.fillText(last, plotEnd - context.measureText(last).width, height - 4);
  byId('image-match-candle').textContent = timeLabel(time);
  slider.setAttribute('aria-valuetext', timeLabel(time));
  byId('image-match-actual').textContent = price(close);
  byId('image-match-observed').textContent = '≈ ' + price(estimated);
  byId('image-match-delta').textContent = (estimated > close ? '+' : '') + priceText(estimated - close, market, close);
}

function renderImageMatch() {
  renderScreenshotReview();
  updateMatchAudit(importUI, imageMatch, phrase, timeLabel);
  renderQuickReading();
  const button = byId('match-image');
  const status = byId('image-match-status');
  const { symbol, interval } = imageMatchScope();
  const screenshotBroker = byId('broker-image-name').value.trim();
  byId('image-match-context').textContent = (symbol || phrase('Choose a symbol', 'Sembol seç')) + ' · ' + (interval ? interval + phrase('m', ' dk') : phrase('Choose a matching timeframe', 'Eşleşen zaman dilimini seç')) + (screenshotBroker ? ' · ' + screenshotBroker : '');
  const review = byId('image-match-review');
  review.hidden = imageMatch?.state !== 'match';
  if (review.hidden) review.open = false;
  button.disabled = axisState === 'reading' || imageMatch?.state === 'searching';
  if (!imageMatch) {
    status.textContent = '';
    return;
  }
  const messages = {
    searching: phrase('Comparing candles…', 'Mumlar karşılaştırılıyor…'),
    missingSymbol: phrase('Choose the screenshot symbol before matching.', 'Geçmişle karşılaştırmadan önce görselin sembolünü seç.'),
    missingTimeframe: phrase('Choose the screenshot timeframe in Symbol and timeframe before matching.', 'Eşleştirmeden önce Sembol ve zaman dilimi bölümünde görselin aralığını seç.'),
    timeframe: phrase('Supported matching intervals: 1m from a CSV archive, 5m, 1h and 4h.', 'Desteklenen eşleşmeler: CSV arşivinden 1 dk; ayrıca 5 dk, 1 sa ve 4 sa.'),
    monochrome: phrase('Monochrome mode reads candle shapes. To compare OHLC, upload a chart with different colors for rising and falling candles.',
      'Tek renk modu mum şekillerini okur. OHLC eşleştirmesi için yükselen ve düşen mum renkleri farklı bir grafik yükle.'),
    insufficient: phrase('Matching needs 16 consecutive candle bodies and a readable price scale.',
      'Eşleştirme için ardışık 16 mum gövdesi ve okunabilir fiyat ölçeği gerekiyor.'),
    'no-data': phrase('No candle series available for this market and timeframe.',
      'Bu sembol ve zaman dilimi için kullanılabilir mum verisi yok.'),
    none: phrase('No reliable match in the available candles.', 'Kullanılabilir veride güvenilir eşleşme bulunamadı.'),
    ambiguous: phrase('Several dates fit. The screenshot date remains uncertain.',
      'Birden fazla tarih uyuyor. Görselin tarihi belirsiz.'),
  };
  status.textContent = imageMatch.state === 'match' ?
    (imageMatch.provenance === 'same-source' ?
      phrase('Likely match · selected broker archive', 'Olası eşleşme · seçili aracı kurum arşivi') :
      phrase('Similar only · source not confirmed', 'Yalnızca benzer · kaynak doğrulanmadı')) + ' · ' + imageMatch.market + ' · ' + imageMatch.interval +
      phrase('m', ' dk') + ' · ' + timeLabel(imageMatch.start) + ' → ' + timeLabel(imageMatch.end) + ' · ' +
      imageMatch.count + phrase(' candles · ', ' mum · ') +
      (imageMatch.label === 'archive' ? phrase('archive', 'arşiv') : imageMatch.label) :
    (messages[imageMatch.state] ?? '');
  drawImageMatch();
}

function clearImageMatch() {
  imageMatch = null;
  if (view === 'image') renderImageMatch();
}

async function compareImageWithHistory() {
  const { symbol: market, interval } = imageMatchScope();
  if (!market || !interval) {
    imageMatch = { state: !market ? 'missingSymbol' : screenshotMarket?.unsupported ? 'timeframe' : 'missingTimeframe' };
    byId('image-match-scope').open = true;
    renderImageMatch();
    return;
  }
  const data = imageStructure && effectivePriceScale() ? readImageSequence(imageCandles, scalePrice) : [];
  if (byId('image-palette').value === 'mono') {
    imageMatch = { state: 'monochrome' };
    renderImageMatch();
    return;
  }
  if (!data.length) {
    imageMatch = { state: 'insufficient' };
    renderImageMatch();
    return;
  }
  const broker = byId('broker-image-name').value.trim();
  const key = brokerArchiveKey(market, interval, broker);
  const job = { state: 'searching' };
  imageMatch = job;
  renderImageMatch();
  const instrument = instrumentsByName.get(market);
  const selected = market === currentSymbol()[0] && interval === loadedInterval && state === 'ready' && source !== 'CSV';
  const fresh = !isLiveInterval(interval) ? null : selected ? Promise.resolve({ source, series: bars }) : instrument ?
    fetchBars(markets[instrument.group].symbols[instrument.symbol], interval, AbortSignal.any([marketRequest.signal, AbortSignal.timeout(8000)])).catch(() => null) : null;
  const [history, feed] = await Promise.all([
    archives.get(key)?.series ?? loadArchive(key).catch(() => null), fresh,
  ]);
  if (view !== 'image' || imageMatch !== job) return;
  const feeds = [];
  if (history?.length) feeds.push({ label: broker || 'archive', candles: history, sameSource: Boolean(broker) });
  if (broker && market === currentSymbol()[0] && interval === loadedInterval && source === 'CSV' &&
      normalizeBroker(chartBroker) === normalizeBroker(broker) && bars.length) {
    feeds.push({ label: broker, candles: bars, sameSource: true });
  }
  if (feed?.series.length) feeds.push({ label: feed.source, candles: feed.series, sameSource: false });
  imageMatch = { ...matchImageSources(data, feeds, Number(interval) * 60), market, interval, observed: data };
  byId('image-match-position').value = String(data.length - 1);
  renderImageMatch();
}

function renderAxisStatus() {
  byId('read-axis').disabled = axisState === 'reading';
  byId('image-axis-side').disabled = axisState === 'reading';
  renderImageMatch();
  const messages = {
    reading: phrase('Reading price ticks…', 'Fiyat etiketleri okunuyor…'),
    ready: automaticAxis?.count + phrase(' consistent ticks · estimated prices between them',
      ' tutarlı fiyat etiketi · yaklaşık fiyat') + (automaticAxis?.side === 'left' ? phrase(' · left scale', ' · sol eksen') : phrase(' · right scale', ' · sağ eksen')),
    unclear: phrase('Price scale unclear. Keep it visible in the original image or mark two ticks manually.', 'Fiyat ölçeği belirsiz. Orijinal görselde eksen görünsün veya iki fiyat çizgisini elle işaretle.'),
    error: phrase('Axis recognition unavailable. Manual calibration is available.', 'Otomatik eksen okuma kullanılamıyor. Elle ölçek ayarlayabilirsin.'),
  };
  byId('axis-status').textContent = messages[axisState] || '';
  const identification = byId('image-identity');
  identification.hidden = !screenshotMarket;
  if (screenshotMarket) {
    const { instrument, interval, unsupported } = screenshotMarket;
    byId('open-image-market').hidden = !instrument || !interval;
    byId('image-identity-label').textContent = [phrase('Read from image', 'Görselden okundu'), instrument?.name,
      unsupported ? phrase('Unsupported timeframe', 'Desteklenmeyen zaman dilimi') : interval ? interval + phrase('m', ' dk') : ''].filter(Boolean).join(' · ');
  }
  const bodies = imageCandles.filter(Boolean);
  const wicks = bodies.filter(({ upper, lower, bodyTop, bodyBottom }) => upper < bodyTop || lower > bodyBottom).length;
  renderQuickReading();
  byId('screenshot-traces').textContent = imageEvidence.length ?
    bodies.length + phrase(' body traces', ' gövde izi') + ' · ' + wicks + phrase(' wick traces', ' fitil izi') : '';
}

async function readScreenshotAxis() {
  if (view !== 'image' || !capture.naturalWidth || uploadState === 'reading' || axisState === 'reading') return;
  const selected = imageUrl;
  const axisPreference = byId('image-axis-side').value;
  const job = new AbortController();
  imageAxisRequest = job;
  clearImageMatch();
  automaticAxis = null;
  axisReason = null;
  axisState = 'reading';
  renderAxisStatus();
  renderImageScenarios();
  try {
    const { axis, heading, axisReason: reason } = await detectImageAxis(capture, axisPreference, undefined, job.signal);
    if (selected !== imageUrl || view !== 'image' || imageAxisRequest !== job) return;
    automaticAxis = axis;
    axisReason = reason;
    screenshotMarket = readImageIdentity(heading, instruments);
    axisState = axis ? 'ready' : 'unclear';
  } catch {
    if (selected !== imageUrl || view !== 'image' || imageAxisRequest !== job) return;
    axisState = 'error';
  } finally {
    if (imageAxisRequest === job) imageAxisRequest = null;
  }
  renderAxisStatus();
  renderImageScenarios();
  draw();
  renderQuickReading();
  if (quickRequest?.type === 'image' && imageMatchScope().symbol && imageMatchScope().interval && effectivePriceScale())
    void compareImageWithHistory();
}

let analysis = null;
let tracePoints = [];
let showSpiderRange = false;
const ohlcFields = ['candle-open', 'candle-high', 'candle-low', 'candle-close'];

function showOHLC(bar) {
  const container = byId('chart-ohlc');
  container.hidden = !bar;
  if (!bar) return;
  ohlcFields.forEach((id, index) => {
    const item = byId(id);
    const text = priceText(bar[index + 1]);
    if (item.textContent !== text) item.textContent = text;
  });
  const change = byId('candle-change');
  const difference = bar[4] - bar[1];
  change.dataset.direction = difference > 0 ? 'up' : difference < 0 ? 'down' : '';
  const text = bar[1] === 0 ? '—' : new Intl.NumberFormat(language ? 'tr-TR' : 'en', {
    style: 'percent', maximumFractionDigits: 2, signDisplay: 'exceptZero',
  }).format(difference / Math.abs(bar[1]));
  if (change.textContent !== text) change.textContent = text;
}

function priceTickStep(span, count) {
  const raw = span / count;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const unit = [1, 2, 2.5, 5, 10].find((candidate) => candidate >= raw / magnitude) || 10;
  return unit * magnitude;
}

function draw() {
  if (!chart.clientWidth || !chart.clientHeight) return;
  const { context, width, height } = surface(chart);
  tracePoints = [];
  let screenshotClip = null;
  context.font = '11px ui-monospace, monospace';
  if (view !== 'bars' || !bars.length) showOHLC(null);
  if (view === 'image' && capture.naturalWidth) {
    const bounds = imageBounds(width, height);
    const [left, top, imageWidth, imageHeight] = bounds;
    syncCaptureBounds(bounds);
    if (keyboardImagePoint && document.activeElement === chart) {
      const [x, y] = [left + keyboardImagePoint[0] * imageWidth, top + keyboardImagePoint[1] * imageHeight];
      context.save();
      context.strokeStyle = '#231b27';
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(x - 13, y);
      context.lineTo(x + 13, y);
      context.moveTo(x, y - 13);
      context.lineTo(x, y + 13);
      context.stroke();
      context.strokeStyle = '#ffdfaa';
      context.lineWidth = 2;
      context.stroke();
      context.restore();
    }
    const choosingArea = byId('focus').getAttribute('aria-pressed') === 'true';
    const area = focusCorner && focusCursor ? corners(focusCorner, focusCursor) :
      (imageDisplayMode !== 'original' || choosingArea) ? focusArea : null;
    if (area) {
      context.save();
      context.translate(left, top);
      const [start, upper, wide, tall] = [area[0] * imageWidth, area[1] * imageHeight, area[2] * imageWidth, area[3] * imageHeight];
      context.fillStyle = '#080611a8';
      context.fillRect(0, 0, imageWidth, upper);
      context.fillRect(0, upper + tall, imageWidth, imageHeight - upper - tall);
      context.fillRect(0, upper, start, tall);
      context.fillRect(start + wide, upper, imageWidth - start - wide, tall);
      context.strokeStyle = '#ffce92';
      context.setLineDash([6, 4]);
      context.strokeRect(start, upper, wide, tall);
      context.restore();
    }
    if (imageDisplayMode === 'detected' && evidenceVisible && imageEvidence.length) {
      const count = imageEvidence.length;
      context.save();
      for (let index = 0; index < count; index++) {
        const [horizontal, vertical] = imageEvidence[index];
        const center = left + horizontal * imageWidth;
        const candle = imageCandles[index];
        if (!candle) {
          context.fillStyle = '#ffddab';
          context.fillRect(center - 1, top + vertical * imageHeight - 1, 2, 2);
          continue;
        }
        const bodyTop = top + candle.bodyTop * imageHeight;
        const bodyBottom = top + candle.bodyBottom * imageHeight;
        const bodyWidth = Math.max(2, (candle.right - candle.left) * imageWidth);
        context.strokeStyle = candle.up === null ? '#d5c8ff' : candle.up ? '#90f6dd' : '#ffadc1';
        context.fillStyle = candle.up === null ? '#b7a2e966' : candle.up ? '#73ead866' : '#f69eb066';
        context.beginPath();
        context.moveTo(center, top + candle.upper * imageHeight);
        context.lineTo(center, bodyTop);
        context.moveTo(center, bodyBottom);
        context.lineTo(center, top + candle.lower * imageHeight);
        context.stroke();
        context.fillRect(center - bodyWidth / 2, bodyTop, bodyWidth, Math.max(2, bodyBottom - bodyTop));
        context.strokeRect(center - bodyWidth / 2, bodyTop, bodyWidth, Math.max(2, bodyBottom - bodyTop));
      }
      context.restore();
    }
    if (imageDisplayMode === 'estimated' && scanPhase === 'hunt') {
      const index = Math.min(imageEvidence.length - 1, Math.floor(evidenceFraction * imageEvidence.length));
      const edge = left + imageWidth * (imageEvidence[index]?.[0] ?? evidenceFraction);
      const glow = context.createLinearGradient(edge - 30, 0, edge + 2, 0);
      glow.addColorStop(0, '#beabff00');
      glow.addColorStop(.92, '#b6a0ff56');
      glow.addColorStop(1, '#f1e1ffbb');
      context.fillStyle = glow;
      context.fillRect(Math.max(left, edge - 30), top, Math.min(32, edge - left + 2), imageHeight);
    }
    if (imageDisplayMode === 'detected') {
      const scale = effectivePriceScale();
      const guides = inspectionGuides(scale, priceAnchors);
      drawScanInspection(context, [left, top, imageWidth, imageHeight], imageGaps, guides,
        guides.some(guide => guide.pending) ? undefined : scale?.side);
    } else if (imageDisplayMode === 'estimated') {
      const plot = currentScenarioPlot();
      screenshotClip = scanClipRect(plot, bounds, width, height);
      if (screenshotClip) {
        const [leftEdge, topEdge, rightEdge] = screenshotClip;
        const scenario = imageScenarios?.[imageSide];
        if (scenario) {
          const colors = ['#91d5ff', '#ff829f', '#81e0bc', '#81e0bc'];
          scenario.forEach((vertical, index) => {
            const y = top + vertical * imageHeight;
            if (!scenarioLevelIsVisible(plot, vertical) || y < topEdge || y > screenshotClip[3]) return;
            const price = scenarioImagePrice(vertical, plot);
            const label = imageLevelNames[index][language] + (price === null ? '' : ' ≈ ' + format(price));
            tracePoints.push([leftEdge, y, rightEdge, colors[index], label]);
          });
        } else imageMarks.forEach(([start, end, vertical, label]) => {
          const y = top + vertical * imageHeight;
          const x1 = Math.max(leftEdge, left + start * imageWidth);
          const x2 = Math.min(rightEdge, left + end * imageWidth);
          if (!scenarioLevelIsVisible(plot, vertical) || y < topEdge || y > screenshotClip[3] || x2 <= x1) return;
          tracePoints.push([x1, y, x2, '#ffd291', scaledLabel(label[language], vertical)]);
        });
        manualLines.forEach(([vertical, type]) => {
          const y = top + vertical * imageHeight;
          if (!scenarioLevelIsVisible(plot, vertical) || y < topEdge || y > screenshotClip[3]) return;
          const annotation = annotations[type];
          tracePoints.push([leftEdge, y, rightEdge, annotation[2], scaledLabel(annotation[language] + phrase(' · manual', ' · manuel'), vertical)]);
        });
      }
    }
    if (byId('calibrate').getAttribute('aria-pressed') === 'true' && imageDisplayMode !== 'detected') {
      drawScanInspection(context, bounds, [], inspectionGuides(null, priceAnchors), undefined);
    }
  } else if (bars.length) {
    const data = revealed();
    const ending = data.length - chartOffset;
    const firstVisible = Math.max(0, ending - chartWindow());
    const visibleBars = data.slice(firstVisible, ending);
    const bottom = height - 28;
    const showLayer = (key) => enabled.has(key) && (!spotlight || spotlight === key);
    const marks = tracked ? (analysis?.marks || []).filter(([kind]) => kind !== 'levels').concat(
      tracked.entry.levels.map((level, index) => ['levels', level, [
        phrase('Saved entry', 'Kayıtlı giriş'), phrase('Saved stop', 'Kayıtlı stop'), phrase('Saved target', 'Kayıtlı hedef'),
      ][index], tracked.position])) : (analysis?.marks || []);
    const visibleMarks = chartOffset ? [] : marks.filter(([kind, , , , , end]) => showLayer(kind) && (end === undefined || end >= firstVisible));
    const band = !chartOffset && showStyleRange ? styleRange ?? [] : [];
    const high = Math.max(...band, ...visibleBars.map((bar) => bar[2]), ...visibleMarks.map((mark) => mark[1]));
    const low = Math.min(...band, ...visibleBars.map((bar) => bar[3]), ...visibleMarks.map((mark) => mark[4] ?? mark[1]));
    const span = high - low || Math.abs(high) * .01 || 1;
    const axisWidth = Math.max(63, Math.ceil(Math.max(context.measureText(priceText(low)).width,
      context.measureText(priceText(high)).width)) + 14);
    const right = Math.max(96, width - axisWidth);
    const priceY = (value) => 14 + ((high + span * .05 - value) / (span * 1.1)) * (bottom - 14);
    const step = (right - 16) / visibleBars.length;
    chartStep = step;
    const position = (index) => 16 + (index + .5) * step;
    const tickCount = Math.max(4, Math.min(7, Math.floor(height / 75)));
    const labelCount = Math.min(tickCount, visibleBars.length);
    const timeTicks = Array.from({ length: labelCount }, (_, index) =>
      Math.round(index * (visibleBars.length - 1) / Math.max(1, labelCount - 1)));
    const visibleTimeTicks = width < 510 ? [0, visibleBars.length - 1] : timeTicks;
    context.fillStyle = '#0d1524';
    context.fillRect(right, 0, width - right, height);
    context.fillRect(0, bottom, width, height - bottom);
    context.fillStyle = '#202c42';
    context.fillRect(right, 0, 1, bottom);
    context.fillRect(0, bottom, width, 1);
    if (showLayer('sessions')) {
      visibleBars.forEach(([time], index) => {
        const session = nyWindow(time);
        if (session === 'outside') return;
        context.fillStyle = session === 'london' ? '#8abaff14' : '#ffcd8619';
        context.fillRect(position(index) - step / 2, 14, step + .25, bottom - 14);
      });
    }
    const activeLevels = tracked?.entry.levels || (analysis?.setup ? [analysis.entry, analysis.stop, analysis.target] : null);
    if (!chartOffset && activeLevels && showLayer('levels')) {
      const [entry, stop, target] = activeLevels;
      const entryY = priceY(entry);
      const areaStart = right * .73;
      for (const [level, tint] of [[stop, '#fa8aa523'], [target, '#73daba27']]) {
        const levelY = priceY(level);
        context.fillStyle = tint;
        context.fillRect(areaStart, Math.min(entryY, levelY), right - areaStart, Math.abs(entryY - levelY));
      }
    }
    if (showLayer('density')) {
      const bins = 24;
      const touches = Array(bins).fill(0);
      for (const bar of visibleBars) {
        const occupied = new Set(bar.slice(1).map((price) => Math.max(0, Math.min(bins - 1, Math.floor((price - low) / span * bins)))));
        occupied.forEach((index) => touches[index]++);
      }
      const peak = Math.max(1, ...touches);
      touches.forEach((count, index) => {
        if (!count) return;
        const from = priceY(low + (index + 1) / bins * span);
        const to = priceY(low + index / bins * span);
        const intensity = count / peak;
        context.fillStyle = 'rgba(244, 172, 111,' + intensity * .28 + ')';
        context.fillRect(10, from, (right - 10) * intensity, to - from);
      });
    }
    for (const tick of visibleTimeTicks) {
      context.fillStyle = '#1b2537';
      context.fillRect(position(tick), 14, 1, bottom - 14);
    }
    const priceStep = priceTickStep(span, tickCount);
    const firstTick = Math.ceil(low / priceStep);
    const lastTick = Math.floor(high / priceStep);
    for (let tick = firstTick; tick <= lastTick && tick - firstTick < 20; tick++) {
      const value = tick * priceStep;
      const vertical = priceY(value);
      context.fillStyle = '#a8b5cb';
      context.fillText(priceText(value), right + 6, vertical + 4);
      context.fillStyle = '#1b2537';
      context.fillRect(10, vertical, right - 10, 1);
    }
    if (band.length) {
      context.save();
      context.strokeStyle = '#ac99e0';
      context.setLineDash([5, 4]);
      for (const value of band) {
        const vertical = priceY(value);
        context.beginPath();
        context.moveTo(10, vertical);
        context.lineTo(right, vertical);
        context.stroke();
        context.fillStyle = '#c9bcf7';
        context.fillText(priceText(value), right + 6, vertical + 4);
      }
      context.restore();
    }
    if (showSpiderRange) {
      const recent = visibleBars.slice(-24);
      const rangeHigh = Math.max(...recent.map((bar) => bar[2]));
      const rangeLow = Math.min(...recent.map((bar) => bar[3]));
      const from = position(visibleBars.length - recent.length);
      tracePoints.push([from, priceY(rangeHigh), right, colors.liquidity,
        chartLabel('Price range high') + ' · ' + priceText(rangeHigh)]);
      if (rangeLow < rangeHigh) tracePoints.push([from, priceY(rangeLow), right, colors.liquidity,
        chartLabel('Price range low') + ' · ' + priceText(rangeLow)]);
    }
    visibleMarks.forEach(([kind, value, label, start = 0, bottomValue, end]) => {
      const from = position(Math.max(0, start - firstVisible));
      const vertical = priceY(value);
      const destination = end === undefined ? right : position(end - firstVisible);
      if (bottomValue !== undefined && progress === 1) {
        context.fillStyle = colors[kind] + '21';
        context.fillRect(from, vertical, Math.max(4, destination - from), priceY(bottomValue) - vertical);
      }
      tracePoints.push([from, vertical, destination, colors[kind], chartLabel(label)]);
    });
    const anchor = analysis?.lab?.anchor;
    if (!chartOffset && showLayer('gann') && anchor && anchor.index >= firstVisible && anchor.index < ending - 1) {
      const entered = byId('gann-scale').valueAsNumber;
      const unit = entered > 0 ? entered : analysis.atr / 6;
      const anchorY = priceY(anchor.price);
      const from = position(anchor.index - firstVisible);
      const available = ending - 1 - anchor.index;
      [[.5, '1×2'], [1, '1×1'], [2, '2×1']].forEach(([rate, label]) => {
        const outcome = priceY(anchor.price - anchor.side * unit * rate * available);
        const boundary = outcome > bottom ? bottom : outcome < 14 ? 14 : outcome;
        const portion = outcome === anchorY ? 1 : Math.max(0, Math.min(1, (boundary - anchorY) / (outcome - anchorY)));
        if (portion > 0) tracePoints.push([from, anchorY, from + available * step * portion, colors.gann, label, boundary]);
      });
    }
    if (chartType === 'line') {
      context.beginPath();
      visibleBars.forEach((bar, index) => {
        if (index === 0) context.moveTo(position(index), priceY(bar[4]));
        else context.lineTo(position(index), priceY(bar[4]));
      });
      context.lineWidth = 1.8;
      context.strokeStyle = '#a8c5ff';
      context.stroke();
      context.lineWidth = 1;
      context.lineTo(position(visibleBars.length - 1), bottom);
      context.lineTo(position(0), bottom);
      context.closePath();
      const fill = context.createLinearGradient(0, 14, 0, bottom);
      fill.addColorStop(0, '#7da7ee53');
      fill.addColorStop(1, '#7da7ee03');
      context.fillStyle = fill;
      context.fill();
    } else visibleBars.forEach(([, open, highValue, lowValue, close], index) => {
      const horizontal = position(index);
      const top = priceY(Math.max(open, close));
      context.fillStyle = close >= open ? '#55dac0' : '#fa889e';
      context.fillRect(horizontal - .5, priceY(highValue), 1, Math.max(1, priceY(lowValue) - priceY(highValue)));
      const bodyWidth = Math.max(1.25, Math.min(15, step * .68));
      context.fillRect(horizontal - bodyWidth / 2, top, bodyWidth, Math.max(1.5, priceY(Math.min(open, close)) - top));
    });
    const last = visibleBars.at(-1);
    const lastY = priceY(last[4]);
    const candleColor = last[4] >= last[1] ? '#55dac0' : '#fa889e';
    context.strokeStyle = candleColor + '91';
    context.setLineDash([3, 4]);
    context.beginPath();
    context.moveTo(10, lastY);
    context.lineTo(right, lastY);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = candleColor;
    context.fillRect(right + 2, lastY - 9, width - right - 3, 18);
    context.fillStyle = '#101827';
    context.fillText(priceText(last[4]), right + 6, lastY + 4);
    [...new Set(visibleTimeTicks)].forEach((index) => {
      context.fillStyle = '#9eafc7';
      const label = axisTime[language].format(visibleBars[index][0] * 1000);
      const labelWidth = context.measureText(label).width;
      context.fillText(label, Math.max(10, Math.min(position(index) - labelWidth / 2, right - labelWidth)), height - 9);
    });
    let displayedCandle = last;
    if (hovered && hovered.x >= 10 && hovered.x <= right && hovered.y >= 14 && hovered.y <= bottom) {
      const index = Math.min(visibleBars.length - 1, Math.max(0, Math.floor((hovered.x - 16) / step)));
      const bar = visibleBars[index];
      displayedCandle = bar;
      context.strokeStyle = '#cdd9ff9e';
      context.setLineDash([3, 4]);
      context.beginPath();
      context.moveTo(position(index), 14);
      context.lineTo(position(index), bottom);
      context.moveTo(10, hovered.y);
      context.lineTo(right, hovered.y);
      context.stroke();
      context.setLineDash([]);
      const price = high + span * .05 - (hovered.y - 14) * span * 1.1 / (bottom - 14);
      context.fillStyle = '#334863';
      context.fillRect(right + 2, hovered.y - 9, width - right - 2, 18);
      context.fillStyle = '#fff';
      context.fillText(priceText(price), right + 6, hovered.y + 4);
      const hoverTime = axisTime[language].format(bar[0] * 1000);
      const tagWidth = context.measureText(hoverTime).width + 12;
      const tagLeft = Math.max(1, Math.min(position(index) - tagWidth / 2, right - tagWidth));
      context.fillStyle = '#334863';
      context.fillRect(tagLeft, bottom + 4, tagWidth, 21);
      context.fillStyle = '#fff';
      context.fillText(hoverTime, tagLeft + 6, bottom + 18);
      byId('quote').textContent = timeLabel(bar[0]);
    }
    showOHLC(displayedCandle);
  }
  const cursor = progress * tracePoints.length;
  const labelRows = [];
  const [labelLeft, labelTop, labelRight, labelBottom] = screenshotClip || [0, 0, width, height];
  if (screenshotClip) {
    context.save();
    context.beginPath();
    context.rect(labelLeft, labelTop, labelRight - labelLeft, labelBottom - labelTop);
    context.clip();
  }
  tracePoints.forEach(([from, vertical, to, color, label, toY = vertical], index) => {
    const fraction = Math.max(0, Math.min(1, cursor - index));
    if (!fraction) return;
    const previous = tracePoints[index - 1];
    const drawing = previous ? Math.max(0, (fraction - .19) / .81) : fraction;
    const end = from + (to - from) * drawing;
    const endY = vertical + (toY - vertical) * drawing;
    context.strokeStyle = color;
    context.fillStyle = color;
    context.setLineDash([5, 4]);
    context.beginPath();
    context.moveTo(from, vertical);
    context.lineTo(end, endY);
    context.stroke();
    context.setLineDash([]);
    if (fraction === 1) {
      const labelWidth = context.measureText(label).width;
      if (labelWidth + 8 > labelRight - labelLeft) return;
      const labelX = Math.max(labelLeft + 4, Math.min(labelRight - labelWidth - 4, end - labelWidth - 7));
      let labelY = Math.max(labelTop + 13, Math.min(labelBottom - 7, endY - 5));
      const conflicts = (candidate) => labelRows.some((row) => Math.abs(row - candidate) < 15);
      const candidates = [labelY, labelY - 16, labelY + 16, labelY - 32, labelY + 32];
      labelY = candidates.find((candidate) => candidate >= labelTop + 13 && candidate <= labelBottom - 7 && !conflicts(candidate));
      if (labelY === undefined) return;
      labelRows.push(labelY);
      if (Math.abs(labelY + 5 - endY) > 8) {
        context.strokeStyle = color + '87';
        context.beginPath();
        context.moveTo(end, endY);
        context.lineTo(end, labelY - 3);
        context.lineTo(end - 5, labelY - 3);
        context.stroke();
      }
      context.fillStyle = '#101828ed';
      context.fillRect(labelX - 3, labelY - 10, labelWidth + 6, 13);
      context.fillStyle = color;
      context.fillText(label, labelX, labelY);
    }
    if (fraction < 1) {
      if (previous && fraction < .19) {
        const travel = fraction / .19;
        const previousY = previous[5] ?? previous[1];
        moveSpider(previous[2] + (from - previous[2]) * travel, previousY + (vertical - previousY) * travel, 180);
      } else moveSpider(end, endY, Math.atan2(toY - vertical, to - from) * 180 / Math.PI);
    }
  });
  if (screenshotClip) context.restore();
  byId('trace').disabled = view === 'image' ? !capture.naturalWidth : bars.length === 0;
  byId('undo').disabled = !manualLines.length;
}

function trace() {
  cancelAnimationFrame(animation);
  const screenshot = view === 'image';
  const finish = () => {
    progress = 1;
    evidenceFraction = 1;
    spider.classList.remove('active');
    stage.classList.remove('incoming');
    if (screenshot) showPhase(imageMarks.length ? 'ready' : 'unclear', 1);
    draw();
  };
  if ((screenshot && imageDisplayMode !== 'estimated') || (!tracePoints.length && !screenshot) || !motionAllowed()) {
    finish();
    return;
  }
  progress = 0;
  evidenceFraction = screenshot ? 0 : 1;
  spider.classList.add('active');
  const started = performance.now();
  const searchTime = screenshot ? 1900 : 0;
  const drawingTime = tracePoints.length ? Math.min(4600, 550 + tracePoints.length * 470) : 0;
  function frame(timestamp) {
    const elapsed = Math.max(0, timestamp - started);
    if (elapsed >= searchTime + drawingTime) {
      finish();
      return;
    }
    if (screenshot && elapsed < searchTime) {
      const [left, top, width, height] = imageBounds(chart.clientWidth, chart.clientHeight);
      evidenceFraction = Math.min(1, elapsed / searchTime);
      const position = evidenceFraction * Math.max(0, imageEvidence.length - 1);
      const point = imageEvidence[Math.floor(position)];
      const next = imageEvidence[Math.ceil(position)] || point;
      if (point) {
        const mix = position % 1;
        const heading = Math.atan2((next[1] - point[1]) * height, (next[0] - point[0]) * width) * 180 / Math.PI;
        const stride = Math.sin(position * Math.PI * 2) * 2.8;
        moveSpider(left + width * (point[0] + (next[0] - point[0]) * mix), top + height * (point[1] + (next[1] - point[1]) * mix) + stride, heading);
      } else moveSpider(left + width * (.1 + evidenceFraction * .8), top + height * (.5 + Math.sin(evidenceFraction * Math.PI * 3) * .15));
      showPhase('hunt', evidenceFraction * .64);
    } else {
      evidenceFraction = 1;
      progress = Math.min(1, (elapsed - searchTime) / drawingTime);
      if (screenshot) showPhase('weave', .64 + progress * .36);
    }
    draw();
    animation = requestAnimationFrame(frame);
  }
  animation = requestAnimationFrame(frame);
}

function renderStyleStudy(data) {
  const panel = byId('style-study');
  const minutes = Number(loadedInterval);
  const study = view === 'bars' ? readTradingStyle(data, minutes) : null;
  panel.hidden = !study;
  styleRange = study?.range ?? null;
  const toggle = byId('style-range-toggle');
  toggle.hidden = !styleRange;
  toggle.textContent = showStyleRange ? phrase('Hide band', 'Bandı gizle') : phrase('Show band on chart', 'Bandı grafikte göster');
  toggle.setAttribute('aria-pressed', String(showStyleRange));
  if (!study) return;
  const name = minutes === 60 ? phrase('Day trade · New York range', 'Gün içi · New York bandı') :
    minutes === 240 ? phrase('Swing · Trend and channel', 'Swing · Trend ve kanal') :
      phrase('Scalp · Momentum', 'Scalp · Momentum');
  byId('style-study-title').textContent = name;
  const direction = study.bias === 'up' ? phrase('Upward', 'Yukarı') :
    study.bias === 'down' ? phrase('Downward', 'Aşağı') : phrase('Mixed', 'Karışık');
  const rangeText = study.range?.map(priceText).join(' – ');
  let reading = study.kind === 'day' ? (study.bias === 'wait' ? phrase('Close inside the band', 'Kapanış bant içinde') :
    study.bias === 'up' ? phrase('Close above the band', 'Kapanış bant üstünde') : phrase('Close below the band', 'Kapanış bant altında')) : direction;
  let details = '';
  if (study.kind === 'day') details = '10:00–11:00 New York · ' + rangeText;
  if (study.kind === 'session' || study.kind === 'missing') {
    reading = phrase('Waiting for the 10:00–11:00 New York candle', 'New York 10.00–11.00 mumu bekleniyor');
    details = phrase('Available during the New York study window, ending at 16:00.', 'New York inceleme penceresi 16.00’da sona erer.');
  }
  if (study.kind === 'short') reading = phrase('Closed candles required · ', 'Gereken kapalı mum · ') + study.required;
  if (study.averages) details = (minutes === 240 ? 'EMA 20/50 · ' : 'EMA 9/21 · ') + study.averages.map(priceText).join(' / ');
  if (study.kind === 'swing') details += phrase(' · Prior 20-candle channel ', ' · Önceki 20 mumun kanalı ') + rangeText;
  if (study.kind === 'scalp' && study.extended) reading += phrase(' · Price stretched from EMA 9', ' · Fiyat EMA 9’dan uzak');
  byId('style-study-reading').textContent = reading;
  byId('style-study-details').textContent = details;
}

function render() {
  const messages = {
    loading: phrase('Loading candles…', 'Mumlar yükleniyor…'),
    error: phrase('Market feed unavailable. Retry, open the external chart, or import OHLC CSV.', 'Piyasa verisine ulaşılamadı. Tekrar dene, harici grafiği aç veya OHLC CSV aktar.'),
  };
  capture.hidden = view !== 'image';
  byId('chart-types').hidden = view !== 'bars';
  byId('setup-model').closest('label').hidden = view === 'image';
  byId('chart-tools').hidden = view !== 'bars';
  chart.classList.toggle('market-chart', view === 'bars');
  byId('chart-navigation').hidden = view !== 'bars' || !bars.length;
  updateNavigation();
  byId('replay').hidden = view !== 'bars' || bars.length < 13;
  if (byId('replay').hidden) stopReplay();
  renderReplayButton();
  showUploadStatus(uploadMessage);
  if (!byId('replay').hidden) {
    const position = replayEnd ?? bars.length;
    const slider = byId('replay-position');
    slider.max = bars.length;
    slider.value = position;
    byId('replay-time').textContent = (replayEnd === null ? phrase('Latest', 'Son mum') : position + '/' + bars.length) + ' · ' + timeLabel(bars[position - 1][0]);
    byId('step-back').disabled = position <= 12;
    byId('step-forward').disabled = position >= bars.length;
    byId('latest').disabled = replayEnd === null;
  }
  byId('scan-console').hidden = view !== 'image';
  if (view === 'image') showPhase(scanPhase, scanFraction);
  if (view === 'image') {
    calibrationStatus(false);
    renderAxisStatus();
  }
  stage.classList.toggle('capture-mode', view === 'image');
  messages['archive-only'] = phrase('No live 1-minute feed. Open Files for a CSV or History to import the broker archive.', 'Canlı 1 dk verisi yok. CSV için Dosyalar, aracı kurum arşivi için Geçmiş panelini aç.');
  byId('empty').hidden = view === 'image' || !messages[state];
  byId('empty').textContent = messages[state] || '';
  const selecting = byId('focus').getAttribute('aria-pressed') === 'true';
  byId('clear-focus').disabled = !focusArea;
  byId('quote').textContent = view === 'image' ? (selecting ? phrase('Click two opposite corners of the chart area', 'Grafik alanının karşılıklı iki köşesini seç') : phrase('Click the image to mark a level', 'Seviye çizmek için görsele tıkla')) : restingQuote();
  const data = revealed();
  analysis = analyze(data);
  renderTracking();
  report(analysis);
  renderMarketBrief(analysis);
  renderStyleStudy(data);
  renderLab(view === 'bars' ? analysis : null);
  renderReview(view === 'bars' ? analysis : null, data);
  renderBenchmark(data);
  renderPaperReplay(data);
  renderHistory();
  byId('journal-save').disabled = view !== 'bars' || !analysis;
  renderFeedControl();
  if (byId('journal').open) renderJournal();
  renderChartAnswer();
  renderQuickReading();
  renderPairView();
  draw();
}

function renderPairView() {
  const panel = byId('pair-compare');
  if (!panel.open) return;
  const content = byId('pair-content');
  const status = byId('pair-status');
  const unavailable = (message) => {
    content.hidden = true;
    status.textContent = message;
  };
  if (view !== 'bars' || (source === 'CSV' && state === 'ready')) {
    unavailable(phrase('Open a market feed to see the paired chart.', 'Eş grafiği görmek için piyasa verisini aç.'));
    return;
  }
  if (state === 'loading') {
    unavailable(phrase('Loading matching candles…', 'Eşleşen mumlar yükleniyor…'));
    return;
  }
  const selected = pairChoice && pairChoice !== currentSymbol()[0] ? instrumentsByName.get(pairChoice) : null;
  const [name] = currentSymbol();
  const [peer] = selected ? [selected.name] : peerSymbol();
  const companion = selected ? getCustomPair(selected) : { state: comparisonState, series: comparisonBars };
  if (companion.state === 'loading') {
    unavailable(phrase('Loading matching candles…', 'Eşleşen mumlar yükleniyor…'));
    return;
  }
  if (companion.state === 'error') {
    unavailable(phrase('Comparison feed unavailable. Choose another symbol or reopen the panel.',
      'Karşılaştırma verisine ulaşılamadı. Başka bir sembol seç veya paneli yeniden aç.'));
    return;
  }
  const data = alignedCandles(revealed(), companion.series);
  if (data[0].length < 12) {
    unavailable(phrase('At least 12 matching candles are needed.', 'En az 12 eşleşen mum gerekiyor.'));
    return;
  }
  if (pairError) {
    unavailable(phrase('Comparison chart unavailable. Close and reopen to retry.',
      'Karşılaştırma grafiğine ulaşılamadı. Tekrar denemek için paneli kapatıp aç.'));
    return;
  }
  content.hidden = false;
  byId('pair-left-name').textContent = name;
  byId('pair-right-name').textContent = peer;
  if (!pairCharts) {
    status.textContent = phrase('Opening comparison charts…', 'Karşılaştırma grafikleri açılıyor…');
    if (pairLoading) return;
    pairLoading = true;
    createPairCharts([byId('pair-left'), byId('pair-right')], (time, closes) => {
      const symbols = [byId('pair-left-name').textContent, byId('pair-right-name').textContent];
      byId('pair-cursor').textContent = Number.isFinite(time) ? [
        timeLabel(time),
        ...closes.map((close, index) => Number.isFinite(close) ? symbols[index] + ' ' + priceText(close, symbols[index]) : ''),
      ].filter(Boolean).join(' · ') : '';
    }).then((charts) => { pairCharts = charts; }).catch(() => { pairError = true; }).finally(() => {
      pairLoading = false;
      renderPairView();
    });
    return;
  }
  status.textContent = data[0].length + phrase(' matching candles · UTC · linked time axis', ' eşleşen mum · UTC · eş zaman ekseni');
  const last = data[0].at(-1);
  const peerLast = data[1].at(-1);
  const key = [name, peer, loadedInterval, data[0][0].time, last.time, last.close, peerLast.close, language].join('|');
  if (key === pairDataKey) return;
  pairDataKey = key;
  byId('pair-cursor').textContent = '';
  const change = new Intl.NumberFormat(language ? 'tr-TR' : 'en', {
    style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 2,
  });
  const moves = data.map((candles, index) => {
    const start = candles[0].close;
    const end = candles.at(-1).close;
    const label = start > 0 ? change.format((end - start) / start) : '—';
    return [name, peer][index] + ' ' + label;
  });
  byId('pair-performance').textContent = [...moves, phrase('same window', 'aynı zaman aralığı')].join(' · ');
  pairCharts.setData(data, [(price) => priceText(price, name), (price) => priceText(price, peer)]);
}

function getCustomPair(instrument) {
  const key = [instrument.name, loadedInterval, request, bars.at(-1)?.[0]].join('|');
  if (customPair?.key === key) return customPair;
  const previous = customPair;
  const entry = { key, state: 'loading', series: [] };
  customPair = entry;
  const interval = loadedInterval;
  const symbol = markets[instrument.group].symbols[instrument.symbol];
  if (previous?.state === 'loading') previous.controller.abort();
  entry.controller = new AbortController();
  fetchBars(symbol, interval, AbortSignal.any([entry.controller.signal, AbortSignal.timeout(10000)]))
    .then(({ series }) => {
      entry.state = 'ready';
      entry.series = series;
    }).catch(() => { entry.state = 'error'; }).finally(() => {
      if (customPair === entry) renderPairView();
    });
  return entry;
}

byId('pair-compare').addEventListener('toggle', () => {
  if (!byId('pair-compare').open) {
    pairError = false;
    if (customPair?.state === 'error') customPair = null;
  }
  else renderPairView();
});
byId('pair-choice').addEventListener('change', (event) => {
  pairChoice = event.target.value === currentSymbol()[0] ? '' : event.target.value;
  event.target.value = pairChoice;
  renderPairView();
});

function resetTrace() {
  cancelAnimationFrame(animation);
  spiderTravel = 0;
  previousSpiderPosition = null;
  showSpiderRange = false;
  progress = 1;
  evidenceFraction = 1;
  stage.classList.remove('incoming');
  spider.classList.remove('active');
}

function renewMarketRequest() {
  marketRequest.abort();
  marketRequest = new AbortController();
  stopHistorySearch();
  return ++request;
}

async function loadMarket({ keepCurrent = false, remember = true } = {}) {
  const retained = keepCurrent && state === 'ready' && source !== 'CSV' && bars.length ? bars : null;
  stopReplay();
  feedWarning = false;
  uploadMessage = null;
  const selected = renewMarketRequest();
  ++upload;
  refreshDue = 0;
  refreshFailures = 0;
  resetTrace();
  const symbol = currentSymbol();
  const [name, , external] = symbol;
  if (pairChoice === name) {
    pairChoice = '';
    byId('pair-choice').value = '';
  }
  const interval = byId('lens').value;
  if (remember) rememberWorkspace(name, interval, isLiveInterval(interval) ? '' : archiveBroker());
  loadedInterval = interval;
  chartBroker = '';
  const key = archiveKey();
  restoreArchive(key);
  comparisonBars = [];
  comparisonState = 'loading';
  byId('symbol-title').textContent = name;
  byId('external').href = external ? 'https://www.tradingview.com/chart/?symbol=' + encodeURIComponent(external) :
    'https://www.tradingview.com/symbols/' + encodeURIComponent(symbolCode(symbol)) + '/';
  view = 'bars';
  releaseScreenshot();
  bars = retained ?? [];
  historyResult = null;
  historyMatch = null;
  historyMessage = null;
  replayEnd = null;
  chartOffset = 0;
  hovered = null;
  if (!isLiveInterval(interval)) {
    state = 'archive-only';
    comparisonState = 'error';
    render();
    const local = archives.get(key)?.series ?? await loadArchive(key).catch(() => null);
    if (selected === request && key === archiveKey() && Array.isArray(local) && local.length) showBrokerChart(local, archiveBroker(), interval);
    return;
  }
  state = 'loading';
  render();
  const signal = AbortSignal.any([marketRequest.signal, AbortSignal.timeout(12000)]);
  fetchBars(peerSymbol(), interval, signal).then(({ series }) => {
    if (selected !== request) return;
    comparisonBars = series;
    comparisonState = 'ready';
    if (bars.length) render();
  }).catch(() => {
    if (selected !== request) return;
    comparisonState = 'error';
    if (bars.length) render();
  });
  try {
    const result = await fetchBars(symbol, interval, signal);
    if (selected !== request) return;
    bars = result.series;
    source = result.source;
    state = 'ready';
    log('Closed candles received from ' + source, source + ' kapanmış mumları alındı');
  } catch {
    if (selected !== request) return;
    feedWarning = Boolean(retained);
    state = retained ? 'ready' : 'error';
    log('Market feed unavailable', 'Piyasa verisine ulaşılamadı');
  }
  render();
  if (state === 'ready') trace();
}

function canFollow() {
  return view === 'bars' && state === 'ready' && bars.length && source !== 'CSV' && replayEnd === null && chartOffset === 0;
}

function renderFeedControl() {
  const control = byId('auto-follow');
  control.setAttribute('aria-pressed', String(autoFollow));
  control.textContent = !autoFollow ? phrase('Manual', 'Elle yenile') :
    canFollow() ? phrase('Auto · closed candles', 'Otomatik · kapanan mumlar') : phrase('Auto paused', 'Otomatik yenileme duraklatıldı');
}

async function followCandles() {
  if (!autoFollow || !canFollow() || refreshBusy || document.hidden || Date.now() < refreshDue) return;
  refreshBusy = true;
  const selected = request;
  const interval = loadedInterval;
  const signal = AbortSignal.any([marketRequest.signal, AbortSignal.timeout(10000)]);
  try {
    const result = await fetchBars(currentSymbol(), interval, signal);
    if (selected !== request || !canFollow() || !autoFollow) return;
    if (feedWarning) {
      feedWarning = false;
      updateNavigation();
    }
    refreshFailures = 0;
    refreshDue = Date.now() + 60000;
    if (result.source !== source || result.series.at(-1)[0] <= bars.at(-1)[0]) return;
    bars = result.series;
    hovered = null;
    resetTrace();
    log('New closed candles received', 'Yeni kapanmış mumlar alındı');
    render();
    fetchBars(peerSymbol(), interval, signal).then(({ series }) => {
      if (selected !== request || !canFollow()) return;
      comparisonBars = series;
      render();
    }).catch(() => {});
  } catch {
    if (selected !== request || !canFollow()) return;
    refreshFailures++;
    refreshDue = Date.now() + Math.min(600000, 60000 * 2 ** Math.min(4, refreshFailures));
    if (refreshFailures === 1) {
      feedWarning = true;
      updateNavigation();
      log('Feed paused briefly; keeping the last closed candles', 'Veri akışı kısa süreli durdu; son kapanmış mumlar korunuyor');
    }
  } finally {
    refreshBusy = false;
  }
}

byId('auto-follow').addEventListener('click', () => {
  autoFollow = !autoFollow;
  try { localStorage.setItem('adam-follow-candles', autoFollow ? 'on' : 'off'); } catch {}
  renderFeedControl();
  if (autoFollow) followCandles();
});
setInterval(followCandles, 15000);

function fillSymbols() {
  byId('symbols').replaceChildren(...markets[groupIndex].symbols.map(([symbol, , , , aliases], index) =>
    new Option(aliases ? symbol + ' · ' + aliases[language] : symbol, index)));
  byId('symbols').value = String(symbolIndex);
}

function selectInstrument(instrument) {
  groupIndex = instrument.group;
  symbolIndex = instrument.symbol;
  byId('market-search').value = '';
  loadMarket();
  refreshLabels();
}

const marketSearchKey = (value) => value.toLowerCase().replaceAll('ı', 'i').normalize('NFD').replace(/[^a-z0-9]/g, '');

const composerDrawerTargets = {
  archive: 'history', journal: 'journal', backtest: 'validation', analysis: 'analysis-panel',
  pair: 'pair-compare', files: 'imports', settings: 'chart-settings', experiments: 'lab',
};

function dismissComposerPanels() {
  delete document.body.dataset.composerPanel;
  closeChartDrawer();
}

function openComposerPanel(panel) {
  if (!quickReading) return;
  dismissComposerPanels();
  if (panel === 'catalog') document.body.dataset.composerPanel = 'catalog';
  else if (panel === 'drawing' || panel === 'replay') {
    document.body.dataset.composerPanel = 'chart';
    if (!loadedInterval && view === 'bars') void loadMarket({ remember: false });
    if (panel === 'replay' && view === 'bars') {
      byId('replay').open = true;
      requestAnimationFrame(() => byId('replay').scrollIntoView({ block:'nearest' }));
    }
  } else if (composerDrawerTargets[panel]) {
    if (['backtest','pair','analysis'].includes(panel) && !loadedInterval && view === 'bars')
      void loadMarket({ remember: false });
    openChartDrawer(composerDrawerTargets[panel]);
  }
  const names = {
    archive: ['Archive', 'Arşiv'], journal: ['Journal', 'Günlük'], backtest: ['Backtest', 'Geçmiş testi'],
    analysis: ['Analysis', 'Analiz'], pair: ['Comparison tools', 'Kıyaslama araçları'], files: ['Files', 'Dosyalar'],
    settings: ['Settings', 'Ayarlar'], catalog:['Markets', 'Piyasalar'], drawing:['Chart details', 'Grafik ayrıntıları'],
    replay:['Candle replay', 'Mum tekrarı'], experiments:['AI experiments', 'Yapay zekâ denemeleri'],
  };
  composerNote = names[panel] ? phrase(...names[panel]) : '';
  if (!quickRequest) quickRequest = { type:'panel' };
  renderQuickReading();
}

function snapshotComparisonState() {
  const { symbol, interval } = imageMatchScope();
  return { visible: quickRequest?.type === 'image' && view === 'image' && composerCompareVisible,
    imageId: imageUrl, scope: { symbol, interval, broker: byId('broker-image-name').value.trim(), unsupported: screenshotMarket?.unsupported },
    match: imageMatch, axis: axisState === 'reading' ? 'reading' : effectivePriceScale() ?
      (automaticAxis === effectivePriceScale() ? 'auto' : 'manual') : 'missing',
    live: lastImageReference, position: Number(byId('image-match-position').value) };
}

function showComposerError(text) {
  composerNote = text;
  if (!quickRequest) quickRequest = { type:'panel' };
  renderQuickReading();
}

function startComposerPair(command) {
  pairQuery?.abort();
  pairQuery = new AbortController();
  const active = { type:'compare', name:command.instruments[0].name, interval:command.interval,
    other: command.instruments[1].name, status:'loading', companion: null };
  quickRequest = active;
  byId('lens').value = command.interval;
  selectInstrument(command.instruments[0]);
  const { group, symbol } = command.instruments[1];
  fetchBars(markets[group].symbols[symbol], command.interval,
    AbortSignal.any([pairQuery.signal, AbortSignal.timeout(12000)])).then(result => {
    if (quickRequest !== active) return;
    active.companion = result;
    active.status = 'ready';
    renderQuickReading();
  }).catch(() => {
    if (quickRequest === active) { active.status = 'error'; renderQuickReading(); }
  });
}

function openUploadedImage(file) {
  dismissComposerPanels();
  composerNote = '';
  composerQuestion = '';
  generalRequest?.abort();
  generalAnswer = '';
  pendingScreenshotPreview = '';
  pendingIntentProposal = null;
  pairQuery?.abort();
  imageRefQuery?.abort();
  lastImageReference = null;
  needsImageReference = false;
  composerCompareVisible = false;
  quickRequest = { type: 'image' };
  quickReading?.setInput('');
  void loadScreenshot(file);
}

function requestImageReference() {
  const scope = imageMatchScope();
  const instrument = instrumentsByName.get(scope.symbol);
  if (!instrument || !scope.interval || !isLiveInterval(scope.interval)) {
    showComposerError(phrase('Confirm the screenshot symbol and timeframe first.','Önce görselin sembolünü ve zaman dilimini doğrula.'));
    return;
  }
  imageRefQuery?.abort();
  const controller = imageRefQuery = new AbortController();
  const image = imageUrl;
  needsImageReference = true;
  lastImageReference = null;
  composerNote = phrase('Loading latest candles. This is not the screenshot date.', 'Son mumlar yükleniyor. Bu, ekran görüntüsünün tarihi değil.');
  renderQuickReading();
  fetchBars(markets[instrument.group].symbols[instrument.symbol], scope.interval,
    AbortSignal.any([controller.signal, AbortSignal.timeout(12000)])).then(({ source, series }) => {
    if (controller.signal.aborted || imageRefQuery !== controller || image !== imageUrl || quickRequest?.type !== 'image') return;
    const last = series.at(-1);
    lastImageReference = { requested:true, symbol:scope.symbol, interval:scope.interval, source,
      series, close:last?.[4], lastClosed:last?.[0], stale:!last || Date.now()/1000-last[0]>Number(scope.interval)*180 };
    composerNote = '';
    renderQuickReading();
  }).catch(() => {
    if (!controller.signal.aborted && quickRequest?.type === 'image' && image === imageUrl)
      showComposerError(phrase('Latest candles unavailable.', 'Son mum verisine ulaşılamadı.'));
  });
}

function composerQuestionContext() {
  const request = quickRequest;
  const marketReady = view==='bars' && state==='ready' && request && ['symbol','compare'].includes(request.type) &&
    request.name===currentSymbol()[0] && String(request.interval)===String(loadedInterval);
  const bars = marketReady ? revealed() : [];
  let companion = marketReady && request.type==='compare' && request.status==='ready' ? request.companion : null;
  let chartBars = bars;
  if (companion) {
    const [left,right]=alignComposerBars(bars,companion.series);
    if (left.length>=12) {
      chartBars=left; companion={symbol:request.other,source:companion.source,candles:right};
    } else companion=null;
  }
  const image = request?.type==='image' && view==='image' && !uploadState ? (() => {
    const scope=imageMatchScope();
    const candles=imageCandles.filter(Boolean);
    const scale=effectivePriceScale();
    return {symbol:scope.symbol,interval:scope.interval,bodies:candles.length,
      wicks:candles.filter(c=>c.upper<c.bodyTop || c.lower>c.bodyBottom).length,
      axis:axisState==='reading'?'reading':scale?(scale===automaticAxis?'auto':'manual'):'missing',
      match:imageMatch,source:imageMatch?.state==='match'?imageMatch.label:undefined,
      confidence:scope.symbol&&scope.interval&&scale?'estimated':'uncertain',
      bias:imageStructure?.hasWickCoverage?imageStructure.bias:'unknown'};
  })():null;
  const last=chartBars.at(-1);
  return {symbol:marketReady?request.name:undefined, interval:marketReady?request.interval:undefined,
    candles:chartBars, source:marketReady?source:undefined,
    stale:Boolean(marketReady&&source!=='CSV'&&last&&Date.now()/1000-last[0]>Number(request.interval)*3*60),
    verifiedVolume:false, comparison:companion,image};
}

function answerComposerQuestion(value) {
  if (!value) return null;
  const context=composerQuestionContext();
  const key=marketSearchKey(value);
  let candidate=false;
  if(context.image && /(?:candidate|eslesengrafik|adaygrafik|adaymumu)/.test(key)) {
    const m=context.image.match;
    if (m?.state !== 'match' || !m.candles?.length || m.market !== context.image.symbol || String(m.interval)!==String(context.image.interval)) {
      return phrase('No usable historical candidate is shown for this screenshot.', 'Bu görsel için kullanılabilir geçmiş aday grafiği yok.');
    }
    context.image=null;
    context.symbol=m.market;
    context.interval=m.interval;
    context.candles=m.candles;
    context.source=m.label;
    candidate=true;
  }
  const answer=answerGroundedQuestion(value, context, phrase,{price:priceText,time:timeLabel,
    percent:number=>new Intl.NumberFormat(language?'tr-TR':'en',{style:'percent',maximumFractionDigits:2,signDisplay:'exceptZero'}).format(number/100)});
  return candidate && answer ? phrase('Historical candidate, not a confirmed match: ', 'Geçmiş aday grafik, kesin eşleşme değil: ')+answer : answer;
}

function askComposerGeneral(value, { intent = false } = {}) {
  if (!value?.trim()) {
    showComposerError(phrase('Write “General question: …”.','“Genel soru: …” diye yaz.'));
    return;
  }
  if (!allowLocalGeneral) {
    pendingGeneralQuestion=value;
    showComposerError(phrase(
      'General questions use an experimental on-device model. First use downloads about 400 MB and requires WebGPU. It cannot browse and may be wrong. Type “Start local model” if you want to continue.',
      'Genel sorular için deneysel bir cihaz içi model var. İlk kullanımda yaklaşık 400 MB indirir ve WebGPU gerektirir. İnternette arama yapmaz, yanılabilir. Devam etmek için “Yerel modeli başlat” yaz.'));
    return;
  }
  pendingGeneralQuestion='';
  const job = generalRequest = new AbortController();
  showComposerError(phrase('Checking this device for local AI…','Cihazın yerel yapay zekâ desteği kontrol ediliyor…'));
  let progressShown=-1;
  const targeted=Boolean(intent && possibleAction(value));
  const viewed=quickRequest;
  const photo=imageUrl;
  const question=targeted ? actionSuggestionPrompt(value,viewed?.type) : value;
  import('./local-general.js?v=54').then(module=>module.askLocalGeneral(question,{
    signal:job.signal,
    onProgress: update=>{
      if (job.signal.aborted || generalRequest!==job) return;
      const step=Number.isFinite(update?.percent)?Math.floor(update.percent/10)*10:-1;
      if (update?.phase==='load' && step===progressShown && step>=0) return;
      progressShown=step;
      const phase = update?.phase==='load'?phrase('Downloading/loading the local model','Yerel model indiriliyor/yükleniyor') :
        update?.phase==='generate'?phrase('The local model is answering','Yerel model yanıt hazırlıyor') :
          phrase('Checking device support','Cihaz desteği kontrol ediliyor');
      showComposerError(phase + (step>=0 && update?.phase==='load'?' · %'+step:'…'));
    }
  })).then(answer=>{
    if (job.signal.aborted || generalRequest!==job) return;
    composerNote='';
    if (targeted) {
      const candidate=decodeActionSuggestion(answer,viewed?.type);
      if (candidate && viewed===quickRequest && photo===imageUrl) {
        pendingIntentProposal={candidate,viewed,photo};
        showComposerError(phrase('Did you mean: ','Şunu mu kastettin: ')+phrase(...candidate.text)+
          phrase('? Type “Apply” or “Cancel”. No action was taken.', '? “Uygula” veya “Vazgeç” yaz. Henüz hiçbir işlem yapmadım.'));
      } else showComposerError(phrase('I could not identify a supported action. Name the item and what you want to do.',
        'Hangi işlemi istediğini çıkaramadım. Neyi açmak, yenilemek ya da karşılaştırmak istediğini yaz.'));
      return;
    }
    generalAnswer=phrase('On-device AI, unverified: ','Cihaz içi yapay zekâ, doğrulanmamış: ')+answer;
    renderQuickReading();
  }).catch(error=>{
    if (job.signal.aborted || generalRequest!==job) return;
    const msg = error?.code==='unsupported' ? phrase('This browser does not have usable WebGPU. Chart and image answers still work without a model.',
      'Bu tarayıcıda kullanılabilir WebGPU yok. Grafik ve görsel soruları model olmadan çalışıyor.') :
      error?.code==='busy' ? phrase('The model is finishing an earlier request. Try again shortly.','Model önceki soruyu bitiriyor. Biraz sonra tekrar dene.') :
      phrase('Local AI could not answer. Check your connection or use the chart question mode.',
        'Cihaz içi model yanıt veremedi. Bağlantıyı kontrol et veya grafik sorusu sor.');
    showComposerError(msg);
  });
}

function applyContextualIntent(intent) {
  const active=quickRequest;
  const image=active?.type==='image' && view==='image' && Boolean(imageUrl);
  const market=active && ['symbol','compare'].includes(active.type) && view==='bars' &&
    instrumentsByName.has(active.name) && currentSymbol()[0]===active.name;
  const message=(en,tr)=>showComposerError(phrase(en,tr));
  if(intent.type==='blocked-trade') {
    message('No order was sent. This site reads charts; it is not connected to a trading account.',
      'Emir gönderilmedi. Bu site grafikleri okur; işlem hesabına bağlı değil.');
    return false;
  }
  if(intent.type==='no-action') {
    message('Nothing changed.','Hiçbir şey değiştirilmedi.');
    return false;
  }
  if(intent.type==='clarify-save') {
    message('Nothing saved yet. Do you mean the Journal or a candle file?','Henüz kaydetmedim. Günlüğe not mu, mum verisini dosya olarak mı istiyorsun?');
    return false;
  }
  if(intent.type==='clarify-repeat') {
    message('Which symbol should I apply it to? For example, “Do the same for ETH”.',
      'Aynı işi hangi sembole uygulayayım? Örneğin “Aynısını ETH’ye de yap”.');
    return false;
  }
  if(intent.type==='clarify-peer') {
    message('Which second market? For example, “Compare this with BTC”.','Hangi ikinci piyasa? Örneğin “Bunu BTC ile kıyasla”.');
    return false;
  }
  if(intent.type==='rescan-image'||(intent.type==='refresh-context'&&image)) {
    if(!image||uploadState==='reading') {
      message('Add an image, or wait for the current scan to finish.','Önce bir görsel ekle veya devam eden taramanın bitmesini bekle.');
      return false;
    }
    imageAxisRequest?.abort();
    imageAxisRequest=null;
    automaticAxis=null;
    axisState='';
    clearImageMatch();
    showComposerError(phrase('Reading the same image again…','Aynı görsel yeniden okunuyor…'));
    void scanSelection().finally(() => {
      if(quickRequest===active){ composerNote=''; renderQuickReading(); }
    });
    return true;
  }
  if((intent.type==='set-context-interval'||intent.type==='compare-context')&&(intent.interval==='unsupported'||intent.unsupported)) {
    message('Use 5 minutes, 1 hour or 4 hours. The existing chart was not changed.',
      '5 dakika, 1 saat veya 4 saat kullan. Açık grafik değiştirilmedi.');
    return false;
  }
  if(!market) {
    if(image && intent.type==='set-context-interval') message('The screenshot timeframe cannot be changed. To correct its label, enter e.g. “Image XAU/USD H4”.',
      'Görselin zaman dilimi değiştirilemez. Okunan etiketi düzeltmek için örneğin “Görsel XAU/USD H4” yaz.');
    else message('Open a market chart first, for example “Gold H4”.','Önce bir piyasa grafiği aç. Örneğin “Altın H4”.');
    return false;
  }
  if(intent.type==='replay-context') {
    if(state!=='ready'||bars.length<13) {message('Not enough closed candles for replay.','Mum tekrarı için yeterli kapanmış mum yok.');return false;}
    const shown=replayEnd??bars.length;
    const next=intent.move===0?bars.length:Math.max(12,Math.min(bars.length,shown+intent.move));
    if(next===shown&&intent.move!==0) {
      message('There is no further candle in that direction.','O yönde gösterilecek başka mum yok.');
      return false;
    }
    moveReplay(next);
    message(next===bars.length?'Showing the latest loaded closed candle.':'Moved within loaded closed candles.',
      next===bars.length?'Yüklenen en son kapanmış mum gösteriliyor.':'Yüklü kapanmış mumlar arasında ilerledim.');
    return true;
  }
  if(source==='CSV'&&intent.type==='refresh-context') {
    message('This chart comes from a CSV. Import a newer file to refresh it.','Bu grafik CSV’den geliyor. Yenilemek için daha yeni dosyayı içe aktar.');
    return false;
  }
  const repeat=intent.type==='repeat-context';
  const current=repeat?intent.target:instrumentsByName.get(active.name);
  const interval=String(intent.interval||active.interval);
  const peer=intent.type==='compare-context'?intent.other:active.type==='compare'?instrumentsByName.get(active.other):null;
  if(peer?.name===current.name) {message('The second symbol is already open. Name a different one.','İkinci sembol zaten açık. Farklı bir sembol söyle.');return false;}
  if(intent.type==='set-context-interval'&&interval===String(active.interval)) {
    message('That timeframe is already open.','O zaman dilimi zaten açık.');
    return true;
  }
  dismissComposerPanels();
  if(peer) startComposerPair({instruments:[current,peer],interval});
  else {
    pairQuery?.abort();
    quickRequest={type:'symbol',name:current.name,interval};
    byId('lens').value=interval;
    selectInstrument(current);
  }
  return true;
}

function submitQuickReading(value) {
  generalRequest?.abort();
  generalAnswer = '';
  const normalized = marketSearchKey(value);
  const pending=pendingIntentProposal;
  pendingIntentProposal=null;
  if (/^(uygula|apply|vazgec|cancel)$/.test(normalized)) {
    composerNote='';
    if(normalized==='vazgec'||normalized==='cancel') {
      showComposerError(phrase('Nothing changed.','Hiçbir şey değiştirilmedi.'));
    } else if (!pending || pending.viewed!==quickRequest || pending.photo!==imageUrl) {
      showComposerError(phrase('No current action is waiting for confirmation.','Onay bekleyen geçerli bir işlem yok.'));
    } else if (pending.candidate.panel) openComposerPanel(pending.candidate.panel);
    else applyContextualIntent(pending.candidate.intent);
    return;
  }
  const general=value.match(/^\s*(?:genel soru|general question)\s*:\s*(.*)$/iu);
  if (general) { askComposerGeneral(general[1]); return; }
  if (/^(yerelmodelibaslat|startlocalmodel)$/.test(normalized)) {
    if (!pendingGeneralQuestion) {
      showComposerError(phrase('Write a general question first.','Önce “Genel soru: …” diye yaz.'));
      return;
    }
    allowLocalGeneral=true;
    askComposerGeneral(pendingGeneralQuestion);
    return;
  }
  if (/^(yerelmodelikapat|closelocalmodel|stoplocalmodel)$/.test(normalized)) {
    allowLocalGeneral=false;
    pendingGeneralQuestion='';
    showComposerError(phrase('The local model is off.','Cihaz içi model modu kapalı.'));
    return;
  }
  if (/^(yardim|help|ne(yapabilirsin|sorabilirim))$/.test(normalized)) {
    showComposerError(phrase(
      'Try “Gold H4”, “What was the last close?”, “Compare BTC with ETH”, or attach an image and ask “What did the spider read?”. For other topics, write “General question: …”.',
      '“Altın H4”, “Son mum kaçtan kapattı?” veya “BTC ile ETH’yi kıyasla” yaz. Görsel ekleyip “Kaç fitil okundu?” da diyebilirsin. Başka konular için “Genel soru: …” yaz.'));
    return;
  }
  if (quickRequest?.type === 'image' && /^(orumcek|orumcegiac|crawleriac|spider|crawler)$/.test(normalized)) {
    openComposerPanel('drawing');
    return;
  }
  if (quickRequest?.type === 'image' && /^(guncelgrafigigoster|songrafigigoster|latestchart|currentchart)$/.test(normalized)) {
    requestImageReference();
    return;
  }
  if (['favoriler','favorilerimiac','favorileriac','favorites','openfavorites'].includes(normalized)) {
    openComposerPanel('drawing');
    const list = byId('watchlist');
    for (let node = list; node; node = node.parentElement) if (node instanceof HTMLDetailsElement) node.open = true;
    list?.scrollIntoView({ block:'nearest' });
    return;
  }
  if (['soncalismaalani','soncalismaalaniniac','lastworkspace','resumeworkspace'].includes(normalized)) {
    if (!lastWorkspace) showComposerError(phrase('No saved workspace.', 'Kayıtlı çalışma alanı yok.'));
    else { quickRequest = {type:'symbol', name:lastWorkspace.symbol, interval:String(lastWorkspace.interval)}; restoreWorkspace(); }
    return;
  }
  if (['atolye','atolyeyiac','yapayzekadenemeleri','workshop','openworkshop','aiexperiments'].includes(normalized)) {
    openComposerPanel('experiments');
    return;
  }
  const surrounding={symbol:quickRequest?.name,interval:quickRequest?.interval,kind:quickRequest?.type};
  const compound=planContextualFollowup(value,surrounding,instruments,q=>Boolean(answerGroundedQuestion(q,{},phrase)));
  if(compound) {
    composerNote='';
    composerQuestion='';
    if(applyContextualIntent(compound.action)) {composerQuestion=compound.question;renderQuickReading();}
    return;
  }
  const follow=interpretContextual(value,surrounding,instruments);
  if(follow) {
    composerNote='';
    if(['blocked-trade','no-action','clarify-repeat','clarify-save','clarify-peer'].includes(follow.type)) {
      applyContextualIntent(follow);
      return;
    }
    const repeatQuestion=follow.type==='repeat-context'?composerQuestion:'';
    composerQuestion='';
    if(applyContextualIntent(follow) && repeatQuestion) {composerQuestion=repeatQuestion;renderQuickReading();}
    return;
  }
  const plan=planComposerRequest(value,instruments);
  if(plan) {
    submitQuickReading(plan.action);
    composerQuestion=plan.question;
    renderQuickReading();
    return;
  }
  const command = parseQuickCommand(value, instruments);
  composerNote = '';
  if (command.error === 'unknown') {
    const request=quickRequest;
    const hasImage=request?.type==='image' && view==='image' && !uploadState;
    const preferComparison=hasImage && !/(?:candidate|adaygrafik|adaymumu|eslesengrafik)/.test(normalized) &&
      /(?:esles|arsiv|kaynak|tarih|neden|fark|ayris|timestamp|match|difference|source|date)/.test(normalized);
    const answer=preferComparison?null:answerComposerQuestion(value);
    if (answer) {
      composerQuestion=value;
      if(!request) quickRequest={type:'panel'};
      if(hasImage) composerCompareVisible ||= comparisonIntent(value)!=='unsupported';
      renderQuickReading();
      return;
    }
  }
  if (command.error) {
    if (command.error === 'empty') return;
    if (command.error === 'unknown' && quickRequest?.type === 'image' && view === 'image' && comparisonIntent(value) !== 'unsupported') {
      composerCompareVisible = true;
      composerQuestion='';
      quickRequest.question = value;
      renderQuickReading();
      return;
    }
    if (command.error==='unknown' && allowLocalGeneral) { askComposerGeneral(value,{intent:true}); return; }
    const messages = {
      unknown: ['I could not answer that from the open data. Try “Help” or prefix unrelated questions with “General question:”.',
        'Açık veriden buna yanıt bulamadım. Örnekler için “Yardım”, grafik dışı konular için “Genel soru: …” yaz.'],
      multiple: ['Enter one symbol or two with “compare”.', 'Bir sembol yaz ya da “kıyasla” ile iki sembol belirt.'],
      comparison: ['To compare markets, name both symbols.','İki piyasayı kıyaslamak için iki sembolü de yaz.'],
      timeframe: ['Use 5m, H1 or H4.', '5 dk, H1 veya H4 kullan.'],
    };
    showComposerError(phrase(...(messages[command.error] ?? messages.unknown)));
    return;
  }
  if (command.type === 'lock') { byId('lock-terminal').click(); return; }
  if (command.type === 'language') {
    quickReading.setInput('');
    if (!command.language || (command.language === 'tr') !== Boolean(language)) byId('language').click();
    return;
  }
  if (command.type === 'motion') {
    if (command.enabled) cosmicScene?.resume();
    else cosmicScene?.pause();
    showComposerError(command.enabled ? phrase('Motion resumed, unless reduced motion is set on your device.',
      'Cihazın azaltılmış hareket ayarı açık değilse sahne yeniden hareket eder.') : phrase('Scene motion paused.', 'Sahne hareketi durduruldu.'));
    return;
  }
  if (command.type === 'home') {
    dismissComposerPanels();
    pairQuery?.abort();
    imageRefQuery?.abort();
    if (quickRequest?.type === 'image') {
      ++upload;
      uploadMessage = null;
      releaseScreenshot();
      view = 'bars';
    }
    quickRequest = null;
    pendingScreenshotPreview = '';
    composerQuestion = '';
    pendingGeneralQuestion = '';
    quickReading.setInput('', true);
    renderQuickReading();
    window.scrollTo(0, 0);
    return;
  }
  if (command.type === 'upload') { byId('image').click(); return; }
  if (command.type === 'panel') {
    composerQuestion='';
    openComposerPanel(command.panel);
    return;
  }
  if (command.type === 'image-scope') {
    if (quickRequest?.type !== 'image' || view !== 'image') {
      showComposerError(phrase('Attach a chart screenshot first.', 'Önce bir grafik ekran görüntüsü ekle.'));
      return;
    }
    byId('image-match-symbol').value = command.instrument.name;
    byId('image-match-interval').value = command.interval;
    lastImageReference = null;
    needsImageReference = false;
    imageRefQuery?.abort();
    clearImageMatch();
    composerCompareVisible = true;
    void compareImageWithHistory();
    return;
  }
  if (command.type === 'followup') {
    if (quickRequest?.type === 'image' && view === 'image') {
      composerQuestion='';
      if (command.topic === 'image') { openComposerPanel('drawing'); return; }
      if (command.topic === 'graph') { requestImageReference(); return; }
      composerCompareVisible = true;
      if (!imageMatch && axisState !== 'reading' && command.topic === 'compare') void compareImageWithHistory();
      if (command.topic === 'divergence') quickRequest.question = phrase('Price difference','Fiyat farkı');
      else if (command.topic === 'summary') quickRequest.question = phrase('Summary','Özet');
      else quickRequest.question = '';
      renderQuickReading();
      return;
    }
    if (quickRequest?.type === 'compare' && ['compare','divergence','summary'].includes(command.topic)) {
      composerQuestion=command.topic==='divergence'?value:'';
      renderQuickReading();
      return;
    }
    if (quickRequest?.type === 'symbol' && ['summary','graph'].includes(command.topic)) {
      if(command.topic==='summary') composerQuestion=value;
      dismissComposerPanels(); renderQuickReading(); return;
    }
    showComposerError(phrase('Send a symbol, two symbols to compare, or add an image first.',
      'Önce bir sembol, kıyaslamak için iki sembol veya bir görsel gönder.'));
    return;
  }
  dismissComposerPanels();
  imageRefQuery?.abort();
  if (command.type === 'compare') { composerQuestion=command.topic==='divergence'?value:''; startComposerPair(command); return; }
  if (command.type !== 'read') return;
  pairQuery?.abort();
  composerQuestion = answerGroundedQuestion(value,{},phrase) ? value : '';
  quickRequest = { type:'symbol', name:command.instrument.name, interval:command.interval };
  byId('lens').value = command.interval;
  selectInstrument(command.instrument);
}

function renderQuickReading() {
  if (!quickReading || !composerPlot || !composerComparison) return;
  const type = quickRequest?.type;
  const formatters = { timeLabel, formatPrice: value => priceText(value, imageMatchScope().symbol || currentSymbol()[0]) };
  const display = (text = '', action = '', plots = []) => {
    composerPlot.update(plots);
    composerComparison.update(type === 'image' ? snapshotComparisonState() : { visible:false }, phrase, formatters);
    const answer=generalAnswer || answerComposerQuestion(composerQuestion);
    const showAnswer=Boolean(generalAnswer) || (type==='image' ? !uploadState && view==='image' : type==='symbol'||type==='compare' ? state==='ready' : true);
    const activeGeneral=generalRequest&&!generalRequest.signal.aborted;
    quickReading.show([showAnswer && answer ? answer : activeGeneral ? '' : text, composerNote].filter(Boolean).join(' '), action);
    quickReading.updateResultVisibility();
  };
  if (!type || type === 'panel') { display(); return; }
  if (type === 'image') {
    if (uploadState === 'error' || uploadState === 'reading') {
      const reading=uploadState==='reading';
      display(uploadMessage?.[language] || phrase('Reading screenshot…', 'Ekran görüntüsü okunuyor…'),'',reading ? [{
        title:phrase('Screenshot','Ekran görüntüsü'), detail:phrase('Reading candle traces','Mum izleri aranıyor'),
        sourceImage:pendingScreenshotPreview || undefined,
        spider:{phase:'reading', key:pendingScreenshotPreview||'upload-'+upload,
          status:phrase('Spider is scanning the screenshot','Örümcek ekran görüntüsünü tarıyor')},
      }] : []);
      return;
    }
    if (view !== 'image' || !imageUrl) { display(); return; }
    const model = snapshotComparisonState();
    const { symbol, interval } = model.scope;
    const name = [symbol, interval ? interval + phrase('m',' dk') : ''].filter(Boolean).join(' · ');
    const scopeInfo = name || phrase('Symbol and timeframe not confirmed', 'Sembol ve zaman dilimi doğrulanamadı');
    const detection = imageStructure?.bias === 'up' ? phrase('Visible structure rises', 'Görünen yapı yükseliyor') :
      imageStructure?.bias === 'down' ? phrase('Visible structure falls', 'Görünen yapı düşüyor') :
      imageStructure?.hasWickCoverage ? phrase('Visible structure is mixed', 'Görünen yapı karışık') :
      phrase('Not enough clear candle traces', 'Yeterli net mum izi yok');
    const scale = axisState === 'reading' || !axisState ? phrase('Reading price scale…', 'Fiyat ölçeği okunuyor…') :
      effectivePriceScale() ? phrase('Prices estimated from image','Fiyatlar görselden yaklaşık okundu') :
      phrase('Unclear scale; no levels estimated', 'Fiyat ölçeği belirsiz; seviye tahmin edilmedi');
    const format = value => priceText(value, symbol || currentSymbol()[0]);
    const detected=imageCandles.filter(Boolean);
    const scanPoints=detected.map(c=>[(c.left+c.right)/2,(c.bodyTop+c.bodyBottom)/2]);
    const canTrace=detected.length>=2 && Boolean(imageStructure);
    const spiderStatus = axisState==='reading' || !axisState ? phrase('Spider: reading price scale','Örümcek: fiyat ölçeğini okuyor') :
      canTrace ? phrase('Spider: '+detected.length+' candle traces','Örümcek: '+detected.length+' mum izi') :
        phrase('Spider: not enough clear traces','Örümcek: yeterli net mum izi yok');
    const plots = [{ title:phrase('Submitted screenshot','Gönderdiğin görsel'),
      detail:[scopeInfo,spiderStatus].join(' · '), sourceImage:imageUrl,
      spider:{phase:axisState==='reading'?'reading':canTrace?'tracing':'unavailable', key:imageUrl+':bars:'+detected.length,
        points:canTrace?scanPoints:[],status:spiderStatus} }];
    const historical = imageMatch?.state === 'match' && imageMatch.market === symbol && String(imageMatch.interval) === String(interval)
      && Boolean(effectivePriceScale()) && (imageMatch.provenance !== 'same-source' ||
        normalizeBroker(imageMatch.label) === normalizeBroker(model.scope.broker));
    if (historical) plots.push({ title:phrase('Historical candidate','Geçmişteki aday grafik'),
      detail:[imageMatch.label, timeLabel(imageMatch.start) + ' → ' + timeLabel(imageMatch.end)].join(' · '),
      bars:imageMatch.candles, interval, format,
      spider:{phase:'tracing',key:imageUrl+':candidate:'+imageMatch.start,status:phrase('Spider: historical candidate candles','Örümcek: geçmiş aday mumları')} });
    else if (needsImageReference && lastImageReference?.series?.length) plots.push({
      title:phrase('Latest chart · not matched','Son grafik · eşleşme değil'),
      detail:lastImageReference.source + ' · ' + timeLabel(lastImageReference.lastClosed),
      bars:lastImageReference.series, interval, format,
      spider:{phase:'tracing',key:imageUrl+':reference:'+lastImageReference.lastClosed,status:phrase('Spider: recent candles only','Örümcek: yalnızca son piyasa mumları')} });
    else plots.push({ title:phrase('Market chart','Piyasa grafiği'), text:axisState === 'reading' || imageMatch?.state === 'searching' ?
      phrase('Looking for the corresponding period…','İlgili dönem aranıyor…') :
      phrase('No matching period shown. You can type “Latest chart” to see the recent market separately.',
        'Eşleşen dönem gösterilemiyor. Son piyasa verisini ayrı görmek için “Güncel grafiği göster” yazabilirsin.') });
    let answer = [scopeInfo, detection, scale].join(' · ') + '.';
    if (model.visible && quickRequest.question) {
      const response = describeQuickComparison(model, phrase, formatters, quickRequest.question);
      if (response.answer) answer = response.answer;
    }
    display(answer, composerCompareVisible || axisState === 'reading' ? '' : phrase('Compare charts', 'Grafikleri kıyasla'), plots);
    return;
  }
  const { name, interval } = quickRequest;
  const heading = name + ' · ' + interval + phrase('m', ' dk');
  if (name !== currentSymbol()[0] || interval !== loadedInterval || view !== 'bars') {
    display(heading + ' · ' + phrase('Send again to refresh this reading.', 'Bu okumayı yenilemek için tekrar gönder.'));
    return;
  }
  const last = revealed().at(-1);
  if (state !== 'ready' || !last) {
    display(heading + ' · ' + (state === 'loading' ? phrase('Loading closed candles…', 'Kapanmış mumlar yükleniyor…') :
      phrase('Could not get enough closed candles. No assessment.', 'Yeterli kapanmış mum alınamadı. Değerlendirme yapılmadı.')), '', state==='loading' ? [{
        title:heading,spider:{phase:'reading', key:heading+':loading',
          status:phrase('Waiting for closed candles','Kapanmış mumlar bekleniyor')},
      }] : []);
    return;
  }
  const plot = (symbol, rows, provenance) => ({
    title:symbol + ' · ' + interval + phrase('m', ' dk'),
    detail:provenance + ' · ' + timeLabel(rows.at(-1)[0]), bars:rows, interval, format:price => priceText(price,symbol),
    spider:{phase:'tracing',key:symbol+':'+interval+':'+rows.at(-1)[0],
      status:phrase('Spider: '+Math.min(96,rows.length)+' closed candles','Örümcek: '+Math.min(96,rows.length)+' kapanmış mum')},
  });
  let plots = [plot(name, revealed(), source)];
  if (type === 'compare') {
    const { other, companion, status } = quickRequest;
    if (source === 'CSV') { display(phrase('An imported chart is open. Send both market symbols again.','İçe aktarılan grafik açık. Kıyaslamak için iki piyasa sembolünü tekrar yaz.'), '', plots); return; }
    if (status !== 'ready') {
      display(status === 'loading' ? phrase('Loading the second market…','İkinci piyasa yükleniyor…') :
        phrase('Could not load the second market.','İkinci piyasa yüklenemedi.'), '', plots);
      return;
    }
    const [a,b] = alignComposerBars(revealed(), companion.series);
    if (a.length < 12) { display(phrase('Fewer than 12 matching closed candles.','Ortak kapanmış mum sayısı 12’den az.'), '', plots); return; }
    plots = [plot(name,a,source),plot(other,b,companion.source)];
    const movement = new Intl.NumberFormat(language ? 'tr-TR' : 'en', {style:'percent', maximumFractionDigits:2,signDisplay:'exceptZero'});
    const periods = [[name,a],[other,b]].map(([symbol,rows]) => symbol + ' ' +
      (rows[0][1] > 0 ? movement.format(rows.at(-1)[4]/rows[0][1]-1) : '—'));
    display(a.length + phrase(' common candles · ', ' ortak mum · ') + periods.join(' · '), '', plots);
    return;
  }
  const changes = analysis;
  const direction = !changes ? phrase('Not enough candles to assess structure','Yapıyı değerlendirmek için yeterli mum yok') :
    changes.highShift > changes.atr * .25 && changes.lowShift > changes.atr * .25 ? phrase('Highs and lows are rising', 'Tepeler ve dipler yükseliyor') :
    changes.highShift < -changes.atr * .25 && changes.lowShift < -changes.atr * .25 ? phrase('Highs and lows are falling', 'Tepeler ve dipler düşüyor') :
      phrase('Price structure is mixed', 'Fiyat yapısı karışık');
  display([phrase('Last close ', 'Son kapanış ') + priceText(last[4]), direction].join(' · '), '', plots);
}

function renderChartAnswer() {
  const answer = byId('question-answer');
  if (!chartQuestion) {
    answer.textContent = '';
    return;
  }
  const { name, interval } = chartQuestion;
  if (!name) {
    answer.textContent = phrase('Enter a known symbol such as EUR/JPY or XAU/USD.', 'EUR/JPY veya XAU/USD gibi listede yer alan bir sembol gir.');
    return;
  }
  if (name !== currentSymbol()[0] || interval !== loadedInterval || view !== 'bars' || (source === 'CSV' && state === 'ready')) {
    answer.textContent = phrase('Submit again to open the matching market feed.', 'Eşleşen piyasa grafiğini açmak için soruyu tekrar gönder.');
    return;
  }
  if (state !== 'ready' || !analysis) {
    answer.textContent = state === 'loading' ? phrase('Loading closed candles…', 'Kapanmış mumlar yükleniyor…') :
      phrase('There are too few candles to assess this chart.', 'Bu grafiği değerlendirmek için yeterli mum yok.');
    return;
  }
  const stats = analysis;
  const threshold = stats.atr * .25;
  const direction = stats.highShift > threshold && stats.lowShift > threshold ? phrase('Highs and lows are rising.', 'Tepeler ve dipler yükseliyor.') :
    stats.highShift < -threshold && stats.lowShift < -threshold ? phrase('Highs and lows are falling.', 'Tepeler ve dipler düşüyor.') :
      phrase('Price structure is mixed.', 'Fiyat yapısı karışık.');
  const last = revealed().at(-1);
  const parts = [
    name + ' · ' + interval + phrase('m', ' dk') + ' · ' + source + ' · ' + timeLabel(last[0]),
  ];
  if (chartQuestion.intent === 'pressure') {
    const bodies = revealed().slice(-12).map((bar) => bar[4] - bar[1]);
    const up = bodies.reduce((total, value) => total + Math.max(0, value), 0);
    const down = bodies.reduce((total, value) => total + Math.max(0, -value), 0);
    if (up + down > 0) {
      const share = Math.round(up / (up + down) * 100);
      parts.push(phrase('Body size over the last 12 closed candles', 'Son 12 kapanmış mumun gövde büyüklüğü') +
        ' · ' + phrase('Up ', 'Yükseliş ') + share + '% · ' + phrase('Down ', 'Düşüş ') + (100 - share) + '%.');
    }
    parts.push(direction);
  } else if (chartQuestion.intent === 'timeframes') {
    parts.push(direction);
    const higher = stats.higher;
    parts.push(higher ? stats.higherInterval + phrase('m structure ', ' dakikalık yapı ') +
      (higher.direction > 0 ? phrase('rising', 'yükselişte') : higher.direction < 0 ? phrase('falling', 'düşüşte') : phrase('mixed', 'karışık')) + '.' :
      phrase('Too few complete higher-timeframe candles.', 'Üst zaman dilimi için yeterli kapanmış mum yok.'));
  } else {
    parts.push(direction, phrase('Recent band ', 'Son fiyat bandı ') + priceText(stats.low) + '–' + priceText(stats.high) + '.');
  }
  if (chartQuestion.intent === 'levels' && stats.setup) {
    parts.push([phrase('Entry', 'Giriş') + ' ' + priceText(stats.entry), 'SL ' + priceText(stats.stop), 'TP ' + priceText(stats.target)].join(' · ') + '.');
  }
  parts.push(scenarioReason(stats));
  answer.textContent = parts.join(' ');
}

byId('question-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const input = byId('question-input').value;
  const key = marketSearchKey(input);
  const tokens = input.split(/[^\p{L}\p{N}]+/u).map(marketSearchKey);
  const explicit = instruments.find(({ name }) => key.includes(marketSearchKey(name)));
  const named = instruments.find(({ aliases }) => aliases.some((alias) => tokens.includes(marketSearchKey(alias))));
  const instrument = explicit || named;
  const intent = /baski|alici|satici|pressure|buyers|sellers/.test(key) ? 'pressure' :
    /scalp.*swing|swing.*scalp|timeframes|zamandilimi|ustzaman/.test(key) ? 'timeframes' :
      /hedef|giris|target|entry|stop|takeprofit/.test(key) ? 'levels' : 'summary';
  if (!key) return;
  const interval = intent === 'timeframes' ? byId('lens').value :
    /\b(?:scalp|m5|5\s*(?:m|dk|min|dakika(?:da|l[ıi]k)?))\b/i.test(input) ? '5' :
    /\b(?:swing|h4|4\s*(?:h|sa|saat(?:te|lik)?))\b/i.test(input) ? '240' :
      /\b(?:h1|1\s*(?:h|sa|saat(?:te|lik)?)|day trade)\b/i.test(input) ? '60' : byId('lens').value;
  chartQuestion = { name: instrument?.name || currentSymbol()[0], interval, intent };
  if (!instrument && interval === loadedInterval && source !== 'CSV' && view === 'bars') {
    renderChartAnswer();
    return;
  }
  byId('lens').value = interval;
  if (instrument) selectInstrument(instrument);
  else loadMarket();
});

function marketButton(instrument) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = instrument.name;
  if (instrument.aliases.length) button.title = instrument.aliases[language];
  button.setAttribute('aria-pressed', String(instrument.name === currentSymbol()[0]));
  button.addEventListener('click', () => selectInstrument(instrument));
  return button;
}

function renderMarketCatalog() {
  if (!byId('market-catalog').open) return;
  const matches = instruments.filter((instrument) => instrument.filter === marketFilter);
  byId('market-catalog-count').textContent = matches.length + phrase(' symbols', ' sembol');
  byId('market-catalog-list').replaceChildren(...matches.map(marketButton));
  byId('market-filters').querySelectorAll('button').forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.marketFilter === marketFilter)));
  renderSnapshot();
}

function renderSnapshot() {
  const kind = Object.hasOwn(marketSnapshots, marketFilter) ? marketFilter : 'forex';
  const isCurrent = snapshotKind === kind;
  const status = byId('snapshot-status');
  const list = byId('snapshot-list');
  list.replaceChildren();
  if (!isCurrent) {
    status.textContent = '';
    return;
  }
  if (!snapshot) {
    status.textContent = phrase('Loading biquote quotes…', 'biquote kotasyonları yükleniyor…');
    return;
  }
  if (snapshot.error) {
    status.textContent = phrase('Quotes unavailable. Try again.', 'Kotasyonlara ulaşılamadı. Tekrar dene.');
    return;
  }
  status.textContent = phrase('biquote · latest available quotes', 'biquote · son alınabilen kotasyonlar');
  for (const name of marketSnapshots[kind]) {
    const instrument = instrumentsByName.get(name);
    const item = snapshot[instrument.code];
    const card = marketButton(instrument);
    const title = name + (instrument.aliases.length ? ' · ' + instrument.aliases[language] : '');
    const label = Object.assign(document.createElement('strong'), { textContent: title });
    const details = document.createElement('span');
    const stamp = Date.parse(item?.lastQuoteAt || item?.timestamp);
    if (Number.isFinite(item?.mid) && item.mid > 0 && Number.isFinite(stamp)) {
      details.textContent = priceText(item.mid, name);
      const change = Number.isFinite(item.dayDiffPercent) ? new Intl.NumberFormat(language ? 'tr-TR' : 'en', {
        style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 2,
      }).format(item.dayDiffPercent / 100) : '';
      const meta = document.createElement('small');
      const state = item.marketState === 'closed' ? phrase('Closed', 'Kapalı') : item.stale ? phrase('Older quote', 'Eski kotasyon') : '';
      meta.textContent = [change, state, timeLabel(stamp / 1000)].filter(Boolean).join(' · ');
      card.replaceChildren(label, details, meta);
    } else {
      details.textContent = phrase('Quote unavailable', 'Kotasyon yok');
      card.replaceChildren(label, details);
    }
    list.append(card);
  }
}

async function loadSnapshot() {
  const selected = ++snapshotRequest;
  snapshotKind = Object.hasOwn(marketSnapshots, marketFilter) ? marketFilter : 'forex';
  const parameters = new URLSearchParams();
  marketSnapshots[snapshotKind].forEach((name) => parameters.append('symbols', instrumentsByName.get(name).code));
  snapshot = null;
  renderSnapshot();
  try {
    const response = await fetch('https://biquote.io/api/latest?' + parameters, { signal: AbortSignal.timeout(8000) });
    if (!response.ok) throw Error('quote');
    const result = await response.json();
    if (selected === snapshotRequest) snapshot = result;
  } catch {
    if (selected === snapshotRequest) snapshot = { error: true };
  }
  if (selected === snapshotRequest) renderSnapshot();
}

function renderSymbols() {
  const selected = currentSymbol()[0];
  const pin = byId('pin-symbol');
  const pinned = watchlist.includes(selected);
  pin.textContent = pinned ? phrase('Remove from watchlist', 'İzleme listesinden çıkar') : phrase('Pin to watchlist', 'İzleme listesine ekle');
  pin.setAttribute('aria-pressed', String(pinned));
  byId('watchlist').replaceChildren(...watchlist.flatMap((name) => {
    const instrument = instrumentsByName.get(name);
    return instrument ? [marketButton(instrument)] : [];
  }));
  const query = marketSearchKey(byId('market-search').value);
  const results = byId('market-results');
  results.hidden = !query;
  const matches = query ? instruments.filter(({ name, category, aliases }) => {
    return [name, ...category, ...aliases].some((value) => marketSearchKey(value).includes(query));
  }) : [];
  results.replaceChildren(...matches.map(marketButton));
  if (query && !matches.length) results.textContent = phrase('No matching symbol', 'Eşleşen sembol yok');
  renderMarketCatalog();
}

function refreshLabels() {
  updateWorkspaceShortcuts(phrase, lastWorkspace);
  localizeWorkshopLab();
  quickReading?.refresh(phrase);
  labelArchivePicker();
  updateDrawerHeading();
  localizeBrokerControls(byId, phrase);
  renderDataImports();
  document.querySelectorAll('[data-tr]').forEach((element) => {
    element.dataset.en ??= element.textContent;
    element.textContent = language ? element.dataset.tr : element.dataset.en;
  });
  document.documentElement.lang = language ? 'tr' : 'en';
  byId('csv-status').textContent = csvMessage?.[language] || '';
  byId('quick-image').title = phrase('You can also paste a screenshot or drop it on the chart.', 'Ekran görüntüsünü yapıştırabilir veya grafiğe sürükleyebilirsin.');
  byId('question-input').placeholder = phrase('How is XAU/USD on 1h?', 'Altın 1 saatte nasıl?');
  byId('language').textContent = language ? 'EN' : 'TR';
  byId('language').setAttribute('aria-label', language ? 'English' : 'Türkçe');
  const accessible = {
    chart: ['OHLC candlestick chart', 'OHLC mum grafiği'],
    'chart-types': ['Chart type', 'Grafik türü'],
    capture: ['Selected chart screenshot', 'Seçilen grafik görüntüsü'],
    replay: ['Candle replay', 'Mum tekrarı'],
    'replay-position': ['Replay position', 'Tekrar konumu'],
    'scan-progress': ['Scan progress', 'Tarama ilerlemesi'],
    'history-file': ['Archive CSV', 'Arşiv CSV dosyası'],
    'image-match-chart': ['Matched candles with image closes', 'Eşleşen mumlar ve görsel kapanışları'],
    'history-chart': ['Historical match, before and after', 'Geçmiş örneğin öncesi ve sonrası'],
    'constellations': ['Markets', 'Piyasalar'],
    annotation: ['Chart annotation', 'Grafik işareti'],
    'resize-chart': ['Resize chart height', 'Grafik yüksekliğini değiştir'],
    'height-down': ['Decrease chart height', 'Grafiği kısalt'],
    'height-up': ['Increase chart height', 'Grafiği uzat'],
    image: ['Chart image', 'Grafik görüntüsü'],
    'market-search': ['Find a symbol', 'Sembol ara'],
    'drawer-nav': ['Chart tools', 'Grafik araçları'],
    events: ['Activity log', 'İşlem günlüğü'],
  };
  Object.entries(accessible).forEach(([id, labels]) => byId(id).setAttribute(id === 'capture' ? 'alt' : 'aria-label', labels[language]));
  document.querySelectorAll('.cluster').forEach((button, index) => {
    button.textContent = language ? markets[index].tr : markets[index].name;
    button.setAttribute('aria-pressed', String(groupIndex === index));
  });
  document.querySelectorAll('#layers button').forEach((button) => {
    button.textContent = layerNames[button.dataset.layer][language];
  });
  renderEvents();
  fillSymbols();
  const comparisonSelect = byId('pair-choice');
  comparisonSelect.replaceChildren(new Option(phrase('Automatic comparison', 'Otomatik karşılaştırma'), ''),
    ...markets.map((market, index) => {
      const group = document.createElement('optgroup');
      group.label = language ? market.tr : market.name;
      group.append(...instruments.filter((instrument) => instrument.group === index).map((instrument) =>
        new Option(instrument.name, instrument.name)));
      return group;
    }));
  comparisonSelect.value = pairChoice;
  const imageSymbol = byId('image-match-symbol');
  const savedImageSymbol = imageSymbol.value;
  imageSymbol.replaceChildren(new Option(phrase('Automatic', 'Otomatik'), ''),
    ...instruments.map(({ name }) => new Option(name, name)));
  imageSymbol.value = savedImageSymbol;
  renderJournal();
  renderSymbols();
  renderChartDisplay();
  renderSceneMotion();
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
    if (index === 1 || index === 2 || market.filter) {
      marketFilter = market.filter || (index === 2 ? 'metals' : 'major');
      byId('market-catalog').open = true;
    }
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
  button.setAttribute('aria-pressed', String(enabled.has(layer)));
  button.addEventListener('click', () => {
    spotlight = '';
    activePreset = '';
    if (enabled.has(layer)) enabled.delete(layer);
    else enabled.add(layer);
    button.setAttribute('aria-pressed', String(enabled.has(layer)));
    resetTrace();
    renderLab(view === 'bars' ? analysis : null);
    draw();
  });
  byId('layers').append(button);
});
byId('chart-presets').addEventListener('click', (event) => {
  const preset = event.target.closest('button')?.dataset.preset;
  if (!preset || !chartPresets[preset]) return;
  activePreset = preset;
  spotlight = '';
  enabled.clear();
  chartPresets[preset].forEach((layer) => enabled.add(layer));
  resetTrace();
  renderLab(view === 'bars' ? analysis : null);
  draw();
});
byId('chart-types').addEventListener('click', (event) => {
  const type = event.target.closest('button')?.dataset.chartType;
  if (!type || type === chartType) return;
  chartType = type;
  byId('chart-types').querySelectorAll('button').forEach((button) =>
    button.setAttribute('aria-pressed', String(button.dataset.chartType === type)));
  draw();
});

function showBrokerChart(data, label, interval) {
  renewMarketRequest();
  stopReplay();
  showUploadStatus(null);
  resetTrace();
  view = 'bars';
  releaseScreenshot();
  state = 'ready';
  source = 'CSV';
  chartBroker = label;
  rememberWorkspace(currentSymbol()[0], interval, label);
  loadedInterval = String(interval);
  feedWarning = false;
  historyResult = null;
  historyMatch = null;
  historyMessage = null;
  comparisonBars = [];
  comparisonState = 'error';
  hovered = null;
  bars = data.slice(-720);
  replayEnd = null;
  chartOffset = 0;
  closeChartDrawer();
  render();
  trace();
}

byId('csv').addEventListener('change', async (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (!file) return;
  const selected = ++upload;
  pendingImports.chart = null;
  renderDataImports();
  const interval = Number(byId('lens').value);
  const inputs = brokerFields('chart');
  csvMessage = null;
  byId('csv-status').textContent = '';
  try {
    if (file.size > 3000000) throw new Error('size');
    const incoming = await parseCsvFile(file, interval, inputs, false);
    if (selected !== upload) return;
    pendingImports.chart = {
      symbol: currentSymbol()[0], version: selected, interval, inputs, label: inputs[0],
      zone: inputs[1] || 'UTC', before: source === 'CSV' ? bars : [], plan: planArchiveImport([], [incoming], interval),
    };
    renderDataImports();
  } catch (error) {
    if (selected !== upload) return;
    const issues = {
      interval: ['CSV interval differs from the chart. Choose the matching timeframe first.', 'CSV zaman dilimi grafikle uyuşmuyor. Önce uygun zaman dilimini seç.'],
      size: ['Choose a CSV under 3 MB.', '3 MB altında bir CSV seç.'],
    };
    csvMessage = brokerImportIssue(error) ?? issues[error.message] ?? ['Check CSV dates, duplicate rows and OHLC values.', 'CSV tarihlerini, yinelenen satırları ve OHLC değerlerini kontrol et.'];
    byId('csv-status').textContent = csvMessage[language];
  }
});

function useImageResult(result) {
  clearImageMatch();
  imageMarks = result.marks;
  imageEvidence = result.points;
  imageCandles = result.candles;
  imageGaps = scanGaps(imageEvidence, imageCandles);
  imageStructure = measureImageStructure(result.candles);
  imageScenarios = imageStructure ? screenshotScenarios(result.points, result.marks) : null;
  imageSide = byId('image-palette').value !== 'mono' && imageScenarios && imageScenarios.bias === imageStructure.bias ? imageStructure.bias : 'wait';
}

function imagePoint(event) {
  return imagePosition(event.offsetX, event.offsetY, imageBounds(chart.clientWidth, chart.clientHeight));
}

function corners(first, second) {
  return [Math.min(first[0], second[0]), Math.min(first[1], second[1]), Math.abs(first[0] - second[0]), Math.abs(first[1] - second[1])];
}

function stopSelecting() {
  focusCorner = null;
  focusCursor = null;
  byId('focus').setAttribute('aria-pressed', 'false');
}

async function scanSelection() {
  if (view !== 'image' || !capture.naturalWidth || uploadState === 'reading') return;
  stopSelecting();
  resetTrace();
  const region = focusArea;
  const selected = imageUrl;
  const job = startCandleScan();
  scanPending = true;
  scanError = false;
  showPhase('hunt', 0);
  useImageResult({ marks: [], points: [], candles: [] });
  render();
  try {
    const result = await scanScreenshot(capture, region || undefined, byId('image-palette').value, job.signal);
    if (candleRequest !== job || view !== 'image' || selected !== imageUrl) return;
    useImageResult(result);
    if (!axisState) readScreenshotAxis();
  } catch {
    if (candleRequest !== job) return;
    scanError = true;
  } finally {
    if (candleRequest === job) {
      candleRequest = null;
      scanPending = false;
      render();
      trace();
    }
  }
}

function startCandleScan() {
  candleRequest?.abort();
  return candleRequest = new AbortController();
}

function releaseScreenshot() {
  candleRequest?.abort();
  candleRequest = null;
  scanPending = false;
  scanError = false;
  uploadState = '';
  keyboardImagePoint = null;
  inspectingImage = true;
  imageDisplayMode = 'detected';
  screenshotViewport = { ...defaultScanViewport };
  if (viewportDrag) chart.classList.remove('dragging');
  viewportDrag = null;
  suppressImageClickUntil = 0;
  evidenceVisible = true;
  byId('evidence').setAttribute('aria-pressed', 'true');
  imageAxisRequest?.abort();
  imageAxisRequest = null;
  if (!imageUrl) return;
  capture.removeAttribute('src');
  URL.revokeObjectURL(imageUrl);
  imageUrl = '';
  imageMatch = null;
}

function returnToMarket() {
  ++upload;
  uploadMessage = null;
  uploadState = '';
  resetTrace();
  view = 'bars';
  releaseScreenshot();
  if (state === 'loading') loadMarket();
  else render();
}

function showUploadStatus(message) {
  uploadMessage = message;
  byId('image-upload-status').textContent = message?.[language] || '';
  renderScreenshotReview();
  renderQuickReading();
}

async function loadScreenshot(file) {
  const selected = ++upload;
  const issues = {
    empty: ['The image file is empty.', 'Görsel dosyası boş.'],
    size: ['Choose a screenshot under 12 MB.', '12 MB altında bir ekran görüntüsü seç.'],
    type: ['Choose a PNG, JPEG or WebP screenshot.', 'PNG, JPEG veya WebP ekran görüntüsü seç.'],
    small: ['The image is too small to read a chart. Choose the original screenshot.', 'Görsel bir grafik okumak için fazla küçük. Orijinal ekran görüntüsünü seç.'],
    dimensions: ['The image is very large. Crop the screenshot to the chart.', 'Görsel çok büyük. Ekran görüntüsünü grafik alanına kırp.'],
    decode: ['The image could not be opened. Export a new PNG, JPEG or WebP file.', 'Görsel açılamadı. Yeni bir PNG, JPEG veya WebP dosyası kaydet.'],
    scan: ['This screenshot could not be scanned. Try a smaller crop.', 'Bu ekran görüntüsü taranamadı. Daha küçük bir alanla dene.'],
  };
  const job = startCandleScan();
  // Obsolete work must not keep the next image waiting.
  imageAxisRequest?.abort();
  imageAxisRequest = null;
  if (axisState === 'reading') axisState = '';
  scanPending = false;
  scanError = false;
  uploadState = 'reading';
  showUploadStatus(['Reading screenshot…', 'Ekran görüntüsü okunuyor…']);
  let url;
  let failure = checkScreenshotFile(file);
  try {
    if (failure) throw new Error(failure);
    failure = 'decode';
    url = URL.createObjectURL(file);
    const preview = new Image();
    preview.src = url;
    await preview.decode();
    if (selected !== upload || candleRequest !== job) return;
    failure = checkScreenshotDimensions(preview.naturalWidth, preview.naturalHeight);
    if (failure) throw new Error(failure);
    pendingScreenshotPreview = url;
    renderQuickReading();
    failure = 'scan';
    const result = await scanScreenshot(preview, undefined, 'standard', job.signal);
    if (selected !== upload || candleRequest !== job) return;
    candleRequest = null;
    byId('image-palette').value = 'standard';
    byId('image-axis-side').value = 'auto';
    renewMarketRequest();
    stopReplay();
    resetTrace();
    releaseScreenshot();
    uploadState = 'reading';
    imageUrl = url;
    pendingScreenshotPreview = '';
    url = undefined;
    capture.src = imageUrl;
    view = 'image';
    resetCalibration();
    automaticAxis = null;
    axisReason = null;
    axisState = '';
    screenshotMarket = null;
    byId('image-match-symbol').value = '';
    byId('image-match-interval').value = '';
    byId('broker-image-name').value = '';
    byId('image-match-scope').open = false;
    focusArea = null;
    stopSelecting();
    useImageResult(result);
    manualLines = [];
    log('Screenshot inspected on this device', 'Ekran görüntüsü bu cihazda incelendi');
    stage.classList.remove('incoming');
    failure = 'decode';
    await capture.decode();
    if (selected !== upload) return;
    uploadState = '';
    showUploadStatus(null);
    const animate = motionAllowed() && imageDisplayMode === 'estimated';
    progress = animate ? 0 : 1;
    evidenceFraction = animate ? 0 : 1;
    showPhase(animate ? 'intake' : imageMarks.length ? 'ready' : 'unclear', animate ? 0 : 1);
    closeChartDrawer();
    render();
    readScreenshotAxis();
    if (!document.body.classList.contains('composer-mode') && !document.body.classList.contains('quick-mode')) (byId('scan-review-title') ?? stage).scrollIntoView({ block: 'start', behavior: reduced.matches ? 'instant' : 'smooth' });
    if (animate) {
      stage.classList.add('incoming');
      setTimeout(() => {
        if (selected !== upload) return;
        stage.classList.remove('incoming');
        if (!motionAllowed() || scanPending) return;
        trace();
      }, 1000);
    } else trace();
  } catch {
    if (selected === upload && !job.signal.aborted) {
      uploadState = 'error';
      pendingScreenshotPreview = '';
      showUploadStatus(issues[failure] ?? issues.decode);
    }
  } finally {
    if (candleRequest === job) candleRequest = null;
    if (url) URL.revokeObjectURL(url);
  }
}

byId('quick-image').addEventListener('click', () => byId('image').click());
byId('image').addEventListener('change', (event) => {
  const file = event.target.files[0];
  event.target.value = '';
  if (file) openUploadedImage(file);
});
stage.addEventListener('dragover', (event) => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  event.dataTransfer.dropEffect = 'copy';
  stage.classList.add('upload-hover');
});
stage.addEventListener('dragleave', (event) => {
  if (!stage.contains(event.relatedTarget)) stage.classList.remove('upload-hover');
});
stage.addEventListener('drop', (event) => {
  if (!event.dataTransfer.types.includes('Files')) return;
  event.preventDefault();
  stage.classList.remove('upload-hover');
  const file = event.dataTransfer.files[0];
  if (file) loadScreenshot(file);
});
document.addEventListener('paste', (event) => {
  if (event.target.closest?.('input, textarea, [contenteditable]')) return;
  const file = [...(event.clipboardData?.files || [])].find((item) => item.type.startsWith('image/'));
  if (!file) return;
  event.preventDefault();
  openUploadedImage(file);
});

function restingQuote() {
  if (!bars.length) return '';
  if (chartOffset) return phrase('Analysis still uses the replay cursor or latest candle.', 'Analiz, tekrar konumundaki veya son mumdaki veriyi kullanıyor.');
  return phrase('Close', 'Kapanış') + ' ' + priceText(revealed().at(-1)[4]);
}

function updateNavigation() {
  byId('chart-older').disabled = chartOffset >= maximumOffset();
  byId('chart-newer').disabled = chartOffset === 0;
  byId('chart-edge').disabled = chartOffset === 0;
  const strip = byId('chart-context');
  strip.hidden = view !== 'bars' || !bars.length;
  if (strip.hidden) {
    updateProvenance(importUI, null, null, phrase, timeLabel, priceText);
    return;
  }
  const end = (replayEnd ?? bars.length) - chartOffset;
  const first = bars[Math.max(0, end - chartWindow())][0];
  const last = bars[end - 1][0];
  const minutes = Number(loadedInterval);
  const old = source !== 'CSV' && replayEnd === null &&
    Date.now() / 1000 - bars.at(-1)[0] - minutes * 60 > Math.max(1200, minutes * 120);
  const mode = replayEnd !== null ? phrase('Replay', 'Mum tekrarı') : chartOffset ? phrase('Historical view', 'Geçmiş görünüm') :
    source === 'CSV' ? '' : old ? phrase('Older feed', 'Eski veri') : phrase('Latest closed candles', 'Son kapanan mumlar');
  const interval = minutes >= 60 ? (minutes / 60) + phrase('h', ' sa') : minutes + phrase('m', ' dk');
  byId('chart-feed').textContent = [source === 'CSV' ? timeSource(chartBroker) + ' · ' + interval : source + ' · ' + interval, mode, 'UTC'].filter(Boolean).join(' · ');
  const window = new Intl.DateTimeFormat(language ? 'tr-TR' : 'en-GB', {
    timeZone: 'UTC', dateStyle: 'medium', timeStyle: 'short',
  }).formatRange(first * 1000, last * 1000);
  byId('chart-period').textContent = window + ' UTC';
  byId('feed-warning').textContent = feedWarning ? phrase('Refresh failed · last candles kept', 'Yenileme başarısız · son mumlar korunuyor') : '';
  strip.classList.toggle('older-feed', old || feedWarning);
  const badge = ageState({ source, interval: minutes, lastOpen: last, now: Date.now() / 1000,
    replay: replayEnd !== null, panned: chartOffset !== 0, refreshFailed: feedWarning });
  badge.source = source === 'CSV' ? timeSource(chartBroker) : source;
  updateProvenance(importUI, badge, importUI.details.open ? readAlignedContext(badge.closedAt) : null, phrase, timeLabel, priceText);
}

function moveChart(offset) {
  const next = Math.min(maximumOffset(), Math.max(0, offset));
  if (next === chartOffset) return;
  chartOffset = next;
  renderMarketBrief(analysis);
  hovered = null;
  resetTrace();
  byId('quote').textContent = restingQuote();
  updateNavigation();
  renderFeedControl();
  draw();
}

chart.addEventListener('pointerdown', (event) => {
  if (view === 'image' && screenshotViewport.zoom > 1 && event.isPrimary && event.button === 0 &&
      byId('focus').getAttribute('aria-pressed') !== 'true' && byId('calibrate').getAttribute('aria-pressed') !== 'true') {
    viewportDrag = { id: event.pointerId, x: event.clientX, y: event.clientY, touch: event.pointerType === 'touch', moved: false };
    return;
  }
  if (view !== 'bars' || !bars.length || !event.isPrimary || event.button !== 0) return;
  chartDrag = { x: event.clientX, offset: chartOffset, id: event.pointerId };
  chart.setPointerCapture(event.pointerId);
});

function endChartDrag(event) {
  if (viewportDrag?.id === event.pointerId) {
    if (viewportDrag.moved) suppressImageClickUntil = performance.now() + 300;
    viewportDrag = null;
    chart.classList.remove('dragging');
  }
  if (chartDrag?.id !== event.pointerId) return;
  chartDrag = null;
  chart.classList.remove('dragging');
}
chart.addEventListener('pointerup', endChartDrag);
chart.addEventListener('pointercancel', endChartDrag);
chart.addEventListener('lostpointercapture', endChartDrag);
chart.addEventListener('wheel', (event) => {
  if (view === 'image' && event.ctrlKey && event.deltaY) {
    event.preventDefault();
    changeScreenshotViewport(event.deltaY < 0 ? 'in' : 'out');
    return;
  }
  if (view !== 'bars' || !bars.length || !event.ctrlKey || !event.deltaY) return;
  event.preventDefault();
  const zoom = byId('zoom');
  const next = Math.min(zoom.options.length - 1, Math.max(0, zoom.selectedIndex + Math.sign(event.deltaY)));
  if (zoom.selectedIndex !== next) {
    zoom.selectedIndex = next;
    changeZoom();
  }
}, { passive: false });

chart.addEventListener('pointermove', (event) => {
  if (view === 'image' && viewportDrag?.id === event.pointerId) {
    const dx = event.clientX - viewportDrag.x, dy = event.clientY - viewportDrag.y;
    if (!viewportDrag.moved && (viewportDrag.touch ? Math.abs(dx) < 8 || Math.abs(dx) < Math.abs(dy) :
        Math.hypot(dx, dy) < 6)) return;
    if (!viewportDrag.moved) {
      viewportDrag.moved = true;
      chart.setPointerCapture(event.pointerId);
      chart.classList.add('dragging');
    }
    viewportDrag.x = event.clientX;
    viewportDrag.y = event.clientY;
    changeScreenshotViewport([dx, viewportDrag.touch ? 0 : dy]);
    return;
  }
  if (view === 'image' && focusCorner) {
    focusCursor = imagePoint(event).map((coordinate) => Math.min(1, Math.max(0, coordinate)));
    draw();
    return;
  }
  if (view !== 'bars' || !bars.length) return;
  if (chartDrag?.id === event.pointerId) {
    const delta = event.clientX - chartDrag.x;
    if (Math.abs(delta) > 4 || chart.classList.contains('dragging')) {
      chart.classList.add('dragging');
      moveChart(chartDrag.offset + Math.round(delta / chartStep));
      return;
    }
  }
  hovered = { x: event.offsetX, y: event.offsetY };
  byId('quote').textContent = restingQuote();
  draw();
});
chart.addEventListener('pointerleave', () => {
  hovered = null;
  if (view === 'bars') byId('quote').textContent = restingQuote();
  draw();
});
function useChartImagePoint(point) {
  if (view !== 'image' || !capture.naturalWidth || uploadState === 'reading' || scanPending) return;
  if (point.some((coordinate) => coordinate < 0 || coordinate > 1)) return;
  if (byId('calibrate').getAttribute('aria-pressed') === 'true') {
    if (priceAnchors.length === 1 && point[1] - priceAnchors[0] < .05) {
      byId('calibration-status').textContent = phrase('Choose a lower tick farther from the first.', 'İlk işaretten daha aşağıda bir fiyat çizgisi seç.');
      return;
    }
    clearImageMatch();
    priceAnchors.push(point[1]);
    if (priceAnchors.length === 2) byId('calibrate').setAttribute('aria-pressed', 'false');
    calibrationStatus();
    draw();
    return;
  }
  if (byId('focus').getAttribute('aria-pressed') === 'true') {
    if (!focusCorner) {
      focusCorner = point;
      return;
    }
    const area = corners(focusCorner, point);
    if (area[2] < .15 || area[3] < .15) {
      byId('quote').textContent = phrase('Choose a wider or taller area', 'Daha geniş veya yüksek bir alan seç');
      return;
    }
    focusArea = area;
    scanSelection();
    return;
  }
  manualLines = [...manualLines, [point[1], byId('annotation').value]].slice(-8);
  draw();
  trace();
}

chart.addEventListener('click', (event) => {
  if (view !== 'image' || !capture.naturalWidth || performance.now() < suppressImageClickUntil) return;
  keyboardImagePoint = null;
  useChartImagePoint(imagePoint(event));
});
chart.addEventListener('keydown', (event) => {
  if (view !== 'image' || !capture.naturalWidth || uploadState === 'reading' || scanPending) return;
  const selecting = byId('focus').getAttribute('aria-pressed') === 'true';
  const calibrating = byId('calibrate').getAttribute('aria-pressed') === 'true';
  if (!selecting && !calibrating) return;
  if (event.key === 'Escape') {
    event.preventDefault();
    keyboardImagePoint = null;
    if (selecting) stopSelecting();
    if (calibrating) resetCalibration();
    render();
    return;
  }
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Enter', ' '].includes(event.key)) return;
  event.preventDefault();
  const frame = [chart.clientWidth, chart.clientHeight];
  const bounds = imageBounds(...frame);
  keyboardImagePoint ??= clampImageCursor(imagePosition(frame[0] / 2, frame[1] / 2, bounds), bounds, frame);
  if (event.key === 'Enter' || event.key === ' ') {
    useChartImagePoint(keyboardImagePoint);
    return;
  }
  keyboardImagePoint = clampImageCursor(moveImageCursor(keyboardImagePoint, event.key, event.shiftKey), bounds, frame);
  if (selecting && focusCorner) focusCursor = keyboardImagePoint;
  const [x, y] = keyboardImagePoint.map(value => Math.round(value * 100));
  byId('scan-keyboard-help').textContent = phrase(
    'Cursor: ' + x + '% across, ' + y + '% down. Enter marks the point.',
    'İmleç: soldan %' + x + ', üstten %' + y + '. Noktayı Enter ile işaretle.');
  draw();
});
chart.addEventListener('blur', () => {
  if (keyboardImagePoint) {
    keyboardImagePoint = null;
    draw();
  }
});
byId('trace').addEventListener('click', () => {
  if (view === 'image' && imageDisplayMode !== 'estimated') chooseScreenshotLayer('estimated');
  if (view === 'bars' && bars.length && !tracePoints.length) {
    showSpiderRange = true;
    draw();
  }
  trace();
});
byId('image-scenario-controls').addEventListener('click', (event) => {
  const side = event.target.closest('button')?.dataset.imageSide;
  if (!imageScenarios || !side || side === imageSide) return;
  imageSide = side;
  if (imageDisplayMode !== 'estimated') chooseScreenshotLayer('estimated');
  renderImageScenarios();
  draw();
  trace();
});
byId('focus').addEventListener('click', () => {
  byId('calibrate').setAttribute('aria-pressed', 'false');
  if (byId('focus').getAttribute('aria-pressed') === 'true') stopSelecting();
  else byId('focus').setAttribute('aria-pressed', 'true');
  render();
});
byId('clear-focus').addEventListener('click', () => {
  focusArea = null;
  scanSelection();
});
byId('match-image').addEventListener('click', compareImageWithHistory);
for (const id of ['image-match-symbol', 'image-match-interval']) byId(id).addEventListener('change', clearImageMatch);
byId('broker-image-name').addEventListener('input', clearImageMatch);
byId('image-match-position').addEventListener('input', () => { drawImageMatch(); renderQuickReading(); });
byId('image-match-review').addEventListener('toggle', drawImageMatch);
new ResizeObserver(drawImageMatch).observe(byId('image-match-chart'));
for (const id of ['upper-price', 'lower-price']) byId(id).addEventListener('input', clearImageMatch);
byId('image-palette').addEventListener('change', scanSelection);
byId('image-axis-side').addEventListener('change', readScreenshotAxis);
byId('read-axis').addEventListener('click', readScreenshotAxis);
byId('open-image-market').addEventListener('click', () => {
  if (!screenshotMarket?.instrument || !screenshotMarket.interval) return;
  const { instrument, interval } = screenshotMarket;
  if (interval) byId('lens').value = interval;
  returnToMarket();
  selectInstrument(instrument);
});
byId('calibrate').addEventListener('click', () => {
  stopSelecting();
  priceAnchors = [];
  byId('price-calibration').hidden = false;
  byId('calibrate').setAttribute('aria-pressed', 'true');
  calibrationStatus();
  draw();
});
byId('reset-calibration').addEventListener('click', () => {
  resetCalibration();
  renderImageScenarios();
  draw();
});
['upper-price', 'lower-price'].forEach((id) => byId(id).addEventListener('input', () => {
  calibrationStatus();
  draw();
}));
function renderReplayButton() {
  const button = byId('replay-play');
  const playing = replayTimer !== null;
  button.textContent = playing ? phrase('Pause', 'Duraklat') : phrase('Play', 'Oynat');
  button.setAttribute('aria-pressed', String(playing));
}

function stopReplay() {
  if (replayTimer === null) return;
  clearInterval(replayTimer);
  replayTimer = null;
  renderReplayButton();
  renderPaperReplay(revealed());
}

function startReplay() {
  if (view !== 'bars' || bars.length < 13) return;
  const start = replayEnd ?? practiceStart(bars.length);
  if (start === null) return;
  replayTimer = setInterval(() => {
    const next = replayEnd + 1;
    if (next >= bars.length) stopReplay();
    moveReplay(next, true);
  }, Number(byId('replay-speed').value));
  moveReplay(start, true);
}

function moveReplay(position, autoplay = false) {
  if (!autoplay) stopReplay();
  if (replayEnd !== null && position >= bars.length) {
    paperCursorHigh.set(bars, bars.length);
    paperReplayComplete = bars;
  }
  replayEnd = position >= bars.length ? null : Math.max(12, position);
  chartOffset = 0;
  hovered = null;
  resetTrace();
  render();
}
byId('replay-position').addEventListener('input', (event) => moveReplay(Number(event.target.value)));
byId('step-back').addEventListener('click', () => moveReplay((replayEnd ?? bars.length) - 1));
byId('step-forward').addEventListener('click', () => moveReplay((replayEnd ?? bars.length) + 1));
byId('latest').addEventListener('click', () => moveReplay(bars.length));
byId('replay-play').addEventListener('click', () => {
  if (replayTimer === null) startReplay();
  else stopReplay();
});
byId('replay-speed').addEventListener('change', () => {
  if (replayTimer === null) return;
  stopReplay();
  startReplay();
});
byId('replay').addEventListener('toggle', (event) => {
  if (!event.target.open) stopReplay();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden) stopReplay();
});
function changeZoom() {
  chartOffset = Math.min(chartOffset, maximumOffset());
  hovered = null;
  resetTrace();
  render();
}
byId('zoom').addEventListener('change', changeZoom);
byId('scenario-compare').addEventListener('toggle', renderScenarioComparison);
byId('scenario-list').addEventListener('click', (event) => {
  const mode = event.target.closest('button')?.dataset.mode;
  if (!mode || (mode === setupMode() && !tracked)) return;
  const control = byId('setup-model');
  control.value = mode;
  control.dispatchEvent(new Event('change'));
  byId('scenario-list').querySelector('[aria-pressed="true"]')?.focus({ preventScroll: true });
});
byId('setup-model').addEventListener('change', () => {
  chartOffset = 0;
  hovered = null;
  activeTrackId = '';
  resetTrace();
  if (view === 'bars' && !enabled.has('levels')) {
    enabled.add('levels');
    activePreset = '';
  }
  if (view === 'bars') spotlight = '';
  render();
  if (view === 'bars') trace();
});
const paperCursorHigh = new WeakMap();
let paperReplayComplete = null;
const paperLabels = {
  waiting: ['Waiting for a revealed trigger', 'Gösterilen mumlarda tetik bekleniyor'],
  active: ['Triggered · outcome not revealed', 'Tetiklendi · sonuç henüz görünmüyor'],
  target: ['Paper target touched', 'Deneme hedefi görüldü'],
  stop: ['Paper stop touched', 'Deneme stopu görüldü'],
  cancelled: ['Invalidated before entry', 'Girişten önce geçersiz kaldı'],
  ambiguous: ['Outcome ambiguous', 'Sonuç belirsiz'],
  expired: ['No trigger in the selected window', 'Seçilen pencerede tetiklenmedi'],
  unresolved: ['Still open at the end of the window', 'Pencere sonunda hâlâ açık'],
  gap: ['Missing candles · outcome unknown', 'Eksik mum · sonuç bilinmiyor'],
};

function mountPaperReplay() {
  const parent = byId('replay');
  if (!parent) return;
  const panel = document.createElement('section');
  panel.className = 'review-assumptions paper-replay';
  panel.id = 'paper-replay';
  const title = Object.assign(document.createElement('strong'), { id: 'paper-replay-title' });
  panel.setAttribute('aria-labelledby', title.id);
  const status = Object.assign(document.createElement('p'), { id: 'paper-replay-status' });
  status.setAttribute('role', 'status');
  const form = document.createElement('div');
  form.className = 'paper-replay-actions';
  const note = Object.assign(document.createElement('input'), { id: 'paper-note', type: 'text', maxLength: 280 });
  const accept = Object.assign(document.createElement('button'), { id: 'paper-accept', type: 'button' });
  const skip = Object.assign(document.createElement('button'), { id: 'paper-skip', type: 'button' });
  accept.addEventListener('click', () => recordPaperReplay('accept'));
  skip.addEventListener('click', () => recordPaperReplay('skip'));
  form.append(note, accept, skip);
  const practice = Object.assign(document.createElement('button'), { id: 'paper-practice-start', type: 'button' });
  practice.className = 'paper-practice-start';
  practice.addEventListener('click', () => {
    const start = view === 'bars' && replayEnd === null ? practiceStart(bars.length) : null;
    if (start === null) return;
    moveReplay(start);
    byId('step-forward').focus({ preventScroll: true });
  });
  const checklist = Object.assign(document.createElement('details'), { id: 'paper-checklist', className:'focus-disclosure' });
  const checklistTitle = Object.assign(document.createElement('summary'), { id: 'paper-checklist-title' });
  const prompts = document.createElement('ul');
  for (const [key] of practiceChecks) {
    const row = document.createElement('li');
    const label = document.createElement('label');
    const check = Object.assign(document.createElement('input'), { type:'checkbox' });
    const copy = Object.assign(document.createElement('span'), { id:'paper-check-' + key });
    label.append(check,copy);
    row.append(label);
    prompts.append(row);
  }
  checklist.append(checklistTitle,prompts);
  panel.append(title, status, form, checklist);
  parent.append(practice,panel);
}

function paperReplayContext(data) {
  return { bar: data.at(-1), plan: analysis, symbol: currentSymbol()[0], source, interval: loadedInterval || byId('lens').value,
    broker: source === 'CSV' ? chartBroker : '', mode: setupMode(), ruleVersion: scenarioRuleVersion, horizon: historicalSettings().horizon };
}

function renderPaperReplay(data) {
  const panel = byId('paper-replay');
  if (!panel) return;
  const practice = byId('paper-practice-start');
  practice.textContent = phrase('Start practice · hide up to 24 candles', 'Denemeyi başlat · son 24 muma kadar gizle');
  practice.hidden = view !== 'bars' || replayEnd !== null || practiceStart(bars.length) === null;
  byId('paper-checklist-title').textContent = phrase('Before the practice decision', 'Deneme kararı öncesi kontrol');
  for (const [key,en,tr] of practiceChecks) {
    const label = byId('paper-check-' + key);
    const text = phrase(en,tr);
    if (label.textContent !== text) label.textContent = text;
  }
  const completed = replayEnd === null && paperReplayComplete === bars;
  const playable = view === 'bars' && (replayEnd !== null || completed) && data.length >= 12;
  panel.hidden = !playable;
  if (!playable) return;
  const highest = Math.max(paperCursorHigh.get(bars) || 0, data.length);
  paperCursorHigh.set(bars, highest);
  const rewind = data.length < highest;
  const context = paperReplayContext(data);
  const checklist = byId('paper-checklist');
  const checklistKey = JSON.stringify([context.symbol, context.interval, context.broker, context.source, context.mode, context.bar?.[0]]);
  if (checklist.dataset.practiceKey !== checklistKey) {
    checklist.dataset.practiceKey = checklistKey;
    checklist.querySelectorAll('input[type=checkbox]').forEach(input => { input.checked = false; });
  }
  let saved = [];
  try { saved = readPaperDecisions(localStorage); } catch {}
  const exact = saved.find(item => matchesPaperAnchor(item, context));
  const last = exact || saved.find(item => item.time < context.bar[0] && item.symbol === context.symbol && item.source === context.source &&
    item.interval === String(context.interval) && data.some(candle => matchesPaperAnchor(item, { ...context, bar: candle })));
  const status = byId('paper-replay-status');
  byId('paper-replay-title').textContent = phrase('Paper replay decision', 'Mum tekrarında deneme kararı');
  const note = byId('paper-note');
  note.placeholder = phrase('Optional note', 'İsteğe bağlı not');
  note.setAttribute('aria-label', note.placeholder);
  const accept = byId('paper-accept');
  const skip = byId('paper-skip');
  accept.textContent = phrase('Try this scenario', 'Senaryoyu dene');
  skip.textContent = phrase('Record a skip', 'Pas geçmeyi kaydet');
  note.disabled = skip.disabled = Boolean(completed || exact || rewind || replayTimer !== null);
  accept.disabled = skip.disabled || !analysis?.setup;
  const recorded = last ? phrase('Recorded: ', 'Kayıt: ') +
    (last.decision === 'accept' ? phrase('Try ', 'Dene ') : phrase('Skip ', 'Pas geç ')) + timeLabel(last.time) + '. ' : '';
  const outcome = last && paperOutcome(last, data, context, (plan, visible, horizon) =>
    followScenario(plan, visible, horizon, { conservativeGaps: true }));
  if (outcome) saveJournalPaperOutcome(last, outcome);
  const detail = outcome ? phrase(...paperLabels[outcome.status]) + ' · ' + outcome.observed + '/' + last.horizon + phrase(' visible future candles', ' gösterilen sonraki mum') + '. ' : '';
  const next = completed ? phrase('Replay reached the last loaded candle.', 'Tekrar son yüklü muma ulaştı.') :
    rewind ? phrase('You have already viewed later candles in this replay. Return to its farthest candle to record another decision.',
    'Bu tekrarda sonraki mumları zaten gördün. Yeni karar kaydetmek için en ileri konuma dön.') :
    exact ? phrase('Advance replay to reveal the outcome; repeat recording at this candle is disabled.',
      'Sonucu görmek için tekrarı ilerlet. Bu mumda ikinci kayıt yapılamaz.') :
    replayTimer !== null ? phrase('Pause before recording a decision.', 'Karar kaydetmek için tekrarı duraklat.') :
    phrase('Save a decision before advancing the replay. No orders are placed.', 'Tekrarı ilerletmeden önce kararını kaydet. Emir gönderilmez.');
  const text = recorded + detail + next;
  if (status.textContent !== text) status.textContent = text;
}

function recordPaperReplay(decision) {
  if (view !== 'bars' || replayEnd === null || replayTimer !== null || (paperCursorHigh.get(bars) || 0) > replayEnd) return;
  const data = revealed();
  const note = byId('paper-note');
  try {
    const draft = makePaperDecision(paperReplayContext(data), { decision, note: note.value }, crypto.randomUUID());
    if (!draft) return;
    const stored = storePaperDecision(localStorage, draft);
    if (stored === 'capacity') {
      byId('paper-replay-status').textContent = phrase('The local paper journal is full. Existing decisions were kept.',
        'Yerel deneme günlüğü dolu. Mevcut kararlar korundu.');
      return;
    }
    if (stored === 'saved') {
      note.value = '';
      document.dispatchEvent(new CustomEvent(paperReplayEvent, { detail: draft }));
    }
    renderPaperReplay(data);
  } catch {
    byId('paper-replay-status').textContent = phrase('Could not save locally. Browser storage is unavailable.',
      'Bu tarayıcıya kaydedilemedi. Yerel depolama kullanılamıyor.');
  }
}

function replaceLegacyBenchmarkLabel() {
  const validation = byId('validation');
  for (const element of [validation, ...validation.querySelectorAll('h2,h3,h4,summary,p,span,label,strong,b,legend')]) {
    const historical = [element.dataset.en, element.dataset.tr, ...[...element.childNodes]
      .filter(child => child.nodeType === Node.TEXT_NODE).map(child => child.textContent)];
    if (!historical.some(value => /(?:74\s*%|%\s*74)/.test(value || ''))) continue;
    const summary = /^(?:P|LABEL)$/.test(element.tagName);
    const copy = summary ? ['Compare the same rules across two separate periods.', 'Aynı kuralları iki ayrı dönemde karşılaştır.'] :
      ['Historical period comparison', 'Geçmiş dönem karşılaştırması'];
    if (element.dataset.tr !== undefined) {
      element.dataset.en = copy[0];
      element.dataset.tr = copy[1];
    }
    for (const child of element.childNodes) {
      if (child.nodeType === Node.TEXT_NODE && /(?:74\s*%|%\s*74)/.test(child.textContent)) child.textContent = phrase(...copy);
    }
  }
}

function updateReviewOptions() {
  const data = revealed();
  renderReview(view === 'bars' ? analysis : null, data);
  renderBenchmark(data);
  renderScenarioComparison();
  renderPaperReplay(data);
}
reviewInputs(updateReviewOptions);
mountPaperReplay();
replaceLegacyBenchmarkLabel();
byId('review-cost').addEventListener('input', updateReviewOptions);
byId('benchmark-archive').addEventListener('change', () => renderBenchmark(revealed()));
byId('validation').addEventListener('toggle', () => renderBenchmark(revealed()));
byId('gann-scale').addEventListener('input', draw);
byId('chart-older').addEventListener('click', () => moveChart(chartOffset + Math.ceil(chartWindow() / 2)));
byId('chart-newer').addEventListener('click', () => moveChart(chartOffset - Math.ceil(chartWindow() / 2)));
byId('chart-edge').addEventListener('click', () => moveChart(0));

const historyLabels = {
  up: ['Upper boundary', 'Üst sınır'], down: ['Lower boundary', 'Alt sınır'],
  open: ['Neither touched', 'İkisine de değmedi'], ambiguous: ['Ambiguous', 'Belirsiz sıra'],
};
const dateOnly = (seconds) => new Date(seconds * 1000).toISOString().slice(0, 10);

function drawHistoryPreview() {
  const preview = byId('history-preview');
  preview.hidden = !historyMatch;
  if (!historyMatch) return;
  const { context, width, height } = surface(byId('history-chart'));
  if (width < 40 || height < 40) return;
  byId('history-preview-title').textContent = timeLabel(historyMatch.time) + ' · ' + phrase('24 before / 12 after', '24 önce / 12 sonra');
  const highs = historyMatch.window.map((bar) => bar[2]);
  const lows = historyMatch.window.map((bar) => bar[3]);
  const high = Math.max(...highs);
  const span = high - Math.min(...lows) || 1;
  const scaleY = (price) => 8 + (high - price) / span * (height - 30);
  const step = (width - 16) / historyMatch.window.length;
  const boundary = 8 + step * 24;
  context.fillStyle = '#7baefc15';
  context.fillRect(boundary, 0, width - boundary, height - 18);
  context.strokeStyle = '#ffd49d';
  context.beginPath();
  context.moveTo(boundary, 0);
  context.lineTo(boundary, height - 18);
  context.stroke();
  historyMatch.window.forEach(([, open, top, bottom, close], index) => {
    const middle = 8 + (index + .5) * step;
    context.fillStyle = close >= open ? '#82e0bd' : '#ff829f';
    context.fillRect(middle, scaleY(top), 1, Math.max(1, scaleY(bottom) - scaleY(top)));
    context.fillRect(middle - step * .29, scaleY(Math.max(open, close)), step * .58, Math.max(1, Math.abs(scaleY(close) - scaleY(open))));
  });
  context.fillStyle = '#c6d5ed';
  context.font = '10px ui-monospace, monospace';
  context.fillText(phrase('Before match', 'Örnek öncesi'), 8, height - 5);
  context.fillText(phrase('Next 12', 'Sonraki 12'), boundary + 5, height - 5);
}

function renderHistory() {
  renderDataImports();
  const archive = archives.get(archiveKey());
  const reference = historyReferenceBars();
  const anchor = reference.at(-1);
  const fileInfo = archive ? phrase('Archive', 'Arşiv') + ' · ' + (archiveBroker() ? archiveBroker() + ' · ' : '') + dateOnly(archive.series[0][0]) + ' → ' + dateOnly(archive.series.at(-1)[0]) :
    phrase('Current candle buffer only. Import CSV for older years.', 'Yalnızca yüklenen mumlar kullanılır. Eski yıllar için CSV aktar.');
  const quality = archive?.quality;
  const rows = archive?.series.length || 0;
  byId('open-broker-archive').disabled = !archive?.series.length;
  const check = quality ? ' · ' + quality.count + phrase(' closed · ', ' kapalı · ') + quality.gaps +
    phrase(' gaps incl. market closures', ' boşluk (seans kapanışları dahil)') +
    (quality.duplicate === undefined ? '' : ' · ' + quality.duplicate +
      phrase(' duplicate rows · ', ' tekrar · ') + quality.openRows + phrase(' open rows skipped', ' açık mum atlandı')) :
    rows ? ' · ' + rows + phrase(' closed candles', ' kapalı mum') : '';
  byId('history-context').textContent = currentSymbol()[0] + ' · ' + byId('lens').value + 'm · ' + fileInfo + ' · UTC' + check +
    (anchor ? ' · ' + phrase('Reference', 'Referans') + ' ' + timeLabel(anchor[0]) : '');
  byId('history-run').disabled = view !== 'bars' || !anchor || Boolean(historySearch);
  byId('history-price-label').hidden = byId('history-mode').value === 'pattern';
  byId('history-price').placeholder = anchor ? String(anchor[4]) : '';
  const active = historyResult?.reference === historyReference() ? historyResult : null;
  const note = byId('history-status');
  note.textContent = historySearch ? phrase('Searching archive…', 'Arşiv taranıyor…') : historyMessage?.[language] || '';
  byId('history-view').hidden = !active || !active.result.count;
  if (!active) return;
  const { count, coverage, counts, matches } = active.result;
  if (!count) {
    note.textContent = phrase('No matching examples in the selected data or time filter.', 'Seçilen veri veya zaman filtresinde eşleşme bulunamadı.');
    return;
  }
  note.textContent = count + phrase(' non-overlapping outcome windows', ' sonuç penceresi çakışmayan örnek') + ' · ' +
    coverage.map(dateOnly).join(' → ') + ' · ' + phrase('Showing ', 'Gösterilen ') + matches.length +
    (active.price ? ' · ' + phrase('Zone center ', 'Bölge merkezi ') + format(active.price) : '');
  const totals = Object.entries(counts).map(([key, value]) => {
    const group = document.createElement('div');
    group.append(Object.assign(document.createElement('dt'), { textContent: historyLabels[key][language] }),
      Object.assign(document.createElement('dd'), { textContent: count >= 20 ? value + ' · ' + Math.round(value * 100 / count) + '%' : String(value) }));
    return group;
  });
  byId('history-totals').replaceChildren(...totals);
  byId('history-results').replaceChildren(...matches.map((match) => {
    const row = document.createElement('tr');
    const first = document.createElement('td');
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = timeLabel(match.time);
    button.setAttribute('aria-pressed', String(historyMatch?.time === match.time));
    button.addEventListener('click', () => {
      historyMatch = match;
      byId('history-results').querySelectorAll('button').forEach((item) => item.setAttribute('aria-pressed', String(item === button)));
      drawHistoryPreview();
    });
    first.append(button);
    row.append(first, Object.assign(document.createElement('td'), { textContent: historyLabels[match.outcome][language] }),
      Object.assign(document.createElement('td'), { textContent: (match.change > 0 ? '+' : '') + format(match.change) + '%' }));
    return row;
  }));
  drawHistoryPreview();
}

function stopHistorySearch() {
  historySearch?.terminate();
  historySearch = null;
}

function clearHistory() {
  stopHistorySearch();
  historyResult = null;
  historyMatch = null;
  historyMessage = null;
  renderHistory();
}

async function restoreArchive(key) {
  if (archives.has(key) || archiveReads.has(key)) return;
  archiveReads.add(key);
  try {
    const series = await loadArchive(key);
    if (!Array.isArray(series) || archives.has(key)) return;
    const interval = Number(key.split('|')[1]);
    const gaps = series.slice(1).reduce((n, bar, index) => n + Number(bar[0] - series[index][0] !== interval * 60), 0);
    archives.set(key, { series, quality: { count: series.length, gaps } });
    if (archiveKey() === key) {
      renderHistory();
      renderBenchmark(revealed());
    }
  } catch {
    // The current-session archive and history search remain available.
  } finally {
    archiveReads.delete(key);
  }
}

byId('broker-archive-name').addEventListener('change', () => {
  ++archiveRead;
  pendingImports.archive = null;
  renderDataImports();
  clearHistory();
  restoreArchive(archiveKey());
  renderBenchmark(revealed());
});
byId('open-broker-archive').addEventListener('click', () => {
  const archive = archives.get(archiveKey());
  if (archive?.series.length) showBrokerChart(archive.series, archiveBroker(), byId('lens').value);
});
let archiveFilesToPreview = [];
const archiveFile = byId('history-file');
const archiveNote = document.createElement('p');
archiveNote.setAttribute('role', 'status');
const archivePreviewButton = Object.assign(document.createElement('button'), { type: 'button', disabled: true });
const archiveImport = document.createElement('details');
archiveImport.className = 'focus-disclosure archive-import-disclosure';
const archiveImportTitle = document.createElement('summary');
const archiveSource = document.createElement('details');
archiveSource.className = 'focus-disclosure';
const archiveSourceTitle = document.createElement('summary');
const archiveHeader = byId('history-context').parentElement;
const archivePicker = archiveFile.closest('label');
const archiveFields = byId('broker-history-fields');
const archiveAudit = archiveHeader.querySelector('.data-audit-card');
archiveSource.append(archiveSourceTitle, archiveFields);
archiveImport.append(archiveImportTitle, archivePicker, archiveNote, archiveSource, archivePreviewButton);
if (archiveAudit) archiveImport.append(archiveAudit);
byId('history-form').before(archiveImport);
function labelArchivePicker() {
  archiveImportTitle.textContent = phrase('Add archive data', 'Veri ekle');
  archivePreviewButton.textContent = phrase('Preview selected files', 'Seçili dosyaları önizle');
  archiveSourceTitle.textContent = phrase('Source and timezone', 'Arşiv kaynağı ve saat dilimi');
  archivePreviewButton.hidden = !archiveFilesToPreview.length;
  archiveNote.textContent = archiveFilesToPreview.length ?
    archiveFilesToPreview.length + phrase(' selected CSV file(s). Set the source before previewing.', ' CSV seçildi. Önizlemeden önce veri kaynağını kontrol et.') : '';
}
archiveFile.addEventListener('change', (event) => {
  const files = Array.from(event.target.files);
  event.target.value = '';
  if (!files.length) return;
  ++archiveRead;
  pendingImports.archive = null;
  renderDataImports();
  archiveFilesToPreview = files;
  archiveSource.open = true;
  archivePreviewButton.disabled = false;
  labelArchivePicker();
});
archivePreviewButton.addEventListener('click', async () => {
  const files = archiveFilesToPreview;
  if (!files.length) return;
  const version = ++archiveRead;
  pendingImports.archive = null;
  renderDataImports();
  const key = archiveKey();
  const interval = Number(byId('lens').value);
  const inputs = brokerFields('archive');
  try {
    if (files.reduce((size, file) => size + file.size, 0) > 20000000) throw new Error('size');
    const parsed = [];
    for (const file of files) {
      const incoming = await parseCsvFile(file, interval, inputs, true);
      if (version !== archiveRead || key !== archiveKey()) return;
      parsed.push(incoming);
    }
    let memoryOnly = false;
    const before = await loadArchive(key).then(series => series ?? []).catch(() => {
      memoryOnly = true;
      return archives.get(key)?.series ?? [];
    });
    if (version !== archiveRead || key !== archiveKey()) return;
    const plan = planArchiveImport(before, parsed, interval);
    pendingImports.archive = { key, interval, inputs, version, before, prior: archives.get(key),
      zone: inputs[1] || 'UTC', label: inputs[0], memoryOnly, plan, symbol: currentSymbol()[0] };
    renderDataImports();
  } catch (error) {
    if (version !== archiveRead || key !== archiveKey()) return;
    clearHistory();
    const errors = {
      short: ['Use at least 36 closed candles.', 'En az 36 kapanmış mum kullan.'],
      interval: ['Archive interval does not match the selected chart.', 'Arşivin zaman dilimi seçilen grafikle eşleşmiyor.'],
      size: ['Use a CSV under 20 MB and 160,000 rows.', '20 MB ve 160.000 satır altında bir CSV kullan.'],
    };
    historyMessage = brokerImportIssue(error) || errors[error.message] || ['Check CSV dates, duplicates and OHLC columns.', 'CSV tarihlerini, tekrarları ve OHLC sütunlarını kontrol et.'];
  }
  renderHistory();
});

function currentImportScope(record, role) {
  return record.symbol === currentSymbol()[0] && record.interval === Number(byId('lens').value) &&
    (role === 'chart' ? record.version === upload : record.key === archiveKey() && record.version === archiveRead) &&
    brokerFields(role).every((value, index) => value === record.inputs[index]);
}

function renderDataImports() {
  for (const role of ['chart','archive']) {
    const pending = pendingImports[role];
    const valid = pending?.busy || (pending && currentImportScope(pending, role));
    const undo = role === 'archive' && lastArchiveImport?.key === archiveKey() ? lastArchiveImport : null;
    updateImportAudit(importUI.preview[role], valid ? pending : null, undo, phrase, timeLabel);
  }
}

function cancelDataImport(role) {
  if (pendingImports[role]?.busy) return;
  pendingImports[role] = null;
  renderDataImports();
}

function exportPreImport(role) {
  const record = pendingImports[role] || (role === 'archive' ? lastArchiveImport : null);
  if (!record?.before?.length) return;
  const chunks = ['time,open,high,low,close\n', ...record.before.map(bar => bar.join(',') + '\n')];
  const url = URL.createObjectURL(new Blob(chunks, { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'adam-archive-before-' + record.symbol.replace(/[^a-z0-9]/gi,'-') + '-' + record.interval + 'm.csv';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function applyDataImport(role) {
  const record = pendingImports[role];
  if (!record || record.busy || record.plan.batchConflicts || !currentImportScope(record,role)) return;
  if (role === 'chart') {
    pendingImports.chart = null;
    log('CSV loaded for ' + record.symbol, record.symbol + ' için CSV yüklendi');
    showBrokerChart(record.plan.series, record.label, record.interval);
    renderDataImports();
    return;
  }
  record.busy = true;
  renderDataImports();
  const { key, interval, before, memoryOnly, plan } = record;
  try {
    if (memoryOnly) {
      if (!sameSeries(archives.get(key)?.series ?? [], before)) throw new Error('archive-changed');
    } else await replaceArchiveIfUnchanged(key, before, plan.series);
    archives.set(key, { series: plan.series, quality: {
      count: plan.series.length, gaps: plan.series.slice(1).reduce((n,bar,index)=>n+(bar[0]-plan.series[index][0]>interval*60),0),
      duplicate: plan.duplicates, openRows: plan.openRows,
    } });
    contextSeries.clear();
    lastArchiveImport = { ...record, busy: false, after: plan.series };
    if (key === archiveKey()) {
      clearHistory();
      historyMessage = memoryOnly
        ? ['Saved for this session only; permanent storage unavailable.', 'Kalıcı depolama yok; sadece bu oturuma kaydedildi.']
        : ['Archive saved. Undo is available for this session.', 'Arşiv kaydedildi. Bu oturumda geri alabilirsin.'];
    }
  } catch (error) {
    if (key === archiveKey()) historyMessage = error.message === 'archive-changed'
      ? ['The archive changed elsewhere. Reopen the CSV to check a new preview.', 'Arşiv başka yerde değişti. Yeni önizleme için CSV’yi tekrar aç.']
      : ['Archive save failed; nothing was replaced.', 'Arşiv kaydedilemedi; hiçbir kayıt değiştirilmedi.'];
  } finally {
    if (pendingImports.archive === record) pendingImports.archive = null;
    updateNavigation();
    renderHistory();
    renderBenchmark(revealed());
  }
}

async function undoDataImport(role) {
  const record = lastArchiveImport;
  if (role !== 'archive' || !record || record.busy || record.key !== archiveKey() || pendingImports.archive) return;
  record.busy = true;
  renderDataImports();
  try {
    if (record.memoryOnly) {
      if (!sameSeries(archives.get(record.key)?.series ?? [], record.after)) throw new Error('archive-changed');
    } else await replaceArchiveIfUnchanged(record.key, record.after, record.before);
    if (!record.before.length) archives.delete(record.key);
    else archives.set(record.key, record.prior?.series === record.before ? record.prior : { series: record.before });
    contextSeries.clear();
    if (record.key === archiveKey()) {
      clearHistory();
      historyMessage = ['Last archive import undone.', 'Son arşiv aktarımı geri alındı.'];
    }
  } catch {
    if (record.key === archiveKey()) historyMessage = [
      'Could not undo because the archive changed or storage is unavailable. Download your pre-import CSV.',
      'Arşiv değişti veya depolama kullanılamıyor; geri alınamadı. Aktarım öncesi CSV’yi indir.',
    ];
    record.busy = false;
    renderHistory();
    return;
  }
  lastArchiveImport = null;
  updateNavigation();
  renderHistory();
  renderBenchmark(revealed());
}

function readAlignedContext(cutoff) {
  const [symbol] = currentSymbol();
  const baseInterval = Number(loadedInterval);
  const broker = chartBroker;
  const liveSource = source === 'CSV' ? '' : source;
  const raw = new Map([[baseInterval,bars]]);
  let checking = false;
  for (const interval of contextIntervals) {
    if (interval === baseInterval) continue;
    if ((!liveSource && !broker) || (liveSource && !isLiveInterval(interval))) continue;
    const archive = brokerArchiveKey(symbol, interval, broker);
    if (broker && archives.get(archive)?.series.length) {
      raw.set(interval, archives.get(archive).series);
      continue;
    }
    const key = (liveSource || 'broker:' + normalizeBroker(broker)) + '|' + symbol + '|' + interval;
    let cached = contextSeries.get(key);
    if (!cached || (liveSource && !cached.pending && Date.now() - cached.time > 300000)) {
      cached = { pending: true, time: Date.now() };
      contextSeries.set(key,cached);
      if (contextSeries.size > 30) contextSeries.delete(contextSeries.keys().next().value);
      const entry = cached;
      const result = liveSource
        ? fetchBars(currentSymbol(), String(interval), AbortSignal.timeout(9000)).then(data => data.source === liveSource ? data.series : null)
        : loadArchive(archive);
      result.then(series => { entry.series = Array.isArray(series) ? series : null; }).catch(() => {})
        .finally(() => {
          entry.pending = false;
          if (importUI.details.open && contextSeries.get(key) === entry) updateNavigation();
        });
    }
    if (cached.series?.length) raw.set(interval,cached.series);
    checking ||= cached.pending;
  }
  return checking ? null : alignClosedContext(raw, cutoff);
}

byId('history-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const reference = historyReferenceBars();
  if (view !== 'bars' || reference.length < 24 || historySearch) return;
  const archive = archives.get(archiveKey());
  const interval = Number(byId('lens').value);
  const series = archive ? (archiveBroker() || source === 'CSV' ? archive.series : mergeCandles(archive.series, revealed())) : reference;
  const mode = byId('history-mode').value;
  const price = mode === 'zone' ? (Number(byId('history-price').value) || reference.at(-1)[4]) : null;
  const options = { mode, price, season: byId('history-season').value, interval };
  const key = historyReference();
  let worker;
  try {
    worker = new Worker(new URL('./history-worker.js?v=50', import.meta.url), { type: 'module' });
    historySearch = worker;
    historyMessage = null;
    historyResult = null;
    historyMatch = null;
    renderHistory();
    const finish = ({ result } = {}) => {
      if (historySearch !== worker) return;
      stopHistorySearch();
      if (historyReference() === key && view === 'bars') {
        historyMessage = result ? null : ['History search could not finish. Try again.', 'Arşiv taraması tamamlanamadı. Tekrar dene.'];
        historyResult = result ? { reference: key, price, result } : null;
        historyMatch = result?.matches[0] ?? null;
      }
      renderHistory();
    };
    worker.addEventListener('message', ({ data }) => finish(data), { once: true });
    worker.addEventListener('error', () => finish(), { once: true });
    worker.postMessage({ series, reference, options });
  } catch {
    stopHistorySearch();
    historyMessage = ['History search is unavailable in this browser.', 'Bu tarayıcıda arşiv taraması başlatılamadı.'];
    renderHistory();
  }
});
['history-mode', 'history-season', 'history-price'].forEach((id) => byId(id).addEventListener('change', clearHistory));
new ResizeObserver(drawHistoryPreview).observe(byId('history-chart'));

const trackingNames = {
  waiting: ['Waiting for entry', 'Giriş bekleniyor'], active: ['Triggered · watching levels', 'Tetiklendi · seviyeler izleniyor'],
  target: ['Target reached', 'Hedefe ulaştı'], stop: ['Stop touched', 'Stop seviyesine değdi'],
  cancelled: ['Invalidated before entry', 'Girişten önce geçersiz kaldı'], ambiguous: ['Order unknown in the same candle', 'Aynı mumda temas sırası bilinmiyor'],
  expired: ['No entry in its window', 'Pencerede tetiklenmedi'], unresolved: ['Open at window end', 'Pencere sonunda açık'],
  gap: ['Candle gap · result unknown', 'Veri aralığı eksik · sonuç bilinmiyor'],
};

function hasTrackableLevels(entry) {
  return entry?.id && entry.origin !== 'image' && (entry.side === 1 || entry.side === -1) && Array.isArray(entry.levels) &&
    entry.levels.length === 3 && entry.levels.every(Number.isFinite);
}

function matchingTrackPosition(entry, data) {
  if (!hasTrackableLevels(entry) || view !== 'bars' || entry.symbol !== currentSymbol()[0] || entry.source !== source ||
      (entry.interval && entry.interval !== loadedInterval + 'm') ||
      (entry.broker && normalizeBroker(entry.broker) !== normalizeBroker(chartBroker))) return -1;
  return data.findIndex((bar) => bar[0] === entry.time && Array.isArray(entry.anchor) &&
    entry.anchor.length === 4 && entry.anchor.every((value, index) => value === bar[index + 1]));
}

function trackStatus(entry, data, position) {
  const [entryLevel, stop, target] = entry.levels;
  const cadence = entry.cadence;
  const length = entry.horizon || reviewHorizon;
  const future = data.slice(position + 1, position + 1 + length);
  const gap = cadence > 0 ? future.findIndex((bar, index) => bar[0] - data[position + index][0] > cadence * 2) : -1;
  const observed = gap < 0 ? future : future.slice(0, gap);
  const outcome = followScenario({ entry: entryLevel, stop, target, direction: entry.side, mode: entry.mode }, observed, length);
  if (gap >= 0 && ['waiting', 'active'].includes(outcome.status)) return { ...outcome, status: 'gap', observed: observed.length };
  const result = { ...outcome, observed: observed.length };
  if (result.outcomeTime !== null) {
    const key = journalKey + '-result-' + entry.id;
    try {
      const serialized = JSON.stringify(result);
      if (localStorage.getItem(key) !== serialized) localStorage.setItem(key, serialized);
    } catch {}
  }
  return result;
}

function trackText(result, entry) {
  const time = result.outcomeTime ?? result.triggerTime;
  return trackingNames[result.status][language] + ' · ' + result.observed + '/' + (entry?.horizon || reviewHorizon) +
    phrase(' closed candles', ' kapanmış mum') + (time ? ' · ' + timeLabel(time) : '');
}

function renderTracking() {
  tracked = null;
  const entry = journal.find((item) => item.id === activeTrackId);
  const data = revealed();
  const position = matchingTrackPosition(entry, data);
  const panel = byId('tracked-setup');
  panel.hidden = position === -1;
  if (panel.hidden) return;
  const result = trackStatus(entry, data, position);
  tracked = { entry, position, result };
  byId('tracked-state').textContent = trackingNames[result.status][language];
  byId('tracked-detail').textContent = entry.symbol + ' · ' + setupName(entry.mode) + ' · ' + trackText(result, entry);
}

function openTrack(entry, position) {
  activeTrackId = entry.id;
  spotlight = '';
  enabled.add('levels');
  moveReplay(position + 1);
  byId('replay').open = true;
  closeChartDrawer();
  stage.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'center' });
}

function recordedJournalOutcome(entry) {
  try {
    const stored = JSON.parse(localStorage.getItem(journalKey + '-result-' + entry.id) || 'null');
    const result = validateJournalOutcome(stored, entry);
    if (result) return result;
  } catch {}
  return validateJournalOutcome(restoredJournalOutcomes[entry.id], entry);
}

function allJournalOutcomes() {
  const out = Object.create(null);
  for (const entry of journal) {
    const result = recordedJournalOutcome(entry);
    if (result) out[entry.id] = result;
  }
  return out;
}

function persistJournal(entries, outcomes = restoredJournalOutcomes,
  paper = backedUpPaperDecisions, paperResults = journalPaperOutcomes) {
  // One browser write keeps the imported scenario, decision, and outcome changes together.
  const payload = { ...makeJournalBackup([], null), entries, results: outcomes, paper, paperResults };
  localStorage.setItem(journalKey, JSON.stringify(payload));
  journal = entries;
  restoredJournalOutcomes = outcomes;
  backedUpPaperDecisions = paper;
  journalPaperOutcomes = paperResults;
}

function savedPaperOutcome(entry) {
  const result = validateJournalOutcome(journalPaperOutcomes[entry?.id], entry);
  if (!result || result.observed > entry.horizon) return null;
  if (view === 'bars' && replayEnd !== null && entry.symbol === currentSymbol()[0] &&
      !(result.outcomeTime <= revealed().at(-1)?.[0])) return null;
  return result;
}

function saveJournalPaperOutcome(entry, outcome) {
  if (entry?.decision !== 'accept') return;
  const result = validateJournalOutcome(outcome, entry);
  if (!result || result.observed > entry.horizon || validateJournalOutcome(journalPaperOutcomes[entry.id], entry)) return;
  try {
    const details = Object.assign(Object.create(null), journalPaperOutcomes, { [entry.id]: result });
    persistJournal(journal, restoredJournalOutcomes, backedUpPaperDecisions, details);
    if (byId('journal').open) renderJournal();
  } catch {}
}

function setJournalBackupStatus(message) {
  journalBackupStatus = message;
  renderJournalBackupLabels();
}

function renderJournalBackupLabels() {
  if (!journalControls) return;
  const { heading, symbolLabel, intervalLabel, importButton, description, status, imageButton,
    workspaceExport, workspaceImport, workspaceNote } = journalControls;
  heading.textContent = phrase('Backup and restore', 'Yedekleme ve geri yükleme');
  journalControls.filterHeading.textContent = phrase('Filters', 'Filtreler');
  journalControls.noteHeading.textContent = phrase('Add a scenario note', 'Senaryoya not ekle');
  journalControls.paperHeading.textContent = phrase('Paper decisions', 'Deneme kararları');
  symbolLabel.textContent = phrase('Symbol', 'Sembol');
  intervalLabel.textContent = phrase('Timeframe', 'Zaman dilimi');
  importButton.textContent = phrase('Restore journal JSON', 'Günlük JSON yedeğini geri yükle');
  workspaceExport.textContent = phrase('Back up workspace + archives', 'Çalışma alanını ve arşivleri yedekle');
  workspaceImport.textContent = phrase('Restore workspace + archives', 'Çalışma alanını ve arşivleri geri yükle');
  workspaceNote.textContent = phrase('The workspace backup also includes archives stored in this browser. Keep the JSON private; it is not encrypted. Restoring keeps existing records on conflicts.',
    'Çalışma alanı yedeği bu tarayıcıda saklanan arşivleri de içerir. JSON dosyası şifreli değildir; özel tut. Geri yüklemede çakışan mevcut kayıtlar korunur.');
  description.textContent = phrase(
    'Local JSON backup includes the journal, paper decisions, and saved outcomes. Original screenshots and broker archive files are not included.',
    'Yerel JSON yedeği günlük kayıtlarını, deneme kararlarını ve kaydedilen sonuçları içerir. Orijinal görseller ve aracı kurum arşiv dosyaları dahil değildir.');
  status.textContent = journalBackupStatus ? phrase(...journalBackupStatus) : '';
  if (imageButton) imageButton.textContent = phrase('Save screenshot reading', 'Görsel okumasını kaydet');
}

function setJournalFilter(select, values, all) {
  const value = select.value;
  const option = (text, data) => Object.assign(document.createElement('option'), { textContent: text, value: data });
  select.replaceChildren(option(all, ''), ...values.map((value) => option(value, value)));
  if (values.includes(value)) select.value = value;
}

function renderJournal() {
  renderJournalBackupLabels();
  const controls = journalControls;
  let paper = [];
  try { paper = readPaperDecisions(localStorage); } catch {}
  const recordsForFilters = [...journal, ...paper.map(entry => ({ ...entry, interval: entry.interval + 'm' }))];
  const linkedScenarios = indexLinkedJournalRecords(journal);
  const linkedPaper = indexLinkedJournalRecords(paper);
  if (controls) {
    setJournalFilter(controls.symbol, [...new Set(recordsForFilters.map(entry => entry.symbol))].sort(),
      phrase('All symbols', 'Tüm semboller'));
    setJournalFilter(controls.interval, [...new Set(recordsForFilters.map(journalInterval).filter(Boolean))]
      .sort((a, b) => parseInt(a) - parseInt(b)), phrase('All timeframes', 'Tüm zaman dilimleri'));
  }
  const preferredSymbol = controls?.symbol.value || (byId('journal-symbol-only').checked ? currentSymbol()[0] : '');
  const preferredInterval = controls?.interval.value;
  const entries = journal.filter(entry => (!preferredSymbol || entry.symbol === preferredSymbol) &&
    (!preferredInterval || journalInterval(entry) === preferredInterval));
  byId('journal-count').textContent = entries.length ? entries.length + phrase(' saved scenarios', ' kayıtlı senaryo') :
    phrase('No matching scenarios', 'Eşleşen senaryo yok');
  const nodes = entries.map((entry) => {
    const item = document.createElement('li');
    const header = document.createElement('strong');
    const title = entry.side === 1 ? phrase('Bullish', 'Yükseliş') :
      entry.side === -1 ? phrase('Bearish', 'Düşüş') : phrase('Wait', 'Bekle');
    const imageEntry = entry.origin === 'image';
    header.textContent = [entry.symbol, journalInterval(entry), entry.mode ? setupName(entry.mode) : '',
      imageEntry ? phrase('Screenshot reading', 'Görsel okuması') : title].filter(Boolean).join(' · ');
    const detail = document.createElement('p');
    detail.textContent = [timeLabel(entry.time), entry.source].join(' · ');
    item.append(header, detail);
    if (Array.isArray(entry.levels) && entry.levels.length === 3 && entry.levels.every(Number.isFinite)) {
      const levels = document.createElement('p');
      levels.textContent = [phrase('Entry', 'Giriş'), 'SL', 'TP'].map((label, index) => label + (imageEntry ? ' ≈ ' : ' ') + priceText(entry.levels[index], entry.symbol)).join(' · ');
      item.append(levels);
    }
    if (typeof entry.note === 'string' && entry.note) {
      const note = document.createElement('p');
      note.textContent = entry.note;
      item.append(note);
    }
    if (imageEntry && entry.image) {
      const { bodies, axis, match, source: from, start, end } = entry.image;
      const evidence = document.createElement('p');
      evidence.textContent = [
        bodies + phrase(' candle traces', ' mum izi'),
        axis === 'missing' ? phrase('No reliable price scale', 'Güvenilir fiyat ölçeği yok') :
          axis === 'manual' ? phrase('Manual scale', 'Elle ayarlanan ölçek') : phrase('Approximate price scale', 'Yaklaşık fiyat ölçeği'),
        match === 'match' ? [phrase('Likely historical match', 'Olası geçmiş veri eşleşmesi'), from, timeLabel(start) + ' → ' + timeLabel(end)].filter(Boolean).join(' · ') :
          phrase('Historical match unconfirmed', 'Geçmiş veri eşleşmesi doğrulanmadı'),
      ].join(' · ');
      item.append(evidence);
      if (entry.image.provenance === 'other-source') {
        const warning = document.createElement('p');
        warning.textContent = phrase('Different-source similarity, not a linked broker chart.',
          'Farklı kaynak benzerliği; aracı kurum grafiğine bağlanmadı.');
        item.append(warning);
      }
      if (entry.image.candles?.length) {
        appendJournalImageLinks(item, entry, linkedScenarios, linkedPaper);
      }
    }
    if (hasTrackableLevels(entry)) {
      const data = revealed();
      const asOf = matchingTrackPosition(entry, data);
      const available = matchingTrackPosition(entry, bars);
      const inReplay = replayEnd !== null && entry.symbol === currentSymbol()[0];
      const known = recordedJournalOutcome(entry);
      const recorded = known && (!inReplay || known.outcomeTime <= data.at(-1)?.[0]) ? known : null;
      const stateLine = document.createElement('p');
      stateLine.className = 'journal-state';
      stateLine.textContent = asOf >= 0 ? trackText(trackStatus(entry, data, asOf), entry) :
        available >= 0 ? phrase('Scenario is ahead of the replay cursor.', 'Senaryo mum tekrarının ileriki bir noktasında.') :
          recorded ? phrase('Recorded result: ', 'Kayıtlı sonuç: ') + trackText(recorded, entry) :
          phrase('Open its symbol, interval and matching candles to track it.', 'Takip için aynı sembolü, zaman dilimini ve eşleşen mumları aç.');
      item.append(stateLine);
      if (available >= 0) {
        const actions = document.createElement('div');
        actions.className = 'journal-actions';
        const replay = document.createElement('button');
        replay.type = 'button';
        replay.textContent = phrase('Replay this setup', 'Bu kurulumu tekrar oynat');
        replay.addEventListener('click', () => openTrack(entry, available));
        actions.append(replay);
        item.append(actions);
      }
    }
    return item;
  });
  byId('journal-list').replaceChildren(...nodes);
  byId('journal-export').disabled = !journal.length && !paper.length;
  renderPaperJournal(preferredSymbol, preferredInterval, paper);
}

let journalArchiveRequest = 0;

async function openJournalMatchedArchive(record, button) {
  const image = record.image;
  const interval = (record.interval || '').replace(/m$/, '');
  const instrument = instrumentsByName.get(record.symbol);
  const storedAnchor = image.candles.at(-1);
  if (!instrument || !storedAnchor) return;
  const token = ++journalArchiveRequest, revision = request, previousUpload = upload;
  button.disabled = true;
  try {
    const key = brokerArchiveKey(record.symbol, interval, image.broker);
    const candles = archives.get(key)?.series || await loadArchive(key);
    if (token !== journalArchiveRequest || revision !== request || previousUpload !== upload || !byId('journal').open) return;
    const position = candles?.findIndex(bar => bar.every((value, index) => storedAnchor[index] === value)) ?? -1;
    if (position < 11 || ![...byId('lens').options].some(option => option.value === interval)) {
      setJournalBackupStatus(['The matching broker archive or its preceding candles are not available. Import the same archive in History.',
        'Eşleşen aracı kurum arşivi veya önceki mumları bulunamadı. Aynı arşivi Geçmiş paneline aktar.']);
      return;
    }
    const first = Math.max(0, position - 480);
    const context = candles.slice(first, Math.min(position + 1 + 239, candles.length));
    const replayPosition = position - first + 1;
    groupIndex = instrument.group;
    symbolIndex = instrument.symbol;
    byId('lens').value = interval;
    byId('broker-archive-name').value = image.broker;
    showBrokerChart(context, image.broker, interval);
    // Limit replay to the matched candle; do not pre-show later candles in the chart transition.
    if (replayPosition < bars.length) moveReplay(replayPosition);
    byId('replay').open = true;
    refreshLabels();
    stage.scrollIntoView({ behavior: reduced.matches ? 'instant' : 'smooth', block: 'center' });
  } catch {
    if (token === journalArchiveRequest) {
      setJournalBackupStatus(['The local archive could not be opened.', 'Yerel arşiv açılamadı.']);
    }
  } finally { button.disabled = false; }
}

function appendJournalImageLinks(item, reading, scenarioIndex, paperIndex) {
  const scenarios = linkedJournalRecords(reading, scenarioIndex);
  const paper = linkedJournalRecords(reading, paperIndex);
  const box = document.createElement('div');
  box.className = 'journal-evidence-chain';
  const summary = document.createElement('p');
  summary.textContent = phrase('Linked by matching broker, symbol, timeframe and candle prices. The image match is still only likely.',
    'Aracı kurum, sembol, zaman dilimi ve mum fiyatları tutarlı olan kayıtlar bağlandı. Görsel eşleşmesi hâlâ olasıdır.');
  box.append(summary);
  for (const scenario of scenarios.slice(0, 6)) {
    const note = document.createElement('p');
    const outcome = recordedJournalOutcome(scenario);
    const canShow = outcome && (view !== 'bars' || replayEnd === null || scenario.symbol !== currentSymbol()[0] ||
      outcome.outcomeTime <= revealed().at(-1)?.[0]);
    note.textContent = [phrase('Saved scenario', 'Kayıtlı senaryo'), timeLabel(scenario.time), setupName(scenario.mode),
      canShow ? phrase(...trackingNames[outcome.status]) : ''].filter(Boolean).join(' · ');
    box.append(note);
  }
  for (const decision of paper.slice(0, 6)) {
    const note = document.createElement('p');
    const matchingScenario = scenarios.some(scenario => equivalentJournalScenario(scenario, decision));
    const result = savedPaperOutcome(decision);
    const status = decision.decision === 'skip' ? phrase('Skipped', 'Pas geçildi') : result ? phrase(...paperLabels[result.status]) :
      phrase('Outcome not saved', 'Sonuç kayıtlı değil');
    note.textContent = [matchingScenario ? phrase('Paper decision for saved scenario', 'Kayıtlı senaryonun deneme kararı') :
      phrase('Paper decision at same candle', 'Aynı mumdaki deneme kararı'), timeLabel(decision.time), status].join(' · ');
    box.append(note);
  }
  if (!scenarios.length && !paper.length) {
    const next = document.createElement('p');
    next.textContent = phrase('No saved scenario or paper decision on these matched candles yet.',
      'Bu eşleşen mumlarda henüz kayıtlı senaryo veya deneme kararı yok.');
    box.append(next);
  }
  const open = document.createElement('button');
  open.type = 'button';
  open.textContent = phrase('Open matched broker candles', 'Eşleşen aracı kurum mumlarını aç');
  open.addEventListener('click', () => openJournalMatchedArchive(reading, open));
  box.append(open);
  item.append(box);
}

function renderPaperJournal(symbol, interval, paper) {
  if (!journalControls) return;
  const { paperSection, paperTitle, paperNote, paperList } = journalControls;
  const records = paper.filter(entry => (!symbol || symbol === entry.symbol) && (!interval || interval === entry.interval + 'm'));
  paperSection.hidden = !records.length;
  if (paperSection.hidden) return;
  paperTitle.textContent = phrase('Paper replay decisions', 'Deneme tekrarındaki kararlar');
  paperNote.textContent = phrase('Simulated decisions and outcomes are local and included in the JSON backup. No orders were placed.',
    'Deneme kararları ve sonuçları yereldir ve JSON yedeğine dahildir. Emir gönderilmedi.');
  paperList.replaceChildren(...records.map(entry => {
    const item = document.createElement('li');
    const info = document.createElement('strong');
    info.textContent = [entry.symbol, entry.interval ? entry.interval + 'm' : '',
      entry.decision === 'accept' ? phrase('Accepted', 'Alındı') : phrase('Skipped', 'Pas geçildi')].filter(Boolean).join(' · ');
    const detail = document.createElement('p');
    detail.textContent = [timeLabel(entry.time), entry.broker || entry.source, entry.ruleVersion,
      typeof entry.note === 'string' ? entry.note : ''].filter(Boolean).join(' · ');
    item.append(info, detail);
    const result = savedPaperOutcome(entry);
    if (result) {
      const status = document.createElement('p');
      status.textContent = phrase(...paperLabels[result.status]) + ' · ' + timeLabel(result.outcomeTime);
      item.append(status);
    }
    return item;
  }));
}

byId('journal-symbol-only').addEventListener('change', renderJournal);

function saveScenario(note) {
  if (!analysis || view !== 'bars' || !bars.length) return null;
  const data = revealed();
  const last = data.at(-1);
  const previous = data.slice(-12);
  const intervals = previous.slice(1).map((bar, index) => bar[0] - previous[index][0]).sort((first, second) => first - second);
  const cadence = source === 'CSV' ? intervals[Math.floor(intervals.length / 2)] : Number(loadedInterval) * 60;
  const snapshot = {
    id: crypto.randomUUID(),
    symbol: currentSymbol()[0],
    interval: loadedInterval ? loadedInterval + 'm' : '',
    time: last[0],
    anchor: last.slice(1),
    cadence,
    source,
    ...(source === 'CSV' && chartBroker ? { broker: chartBroker } : {}),
    horizon: historicalSettings().horizon,
    ruleVersion: scenarioRuleVersion,
    mode: analysis.mode,
    side: analysis.setup ? analysis.direction : 0,
    levels: analysis.marks.filter(([kind]) => kind === 'levels').map((mark) => mark[1]),
    note: note.trim(),
  };
  try {
    if (journal.length >= maxJournalEntries) {
      byId('journal-status').textContent = phrase('This journal is full. Existing entries were kept.', 'Günlük dolu. Mevcut kayıtlar korundu.');
      byId('journal').open = true;
      return null;
    }
    persistJournal([snapshot, ...journal]);
    byId('journal-status').textContent = phrase('Scenario saved in this browser.', 'Senaryo bu tarayıcıya kaydedildi.');
    renderJournal();
    return snapshot;
  } catch {
    byId('journal-status').textContent = phrase('Browser storage is unavailable.', 'Tarayıcı depolamasına erişilemiyor.');
    byId('journal').open = true;
    return null;
  }
}

byId('journal-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const note = byId('journal-note');
  if (saveScenario(note.value)) note.value = '';
});
byId('track-setup').addEventListener('click', () => {
  if (!analysis?.setup) return;
  const entry = saveScenario('');
  if (!entry) return;
  activeTrackId = entry.id;
  spotlight = '';
  enabled.add('levels');
  resetTrace();
  render();
});
byId('tracked-clear').addEventListener('click', () => {
  activeTrackId = '';
  resetTrace();
  render();
});
byId('journal').addEventListener('toggle', () => {
  if (byId('journal').open) renderJournal();
});

byId('journal-export').addEventListener('click', () => {
  const backup = makeJournalBackup(journal, allJournalOutcomes(), new Date().toISOString(),
    readPaperDecisions(localStorage), journalPaperOutcomes);
  const json = JSON.stringify(backup);
  const blob = new Blob([json], { type: 'application/json' });
  if (blob.size > maxJournalBytes) {
    setJournalBackupStatus(['The journal is larger than the supported 2 MB backup size.',
      'Günlük desteklenen 2 MB yedek sınırını aşıyor.']);
    return;
  }
  const url = URL.createObjectURL(blob);
  const download = document.createElement('a');
  download.href = url;
  download.download = 'adam-milky-way-journal.json';
  download.click();
  setJournalBackupStatus(['JSON backup prepared. Keep the downloaded file to restore it later.',
    'JSON yedeği hazırlandı. Geri yüklemek için indirilen dosyayı sakla.']);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

function journalRestoreError(error) {
  if (error === 'size') return ['Choose a JSON backup under 2 MB.', '2 MB altında bir JSON yedeği seç.'];
  if (error === 'capacity') return ['The restored journal would be too large. Nothing was changed.',
    'Geri yüklenen günlük sınırı aşacaktı. Hiçbir kayıt değiştirilmedi.'];
  if (error.startsWith('entry:')) {
    const index = error.split(':')[1];
    return ['Invalid journal entry at row ' + index + '. Nothing was changed.',
      index + '. günlük kaydı geçersiz. Hiçbir kayıt değiştirilmedi.'];
  }
  if (error === 'paper-capacity') return ['The restored paper journal would exceed its capacity. Nothing was changed.',
    'Deneme günlüğü geri yükleme sınırını aşardı. Hiçbir kayıt değiştirilmedi.'];
  if (error.startsWith('paper:')) return ['Invalid paper record at row ' + error.split(':')[1] + '. Nothing was changed.',
    error.split(':')[1] + '. deneme kaydı geçersiz. Hiçbir kayıt değiştirilmedi.'];
  if (['format', 'json', 'paper'].includes(error)) return ['This is not a supported ADAM journal backup. Nothing was changed.',
    'Bu dosya desteklenen bir ADAM günlük yedeği değil. Hiçbir kayıt değiştirilmedi.'];
  return ['The backup could not be restored. Existing entries were kept.',
    'Yedek geri yüklenemedi. Mevcut kayıtlar korundu.'];
}

function saveImageJournalReading() {
  if (view !== 'image' || uploadState || !imageCandles.some(Boolean)) return;
  const scale = effectivePriceScale();
  const symbol = byId('image-match-symbol').value || screenshotMarket?.instrument?.name ||
    phrase('Unknown symbol', 'Bilinmeyen sembol');
  const minutes = byId('image-match-interval').value || screenshotMarket?.minutes;
  const matched = imageMatch?.state === 'match';
  const levels = (imageScenarios?.[imageSide] || []).slice(0, 3).map(scalePrice);
  const entry = validateJournalEntry({
    id: crypto.randomUUID(), symbol, interval: minutes ? minutes + 'm' : '', time: Math.floor(Date.now() / 1000),
    source: 'Screenshot', origin: 'image', side: 0, levels,
    image: { bodies: imageCandles.filter(Boolean).length,
      axis: scale ? (scale === automaticAxis ? 'auto' : 'manual') : 'missing',
      match: imageMatch?.state, source: matched ? imageMatch.label : '',
      provenance: matched ? imageMatch.provenance : '', broker: matched && imageMatch.provenance === 'same-source' ?
        byId('broker-image-name').value : '',
      candles: matched && imageMatch.provenance === 'same-source' ? imageMatch.candles : [],
      start: matched ? imageMatch.start : null, end: matched ? imageMatch.end : null },
  });
  if (!entry) return;
  try {
    if (journal.length >= maxJournalEntries) throw new Error('capacity');
    persistJournal([entry, ...journal]);
    setJournalBackupStatus(['Reading saved to this browser. The image file was not saved.',
      'Okuma bu tarayıcıya kaydedildi. Görsel dosyası kaydedilmedi.']);
    openChartDrawer(byId('journal').closest('[data-drawer-panel]')?.dataset.drawerPanel || 'journal');
    byId('journal').open = true;
    renderJournal();
  } catch {
    setJournalBackupStatus(['The reading could not be saved. Existing entries were kept.',
      'Görsel okuması kaydedilemedi. Mevcut kayıtlar korundu.']);
    openChartDrawer(byId('journal').closest('[data-drawer-panel]')?.dataset.drawerPanel || 'journal');
    byId('journal').open = true;
  }
}

function prepareJournalRestore(incoming) {
  const currentPaper = readPaperDecisions(localStorage);
  const merged = mergeJournalBackup(journal, allJournalOutcomes(), incoming);
  const paper = mergePaperBackup(currentPaper, journalPaperOutcomes, incoming.paper, incoming.paperResults);
  const backedUpIds = new Set(backedUpPaperDecisions.map(entry => entry.id));
  const nativeIds = new Set(currentPaper.filter(entry => !backedUpIds.has(entry.id)).map(entry => entry.id));
  return { merged, paper, nativeIds };
}

function applyJournalRestore({ merged, paper, nativeIds }) {
  if (merged.added || merged.restoredResults || paper.added || paper.restoredResults) {
    persistJournal(merged.entries, merged.results, paper.paper.filter(entry => !nativeIds.has(entry.id)), paper.results);
  }
}

function installWorkspaceBackup(controls) {
  const workspaceExport = Object.assign(document.createElement('button'), { type:'button' });
  const workspaceImport = Object.assign(document.createElement('button'), { type:'button' });
  const picker = Object.assign(document.createElement('input'), { type:'file', accept:'.json,application/json', hidden:true });
  const workspaceNote = document.createElement('p');
  workspaceExport.addEventListener('click', async () => {
    workspaceExport.disabled = true;
    try {
      const files = await listArchiveEntries();
      const backup = makeWorkspaceBackup(makeJournalBackup(journal, allJournalOutcomes(), new Date().toISOString(),
        readPaperDecisions(localStorage), journalPaperOutcomes), files);
      const blob = new Blob([JSON.stringify(backup)], { type:'application/json' });
      if (blob.size > maxWorkspaceBackupBytes) throw new Error('size');
      const download = document.createElement('a');
      const url = URL.createObjectURL(blob);
      download.href = url;
      download.download = 'adam-milky-way-workspace.json';
      download.click();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setJournalBackupStatus(['Workspace backup prepared locally.', 'Çalışma alanı yedeği bu cihazda hazırlandı.']);
    } catch (error) {
      setJournalBackupStatus(error.message === 'size' ? ['The workspace exceeds the backup limit. Export individual archives instead.', 'Çalışma alanı toplu yedek sınırını aşıyor. Arşivleri ayrı ayrı dışa aktar.'] :
        ['The workspace could not be exported. Existing records were kept.', 'Çalışma alanı dışa aktarılamadı. Mevcut kayıtlar korundu.']);
    } finally { workspaceExport.disabled = false; }
  });
  workspaceImport.addEventListener('click', () => picker.click());
  picker.addEventListener('change', async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    workspaceImport.disabled = true;
    let archiveDone = false;
    try {
      if (file.size > maxWorkspaceBackupBytes) throw new Error('size');
      const { journalBackup: incoming, archives: entries } = parseWorkspaceBackup(await file.text());
      prepareJournalRestore(incoming);
      const archive = await restoreArchiveEntries(entries);
      archiveDone = true;
      for (const { key } of entries) archives.delete(key);
      contextSeries.clear();
      clearImageMatch();
      clearHistory();
      restoreArchive(archiveKey());
      // Recompute against current notes after the async archive transaction.
      const plan = prepareJournalRestore(incoming);
      applyJournalRestore(plan);
      const conflicts = plan.merged.conflicts + plan.paper.conflicts + archive.conflicts;
      setJournalBackupStatus([
        archive.added + ' candles, ' + plan.merged.added + ' journal entries and ' + plan.paper.added + ' paper decisions added; ' + conflicts + ' conflicts kept as-is.',
        archive.added + ' mum, ' + plan.merged.added + ' günlük kaydı ve ' + plan.paper.added + ' deneme kararı eklendi; ' + conflicts + ' çakışmada mevcut kayıt korundu.',
      ]);
      renderJournal();
    } catch {
      setJournalBackupStatus(archiveDone ?
        ['Archives were restored, but the journal could not be saved. Retry after checking browser storage; existing records are kept.', 'Arşivler geri yüklendi ama günlük kaydedilemedi. Tarayıcı depolamasını kontrol edip tekrar dene; mevcut kayıtlar korunur.'] :
        ['The workspace backup could not be restored. Existing records were kept.', 'Çalışma alanı yedeği geri yüklenemedi. Mevcut kayıtlar korundu.']);
    } finally { workspaceImport.disabled = false; }
  });
  controls.append(workspaceExport, workspaceImport, picker);
  return { workspaceExport, workspaceImport, workspaceNote };
}

function installJournalControls() {
  const list = byId('journal-list');
  const root = document.createElement('details');
  root.className = 'journal-backup-tools focus-disclosure';
  const heading = document.createElement('summary');
  const filterPanel = document.createElement('details');
  filterPanel.className = 'focus-disclosure journal-filter-disclosure';
  const filterHeading = document.createElement('summary');
  const filterControls = document.createElement('div');
  filterControls.className = 'journal-backup-controls';
  filterPanel.append(filterHeading, filterControls);
  const controls = document.createElement('div');
  controls.className = 'journal-backup-controls';
  const createFilter = () => {
    const label = document.createElement('label');
    const name = document.createElement('span');
    const select = document.createElement('select');
    label.append(name, select);
    filterControls.append(label);
    select.addEventListener('change', renderJournal);
    return [name, select];
  };
  const [symbolLabel, symbol] = createFilter();
  const [intervalLabel, interval] = createFilter();
  const importButton = document.createElement('button');
  importButton.type = 'button';
  const picker = document.createElement('input');
  picker.type = 'file';
  picker.accept = '.json,application/json';
  picker.hidden = true;
  importButton.addEventListener('click', () => picker.click());
  picker.addEventListener('change', async () => {
    const file = picker.files[0];
    picker.value = '';
    if (!file) return;
    importButton.disabled = true;
    try {
      if (file.size > maxJournalBytes) throw new Error('size');
      const incoming = parseJournalBackup(await file.text());
      const plan = prepareJournalRestore(incoming);
      const { merged, paper } = plan;
      applyJournalRestore(plan);
      const conflicts = merged.conflicts + paper.conflicts;
      const outcomes = merged.restoredResults + paper.restoredResults;
      setJournalBackupStatus([
        merged.added + ' journal entries, ' + paper.added + ' paper decisions, ' + outcomes + ' outcomes restored; ' + conflicts + ' conflicts skipped.',
        merged.added + ' günlük kaydı, ' + paper.added + ' deneme kararı, ' + outcomes + ' sonuç geri yüklendi; ' + conflicts + ' çakışma atlandı.',
      ]);
      renderJournal();
    } catch (error) {
      setJournalBackupStatus(journalRestoreError(error?.message || 'storage'));
    } finally { importButton.disabled = false; }
  });
  controls.append(importButton, picker);
  const workspaceBackupControls = installWorkspaceBackup(controls);
  const description = document.createElement('p');
  const status = document.createElement('p');
  status.setAttribute('role', 'status');
  root.append(heading, controls, description, workspaceBackupControls.workspaceNote, status);
  controls.prepend(byId('journal-export'));
  const notePanel = document.createElement('details');
  notePanel.className = 'focus-disclosure';
  const noteHeading = document.createElement('summary');
  const noteForm = byId('journal-form');
  noteForm.before(notePanel);
  notePanel.append(noteHeading, noteForm, byId('journal-status'));
  list.before(filterPanel);
  list.after(root);
  const imageButton = document.createElement('button');
  imageButton.type = 'button';
  imageButton.className = 'journal-save-image';
  imageButton.hidden = true;
  imageButton.addEventListener('click', saveImageJournalReading);
  document.querySelector('.scan-review-more-actions')?.append(imageButton);
  const paperSection = document.createElement('details');
  const paperHeading = document.createElement('summary');
  const paperTitle = document.createElement('h3');
  const paperNote = document.createElement('p');
  const paperList = document.createElement('ul');
  paperSection.className = 'journal-paper-results';
  paperSection.hidden = true;
  paperSection.append(paperHeading, paperTitle, paperNote, paperList);
  list.after(paperSection);
  journalControls = { ...workspaceBackupControls, heading, filterHeading, noteHeading, paperHeading, symbolLabel, symbol, intervalLabel, interval, importButton, description, status,
    imageButton, paperSection, paperTitle, paperNote, paperList };
  document.addEventListener('adam:paper-replay-saved', () => { if (byId('journal').open) renderJournal(); });
  renderJournalBackupLabels();
}

byId('evidence').addEventListener('click', () => {
  evidenceVisible = !evidenceVisible;
  if (evidenceVisible && imageDisplayMode !== 'detected') chooseScreenshotLayer('detected');
  byId('evidence').setAttribute('aria-pressed', String(evidenceVisible));
  renderScreenshotReview();
  draw();
});
byId('undo').addEventListener('click', () => {
  manualLines.pop();
  draw();
});
byId('return').addEventListener('click', returnToMarket);
byId('refresh').addEventListener('click', () => loadMarket({ keepCurrent: view === 'bars' }));
byId('lens').addEventListener('change', loadMarket);
byId('symbols').addEventListener('change', (event) => {
  symbolIndex = Number(event.target.value);
  loadMarket();
  renderSymbols();
});
byId('market-search').addEventListener('input', renderSymbols);
byId('market-catalog').addEventListener('toggle', renderMarketCatalog);
byId('market-filters').addEventListener('click', (event) => {
  const filter = event.target.closest('button')?.dataset.marketFilter;
  if (!filter || filter === marketFilter) return;
  marketFilter = filter;
  renderMarketCatalog();
});
byId('snapshot-refresh').addEventListener('click', loadSnapshot);
byId('market-search').addEventListener('keydown', (event) => {
  if (event.key === 'Enter') byId('market-results').querySelector('button')?.click();
});
byId('pin-symbol').addEventListener('click', () => {
  const symbol = currentSymbol()[0];
  watchlist = watchlist.includes(symbol) ? watchlist.filter((name) => name !== symbol) : [...watchlist, symbol];
  try { localStorage.setItem(watchKey, JSON.stringify(watchlist)); } catch {}
  renderSymbols();
});
byId('language').addEventListener('click', () => {
  language = 1 - language;
  try { localStorage.setItem('adam-language', language ? 'tr' : 'en'); } catch {}
  refreshLabels();
});
byId('lock-terminal').addEventListener('click', () => location.reload());
const drawer = byId('chart-drawer');
const drawerSections = [...drawer.querySelectorAll('[data-drawer-panel]')];
const drawerButtons = [...byId('drawer-nav').querySelectorAll('button')];
let activeDrawer = 'analysis-panel';
const primaryDrawerIds = new Set(['lab', 'history', 'journal']);
const drawerNav = byId('drawer-nav');
function updateDrawerHeading() {
  const title = drawerButtons.find(button => button.dataset.drawerTarget === activeDrawer);
  byId('chart-drawer-title').textContent = title?.textContent.trim() || phrase('Chart tools', 'Grafik araçları');
}

function activateDrawerPanel(id) {
  activeDrawer = id;
  const workshop = id === 'lab' || id === 'validation';
  drawerNav.hidden = primaryDrawerIds.has(id) && !workshop;
  drawerButtons.forEach(button => {
    const target = button.dataset.drawerTarget;
    button.hidden = workshop ? !['validation', 'lab'].includes(target) : primaryDrawerIds.has(target);
  });
  for (const section of drawerSections) {
    const active = id === section.dataset.drawerPanel;
    section.hidden = !active;
    const detail = section.firstElementChild;
    if (detail instanceof HTMLDetailsElement) detail.open = active;
  }
  drawerButtons.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.drawerTarget === id)));
  updateDrawerHeading();
  byId('drawer-body').scrollTop = 0;
}

function openChartDrawer(id = activeDrawer) {
  activateDrawerPanel(id);
  if (!drawer.open) {
    if (document.body.classList.contains('composer-mode')) drawer.show();
    else drawer.showModal();
  }
  render();
}

function closeChartDrawer() {
  if (drawer.open) drawer.close();
}

byId('open-chart-drawer').addEventListener('click', () => openChartDrawer('analysis-panel'));
byId('style-range-toggle').addEventListener('click', () => {
  showStyleRange = !showStyleRange;
  render();
  closeChartDrawer();
});
byId('market-brief-open').addEventListener('click', () => openChartDrawer('analysis-panel'));
byId('image-next-step').addEventListener('click', (event) => {
  const action = event.currentTarget.dataset.action;
  if (action === 'review') {
    openChartDrawer('analysis-panel');
    return;
  }
  byId('scan-advanced').open = true;
  if (action === 'crop') byId('focus').click();
  else byId('calibrate').click();
  stage.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
});
byId('drawer-close').addEventListener('click', closeChartDrawer);
byId('drawer-nav').addEventListener('click', (event) => {
  const target = event.target.closest('button')?.dataset.drawerTarget;
  if (target) openChartDrawer(target);
});
drawer.addEventListener('close', () => {
  if (drawer.open) return;
  for (const section of drawerSections) {
    const detail = section.firstElementChild;
    if (detail instanceof HTMLDetailsElement) detail.open = false;
  }
  if (!drawer.open && drawerSections.some((section) => '#' + section.dataset.drawerPanel === location.hash)) {
    window.history.replaceState(null, '', '#terminal');
  }
});
function openLinkedPanel(hash) {
  const id = hash.slice(1);
  if (!drawerSections.some((section) => section.dataset.drawerPanel === id)) return false;
  openChartDrawer(id === 'lab' ? 'validation' : id);
  return true;
}
addEventListener('hashchange', () => {
  if (!openLinkedPanel(location.hash)) closeChartDrawer();
});
document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="#"]');
  if (!link) return;
  if (drawerSections.some((section) => '#' + section.dataset.drawerPanel === link.hash)) {
    event.preventDefault();
    if (location.hash !== link.hash) window.history.pushState(null, '', link.hash);
    openLinkedPanel(link.hash);
  } else if (drawer.open) closeChartDrawer();
});
function renderScreenshotReview() {
  const visible = view === 'image';
  chartPanel.classList.toggle('quiet-scan', visible);
  chartPanel.dataset.readingLayer = visible ? imageDisplayMode : '';
  refreshScanViewport();
  if (journalControls?.imageButton) journalControls.imageButton.hidden = !visible || Boolean(uploadState) || !imageCandles.some(Boolean);
  const help = byId('scan-keyboard-help');
  if (help) {
    const active = visible && (byId('focus').getAttribute('aria-pressed') === 'true' ||
      byId('calibrate').getAttribute('aria-pressed') === 'true');
    const described = (chart.getAttribute('aria-describedby') || '').split(/\s+/).filter(id => id && id !== help.id);
    if (active) described.push(help.id);
    if (described.length) chart.setAttribute('aria-describedby', described.join(' '));
    else chart.removeAttribute('aria-describedby');
    if (!active || !help.textContent) help.textContent = active ? phrase(
      'Use arrow keys to move, Shift for larger steps, Enter to mark and Escape to cancel.',
      'Ok tuşlarıyla ilerle, daha büyük adım için Shift kullan. Enter işaretler, Esc iptal eder.') : '';
  }
  if (!visible || uploadState) {
    updateScreenshotReview({ visible, upload: uploadState, uploadError: uploadMessage?.[language] }, phrase);
    return;
  }
  const manualSymbol = byId('image-match-symbol').value;
  const manualInterval = byId('image-match-interval').value;
  const { symbol, interval } = imageIdentityScope(screenshotMarket, manualSymbol, manualInterval);
  const candles = imageCandles.filter(Boolean);
  const wicks = candles.filter(c => c.upper < c.bodyTop || c.lower > c.bodyBottom).length;
  const scale = effectivePriceScale();
  const manualPrice = Boolean(scale && scale !== automaticAxis);
  const anchorsNeedPrices = priceAnchors.length === 2 &&
    !(byId('upper-price').valueAsNumber > byId('lower-price').valueAsNumber);
  updateScreenshotReview({
    visible, symbol, scanPending, scanError, manualSymbol: Boolean(manualSymbol), minutes: manualInterval || screenshotMarket?.minutes,
    manualTime: Boolean(manualInterval), resolvedIdentity: Boolean(symbol && interval), ambiguousIdentity: Boolean(screenshotMarket?.ambiguous),
    unsupported: Boolean(screenshotMarket?.unsupported && !manualInterval),
    bodies: candles.length, wicks, structure: Boolean(imageStructure), traces: imageEvidence.length,
    overlay: evidenceVisible, inspection: inspectingImage, gapCount: imageGaps.length,
    inspectionRange: scale ? [format(scale.upper), format(scale.lower)] : null, selection: byId('focus').getAttribute('aria-pressed') === 'true',
    calibration: anchorsNeedPrices || byId('calibrate').getAttribute('aria-pressed') === 'true',
    axis: manualPrice ? 'manual' : axisState === 'reading' ? 'reading' : scale ? 'auto' : 'missing',
    axisReason, ticks: automaticAxis?.count, match: imageMatch?.state, matchProvenance: imageMatch?.provenance,
    source: imageMatch?.label === 'archive' ? phrase('Archive', 'Arşiv') : imageMatch?.label,
    monochrome: byId('image-palette').value === 'mono',
  }, phrase);
}

function runScanReviewAction(action) {
  const scroll = (element) => element.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
  if (action === 'replace') { byId('quick-image').click(); return; }
  if (action === 'match') { byId('match-image').click(); return; }
  if (action === 'review') { openChartDrawer('analysis-panel'); return; }
  if (action === 'archive') {
    const field = byId('history-file');
    const owner = field.closest('[data-drawer-panel]');
    if (owner) openChartDrawer(owner.dataset.drawerPanel);
    for (let parent = field; parent; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    }
    field.focus({ preventScroll: true });
    scroll(field);
    return;
  }
  if (action === 'overlay') { byId('evidence').click(); scroll(stage); return; }
  if (action === 'inspection') {
    chooseScreenshotLayer('detected');
    scroll(stage);
    return;
  }
  if (action === 'identity') {
    const scope = byId('image-match-scope');
    const owner = scope.closest('[data-drawer-panel]');
    if (owner) openChartDrawer(owner.dataset.drawerPanel);
    for (let parent = scope; parent; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    }
    const select = byId('image-match-symbol');
    select.focus({ preventScroll: true });
    scroll(select);
    return;
  }
  if (action !== 'crop' && action !== 'calibrate') return;
  byId('scan-advanced').open = true;
  if (action === 'crop') byId('focus').click();
  else if (priceAnchors.length === 2 && !(byId('upper-price').valueAsNumber > byId('lower-price').valueAsNumber)) {
    const field = byId('upper-price');
    field.focus({ preventScroll: true });
    scroll(field);
    return;
  } else if (byId('calibrate').getAttribute('aria-pressed') !== 'true') byId('calibrate').click();
  if (chart.tabIndex < 0) chart.tabIndex = 0;
  chart.focus({ preventScroll: true });
  scroll(stage);
}

const keyboardHelp = document.createElement('p');
keyboardHelp.id = 'scan-keyboard-help';
keyboardHelp.className = 'scan-keyboard-help';
keyboardHelp.setAttribute('role', 'status');
chart.after(keyboardHelp);

updateScreenshotReview = createScanReview(stage, byId('quick-image'), runScanReviewAction);
updateScanViewport = createScanViewport(stage, (action) => {
  if (scanModes.includes(action)) { chooseScreenshotLayer(action); return; }
  if (action === 'market') { returnToMarket(); return; }
  if (action === 'axis') { readScreenshotAxis(); return; }
  if (action === 'clear') { byId('clear-focus').click(); return; }
  if (action === 'crop' || action === 'calibrate') { runScanReviewAction(action); return; }
  const delta = { left: [65, 0], right: [-65, 0], up: [0, 65], down: [0, -65] }[action];
  changeScreenshotViewport(delta || action);
});
installJournalControls();
byId('language').addEventListener('click', renderJournalBackupLabels);

updateWorkspaceShortcuts = mountWorkspaceShortcuts(byId('terminal'), {
  restore: restoreWorkspace,
  favorites: () => {
    const list = byId('watchlist');
    if (!list) return;
    for (let parent = list; parent; parent = parent.parentElement) {
      if (parent instanceof HTMLDetailsElement) parent.open = true;
    }
    list.scrollIntoView({ block: 'center', behavior: reduced.matches ? 'instant' : 'smooth' });
    (list.querySelector('button') ?? byId('pin-symbol'))?.focus({ preventScroll: true });
  },
  journal: () => openChartDrawer(drawerSections.find(section => section.contains(byId('journal')))?.dataset.drawerPanel || 'journal-panel'),
  release: releaseVersion,
});

localizeWorkshopLab = mountWorkshopLab(byId('benchmark-periods'), phrase);
if (byId('terminal').contains(drawer)) byId('terminal').after(drawer);
quickReading = mountQuickReading({
  terminal: byId('terminal'), drawer, read: submitQuickReading,
  file: image => image instanceof File ? openUploadedImage(image) : byId('image').click(),
  inspect: () => {
    if (quickRequest?.type === 'image') return submitQuickReading(phrase('Compare charts', 'Grafikleri kıyasla'));
    openComposerPanel('drawing');
  },
});
const originalResult = quickReading.resultMount;
const compareAnchor = document.createElement('span');
compareAnchor.hidden = true;
originalResult.append(compareAnchor);
composerPlot = mountComposerPlot(originalResult);
composerComparison = mountQuickComparison(compareAnchor, {
  match: () => { void compareImageWithHistory(); },
  review: () => { openComposerPanel('drawing'); byId('image-match-review').open = true; drawImageMatch(); },
  scope: () => {
    quickReading.setInput(phrase('Image ', 'Görsel '), true);
    composerNote = phrase('Enter symbol and timeframe, e.g. Image XAU/USD H4.', 'Sembolü ve zaman dilimini gir. Örnek: Görsel XAU/USD H4.');
    renderQuickReading();
  },
  calibrate: () => { openComposerPanel('drawing'); runScanReviewAction('calibrate'); },
  archive: () => openComposerPanel('archive'),
});
originalResult.insertBefore(originalResult.querySelector('.composer-plot-grid'), composerComparison.element);
quickReading.focusMode(true);
document.body.classList.add('composer-mode');
const cosmetic = document.createElement('link');
cosmetic.rel = 'stylesheet';
cosmetic.href = new URL('./cosmic-scene.css?v=53', import.meta.url);
const compareStyle = document.createElement('link');
compareStyle.rel = 'stylesheet';
compareStyle.href = new URL('./quick-comparison.css?v=52', import.meta.url);
const spiderStyle = document.createElement('link');
spiderStyle.rel='stylesheet';
spiderStyle.href=new URL('./composer-spider.css?v=54',import.meta.url);
document.head.append(cosmetic, compareStyle, spiderStyle);
cosmicScene = mountCosmicScene();
quickReading.refresh(phrase);
new ResizeObserver(draw).observe(chart);
refreshLabels();
const readCard = byId('scan-review-title')?.parentElement;
if (readCard) stage.after(readCard);

// The new composer is mounted and localized; expose it in a single paint.
finishTerminalBoot();
