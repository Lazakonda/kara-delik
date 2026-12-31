import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as closed from '../src/adam-closed-candle-reading.js';
import {candlePriceLabels,mountCandleDataView} from '../src/candle-data-view.js';
import {parseMarketCandles} from '../src/market.js';
import {formatMarketPrice} from '../src/quote-integrity.js';
import {attachCandleVolume,candleVolume,clearCandleVolume,refreshCandleVolumes} from '../src/adam-volume-profile.js?v=99904';
import {derivedCandleVolume} from '../src/adam-volume-profile-derived.js?v=99978';
import {chartPeriodBaseMinutes,combineChartBars} from '../src/chart-periods.js?v=99978';

const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
function part(start,end){
 const i=app.indexOf(start),j=app.indexOf(end,i+1);
 assert(i>=0&&j>i,start);
 return app.slice(i,j);
}
const answer=part('function adamCandlePairChoiceKey()', 'function runAdamDialogue(');
const render=part('  if(chartQuestion.closedCandleReading){','  if(chartQuestion.entryDiagnosis){');
const save=part('function saveCandleWindowReading(', 'function makeCandleWindow()');
const refresh=part('      if(refreshVolumeMetadata(result.series)){','      repaintClosedFeedState(wasWarning,previousIssue);');
const doc={createElement(){return {children:[],append(...nodes){this.children.push(...nodes)},replaceChildren(...nodes){this.children=nodes}}}};
for(const tr of [true,false]){
 const locale=tr?'tr-TR':'en-US',phrase=(en,t)=>tr?t:en;
 let message='',time=600,closedAt=600,tab=1,paired=false,sidebar=false,symbol='SOL/USD',lens=5;
 const priceText=(n,name=symbol,scale=n)=>formatMarketPrice(n,name,scale,locale);
 const card=mountCandleDataView(doc,{phrase,formatPrice:priceText,formatDate:String,formatTime:String});
 const scope=()=>({symbol,source:ctx.source,interval:ctx.loadedInterval,view:ctx.view});
 const ctx={...closed,chartPeriodBaseMinutes,candleVolume,derivedCandleVolume,candlePriceLabels,
  priceText,phrase,language:tr,timeLabel:String,Date:{now:()=>time*1000},view:'bars',state:'ready',source:'Kraken',
  loadedInterval:5,chartOffset:0,replayEnd:null,request:1,chartBroker:'',chartQuestion:null,volumeDataEpoch:0,
  byId:id=>id==='pair-compare'?{open:sidebar}:{value:lens},pairWorkspace:{isOpen:()=>paired},
  currentSymbol:()=>[symbol],chartTabOwner:()=>String(tab),visibleCandleEnd:()=>ctx.replayEnd??ctx.bars.length,
  revealed:()=>ctx.bars.slice(0,ctx.replayEnd??ctx.bars.length),candleWindowReading:null,candleWindow:null,candleWindowScope:scope,
  chartReadinessEvidence:()=>({lastClosed:closedAt,kind:'latest'}),
  present:m=>message=m,replyAdam:m=>message=m,volumeProfiles:new Map(),
  refreshVolumeMetadata:incoming=>refreshCandleVolumes(ctx.bars,incoming),draw:()=>ctx.renderChartAnswer()};
 runInNewContext(save+answer+'function renderChartAnswer(){'+render+'}function revise(result){'+refresh+'}',ctx);
 const vol=closed.readAdamClosedCandleIntent(tr?'Son kapanan mumun hacmi kaç?':'Last closed candle volume');
 assert.equal(vol,'volume');
 const ask=(detail=vol)=>{message='';ctx.answerAdamClosedCandle('',detail);assert(message);return message;};
 const stale=()=>{ctx.renderChartAnswer();assert.match(message,/Görünen mum değişti|displayed candle changed/);};
 const missing=/doğrulanmış hacim değeri yok|no verified volume value/;
 const blocked=/doğrulanmış kapanmış mum yok|kapanmış bir mumu doğrulayamadım|no verified closed candle|could not verify a closed candle/i;
 const data=bar=>{
  ctx.saveCandleWindowReading(bar,false);card.update(scope(),ctx.candleWindowReading);
  return card.element.children[1].children.filter((_,i)=>i%2).slice(2).map(x=>x.textContent);
 };
 // Parse synthetic Kraken rows through the provider's real verification path.
 const prices=[300,144.001,144.004,144,144.003];
 const parse=v=>parseMarketCandles({result:{SOLUSD:[[...prices,144.002,v,5],[600,1,1,1,1,1,999,7]]}},'5',true,time).series;
 const row=parse(2.75)[0];ctx.bars=[row];
 const labels=data(row);
 assert.equal(labels[4],tr?'2,75':'2.75');
 assert(ask().includes(labels[4]+' SOL'),message);
 assert(!message.includes('999'));
 for(const [field,i] of [['open',0],['high',1],['low',2],['close',3],['close-price-only',3]]){
  assert(ask(field).includes(labels[i]),field+' '+message);
 }
 for(const field of ['direction','ohlc']){
  const text=ask(field);assert(text.includes(labels[0])&&text.includes(labels[3]),text);
 }
 ask('direction');tab++;stale();
 for(const [value,label] of [[0,'0'],[0.00001234,tr?'0,00001234':'0.00001234'],[3.2,tr?'3,2':'3.2']]){
  ask();ctx.revise({series:parse(value)});
  assert.match(message,/Görünen mum değişti|displayed candle changed/);
  assert.equal(data(row)[4],label);assert(ask().includes(label+' SOL'));
  ctx.renderChartAnswer();assert(message.includes(label+' SOL'));
 }
 ctx.revise({series:[[...row]]});stale();assert.match(ask(),missing);
 ctx.revise({series:parse(2.75)});stale();
 ask();time=599;stale();assert.match(ask(),blocked);time=600;
 ask();closedAt=900;stale();assert.match(ask(),blocked);closedAt=600;
 ask();lens=15;stale();assert.match(ask(),blocked);lens=5;
 ask();paired=true;stale();assert.match(ask(),blocked);paired=false;
 ask();sidebar=true;stale();assert.match(ask(),blocked);sidebar=false;
 ask();tab++;stale();
 for(const feed of ['CSV','biquote']){
  ctx.source=feed;assert.match(ask(),missing);assert.equal(data(row)[4],'—');
 }
 ctx.source='Kraken';ctx.bars=[[...prices,123]];assert.match(ask(),missing);
 symbol='XAU/USD';ctx.bars=[row];assert.match(ask(),missing);
 symbol='SOL/USD';const later=[600,145,146,142,144];attachCandleVolume(later,144,98);
 ctx.bars=[row,later];ctx.replayEnd=1;time=900;
 assert(ask().includes(labels[4]+' SOL'));assert(!message.includes('98 SOL'));
 ctx.replayEnd=null;stale();
 const parts=[[7200,10,14,8,12],[10800,12,15,10,13]];
 parts.forEach(bar=>attachCandleVolume(bar,12,3));
 ctx.bars=combineChartBars(parts,60,120,{keepKrakenVolume:true});
 time=closedAt=14400;ctx.loadedInterval=lens=120;symbol='BTC/USD';
 assert.equal(data(ctx.bars[0])[4],'6');assert(ask().includes('6 BTC'));
 clearCandleVolume(parts[0]);stale();assert.match(ask(),missing);
 assert.equal(data(ctx.bars[0])[4],'—');
}
console.log('Closed candle chat matches verified OHLC and Kraken volume, including zero, rollups, corrections, replay and missing data.');
