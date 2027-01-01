import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import { alignedCandles, createPairCharts, translatePairRange, pairCoverage, pairedPriceKey } from '../src/pair-chart.js';
// The same standalone distribution used by the previous versioned CDN URL.
for(const [name,sha] of [
  ['lightweight-charts-5.0.9.standalone.production.mjs','680b84e43263c5f6a2f48757f20d9410070d13f74033de0feb32cacd3b37bd36'],
  ['TradingView-Lightweight-Charts-LICENSE.txt','70c9d5382506dd184465425c08a99ad9bd6d9ac1313c252968ba0b585e5ef823'],
  ['TradingView-NOTICE.txt','f76c6afab94884448f0426e30d6e9d555ca7247894cd3484e477d2f87513036e'],
]){
  const bytes=readFileSync(new URL('../src/vendor/'+name,import.meta.url));
  assert.equal(createHash('sha256').update(bytes).digest('hex'),sha,'pinned TradingView asset: '+name);
}

const primary = Array.from({length:8},(_,i)=>[300*(i+1),100+i,102+i,98+i,101+i]);
const peer = primary.map(([t,o,h,l,c])=>[t,2*o,2*h,2*l,2*c]);
const data=alignedCandles(primary,peer,6);
const series=data[0];
assert.deepEqual(alignedCandles(primary,[peer[1],peer[4]])[0].map(p=>p.time),[600,1500]);
assert.equal(series.length,6);
assert.equal(series[0].time,900);
const fresh=alignedCandles(primary.slice(1).concat([[2700,108,110,106,109]]),peer.slice(1).concat([[2700,216,220,212,218]]),6);
assert.deepEqual(translatePairRange(series,fresh[0],{from:.25,to:2.25}),{from:-.75,to:1.25},'historical zoom anchors shared time');
assert.deepEqual(translatePairRange(series,fresh[0],{from:2.25,to:5.25}),{from:2.25,to:5.25},'rolling latest window follows newest close');
assert.deepEqual(translatePairRange(series,series.concat([{time:2700}]),{from:2,to:5}),{from:3,to:6},'append latest scrolls rather than resetting zoom');
assert.equal(translatePairRange(series,[{time:90000}],{from:2,to:5}),null,'nonoverlap resets normally');
const overlapping=series.slice(2);
assert.deepEqual(translatePairRange(series,overlapping,{from:0,to:2}),{from:-2,to:0},
  'a surviving visible candle keeps its screen position when the historical center expires');
assert.equal(translatePairRange(series,overlapping,{from:0,to:1}),null,
  'overlap outside the studied viewport does not anchor an unrelated date');

const mocks=[],cursors=[];
const library={CandlestickSeries:Symbol('series'),createChart(el,options){
  const log={options,sets:0,clears:0,fits:0,range:null};
  const scale={
    getVisibleLogicalRange:()=>log.range,
    setVisibleLogicalRange(range){log.range=range;log.onRange(range);},
    subscribeVisibleLogicalRangeChange(fn){log.onRange=fn;},
    fitContent(){log.fits++;},
  };
  const chart={
    addSeries:()=>({setData(c){log.candles=c;}}),
    applyOptions(o){log.price=o.localization.priceFormatter;},
    timeScale:()=>scale,
    setCrosshairPosition(price,time){log.sets++;log.cross=[price,time];log.onCross({time});},
    clearCrosshairPosition(){log.clears++;log.onCross({});},
    subscribeCrosshairMove(fn){log.onCross=fn;},
  };
  mocks.push(log);
  return chart;
}};
const elements=[{clientWidth:350},{clientWidth:350}];
const controller=await createPairCharts(elements,(...args)=>cursors.push(args),library);
const f1=x=>'USD '+x, f2=x=>'JPY '+x;
controller.setData(data,[f1,f2]);
for(const m of mocks){
  assert.equal(m.options.layout.background.color,'rgba(0,0,0,0)');
  assert.equal(m.options.layout.attributionLogo,true);
  assert.equal(m.options.crosshair.horzLine.labelVisible,true);
  assert.equal(m.options.handleScroll.vertTouchDrag,false);
  assert.equal(m.options.handleScroll.horzTouchDrag,true);
  assert.equal(m.options.handleScale.pinch,true);
  assert.equal(m.fits,1);
}
assert.equal(mocks[0].price(3),'USD 3');
assert.equal(mocks[1].price(3),'JPY 3');
mocks[0].onCross({time:1500});
assert.deepEqual(mocks[1].cross,[210,1500]);
assert.deepEqual(cursors.at(-1),[1500,[105,210]]);
assert.equal(mocks[0].sets,0,'no crosshair event ping-pong');
mocks[0].onCross({time:950});
assert.deepEqual(cursors.at(-1),[undefined,[]]);
mocks[0].range={from:.25,to:2.25};
mocks[0].onRange(mocks[0].range);
assert.deepEqual(mocks[1].range,mocks[0].range);
controller.setData(fresh,[f1,f2]);
for(const m of mocks){
  assert.deepEqual(m.range,{from:-.75,to:1.25});
  assert.equal(m.fits,1,'refresh preserves zoom rather than fit all');
  assert(m.clears>=2,'refresh clears any stale data cursor');
}
assert.deepEqual(cursors.at(-1),[undefined,[]]);
controller.setData([[{time:50000,close:10}],[{time:50000,close:20}]],[f1,f2]);
assert.equal(mocks[0].fits,2);
assert.equal(mocks[1].fits,2);
const one='BTC/USD|ETH/USD|Kraken';
controller.setData(data,[f1,f2],one);
for(const m of mocks)assert.equal(m.fits,3);
mocks[0].range={from:.25,to:2.25};
controller.setData(fresh,[f1,f2],one);
for(const m of mocks)assert.equal(m.fits,3,'same market/provider retains historical viewport');
controller.setData(fresh,[f1,f2],'BTC/USD|SOL/USD|Kraken');
for(const m of mocks)assert.equal(m.fits,4,'a different companion resets even when timestamps overlap');
controller.setData(fresh,[f1,f2],'BTC/USD|SOL/USD|different-provider');
for(const m of mocks)assert.equal(m.fits,5,'a different provider resets even when candle values match');

// The original main pane can be hidden while its peer is docked. Do not
// read a collapsed virtual viewport or lose the peer's historical range.
controller.setData(data,[f1,f2],one);
elements[0].clientWidth=0;
mocks[0].range=null;
mocks[1].range={from:.25,to:2.25};
const peerFits=mocks[1].fits;
controller.setData(fresh,[f1,f2],one);
assert.deepEqual(mocks[1].range,{from:-.75,to:1.25});
assert.equal(mocks[1].fits,peerFits,'inline peer refresh preserves its range');

console.log('Pair-chart readability: transparency, mobile touch gestures, exact aligned dual-price cursor, historical zoom preservation and reset verified.');

assert.deepEqual(pairCoverage(alignedCandles(primary,peer.filter((_,i)=>i!==3))[0],300),{matched:7,gaps:1});
assert.deepEqual(pairCoverage(data[0],300),{matched:6,gaps:0});
const revised=structuredClone(data);revised[1][2].high+=1;
assert.notEqual(pairedPriceKey(revised,['BTC/USD','ETH/USD']),pairedPriceKey(data,['BTC/USD','ETH/USD']));

const {chartHistoryPrefix}=await import('../src/chart-viewport.js');
assert.equal(chartHistoryPrefix(primary,0),primary);
assert.deepEqual(chartHistoryPrefix(primary,2),primary.slice(0,-2));
assert.deepEqual(chartHistoryPrefix(primary.slice(0,6),2),primary.slice(0,4));
assert.deepEqual(chartHistoryPrefix(primary,primary.length+1),[]);
assert.equal(alignedCandles(chartHistoryPrefix(primary.slice(0,6),2),peer)[0].at(-1).time,primary[3][0]);
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const move=app.slice(app.indexOf('function moveChart('),app.indexOf("chart.addEventListener('pointerdown'"));
assert.match(move,/renderPairView\(\)/);
console.log('Pair comparison respects panning after replay and refreshes immediately on viewport movement.');

// Compare the real panel and chat formatting against the same aligned closes.
// The extra unmatched tail must not change either window's return.
const {runInNewContext}=await import('node:vm');
const {candleChangeText}=await import('../src/candle-data-view.js');
const {adamComparableReturns}=await import('../src/adam-market-compare.js');
function section(start,end){
 const i=app.indexOf(start),j=app.indexOf(end,i);
 assert(i>=0&&j>i,start);return app.slice(i,j);
}
const panelPart=section('  pairDataKey = key;', '  pairCharts.setData(data,');
const chatPart=section('    const [left,right]=alignedCandles(chartHistoryPrefix(', '  if(chartQuestion.scanInChat){');
const makeBars=d=>Array.from({length:12},(_,i)=>[300*(i+1),10000,10100,9900,i===11?10000+d:10000]);
for(const language of [0,1]){
 const phrase=(en,tr)=>language?tr:en;
 const format=(d)=>d===0?phrase('0%','%0'):(Math.abs(d)<1?(d>0?'+':'−')+'<'+phrase('0.01%','%0,01'):
   (d>0?'+':'-')+(Math.abs(d)===1?phrase('0.01%','%0,01'):phrase('1%','%1')));
 for(const d of [.001,.01,.4,1,100,0]){
  const primary=makeBars(d),other={series:makeBars(-d),source:'Kraken'};
  primary.push([3900,10000,10400,9900,10400]);
  const data=alignedCandles(primary,other.series),out={};
  const env={language,phrase,candleChangeText,alignedCandles,chartHistoryPrefix,adamComparableReturns,
   name:'A',peer:'B',data,key:'a',pairDataKey:'',byId:id=>out[id]??={},
   q:{active:'A',peer:'B'},revealed:()=>primary,chartOffset:0,other,source:'Kraken',
   loadedInterval:5,timeLabel:String,present:(text,state)=>{out.chat=text;out.state=state;}};
  runInNewContext(panelPart,env);
  const render=()=>runInNewContext('(function(){'+chatPart+' )()',env);
  render();
  const expected='A '+format(d)+' · B '+format(-d);
  assert.equal(out['pair-performance'].textContent,expected+' · '+phrase('same window','aynı zaman aralığı'));
  assert.equal(out.chat.split('\n')[0],expected);assert.equal(out.state,'ready');
  other.series.pop();render();assert.equal(out.state,'blocked');
 }
}
console.log('Pair and chat: TR/EN tiny opposite moves, zero, threshold, normal, unmatched tail and short sample.');
