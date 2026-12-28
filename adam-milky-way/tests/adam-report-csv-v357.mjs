import assert from 'node:assert/strict';
import {adamReportCsv,downloadAdamStatReport} from '../src/adam-report-csv.js';
const row={kind:'counts',symbol:' -BTC/USD',source:'Kraken',interval:5,firstOpen:300,lastClose:1800,savedAt:2000,limit:20,checked:5,
  up:2,down:1,flat:2,rawCandles:'do not include',privateChat:'do not include'};
const result=adamReportCsv(row);
assert.equal(result.filename,'samanyolu-btc-usd-kraken-5m-counts-n20-19700101T000500Z-19700101T003000Z.csv');
const candidates=[row,{...row,source:'Biquote'}, {...row,interval:15}, {...row,firstOpen:600},
  {...row,lastClose:1900}, {...row,limit:25}, {...row,kind:'streak',length:3,valid:20,green:4,resolved:7,unresolved:1}];
const names=candidates.map(x=>adamReportCsv(x).filename);
assert.equal(new Set(names).size,candidates.length);
assert(names.every(name=>/^[A-Za-z0-9-]+[.]csv$/.test(name)&&name.length<160));
assert.equal(adamReportCsv({...row,savedAt:2001}).filename,result.filename);
assert.equal(adamReportCsv({...row,source:' - . '}).filename.includes('-source-'),true);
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
