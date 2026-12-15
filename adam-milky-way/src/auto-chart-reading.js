import { measureImageStructure, scanScreenshot } from './screenshot-candles.js?v=99341';

// Raw detector counts remain useful when spacing or sample size cannot
// support a structural conclusion. A wick count is per body, not per tip.
export function screenshotTraceCounts(candles){
  let bodies=0,wicks=0;
  for(const candle of candles){
    if(!candle)continue;
    bodies++;
    if(candle.upper<candle.bodyTop||candle.lower>candle.bodyBottom)wicks++;
  }
  return {bodies,wicks};
}

// Read a fallback palette only when the preceding pass has weak evidence.
export function candleReadQuality(result) {
  const candles = Array.isArray(result?.candles) ? result.candles : [];
  const visible = candles.filter(Boolean);
  const structure = measureImageStructure(candles);
  const count = visible.length;
  const wicks = structure?.wicks ?? 0;
  const span = count >= 2 ? Math.max(0, visible.at(-1).right - visible[0].left) : 0;
  const ready = Boolean(structure?.hasWickCoverage && count >= 16 && span >= .21);
  const colorMix=visible.some(c=>c.up===true)&&visible.some(c=>c.up===false);
  return { count, wicks, span, structure, ready, colorMix,
    rank: (structure ? 100 : 0) + (structure?.hasWickCoverage ? 50 : 0) + Math.min(35,count) +
      Math.min(20,wicks) + Math.round(Math.min(1,span)*20) };
}

// Keep meaningful geometry when a hand-picked area contains a menu, empty
// space, or palette noise. A coherent tighter crop need not match its old count.
export function keepPreviousReading(previousCandles, previousStructure, nextCandles) {
  const before = previousCandles.filter(Boolean).length;
  if (!before) return false;
  const after = nextCandles.filter(Boolean).length;
  if (!after) return true;
  if (measureImageStructure(nextCandles)?.hasWickCoverage) return false;
  return Boolean(previousStructure?.hasWickCoverage || after < before);
}

export async function readChartAutomatically(image,{signal,scan=scanScreenshot}={}) {
  const profiles=['standard','blue-orange','mono'];
  let best=null, failure;
  for(const palette of profiles){
    signal?.throwIfAborted();
    try {
      const result=await scan(image,undefined,palette,signal);
      signal?.throwIfAborted();
      const quality=candleReadQuality(result);
      const candidate={result,palette,quality};
      // A small gain in morphological marks never overwrites a coherent color read.
      if (!best || (quality.ready && !best.quality.ready) ||
          (quality.ready===best.quality.ready && quality.rank > best.quality.rank+(palette==='mono'?25:9))) best=candidate;
      // A one-color result may really be one-sided, or it may be missing every other
      // candle on a blue/orange chart, so check the other color profile before settling.
      if(palette==='standard' && quality.ready && quality.colorMix) return candidate;
      if(palette==='blue-orange' && best.quality.ready) return best;
      if(palette==='mono' && quality.ready && best===candidate) return best;
    } catch(error){ signal?.throwIfAborted(); failure=error; }
  }
  if(!best) throw failure || new Error('chart-read-unavailable');
  return best;
}

export function summarizeVisibleChart(candles, structure, { priceAt, palette='standard' }={}) {
  const visible=candles.filter(Boolean);
  if(!structure || visible.length<12) return null;
  // Do not claim the rightmost visible body is closed. Use a bounded recent window.
  const prior=visible.slice(0,-1).slice(-32);
  const rangeTop=Math.min(...prior.map(c=>c.upper));
  const rangeBottom=Math.max(...prior.map(c=>c.lower));
  const upper=typeof priceAt==='function'?priceAt(rangeTop):null;
  const lower=typeof priceAt==='function'?priceAt(rangeBottom):null;
  let direction='unknown';
  if(structure.hasPriorWickCoverage) direction=structure.bias==='up'||structure.bias==='down' ? structure.bias : 'mixed';
  // Monochrome supports relative heights, not bullish or bearish body color counts.
  const oriented=palette==='mono'?[]:prior.filter(c=>typeof c.up==='boolean');
  return { direction, count:prior.length, range:Number.isFinite(lower) && Number.isFinite(upper) && upper>lower?[lower,upper]:null,
    up:oriented.length>=prior.length*.8?oriented.filter(c=>c.up).length:null,
    down:oriented.length>=prior.length*.8?oriented.filter(c=>!c.up).length:null };
}
