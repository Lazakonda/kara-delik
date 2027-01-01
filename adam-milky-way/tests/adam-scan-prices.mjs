import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {formatAdamScanSnapshot as individual} from '../src/adam-scan-chat.js';
import {formatAdamScanSnapshot as packed} from '../src/chart-core-pack.js';
import {scanCoverageBreakdown} from '../src/trade-desk.js';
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

// No current evidence is different from a completed scan with no matches.
// Use the same newest-record and session accounting as the market panel.
const states=[
 ['pending','Pending','Bekleyen'],
 ['closed','Market closed','Seansı kapalı'],
 ['reopened-awaiting','Awaiting candle close','Mum kapanışı bekliyor'],
 ['scan-expired','Expired assessments','Süresi dolan değerlendirme'],
 ['session-expired','Sessions to recheck','Seans kontrolü gerekli'],
 ['unavailable','Data issues','Veri sorunu']
];
const rowsFor=(kind,n)=>Array.from({length:n},(_,i)=>({symbol:kind+i,kind,scanCheck:{state:'none'}}));
let zeroCases=0;
for(const phrase of [(en)=>en,(_,tr)=>tr])for(const format of [individual,packed]){
 for(const coverage of [null,{}, {assessed:-1},{assessed:0.5},{assessed:168}]){
  assert.equal(format({...report,total:167,coverage},{phrase}),phrase('No current scan results yet.','Henüz güncel tarama sonucu yok.'));
 }
 const noRating=(rows,total)=>{
  const coverage=scanCoverageBreakdown(rows,total);
  assert.equal(coverage.assessed,0);
  // Even a leftover shortlist must not disclose a direction or stale prices.
  const text=format({...report,total,coverage},{phrase,price:()=>assert.fail('No assessment, no price')});
  assert(text.includes(phrase('No current assessment','Güncel değerlendirme yok')+' (0/'+total+').'),text);
  assert.doesNotMatch(text,/confirmed|teyitli|closed candles|kapanmış mum|LONG|SHORT|TP |SL |shortlist|liste geçici/i);
  assert(text.endsWith(phrase('No order was sent.','Emir gönderilmedi.')));
  zeroCases++;
  return text;
 };
 for(const [kind,en,tr] of states){
  const text=noRating(kind==='pending'?[]:rowsFor(kind,167),167);
  assert(text.includes(phrase(en,tr)+': 167'),text);
  assert(!text.includes(': 0'),text);
 }
 const mixed=[{symbol:'closed0',kind:'none'},...states.slice(1).flatMap(([kind],i)=>rowsFor(kind,i+2)),
  {symbol:'deferred',kind:'unavailable',issue:'limit-deferred'}];
 const counts=noRating(mixed,21);
 states.forEach(([,en,tr],i)=>assert(counts.includes(phrase(en,tr)+': '+(i+1)),counts));
 for(const n of [1,167]){
  const coverage=scanCoverageBreakdown(rowsFor('none',n),167);
  const text=format({total:167,coverage,confirmed:0,waiting:0,results:[]},{phrase});
  assert(text.includes(phrase('No confirmed scenario','teyitli senaryo yok')));
  assert(text.includes(phrase('Based on closed candles','Kapanmış mumlara dayanır')));
  assert.equal(text.includes(phrase('shortlist is provisional','liste geçici')),n===1);
 }
}
assert.equal(zeroCases,28);
console.log('ADAM: zero coverage and real no-match results distinguished in both languages and module paths.');
