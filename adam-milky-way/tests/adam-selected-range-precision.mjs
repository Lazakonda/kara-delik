import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {measureShortVisibleReading,measureGappedVisibleReading,measureVisibleHistoricalReading} from '../src/adam-scenario-study.js';
import {formatMarketPrice} from '../src/quote-integrity.js';
import {candlePriceLabels} from '../src/candle-data-view.js';

const src=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
function section(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+1);
 assert(i>=0&&j>i);return src.slice(i,j);
}
const code=section('function replyRulerReading(','function adamDecisionReceiptKey(')+
 section('function visibleOhlcReadingCopy(','function fullReadingReceipt(');
const t=1800000000,now=t+900;
let total=0;
for(const tr of [true,false]){
 const locale=tr?'tr-TR':'en-US',dec=s=>Number(tr?s.replace(',','.'):s);
 const ctx={adamVerifiedClosedChartWindow:()=>({first:0,last:ctx.bars.length}),
   chartRuler:{read:()=>({first:0,last:ctx.bars.length-1,from:t,to:ctx.bars.at(-1)[0],count:ctx.bars.length})},
   studyScope:()=>1,tracked:false,loadedInterval:'5',source:'CSV',chartType:'candles',
   Date:{now:()=>now*1000},currentSymbol:()=>[ctx.symbol],timeLabel:String,phrase:(a,z)=>tr?z:a,
   measureShortVisibleReading,measureGappedVisibleReading,measureVisibleHistoricalReading,
   priceText:(v,s=ctx.symbol)=>formatMarketPrice(v,s,v,locale),candlePriceLabels,
   replyAdam:(text,details,receipt)=>{ctx.answer=text;ctx.receipt=receipt;}};
 runInNewContext(code,ctx);
 const read=bars=>{
  ctx.bars=structuredClone(bars);
  ctx.chartFrame={closedCount:bars.length,times:bars.map(a=>a[0])};
  ctx.replyRulerReading();
  assert.deepEqual(ctx.bars,bars);
  return ctx.answer;
 };
 for(const symbol of ['BTC/USD','ETH/USD','EUR/USD','SOL/USD','NASDAQ 100 CFD'])
 for(const sign of [-1,1])for(const gap of [0,300])for(const i of [1,2,3]){
  ctx.symbol=symbol;
  const b=symbol==='EUR/USD'?1:144,f=b===1?1e-9:1e-6;
  const bars=[[t,b,b+20*f,b-10*f,b+2*f],[t+300+gap,b,b+25*f,b-13*f,b+sign*i*f]];
  assert.equal(new Set(bars.flatMap(row=>row.slice(1).map(v=>ctx.priceText(v)))).size,1);
  const answer=read(bars);
  assert(answer.includes('('+(sign>0?'+':'−')+(tr?'<%0,001':'<0.001%')+')'));
  const [,a,z]=answer.match(/(?:Açılış → kapanış|Open → close)\s+(\S+) → (\S+)  \(/);
  const [,low,high]=answer.match(/(?:Dip|Low) (\S+) · (?:Tepe|High) (\S+)/);
  assert.equal(dec(a),b);
  assert.equal(Math.sign(dec(z)-dec(a)),sign);
  assert(dec(low)<Math.min(dec(a),dec(z))&&dec(high)>Math.max(dec(a),dec(z)));
  const opts={cadence:300,now};
  const scan=measureShortVisibleReading(bars,opts)??measureGappedVisibleReading(bars,opts);
  const visible=ctx.visibleOhlcReadingCopy(scan,{symbol,interval:'5'});
  const [,first,last,lo,hi]=visible.match(/(?:İlk ve son kapanış|First and last close): (\S+) → (\S+) · [^:]+: (\S+) – (\S+)/);
  assert.equal(Math.sign(dec(last)-dec(first)),Math.sign(sign*i-2));
  assert(dec(lo)<Math.min(dec(first),dec(last))&&dec(hi)>Math.max(dec(first),dec(last)));
  assert.equal(/Zaman boşluğu|Time gaps/.test(visible),gap>0);
  assert.doesNotMatch(answer+visible,/TP |SL |NaN|Infinity|undefined/);
  total++;
 }
 ctx.symbol='BTC/USD';
 assert(read([[t,100,102,99,101.234]]).includes(tr?'(+%1,234)':'(+1.234%)'));
 assert(read([[t,100,101,98,100]]).includes(tr?'(%0)':'(0%)'));
 const tiny=read([[t,1e-9,1e-9,1e-9,1e-9]]);
 assert(tiny.includes(tr?'0,000000001 → 0,000000001':'0.000000001 → 0.000000001'));
 assert(read([[t,1e-300,1e300,1e-300,1e300]]).includes('(—)'));
 assert.match(read([[t,100,90,95,101]]),tr?/doğrulayamadım/:/could not verify/);
 read([[t,100,102,99,101]]);
 const receipt=ctx.receipt;
 ctx.bars[0][4]=100.99;
 ctx.replyRulerReading(receipt);
 assert.match(ctx.answer,tr?/Aynı seçimi doğrulayamadım/:/cannot verify the same selection/);
}
console.log(total+' signed TR/EN selections and narrow visible summaries passed: open vs first close, gaps, flat, invalid and changed selections.');
