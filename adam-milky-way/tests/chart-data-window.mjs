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
}
