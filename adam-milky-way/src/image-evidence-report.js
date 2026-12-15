const num=n=>Number.isFinite(n)?n:null;
const count=(n,cap=100000)=>Number.isInteger(n)&&n>=0?Math.min(n,cap):null;
const enumValue=(v,accepted,fallback)=>accepted.includes(v)?v:fallback;
const cleanSymbol=v=>typeof v==='string' && /^[A-Za-z0-9. /_-]{1,32}$/.test(v)?v:null;
const cleanSource=v=>typeof v==='string'&&/^(?:archive|kraken|biquote|exness|oanda|twelvedata|binance|coinbase|cryptocompare)$/i.test(v)?v:'other-data-source';
const iso=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(v)&&Number.isFinite(Date.parse(v))?v:null;

// Numeric evidence only. Never copy an image, token, account name, filename,
// broker input, arbitrary OCR text, raw candles, journal, or blob URL.
export function makeImageEvidenceReport(data={}) {
  const axis=enumValue(data.axis,['auto','manual','reading','missing'],'missing');
  const hasScale=axis==='auto'||axis==='manual';
  const minute=/^\d{1,4}$/.test(String(data.interval??''))&&Number(data.interval)>0?Number(data.interval):null;
  const symbol=cleanSymbol(data.symbol);
  const timeframeReading=enumValue(data.timeframeReading,['manual','image','conflict','unbound','unsupported','symbol-changed','missing'],
    minute?(data.intervalManual?'manual':'image'):'missing');
  // Keep a numeric OCR clue separate from the selected historical query.
  // The reader accepts up to three digits of weeks (999 × 10,080 minutes).
  const clue=data.ocrTimeframeMinutes;
  const reportClue=minute===null&&!data.intervalManual&&['unbound','unsupported'].includes(timeframeReading)&&
    Number.isSafeInteger(clue)&&clue>0&&clue<=10_069_920;
  const geometry=data.geometric;
  const range=hasScale && Array.isArray(geometry?.range) && geometry.range.length===2 &&
    geometry.range.every(Number.isFinite) && geometry.range[0]<geometry.range[1] ? geometry.range.slice() : null;
  const match=data.match;
  const state=enumValue(match?.state,['match','context-conflict','none','ambiguous','no-data','match-error','insufficient','monochrome','searching',
    'missingSymbol','missingTimeframe','timeframe'],'not-compared');
  const chosen=hasScale&&state==='match'&&match.market===symbol&&Number(match.interval)===minute &&
    Number.isFinite(match.start)&&Number.isFinite(match.end)&&match.start>0&&match.end>match.start;
  return {
    schema:'adam-image-evidence-v1', readAt:iso(data.readAt), evidence:'screenshot-estimate', imageIncluded:false,
    symbol, symbolOrigin:symbol?(data.symbolManual?'manual':'image'):null,
    symbolReading:enumValue(data.symbolReading,['manual','image','conflict','missing'],symbol?(data.symbolManual?'manual':'image'):'missing'),
    timeframeMinutes:minute, timeframeOrigin:minute?(data.intervalManual?'manual':'image'):null,
    timeframeReading,...(reportClue?{ocrTimeframeMinutes:clue}:{}),
    palette:enumValue(data.palette,['standard','blue-orange','mono'],'standard'),
    candles:{ cropped:Boolean(data.cropped), bodies:count(data.bodies), wicks:count(data.wicks), observedWindow:count(geometry?.count,32),
      direction:enumValue(geometry?.direction,['up','down','mixed','unknown'],'unknown'), rightmostExcludedFromDirection:true },
    scale:{ state:axis, approximate:hasScale, labels:axis==='auto'?count(data.ticks):null,
      reason:enumValue(data.axisReason,['conflicting-scales','insufficient','timeout','assets','error'],'')||null },
    observedRange:range,
    lines:(Array.isArray(data.levels)?data.levels:[]).slice(0,2)
      .filter(line=>['high','low'].includes(line?.kind)&&Number.isFinite(line.relativeY)&&line.relativeY>=0&&line.relativeY<=1)
      .map(line=>({ kind:line.kind, relativeY:line.relativeY, approximatePrice:hasScale?num(line.price):null })),
    history:{ state:state==='match'&&!chosen?'not-compared':state, dateConfirmed:false,
      ...(state==='match-error'?{failure:match.timedOut===true?'timeout':'interrupted'}:{}),
      ...(['timeout','unavailable'].includes(match?.archiveIssue)?{archiveProbe:match.archiveIssue}:{}),
      context:enumValue(match?.contextCheck,['consistent','single-window','context-unavailable','conflict'],null),
      limitation:state==='insufficient'?enumValue(match?.reason,['no-scale','too-few-bodies','outside-scale','direction-unreadable','discontinuous','weak-structure'],null):null,
      earlierVisibleSegment:Boolean(chosen&&match.olderAnchor),
      previousCandles:count(match?.contextCount,16), searchedWindows:count(match?.search?.checked),
      candidate:chosen?{ firstOpenSeconds:match.start, lastOpenSeconds:match.end,
        source:match.provenance==='same-source'?'selected-local-archive':cleanSource(match.label),
        provenance:enumValue(match.provenance,['same-source','other-source'],null) }:null }
  };
}
