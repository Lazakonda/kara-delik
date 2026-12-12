import assert from 'node:assert/strict';
import {chartPriceOrigin,mountChartPriceOrigin} from '../src/chart-price-origin.js';
import {describeMarketReadiness} from '../src/market-readiness.js';
const tr=(_en,t)=>t, closed={hasClosed:true};
for(const marketCode of ['XAUUSD','XCUUSD','COPPERUSDT']){
 const x=chartPriceOrigin({...closed,source:'biquote',marketCode,midpoint:true},tr);
 assert.equal(x.source,'Biquote · '+marketCode);
 assert.equal(x.candles,'Kapanmış mumlar: fiyat türü teyitsiz');
 assert.equal(x.live,'Canlı kotasyon: alış/satış orta fiyatı');
}
assert.equal(chartPriceOrigin({...closed,source:'biquote',marketCode:'XAUUSD'},tr).live,'');
assert.match(chartPriceOrigin({...closed,source:'Kraken',midpoint:true},tr).candles,/gerçekleşen işlemler/);
assert.equal(chartPriceOrigin({...closed,source:'Kraken',midpoint:true},tr).live,'');
assert.match(chartPriceOrigin({...closed,source:'CSV',broker:'Örnek MT5'},tr).source,/Yerel CSV · Örnek MT5/);
assert.match(chartPriceOrigin({...closed,source:'CSV'},tr).candles,/teyitsiz/);
assert.equal(chartPriceOrigin({source:'biquote',marketCode:'XAUUSD',hasClosed:false},tr),null);
assert.equal(chartPriceOrigin({...closed,source:'unknown'},tr),null);
class Node{
 constructor(){this.children=[];this.ownerDocument={createElement:()=>new Node()};}
 append(...nodes){this.children.push(...nodes);}
}
const strip=new Node(),paint=mountChartPriceOrigin(strip),row=strip.children[0];
paint(chartPriceOrigin({...closed,source:'biquote',marketCode:'XCUUSD'},tr),tr);
assert.equal(row.children[0].textContent,'Kaynak: Biquote · XCUUSD');
assert.equal(row.hidden,false);
paint(null,tr);assert.equal(row.hidden,true);assert.equal(row.children[0].textContent,'');
const readiness=describeMarketReadiness({source:'biquote',sourceLabel:'Biquote duplicate',showSource:false,interval:60,lastOpen:1720000000,now:1720006000},tr);
assert.doesNotMatch(readiness.detail,/duplicate/);assert.match(readiness.detail,/Son mum kapanışı/);
console.log('Price origin distinguishes Biquote historical basis from live midpoint, spot trades, CSV and no-data states.');
