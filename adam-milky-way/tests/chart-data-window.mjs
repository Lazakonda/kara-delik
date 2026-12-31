import assert from 'node:assert/strict';
import {chartDataWindow} from '../src/chart-data-window.js';
const scope={symbol:'XAU/USD',source:'biquote',interval:'5',view:'bars'};
const candle={...scope,ohlc:[300,30,35,29,32],cutoff:900,closed:true};
assert.equal(chartDataWindow(scope,candle).close,32);
assert.equal(chartDataWindow(scope,candle).closed,true);
assert.equal(chartDataWindow(scope,{...candle,cutoff:597}).closed,false);
assert.equal(chartDataWindow(scope,candle).volume,null);
assert.equal(chartDataWindow(scope,{...candle,verifiedVolume:0}).volume,null);
const kraken={...scope,source:'Kraken'};
assert.equal(chartDataWindow(kraken,{...candle,...kraken,verifiedVolume:0}).volume,0);
assert.equal(chartDataWindow(kraken,{...candle,...kraken,verifiedVolume:2,closed:false}).volume,null);
assert.equal(chartDataWindow(scope,{...candle,source:'Kraken'}),null);
assert.equal(chartDataWindow(scope,{...candle,ohlc:[300,30,31,29,32]}),null);
console.log('Data window: same price-source, open/closed candle, absent volume is null, invalid OHLC is refused.');

// The actual chart bridge must preserve known closed native Kraken volume,
// but never pass arbitrary row fields, non-Kraken data, or live volume.
const {readFileSync}=await import('node:fs');
const {runInNewContext}=await import('node:vm');
const {attachCandleVolume,candleVolume}=await import('../src/adam-volume-profile.js?v=99904');
const src=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=src.indexOf('function saveCandleWindowReading('),end=src.indexOf('function makeCandleWindow()',start);
const raw=[300,30,35,29,32];attachCandleVolume(raw,31,2.75);
const e={Date:{now:()=>900000},source:'Kraken',request:1,replayEnd:null,candleWindow:null,candleWindowReading:null,
 candleVolume,derivedCandleVolume:()=>null,revealed:()=>[raw],candleWindowScope:()=>({symbol:'BTC/USD',source:e.source,interval:'5',view:'bars'})};
runInNewContext(src.slice(start,end)+';this.save=saveCandleWindowReading;',e);
e.save(raw,false);
assert.equal(chartDataWindow(e.candleWindowScope(),e.candleWindowReading).volume,2.75);
assert.equal(e.candleWindowReading.gapBefore,false);
e.save(raw,false,true);
assert.equal(e.candleWindowReading.gapBefore,true);
assert.equal(chartDataWindow(e.candleWindowScope(),e.candleWindowReading).volume,2.75);
e.save(raw,true,true);
assert.equal(e.candleWindowReading.gapBefore,true);
assert.equal(chartDataWindow(e.candleWindowScope(),e.candleWindowReading).volume,null);
e.save(null,false,true);
assert.equal(e.candleWindowReading,null);
for(const [bar,forming,provider] of [[raw,true,'Kraken'],[[...raw],false,'Kraken'],[raw,false,'CSV'],[raw,false,'biquote']]){
 e.source=provider;e.save(bar,forming);
 assert.equal(chartDataWindow(e.candleWindowScope(),e.candleWindowReading).volume,null);
}
attachCandleVolume(raw,0,0);e.source='Kraken';e.save(raw,false);
assert.equal(chartDataWindow(e.candleWindowScope(),e.candleWindowReading).volume,0);

// Rendering must distinguish genuinely zero volume from a small positive one.
const {mountCandleDataView}=await import('../src/candle-data-view.js');
const document={createElement(tag){return {tag,children:[],textContent:'',append(...children){this.children.push(...children)},replaceChildren(...children){this.children=children}}}};
for(const [lang,expected] of [['tr','0,00001234'],['en','0.00001234']]){
 const view=mountCandleDataView(document,{phrase:(en,tr)=>lang==='tr'?tr:en,formatPrice:String,formatDate:String,formatTime:String});
 const scope={symbol:'BTC/USD',source:'Kraken',interval:'5',view:'bars'};
 const observed={...scope,ohlc:[300,30,35,29,32],cutoff:900,closed:true};
 const render=volume=>{view.update(scope,{...observed,verifiedVolume:volume});return view.element.children[1].children.at(-1).textContent;};
 assert.equal(render(0.00001234),expected);
 assert.equal(render(0),'0');
 assert.equal(render(null),'—');
 assert.equal(render(0.1+0.2),lang==='tr'?'0,3':'0.3');
 const status=()=>view.element.children[0].textContent;
 const gap=lang==='tr'?'Öncesinde zaman boşluğu':'Time gap before';
 for(const closed of [true,false]){
  const item={...observed,closed,verifiedVolume:2.75};
  view.update(scope,item);
  const plain=status();
  view.update(scope,{...item,gapBefore:true});
  assert.equal(status(),plain+' · '+gap);
  view.update(scope,{...item,gapBefore:false});
  assert.equal(status(),plain,'same OHLC after a gap is filled');
  view.update(scope,{...item,gapBefore:'false'});
  assert.equal(status(),plain);
  for(const bad of [{...item,interval:'60'},{...item,ohlc:[300,30,25,20,31]}]){
   view.update(scope,{...bad,gapBefore:true});
   assert(!status().includes(gap));
   assert(view.element.children[1].hidden);
  }
 }
}

// Use the real chart labels, not a formatter stub: small moves used to look flat.
const {candlePriceLabels,candleChangeText}=await import('../src/candle-data-view.js');
const {formatMarketPrice}=await import('../src/quote-integrity.js');
const begin=src.indexOf('function showOHLC('),stop=src.indexOf('function priceTickStep(',begin);
assert(begin>=0&&stop>begin);
for(const language of [true,false]){
 const locale=language?'tr-TR':'en-US',phrase=(en,tr)=>language?tr:en;
 const fields=['open','high','low','close'],els={};
 const byId=id=>els[id]??={children:[{},{}],dataset:{}};
 const format=(n,symbol)=>formatMarketPrice(n,symbol,n,locale);
 const card=mountCandleDataView(document,{phrase,formatPrice:format,formatDate:String,formatTime:String});
 let symbol;
 const ctx={byId,ohlcFields:fields,priceText:n=>format(n,symbol),language,timeLabel:String,
  phrase,saveCandleWindowReading(){},candlePriceLabels,candleChangeText};
 runInNewContext(src.slice(begin,stop)+';this.paint=showOHLC;',ctx);
 function show(name,values,forming=false){
  symbol=name;
  const bar=Object.freeze([300,...values]);
  ctx.paint(bar,{forming});
  const current={symbol,source:'CSV',interval:5,view:'bars'};
  card.update(current,{...current,ohlc:bar,cutoff:600,closed:!forming});
  const labels=fields.map(k=>els[k].textContent);
  assert.deepEqual(labels,card.element.children[1].children.filter((_,i)=>i%2).slice(2,6).map(c=>c.textContent));
  assert.equal(new Set(labels).size,new Set(values).size);
  assert(!labels.includes('0'));
  return [labels,els['candle-change'].textContent,els['candle-change'].dataset.direction];
 }
 const bound=language?'<%0,01':'<0.01%';
 for(const up of [true,false]){
  const prices=up?[144.001,144.004,144,144.003]:[144.003,144.004,144,144.001];
  assert.deepEqual(show('SOL/USD',prices,!up),[
   prices.map(x=>String(x).replace('.',language?',':'.')),(up?'+':'−')+bound,up?'up':'down']);
 }
 const tiny=show('CSV',[1e-6,1.2e-6,8e-7,1.1e-6]);
 assert.equal(tiny[0][2],language?'0,0000008':'0.0000008');
 assert.deepEqual(show('CSV',[1e-9,1e-9,1e-9,1e-9]).slice(1),[language?'%0':'0%','']);
 const usual=[2987.012,2988.11,2981.233,2982.98];
 assert.deepEqual(show('XAU/USD',usual),[usual.map(n=>format(n,'XAU/USD')),language?'-%0,13':'-0.13%','down']);
 assert.equal(candleChangeText(10000,10001,locale),language?'+%0,01':'+0.01%');
 assert.equal(candleChangeText(0,1,locale),'—');
 assert.equal(candleChangeText(NaN,1,locale),'—');
 show('SOL/USD',[10,10.000000000000002,9.999999999999998,10]);
 ctx.paint(null);
 assert.equal(els['chart-ohlc'].hidden,true);
}
console.log('Candle header and data window agree on tiny, flat and ordinary prices in both languages.');
