import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {formatAdamScanSnapshot as individual} from '../src/adam-scan-chat.js';
import {formatAdamScanSnapshot as packed} from '../src/chart-core-pack.js';
import {formatMarketPrice} from '../src/quote-integrity.js';

// Synthetic mixed scan, not a market signal. All three EUR prices used to
// collapse to 1.083 if the active chart was a metal or an index.
const results=[
 {symbol:'EUR/USD',entry:1.08346,target:1.08349,stop:1.08341},
 {symbol:'XAU/USD',entry:2010.235,target:2010.231,stop:2010.239},
 {symbol:'NASDAQ 100 CFD',entry:15200.435,target:15201.155,stop:15198.527},
 {symbol:'AAPL',entry:217.4215,target:216.8776,stop:218.1234},
 {symbol:'BTC/USD',entry:41234.561,target:41312.257,stop:40312.814}
].map(row=>Object.freeze(row));
const report=Object.freeze({total:results.length,interval:'5',coverage:{assessed:results.length,issues:0},
 confirmed:results.length,waiting:0,results:Object.freeze(results)});
const source=readFileSync('src/observatory.js','utf8');
const a=source.indexOf('function priceText('),b=source.indexOf('const timeLabel =',a);
assert(a>=0&&b>a);
let cases=0;
for(const language of [0,1]){
 const locale=language?'tr-TR':'en-US',phrase=(en,tr)=>language?tr:en;
 for(const focus of results){
  const price=runInNewContext(source.slice(a,b)+'\npriceText',{formatMarketPrice,language,currentSymbol:()=>[focus.symbol]});
  for(const format of [individual,packed]){
   const text=format(report,{phrase,price}),lines=text.split('\n');
   for(const row of results){
    const entry=lines.filter(line=>line.startsWith(row.symbol+' · '));
    assert.equal(entry.length,1);
    const own=value=>formatMarketPrice(value,row.symbol,value,locale);
    const expected=phrase('Entry ','Giriş ')+own(row.entry)+' · TP '+own(row.target)+' · SL '+own(row.stop);
    assert(entry[0].endsWith(expected),focus.symbol+' chart: '+entry[0]+' expected '+expected);
    cases++;
   }
   assert(text.endsWith(phrase('No order was sent.','Emir gönderilmedi.')));
   const empty=format({...report,confirmed:0,results:[]},{phrase,price});
   assert(!empty.includes(' · TP '));
  }
 }
}
assert.equal(cases,100);
console.log('ADAM scan prices: 100 row checks across five active charts, both languages, bundled and individual.');
