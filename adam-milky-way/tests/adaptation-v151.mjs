import assert from 'node:assert/strict';
import {scanTradeDesk,scanRetriableMarkets} from '../src/trade-desk.js';
import {runScreenshotMatch} from '../src/screenshot-match-runner.js';
import {scanNextStep} from '../src/scan-review.js';
import {readFileSync} from 'node:fs';

const at=1800000000;
const series=Array.from({length:28},(_,i)=>[at-(28-i)*300,100+i,102+i,99+i,101+i]);
let calls=[];const rows=await scanTradeDesk('fast',['BTC/USD','ETH/USD','SOL/USD','EUR/USD'],async(symbol)=>{
 calls.push(symbol);
 if(symbol==='BTC/USD')throw Error('HTTP 429 limit');
 return {source:'Kraken',series};
},undefined,{now:()=>at+1,pace:0});
assert.deepEqual(calls,['BTC/USD','ETH/USD']);
assert.equal(rows.find(x=>x.symbol==='BTC/USD').issue,'limited');
assert.equal(rows.find(x=>x.symbol==='ETH/USD').source,'Kraken');
assert.equal(rows.filter(x=>x.issue==='limit-deferred').length,2);
assert.deepEqual(scanRetriableMarkets(rows),[]);

let worker;
class TestWorker{
 constructor(){worker=this;}
 postMessage(payload){this.payload=payload;}
 terminate(){this.dead=true;}
}
const args=[[],{anchor:[],context:[]},[],300];
let action=runScreenshotMatch(...args,undefined,{WorkerType:TestWorker});
assert.equal(worker.payload.seconds,300);
worker.onmessage({data:{ok:true,result:{state:'none'}}});
assert.deepEqual(await action,{state:'none'});assert(worker.dead);
const abort=new AbortController();
action=runScreenshotMatch(...args,abort.signal,{WorkerType:TestWorker});
abort.abort();await assert.rejects(action,{name:'AbortError'});assert(worker.dead);
await assert.rejects(runScreenshotMatch(...args,undefined,{WorkerType:TestWorker,timeout:10}),/match-timeout/);
assert(worker.dead);
assert.deepEqual(scanNextStep({bodies:26,structure:true,axis:'auto',match:'match-error'}),['match-error','match']);
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
assert.match(app,/if\(revision==='unchanged'\)/);
assert.match(app,/marketFetchedAt=Date.now\(\)\/1000;\s*if\(revision==='unchanged'\)/);
assert.match(app,/if\(cost.specified===false\)return phrase/);
console.log('Adaptation checks: rate-limit burst stops, scanner cancellation and timeout, honest fresh-receipt and frozen cost labels.');
