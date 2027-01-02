import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {forexSymbols,metalSymbols,energySymbols} from '../src/instruments.js';
import {normalizeAdam} from '../src/adam-conversation.js';
import {readAdamCandleCsvIntent,buildAdamCandleCsv} from '../src/adam-candle-csv.js';
const req=text=>readAdamCandleCsvIntent(text,normalizeAdam);
assert.deepEqual(req('Bu grafiğin son 50 kapanmış mumunu CSV indir.'),{kind:'candles',limit:50});
assert.deepEqual(req('Mumları CSV olarak kaydet'),{kind:'candles',limit:null});
assert.equal(req('CSV indir').kind,'choose');
assert.equal(req('son 5001 kapanan mumunu CSV indir').kind,'limit');
assert.equal(req('son -10 kapanan mumunu CSV indir').kind,'limit');
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const examples=[app.match(/For the active chart try “([^”]+)”/)[1],app.match(/Açık grafik için “([^”]+)”/)[1]];
for(const command of examples){
 assert.deepEqual(req(command),{kind:'candles',limit:50},command);
 for(const wrapped of ['“'+command+'”','"'+command+'"',command+'?',command+'？',command+'\n',command+';'])
   assert.equal(req(wrapped),null,wrapped);
}
assert.deepEqual(req('Download CSV'),{kind:'choose'});
assert.deepEqual(req('Please export the last 5000 closed candles to CSV!'),{kind:'candles',limit:5000});
assert.deepEqual(req('Mumları CSV’ye kaydet'),{kind:'candles',limit:null});
assert.deepEqual(req('download candles as CSV'),{kind:'candles',limit:null});
for(const command of ['Download the last closed candle as CSV','Export last 1 candle to CSV','Son kapanmış mumu CSV indir'])
 assert.deepEqual(req(command),{kind:'candles',limit:1},command);
for(const n of ['0','+10','−10','-5','5001','9999999'])
 assert.deepEqual(req('Download the last '+n+' closed candles as CSV'),{kind:'limit'},n);
for(const text of ['Do not download candles as CSV','Export BTC candles as CSV','Download candles as CSV and sell',
 'Download candles as CSV?','Mumları CSV indir?','CSV indir?','mumları “CSV” indir','son 1.5 mumu csv indir',
 'download the last 5,000 closed candles as CSV','Download CSV\nDownload candles as CSV','son 5 mumu csv indir ve sil',
 'Mumları CSV indirme','CSV yükle','Import CSV','download candles as CSV for another chart',null])
 assert.equal(req(text),null,text);
for(const text of ['CSV indirme','XAU/USD son 50 mumu CSV indir','mumları CSV indir ve yaz','başka hesaba CSV gönder'])
 assert.equal(req(text),null,text);
const t=1704067200,rows=[[t,2,5,1,3],[t+300,3,7,2,4],[t+900,4,6,3,5],[t+1200,5,7,3,6]];
const scope={now:t+1300,interval:5,source:'biquote',symbol:'XAU/USD'};
const result=buildAdamCandleCsv(rows,scope);
assert.equal(result.count,3);assert.equal(result.gaps,1);
assert.match(result.csv,/2024-01-01T00:15:00.000Z,4,6,3,5,XAU\/USD,biquote,5/);
assert.doesNotMatch(result.csv,/00:20:00/);
assert.equal(result.filename,'samanyolu-xau-usd-5dk-2024-01-01.csv');
assert.equal(buildAdamCandleCsv(rows,{...scope,limit:1}).count,1);
assert.equal(buildAdamCandleCsv(rows,{...scope,symbol:'=SUM(4)'}),null);
assert.equal(buildAdamCandleCsv(rows,{...scope,source:'private'}),null);
assert.equal(buildAdamCandleCsv([rows[0],rows[0]],scope),null);
assert.equal(buildAdamCandleCsv([rows[0],[t+300,4,3,2,4]],scope),null);
assert.equal(buildAdamCandleCsv(rows,{...scope,now:t+10}),null);
// Exercise the current catalog, not a second list of example symbols.
const markets=runInNewContext(app.slice(app.indexOf('const markets = ['),app.indexOf('const layerNames ='))+';markets',
 {forexSymbols,metalSymbols,energySymbols});
const names=new Set(markets.flatMap(m=>m.symbols.map(s=>s[0])));
assert(names.has('NASDAQ 100 CFD')&&names.has('S&P 500 CFD'));
for(const symbol of names){
 const file=buildAdamCandleCsv(rows,{...scope,symbol,source:'CSV',limit:1});
 assert.equal(file?.count,1,symbol);
 assert.equal(file.csv.split('\r\n')[1],'2024-01-01T00:15:00.000Z,4,6,3,5,'+symbol+',CSV,5');
}
for(const symbol of ['S&P 500 CFD','NASDAQ 100 CFD']){
 assert.equal(buildAdamCandleCsv(rows,{...scope,symbol,source:'Kraken'}),null);
 for(const bad of [symbol+' ',symbol+'\n',symbol+',other','@'+symbol,'='+symbol,' '+symbol,'NASDAQ 101 CFD','S&P 500'])
   assert.equal(buildAdamCandleCsv(rows,{...scope,symbol:bad}),null,bad);
}
console.log('CSV: both advertised commands, guarded downloads and '+names.size+' exact market labels passed.');
console.log('ADAM candle CSV chooses the explicit scope and exports verified OHLC, in UTC, without open candles.');
