import assert from 'node:assert/strict';
import {scanCoverage,scanRetriableMarkets,scanTradeDesk,deferredScanSymbols,scanDisplayBatch} from '../src/trade-desk.js';
const issue=(symbol,issue)=>({symbol,kind:'unavailable',issue});
const names=Array.from({length:41},(_,i)=>'P'+i);
const first=await scanTradeDesk('fast',names,async symbol=>{
 if(symbol==='P2')throw Error('HTTP 429');
 if(symbol==='P1')throw Error('HTTP 503');
 return {source:'Kraken',series:[]};
},undefined,{allMarkets:true,pace:0});
assert.deepEqual(scanCoverage(first,41),{total:41,checked:3,assessed:0,unavailable:3,pending:38});
const resume=deferredScanSymbols(first);
assert.equal(resume.length,38);
assert.deepEqual(scanRetriableMarkets(first),['P0','P1','P3']);
const merged=[...first,...resume.map(symbol=>({symbol,kind:'none'}))];
assert.deepEqual(scanCoverage(merged,41),{total:41,checked:41,assessed:38,unavailable:3,pending:0});
assert.deepEqual(scanCoverage([{symbol:'ready',kind:'scenario'},issue('stop','cancelled')],5),
 {total:5,checked:1,assessed:1,unavailable:0,pending:4});
assert.deepEqual(scanRetriableMarkets(names.map(name=>issue(name,'timeout'))),names);
assert.equal(scanDisplayBatch,20);
console.log('Catalog coverage keeps the original denominator across partial, deferred and resumed runs; recoverable failures are not cropped at 24.');
