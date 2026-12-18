import assert from 'node:assert/strict';
import {filterAdamLocalReports} from '../src/adam-report-filter.js';
const rows=[{id:'a',kind:'counts',symbol:'XAU/USD',source:'biquote'},
  {id:'b',kind:'streak',symbol:'BTC/USD',source:'Kraken'},{id:'c',kind:'counts',symbol:'BTC/USD',source:'Kraken'}];
const ids=ary=>ary.map(row=>row.id);
assert.deepEqual(ids(filterAdamLocalReports(rows,{search:'xauusd'})),['a']);
assert.deepEqual(ids(filterAdamLocalReports(rows,{search:'KRAKEN',kind:'counts'})),['c']);
assert.deepEqual(ids(filterAdamLocalReports(rows,{search:'btc/usd',kind:'streak'})),['b']);
assert.deepEqual(ids(filterAdamLocalReports(rows,{search:'gold'})),[]);
assert.deepEqual(ids(filterAdamLocalReports(rows)),['a','b','c']);
assert.deepEqual(ids(filterAdamLocalReports(rows,{kind:'unknown'})),[]);
console.log('Report filters retain canonical row IDs, reject unsupported kind, and use local symbol/source.');
