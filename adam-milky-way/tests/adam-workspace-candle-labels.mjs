import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {readWorkspaceAction} from '../src/adam-local.js';
import {parseCandleCsv} from '../src/history.js';
import {formatMarketPrice} from '../src/quote-integrity.js';
import {candlePriceLabels} from '../src/candle-data-view.js';

const src=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
function section(from,to){
 const a=src.indexOf(from),b=src.indexOf(to,a+1);
 assert(a>=0&&b>a);return src.slice(a,b);
}
const program=section('function adamVerifyClosedTape(','function adamUtcPanScope(')+
 section('function runAdamWorkspace(','function adamExamples(')+
 'function speak(){'+section('    const keyboardIndex=document.activeElement','    let cursor=hovered;')+'}';
const stamp=Date.parse('2026-12-19T14:35:00Z')/1000;
let cases=0;
for(const tr of [true,false]){
 const locale=tr?'tr-TR':'en-US',chart={};
 const ctx={chart,document:{activeElement:chart},candleKeyboardStatus:{},gapBeforeIndex:()=>false,
   view:'bars',state:'ready',source:'CSV',loadedInterval:'5',pairWorkspace:null,replayEnd:null,
   byId:id=>id==='lens'?{value:'5'}:null,phrase:(en,local)=>tr?local:en,timeLabel:String,
   Date:{now:()=>(stamp+3600)*1000},candlePriceLabels,currentSymbol:()=>[ctx.symbol],
   priceText:(v,s=ctx.symbol)=>formatMarketPrice(v,s,v,locale)};
 runInNewContext(program,ctx);
 const read=q=>ctx.runAdamWorkspace(readWorkspaceAction(q));
 const one=tr?'2026-12-19 14:35 UTC mumunu oku':'Read the closed candle at 2026-12-19 14:35 UTC';
 const list=tr?'Son iki kapanmış mumu listele':'List the last 2 closed candles';
 const summary=tr?'2026-12-19 14:30 UTC ile 2026-12-19 14:35 UTC arasındaki kapanmış mumları özetle':
  'Summarize the closed candles between 2026-12-19 14:30 UTC and 2026-12-19 14:35 UTC';
 const anchored=tr?'Yüklü son mumdan geriye 5 dakikayı özetle':'Summarize 5 minutes back from the latest loaded closed candle';
 const csv=rows=>parseCandleCsv('time,open,high,low,close\n'+rows.map(row=>row.join(',')).join('\n'),5);
 for(const symbol of ['BTC/USD','SOL/USD','ETH/USD','NASDAQ 100 CFD','EUR/USD']){
  ctx.symbol=symbol;
  const [base,f]=symbol==='EUR/USD'?[1,1e-9]:[144,1e-6];
  for(let i=1;i<=9;i++){
   const prices=[base+i*f,base+25*f,base-12*f,base+15*f];
   ctx.bars=ctx.closedBars=csv([stamp-300,stamp].map(t=>[t,...prices]));
   ctx.keyboardCandle=stamp;ctx.speak();
   const raw=prices.map(v=>ctx.priceText(v));
   assert.equal(new Set(raw).size,1,'fixture must expose precision loss');
   const labels=candlePriceLabels(prices,v=>ctx.priceText(v),locale);
   assert.equal(new Set(labels).size,4);
   const [o,h,l,c]=labels.map(s=>Number(s.replace(',','.')));
   assert(l<o&&o<c&&c<h);
   assert(Math.abs(h-prices[1])<6*f&&Math.abs(l-prices[2])<6*f);
   const outputs=[read(one),read(list),read(summary),read(anchored),ctx.candleKeyboardStatus.textContent];
   for(const output of outputs)for(const value of labels)assert(output.includes(value),output+' lacks '+value);
   assert(read(list).includes(labels.join(' / ')));
   assert.equal(ctx.bars[1][4],prices[3]);
   cases++;
  }
 }
 ctx.bars=ctx.closedBars=csv([[stamp-300,1,3,.5,2],[stamp,4,7,3,6]]);
 assert(read(list).includes([4,7,3,6].map(v=>ctx.priceText(v)).join(' / ')));
 ctx.replayEnd=1;
 assert.match(read(one),tr?/henüz görünmüyor/:/No revealed closed candle/);
 assert(!read(list).includes(String(stamp)));
 ctx.replayEnd=null;
 ctx.bars[1][2]=0;
 assert.match(read(one),tr?/doğrulayamadım/:/could not verify/);
}
console.log(cases+' narrow candle fixtures in TR/EN: exact UTC, lists, bounded and anchored summaries, keyboard, replay and invalid OHLC passed.');
