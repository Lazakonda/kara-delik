import assert from 'node:assert/strict';
import {createAdamLocalStatReports} from '../src/adam-local-stat-reports.js';
let raw=null,blocked=false;
const storage={getItem:()=>raw,setItem:(_,s)=>{if(blocked)throw Error();raw=s;}};
const reports=createAdamLocalStatReports(storage,{now:()=>10000});
const record={kind:'counts',symbol:'BTC/USD',source:'Kraken',interval:'5',secret:'ignored',
 measure:{firstOpen:300,lastClose:1800,limit:20,checked:5,counts:{up:2,down:1,flat:2},rawCandles:[1,2,3]}};
assert.deepEqual(reports.list(),{kind:'ready',rows:[]});
assert.equal(reports.save(record).kind,'saved');
assert.equal(reports.save(record).kind,'exists');
assert(!raw.includes('secret')&&!raw.includes('rawCandles'));
assert.equal(reports.save({...record,measure:{...record.measure,checked:4}}).kind,'invalid');
assert.equal(reports.save({...record,symbol:'evil<script>'}).kind,'invalid');
assert.equal(reports.save({kind:'streak',symbol:'XAU/USD',source:'biquote',interval:1440,length:3,measure:{
  firstOpen:30,lastClose:900,valid:10,green:2,resolved:4,unresolved:1}}).kind,'saved');
const rows=reports.list().rows;
assert.equal(rows.length,2);
blocked=true;assert.equal(reports.remove(rows[0].id).kind,'unavailable');
assert.equal(reports.list().rows.length,2);
blocked=false;assert.equal(reports.remove(rows[0].id).kind,'removed');
assert.equal(reports.list().rows[0].symbol,'BTC/USD');
const valid=JSON.parse(raw);raw=JSON.stringify([{...valid[0],savedAt:10001}]);
assert.equal(reports.list().kind,'unavailable');
raw='broken';assert.equal(reports.list().kind,'unavailable');assert.equal(reports.save(record).kind,'unavailable');
console.log('Local report draft: bounded schema, no raw chat/prices, deduplication and honest storage failure.');
