import assert from 'node:assert/strict';
import {adamReportCsv,downloadAdamStatReport} from '../src/adam-report-csv.js';
const row={kind:'counts',symbol:' -BTC/USD',source:'Kraken',interval:5,firstOpen:300,lastClose:1800,savedAt:2000,limit:20,checked:5,
  up:2,down:1,flat:2,rawCandles:'do not include',privateChat:'do not include'};
const result=adamReportCsv(row);
assert.match(result.filename,/^samanyolu-btc-usd-counts-1970-01-01\.csv$/);
assert.match(result.csv,/"last_close_utc"/);
assert.match(result.csv,/"' -BTC\/USD"/);
assert.match(result.csv,/1970-01-01T00:30:00\.000Z/);
assert.doesNotMatch(result.csv,/rawCandles|privateChat|do not include/);
assert.equal(adamReportCsv({...row,checked:7}),null);
const anchor={click:()=>events.push('click'),remove:()=>events.push('remove')},events=[];
let freed=null;
const doc={defaultView:{Blob,URL:{createObjectURL(blob){assert.equal(blob.type,'text/csv;charset=utf-8');return 'blob:report';},
  revokeObjectURL(url){freed=url;}},setTimeout(fn){fn();}},body:{append(node){assert.equal(node,anchor);events.push('append');}},createElement:()=>anchor};
assert(downloadAdamStatReport(doc,row));assert.deepEqual(events,['append','click','remove']);
assert.equal(anchor.href,'blob:report');assert.equal(anchor.download,result.filename);assert.equal(freed,'blob:report');
assert.equal(downloadAdamStatReport(doc,{...row,kind:'unknown'}),false);
assert.equal(downloadAdamStatReport({...doc,defaultView:null},row),false);
console.log('Report CSV: validated local scope, ISO UTC, safe cells and released Blob URL.');
