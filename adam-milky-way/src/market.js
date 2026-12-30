import {attachCandleVolume,sameCandleVolume,clearCandleVolume} from './adam-volume-profile.js?v=99904';
import {measuredScenarios,measuredPatterns} from './scenario-structures.js?v=99184';
import { scenarioTrend, structuralExits, wilderAtr } from './scenario-levels.js?v=99125';
import { matchesMarketResponse, requestBiquoteJson } from './quote-integrity.js?v=99896';

const intervals = { '5': '5m', '60': '1h', '240': '4h' };
const openDisplayIntervals=Object.freeze({...intervals,'15':'15m','30':'30m','1440':'1d'});
export const supportsOpenMarketDisplay=minutes=>Object.hasOwn(openDisplayIntervals,String(minutes));
const decimal = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:[eE][+-]?\d+)?$/;
const maxEpoch = 253402300799;

export function parseOhlcNumber(value, decimalComma = false) {
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  if (typeof value !== 'string') return NaN;
  const text = decimalComma ? value.trim().replace(',', '.') : value.trim();
  const parsed = decimal.test(text) ? Number(text) : NaN;
  return Number.isFinite(parsed) ? parsed : NaN;
}

export function parseOhlcTime(value) {
  const text = typeof value === 'string' ? value.trim() : '';
  if (typeof value === 'number' || /^\d+$/.test(text)) {
    const epoch = typeof value === 'number' ? value : Number(text);
    return Number.isSafeInteger(epoch) && epoch > 0 ? (epoch > 100000000000 ? epoch / 1000 : epoch) : NaN;
  }
  const parts = text.match(/^(\d{4})([-/.])(\d\d)\2(\d\d)(?:[T ](\d\d):(\d\d)(?::(\d\d)(?:\.(\d{1,9}))?)?(Z|[+-]\d\d:?\d\d)?)?$/i);
  if (!parts) return NaN;
  const [,year,,month,day,hour='0',minute='0',second='0',fraction='',zone='Z'] = parts;
  // Date.parse normalizes impossible dates differently across engines. Verify
  // the exact calendar fields first, then apply an explicit offset (or UTC).
  const stamp = Date.UTC(+year, +month - 1, +day, +hour, +minute, +second, Number(fraction.slice(0,3).padEnd(3,'0')));
  const date = new Date(stamp);
  const actual = [date.getUTCFullYear(), date.getUTCMonth() + 1, date.getUTCDate(),
    date.getUTCHours(), date.getUTCMinutes(), date.getUTCSeconds()];
  if (!actual.every((part,i)=>part === +[year,month,day,hour,minute,second][i])) return NaN;
  if (zone.toUpperCase() === 'Z') return stamp / 1000;
  const digits = zone.replace(':','');
  const h = Number(digits.slice(1,3));
  const m = Number(digits.slice(3));
  if (h > 14 || m > 59 || (h === 14 && m > 0)) return NaN;
  return stamp / 1000 - (zone[0] === '-' ? -1 : 1) * (h * 60 + m) * 60;
}

export function validBar(bar) {
  return Array.isArray(bar) && bar.length === 5 &&
    [0,1,2,3,4].every(i => Number.isFinite(bar[i])) && bar[0] > 0 && bar[0] <= maxEpoch &&
    bar[2] >= Math.max(bar[1], bar[4]) && bar[3] <= Math.min(bar[1], bar[4]);
}

export function parseMarketCandles(data, interval, kraken, now = Date.now() / 1000) {
  if (!Object.hasOwn(intervals, interval)) throw new Error('Unsupported market interval');
  const sources = kraken && data?.result ? Object.values(data.result).filter(Array.isArray) : [];
  const records = kraken ? (sources.length === 1 ? sources[0] : null) : data?.bars;
  if (data?.error?.length || !Array.isArray(records)) throw new Error('No candles');
  const latestOpen = now - Number(interval) * 60;
  const closed = new Map();
  // Kraken documents the final record as uncommitted, even if clocks differ.
  const complete = kraken ? records.slice(0,-1) : records;
  for (const row of complete) {
    let bar;
    if (kraken) {
      if (!Array.isArray(row) || row.length < 5) continue;
      bar = [parseOhlcTime(row[0]), ...row.slice(1,5).map(value => parseOhlcNumber(value))];
    } else {
      if (!row || row.isOpen === true) continue;
      bar = [parseOhlcTime(row.openTime), ...[row.open,row.high,row.low,row.close].map(value => parseOhlcNumber(value))];
    }
    if (!validBar(bar) || bar[0] > latestOpen) continue;
    if(kraken&&row.length===8)attachCandleVolume(bar,parseOhlcNumber(row[5]),parseOhlcNumber(row[6]));
    const prior=closed.get(bar[0]);
    // Never let response ordering choose between two conflicting closed prices.
    if (prior && prior.some((value,index)=>value!==bar[index])) throw new Error('Conflicting closed candles');
    if(prior&&!sameCandleVolume(prior,bar)&&kraken)clearCandleVolume(prior);
    if (!prior) closed.set(bar[0],bar);
  }
  const series = [...closed.values()].sort((first,second)=>first[0]-second[0]).slice(-720);
  if (!series.length) throw new Error('No closed candles');
  return { series, source: kraken ? 'Kraken' : 'biquote' };
}

// Every Kraken OHLC route accepts at most 720 historical rows plus the
// current interval. Bound both the advertised and decoded size before parsing,
// and explicitly cancel stalled readers when the caller abandons the chart.
const maxKrakenOhlcBytes=512*1024;
export async function readKrakenOhlcReply(response,signal){
  const advertised=response.headers.get('Content-Length');
  const oversized=advertised!==null&&Number(advertised)>maxKrakenOhlcBytes;
  if(signal?.aborted||oversized){
    void response.body?.cancel().catch(()=>{});
    signal?.throwIfAborted();
    throw Error('Market response too large');
  }
  const reader=response.body?.getReader();
  if(!reader)throw Error('Market response unavailable');
  const cancel=()=>{void reader.cancel().catch(()=>{});};
  const decoder=new TextDecoder('utf-8',{fatal:true});
  let size=0,text='',finished=false;
  signal?.addEventListener('abort',cancel,{once:true});
  try{
    while(true){
      signal?.throwIfAborted();
      const {done,value}=await reader.read();
      signal?.throwIfAborted();
      if(done){finished=true;break;}
      size+=value.byteLength;
      if(size>maxKrakenOhlcBytes)throw Error('Market response too large');
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  }finally{
    signal?.removeEventListener('abort',cancel);
    if(!finished)cancel();
    reader.releaseLock();
  }
}

export async function fetchBars([name, kraken, , marketSymbol], interval, signal) {
  if (!Object.hasOwn(intervals, interval)) throw new Error('Unsupported market interval');
  const symbol = marketSymbol || name.replace('/', '');
  const params = kraken ? new URLSearchParams({ pair: kraken, interval }) :
    new URLSearchParams({ interval: intervals[interval], limit: '720' });
  let payload;
  if(kraken){
    const response=await fetch('https://api.kraken.com/0/public/OHLC?'+params,{signal});
    if(!response.ok)throw new Error('HTTP '+response.status);
    payload=await readKrakenOhlcReply(response,signal);
  }else{
    payload=await requestBiquoteJson('/api/'+encodeURIComponent(symbol)+'/ohlc?'+params,signal);
  }
  if(!matchesMarketResponse(payload,{symbol,interval:intervals[interval],kraken}))throw new Error('Market response identity mismatch');
  return parseMarketCandles(payload, interval, Boolean(kraken));
}

export function structureBreaks(data) {
  const swingWidth = 2;
  let high = null;
  let low = null;
  let direction = 0;
  const breaks = [];
  data.forEach((bar, index) => {
    const swingIndex = index - swingWidth;
    if (swingIndex < swingWidth) return;
    const candidate = data[swingIndex];
    const neighbors = data.slice(swingIndex - swingWidth, index + 1).filter((_, localIndex) => localIndex !== swingWidth);
    if (neighbors.every((neighbor) => candidate[2] > neighbor[2])) high = { price: candidate[2], index: swingIndex };
    if (neighbors.every((neighbor) => candidate[3] < neighbor[3])) low = { price: candidate[3], index: swingIndex };
    const close = bar[4];
    const previous = data[index - 1][4];
    const upward = high && previous <= high.price && close > high.price;
    const downward = low && previous >= low.price && close < low.price;
    if (!upward && !downward) return;
    const side = upward ? 1 : -1;
    const level = upward ? high : low;
    breaks.push({ ...level, end: index, side, kind: direction && direction !== side ? 'CHoCH' : 'BOS' });
    direction = side;
    if (upward) high = null;
    else low = null;
  });
  return breaks;
}

export function compareRanges(primary, secondary) {
  const comparison = new Map(secondary.map((bar) => [bar[0], bar]));
  const aligned = primary.slice(-36).filter((bar) => comparison.has(bar[0])).slice(-24);
  if (aligned.length < 16) return null;
  const halves = Math.floor(aligned.length / 2);
  function sweep(bars) {
    const older = bars.slice(0, halves);
    const recent = bars.slice(halves);
    return {
      high: Math.max(...recent.map((bar) => bar[2])) > Math.max(...older.map((bar) => bar[2])),
      low: Math.min(...recent.map((bar) => bar[3])) < Math.min(...older.map((bar) => bar[3])),
    };
  }
  const base = sweep(aligned);
  const peer = sweep(aligned.map((bar) => comparison.get(bar[0])));
  const recent = aligned.slice(halves);
  const highBar = recent.reduce((best, bar) => bar[2] > best[2] ? bar : best);
  const lowBar = recent.reduce((best, bar) => bar[3] < best[3] ? bar : best);
  return {
    high: base.high !== peer.high, low: base.low !== peer.low, count: aligned.length,
    highBar, lowBar,
  };
}

export const reviewHorizon = 12;
export const legacyScenarioRuleVersion = 'adam-rules-1';
export const priorScenarioRuleVersion = 'adam-rules-2';
export const structuralBaselineRuleVersion = 'adam-rules-3';
export const scenarioRuleVersion = 'adam-rules-4';
export const closedScenarioRules=Object.freeze([priorScenarioRuleVersion,structuralBaselineRuleVersion,scenarioRuleVersion]);
export const reviewHorizons = Object.freeze([6, 12, 24, 48]);

export function resolveReviewHorizon(value) {
  return reviewHorizons.includes(Number(value)) ? Number(value) : reviewHorizon;
}

export function reviewCosts(legacy = 0, spread = null, fee = null, slippage = null) {
  const bps = value => Math.max(0, Math.min(1000, Number.isFinite(Number(value)) ? Number(value) : 0));
  const split = [spread, fee, slippage].some(value => value != null && String(value).trim() !== '');
  const parts = split ? [bps(spread), bps(fee), bps(slippage)] : [0, 0, 0];
  return { split, spread: parts[0], fee: parts[1], slippage: parts[2], total: split ? parts.reduce((sum, x) => sum + x, 0) : bps(legacy) };
}

export function screenshotScenarios(traces, marks) {
  // The newest visible trace may still be forming; it is not confirmation.
  const points = traces.slice(0, -1);
  if (points.length < 12 || marks.length !== 3) return null;
  const upper = marks[0][2];
  const lower = marks[2][2];
  const span = lower - upper;
  const coverage = points.at(-1)[0] - points[0][0];
  if (!(span > 0) || coverage < .28) return null;

  const sample = Math.max(3, Math.floor(points.length / 5));
  const typical = (subset) => subset.map((point) => point[1]).sort((a, b) => a - b)[Math.floor(subset.length / 2)];
  const early = typical(points.slice(0, sample));
  const recent = typical(points.slice(-sample));
  const drift = (early - recent) / span;
  const strongEvidence = points.length >= 20 && coverage >= .52;
  const bias = drift >= .45 ? 'up' : drift <= -.45 ? 'down' : 'wait';
  const pullback = span * .25;
  return {
    bias: strongEvidence ? bias : 'wait', strongEvidence, count: points.length,
    up: [upper, upper + pullback, upper - span * .5, upper - span],
    down: [lower, lower - pullback, lower + span * .5, lower + span],
  };
}

function legacySetup(data, mode) {
  const recent = data.slice(-24);
  if (recent.length < 12) return null;
  const highOf = (bars) => Math.max(...bars.map((bar) => bar[2]));
  const lowOf = (bars) => Math.min(...bars.map((bar) => bar[3]));
  const high = highOf(recent);
  const low = lowOf(recent);
  const last = recent.at(-1)[4];
  const atr = recent.slice(1).reduce((total, bar, index) => {
    const previous = recent[index][4];
    return total + Math.max(bar[2] - bar[3], Math.abs(bar[2] - previous), Math.abs(bar[3] - previous));
  }, 0) / (recent.length - 1);
  const split = Math.floor(recent.length / 2);
  const older = recent.slice(0, split);
  const newer = recent.slice(split);
  const highShift = highOf(newer) - highOf(older);
  const lowShift = lowOf(newer) - lowOf(older);
  const rangeThreshold = atr * .25;
  const direction = highShift > rangeThreshold && lowShift > rangeThreshold ? 1 :
    highShift < -rangeThreshold && lowShift < -rangeThreshold ? -1 : 0;
  const structure = { recent, high, low, atr, highShift, lowShift, mode };
  if (mode === 'range-up' || mode === 'range-down') {
    const side = mode === 'range-up' ? 1 : -1;
    const entry = (side > 0 ? high : low) + side * atr * .1;
    const stop = entry - side * atr;
    const target = entry + side * atr * 1.8;
    const distance = side * (entry - last);
    const rangeReady = recent.length === 24 && direction === 0 && high - low >= atr * 2 && atr > 0;
    return { ...structure, direction: side, entry, stop, target, distance,
      ratio: 1.8, rangeReady, setup: rangeReady && distance > 0 && distance <= atr * 3.5 };
  }
  const pullback = mode === 'pullback';
  const span = high - low;
  const entry = pullback ? (high + low) / 2 + direction * span * .08 :
    direction > 0 ? high - atr * .65 : low + atr * .65;
  const risk = atr * (pullback ? .9 : 1.2);
  const room = direction * ((direction > 0 ? high : low) - entry);
  const reward = pullback ? Math.min(risk * 2, room) : risk * 2;
  const stop = entry - direction * risk;
  const target = entry + direction * reward;
  const ratio = risk > 0 ? reward / risk : 0;
  const distance = direction * (entry - last) * (pullback ? -1 : 1);
  const maxDistance = atr * (pullback ? 2.8 : 1.2);
  const setup = direction !== 0 && atr > 0 && distance >= 0 && distance < maxDistance && ratio >= 1.5;
  return { ...structure, direction, entry, stop, target, distance, setup, ratio };
}

export function scenarioFor(data, mode = 'breakout', {ruleVersion=scenarioRuleVersion, cadence=0} = {}) {
  if(!Array.isArray(data)||!['breakout','pullback','range-up','range-down'].includes(mode))return null;
  const recent=data.slice(-24);
  if(recent.length<12||recent.some((b,i)=>!validBar(b)||i>0&&b[0]<=recent[i-1][0]))return null;
  const base=legacySetup(recent,mode);
  if(ruleVersion===priorScenarioRuleVersion)return base;
  if(!closedScenarioRules.includes(ruleVersion))return null;
  const result={...base,ruleVersion,setup:false};
  if(recent.length<24)return {...result,levelStatus:'short'};
  if(cadence>0&&recent.some((b,i)=>i>0&&b[0]-recent[i-1][0]!==cadence))return {...result,levelStatus:'gap'};
  const atr=wilderAtr(recent);
  if(!(atr>0))return {...result,atr,levelStatus:'volatility'};
  const {high,low,highShift,lowShift}=base, last=recent.at(-1)[4];
  const trend=scenarioTrend(recent,atr),range=mode.startsWith('range-'),pullback=mode==='pullback';
  const structure=highShift>atr*.25&&lowShift>atr*.25?1:highShift< -atr*.25&&lowShift< -atr*.25?-1:0;
  const direction=range?base.direction:structure;
  let measured;
  if(ruleVersion===scenarioRuleVersion){
    measured=measuredScenarios(recent,mode,atr);
    const plan=measured.valid[0];
    if(plan)return {...result,atr,trend,...plan,rangeReady:range?true:undefined,setup:true,levelStatus:'ready'};
    if(measured.issue==='structural-tie')return {...result,atr,trend,direction:0,levelStatus:'structural-tie'};
  }
  const rangeReady=range?structure===0&&high-low>=atr*2:undefined;
  if(!direction||range&&!rangeReady)return {...result,atr,direction,rangeReady,trend,levelStatus:measured?.issue??(range?'range':'trend')};
  const edge=direction>0?high:low;
  const entry=pullback?(high+low)/2+direction*(high-low)*.08:edge+direction*atr*.1;
  const exits=structuralExits(recent,{direction,mode,entry,atr});
  const distance=direction*(entry-last)*(pullback?-1:1);
  const maxDistance=atr*(range?3.5:pullback?2.8:1.2);
  const levelStatus=trend===-direction&&!range?'trend-conflict':
    distance<0?'trigger-side':exits.stopTooWide?'wide-stop':
    ![entry,exits.stop,exits.target].every(Number.isFinite)||direction*(entry-exits.stop)<=0||
       direction*(exits.target-entry)<=0||exits.ratio<1.5?'room':
    distance>maxDistance||range&&distance===0?'distance':'ready';
  return {...result,atr,direction,rangeReady,trend,entry,distance,...exits,levelStatus,setup:levelStatus==='ready'};
}

function followLegacyScenario(plan, forward, horizon, { conservativeGaps }) {
  let triggerTime = null;
  const seen = forward.slice(0, horizon);
  for (const bar of seen) {
    const [time, open, high, low] = bar;
    const stop = plan.direction > 0 ? low <= plan.stop : high >= plan.stop;
    const target = plan.direction > 0 ? high >= plan.target : low <= plan.target;
    if (triggerTime === null) {
      const entrySide = plan.mode === 'pullback' ? -plan.direction : plan.direction;
      const touchesEntry = entrySide > 0 ? high >= plan.entry : low <= plan.entry;
      if (!touchesEntry) {
        if (stop) return { status: 'cancelled', triggerTime, outcomeTime: time };
        continue;
      }
      if (stop || target || entrySide * (open - plan.entry) > 0) return { status: 'ambiguous', triggerTime, outcomeTime: time };
      triggerTime = time;
      continue;
    }
    const openBeyondExit = plan.direction > 0 ? open < plan.stop || open > plan.target : open > plan.stop || open < plan.target;
    if ((stop && target) || (conservativeGaps && openBeyondExit)) return { status: 'ambiguous', triggerTime, outcomeTime: time };
    if (target) return { status: 'target', triggerTime, outcomeTime: time };
    if (stop) return { status: 'stop', triggerTime, outcomeTime: time };
  }
  const expired = seen.length >= horizon;
  return {
    status: expired ? (triggerTime === null ? 'expired' : 'unresolved') : (triggerTime === null ? 'waiting' : 'active'),
    triggerTime, outcomeTime: expired ? seen.at(-1)[0] : null,
  };
}

function authenticPlan(plan) {
  return [1, -1].includes(plan?.direction) && [plan.entry, plan.stop, plan.target].every(Number.isFinite) &&
    plan.direction * (plan.entry - plan.stop) > 0 && plan.direction * (plan.target - plan.entry) > 0;
}

/** Causal trigger evaluated only on supplied closed bars strictly after the setup anchor.
 * No fill price can be inferred; triggerPrice is the observed confirmation close.
 * cadence and anchorTime are Unix seconds when the caller can verify them. */
export function closedScenarioTrigger(plan, forward, { cadence = 0, anchorTime = null } = {}) {
  if (!authenticPlan(plan) || !Array.isArray(forward)) return { status: 'invalid', triggerTime: null };
  let previous = Number.isFinite(anchorTime) ? anchorTime : null;
  let retestTime = null;
  const side = plan.direction;
  const qualityGate=Object.hasOwn(plan,'pattern');
  if(qualityGate&&(plan.ruleVersion!==scenarioRuleVersion||!Object.hasOwn(measuredPatterns,plan.pattern)||
    ![plan.minBody,plan.minClearance].every(n=>Number.isFinite(n)&&n>0)))return {status:'invalid',triggerTime:null};
  for (const bar of forward) {
    const time = bar?.[0];
    if (!validBar(bar)) return { status: 'gap', triggerTime: null, retestTime, outcomeTime: null };
    if (previous !== null && (time <= previous || (cadence > 0 && time - previous !== cadence))) {
      return { status: 'gap', triggerTime: null, retestTime, outcomeTime: time };
    }
    previous = time;
    const [, open, high, low, close] = bar;
    const directionClose = side * (close - plan.entry) > 0 && side * (close - open) > 0;
    const clear = !qualityGate || (side*(close-open)>=plan.minBody && side*(close-plan.entry)>=plan.minClearance);
    const confirms = directionClose && clear && (plan.mode !== 'pullback' || retestTime !== null);
    const stop = side > 0 ? low <= plan.stop : high >= plan.stop;
    // A stop before confirmation invalidates the setup. If the same bar
    // also qualifies as confirmation, never infer a clean sequence.
    if (stop) return { status: confirms ? 'ambiguous' : 'invalidated', triggerTime: null, retestTime, outcomeTime: time };
    if (confirms) {
      if (side * (close - plan.target) >= 0 || qualityGate && side*((side>0?high:low)-plan.target)>=0) return { status: 'ambiguous', triggerTime: null, retestTime, outcomeTime: time };
      return { status: 'active', triggerTime: time, retestTime, triggerPrice: close };
    }
    if (plan.mode === 'pullback' && retestTime === null && low <= plan.entry && high >= plan.entry) retestTime = time;
  }
  return { status: retestTime === null ? 'waiting' : 'retested', retestTime, triggerTime: null };
}

export function followScenario(plan, forward, horizon = 12,
  { conservativeGaps = true, cadence = 0, anchorTime = null, ruleVersion = scenarioRuleVersion } = {}) {
  if (ruleVersion === legacyScenarioRuleVersion) return followLegacyScenario(plan, forward, horizon, { conservativeGaps });
  if (!closedScenarioRules.includes(ruleVersion) || !Array.isArray(forward)) return { status: 'invalid', triggerTime: null };
  const seen = forward.slice(0, horizon);
  const trigger = closedScenarioTrigger(plan, seen, { cadence, anchorTime });
  if (trigger.status === 'invalidated') return { ...trigger, status: 'cancelled' };
  if (trigger.status === 'invalid' || trigger.status === 'gap' || trigger.status === 'ambiguous') return trigger;
  const expired = seen.length >= horizon;
  const { triggerTime } = trigger;
  if (trigger.status !== 'active') return { ...trigger,
    status: expired ? 'expired' : 'waiting', outcomeTime: expired ? seen.at(-1)?.[0] ?? null : null };
  let previous = triggerTime;
  // Risk evaluation begins at the NEXT candle. The trigger candle's
  // earlier high/low cannot be treated as a post-confirmation fill/outcome.
  for (const bar of seen.slice(seen.findIndex(bar => bar[0] === triggerTime) + 1)) {
    const time = bar?.[0];
    if (!validBar(bar) || time <= previous || (cadence > 0 && time - previous !== cadence)) {
      return { ...trigger, status: 'gap', outcomeTime: time ?? null };
    }
    previous = time;
    const [, open, high, low] = bar;
    const stop = plan.direction > 0 ? low <= plan.stop : high >= plan.stop;
    const target = plan.direction > 0 ? high >= plan.target : low <= plan.target;
    const openBeyondExit = plan.direction > 0 ? open < plan.stop || open > plan.target : open > plan.stop || open < plan.target;
    const status = (stop && target) || (conservativeGaps && openBeyondExit) ? 'ambiguous' : stop ? 'stop' : target ? 'target' : null;
    if (status) return { ...trigger, status, outcomeTime: time };
  }
  return { ...trigger, status: expired ? 'unresolved' : 'active', outcomeTime: expired ? seen.at(-1)?.[0] ?? null : null };
}

/** Model outcomes on the observed confirmation close, not the planned trigger
 * price. A real execution price, market slippage, or liquidity is not inferred. */
export function scenarioOutcomeR(plan, status, triggerPrice, costBps = 0) {
  if (!authenticPlan(plan) || !['stop', 'target'].includes(status) || !Number.isFinite(triggerPrice) ||
    plan.direction * (triggerPrice - plan.entry) <= 0 || plan.direction * (plan.target - triggerPrice) <= 0) return null;
  const initialRisk = Math.abs(triggerPrice - plan.stop);
  const bps = Number.isFinite(costBps) ? Math.max(0, costBps) : 0;
  const gross = status === 'target' ? Math.abs(plan.target - triggerPrice) / initialRisk : -1;
  const net = gross - (Math.abs(triggerPrice) / initialRisk) * (bps / 10000);
  return Number.isFinite(net) ? net : null;
}

function classifyScenarioStatus(status) {
  if (status === 'unresolved' || status === 'active' || status === 'gap') return 'open';
  if (status === 'expired' || status === 'cancelled' || status === 'waiting' || status === 'invalid') return 'untriggered';
  return status;
}

export function classifyScenario(plan, forward) {
  return classifyScenarioStatus(followScenario(plan, forward, forward.length || 12).status);
}

export function scenarioHistory(data, direction, mode, cadence, horizon, onOutcome, ruleVersion=scenarioRuleVersion) {
  if (!Array.isArray(data) || !onOutcome) return;
  const step = Number.isFinite(cadence) && cadence > 0 ? cadence : 0;
  // Gates missing candles using the selected cadence; longer windows are not
  // allowed to disguise a missing section in the middle of either period.
  const gaps = new Int32Array(data.length);
  for (let i = 1; step && i < data.length; i++) {
    const gap = data[i][0] - data[i - 1][0];
    gaps[i] = gaps[i - 1] + Number(gap !== step);
  }
  for (let end = 24; end + horizon <= data.length; end++) {
    if (step && gaps[end + horizon - 1] !== gaps[end - 24]) continue;
    const plan = scenarioFor(data.slice(end - 24, end), mode, {ruleVersion,cadence:step});
    if (!plan?.setup || (direction && plan.direction !== direction)) continue;
    const timing = followScenario(plan, data.slice(end, end + horizon), horizon, { cadence: step, anchorTime: data[end - 1][0],ruleVersion });
    onOutcome(plan, classifyScenarioStatus(timing.status), timing);
    end += horizon - 1;
  }
}

export function reviewScenarios(data, direction, mode = 'breakout', costBps = 0, cadence = 0, options = {}) {
  const horizon = resolveReviewHorizon(options.horizon);
  const candidateCost = Number(costBps);
  const allIn = Number.isFinite(candidateCost) ? Math.max(0, Math.min(3000, candidateCost)) : 0;
  const counts = { target: 0, stop: 0, open: 0, untriggered: 0, ambiguous: 0 };
  let total = 0;
  let netRiskUnits = 0;
  let peak = 0;
  let maxDrawdown = 0;
  scenarioHistory(data, direction, mode, cadence, horizon, (plan, outcome, timing) => {
    counts[outcome]++;
    total++;
    if (outcome === 'target' || outcome === 'stop') {
      // All-in costs and the R denominator use the confirmation close.
      netRiskUnits += scenarioOutcomeR(plan, outcome, timing.triggerPrice, allIn);
      peak = Math.max(peak, netRiskUnits);
      maxDrawdown = Math.max(maxDrawdown, peak - netRiskUnits);
    }
  }, options.ruleVersion??scenarioRuleVersion);
  const resolved = counts.target + counts.stop;
  const triggered = total - counts.untriggered;
  return { counts, total, resolved, triggered, horizon, candles: data.length,
    maximumWindows: Math.max(0, Math.floor((data.length - 24) / horizon)),
    meanNet: resolved ? netRiskUnits / resolved : null, maxDrawdown: resolved ? maxDrawdown : null };
}

function wilsonBounds(successes, size) {
  if (!size) return null;
  const rate = successes / size;
  const critical = 1.959963984540054;
  const variance = critical ** 2;
  const denominator = 1 + variance / size;
  const center = rate + variance / (2 * size);
  const margin = critical * Math.sqrt(rate * (1 - rate) / size + variance / (4 * size ** 2));
  return [Math.max(0, (center - margin) / denominator), Math.min(1, (center + margin) / denominator)];
}

export function validateScenarios(data, direction, mode, costBps, cadence, options = {}) {
  const split = Math.floor(data.length * 7 / 10);
  const older = data.slice(0, split);
  const newer = data.slice(split);
  const summarize = (period) => {
    const review = reviewScenarios(period, direction, mode, costBps, cadence, options);
    const judged = review.total - review.counts.untriggered;
    const hitRate = judged ? review.counts.target / judged : null;
    return { ...review, judged, hitRate, bounds: wilsonBounds(review.counts.target, judged),
      dates: period.length ? [period[0][0], period.at(-1)[0]] : [] };
  };
  // Predeclared chronological thirds of the later holdout. Each segment
  // evaluates the frozen rule independently and cannot read the next segment.
  const cuts = [0, Math.floor(newer.length / 3), Math.floor(newer.length * 2 / 3), newer.length];
  const laterSegments = cuts.slice(1).map((end, i) => summarize(newer.slice(cuts[i], end)));
  return { earlier: summarize(older), later: summarize(newer), laterSegments, splitIndex: split, ruleVersion: scenarioRuleVersion };
}


// This series is display-only. Public OHLC history above deliberately excludes it.
export function parseOpenMarketCandle(data,interval,kraken,now=Date.now()/1000) {
  const numeric=Number(interval);
  if(!supportsOpenMarketDisplay(interval))throw new Error('Unsupported market interval');
  if(data?.error?.length)return null;
  const isCurrent=bar=>validBar(bar)&&bar[0]<=now&&now<bar[0]+numeric*60;
  if(kraken){
    const arrays=Object.values(data?.result??{}).filter(Array.isArray);
    const row=arrays.length===1?arrays[0].at(-1):null;
    if(!Array.isArray(row))return null;
    const bar=[parseOhlcTime(row[0]),...row.slice(1,5).map(value=>parseOhlcNumber(value))];
    return isCurrent(bar)?bar:null;
  }
  let current=null;
  for(const row of Array.isArray(data?.bars)?data.bars:[]){
    if(row?.isOpen!==true)continue;
    const bar=[parseOhlcTime(row.openTime),...[row.open,row.high,row.low,row.close].map(value=>parseOhlcNumber(value))];
    if(!isCurrent(bar))continue;
    // Ignore expired flags and do not choose between incompatible current rows.
    if(current&&bar.some((value,index)=>value!==current[index]))return null;
    current=bar;
  }
  return current;
}

export async function fetchOpenMarketCandle([name,kraken,,marketSymbol],interval,signal) {
  if(!supportsOpenMarketDisplay(interval))throw new Error('Unsupported market interval');
  const symbol=marketSymbol||name.replace('/','');
  let payload;
  if(kraken){
    const query=new URLSearchParams({pair:kraken,interval,since:Math.max(0,Math.floor(Date.now()/1000)-Number(interval)*120)});
    const response=await fetch('https://api.kraken.com/0/public/OHLC?'+query,{signal});
    if(!response.ok)throw new Error('HTTP '+response.status);
    payload=await readKrakenOhlcReply(response,signal);
  }else{
    const query=new URLSearchParams({interval:openDisplayIntervals[interval],limit:2});
    payload=await requestBiquoteJson('/api/'+encodeURIComponent(symbol)+'/ohlc?'+query,signal);
  }
  if(!matchesMarketResponse(payload,{symbol,interval:openDisplayIntervals[interval],kraken}))throw new Error('Market response identity mismatch');
  return parseOpenMarketCandle(payload,interval,Boolean(kraken));
}
