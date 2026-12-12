import assert from 'node:assert/strict';
import {loadBiquoteMarketStatus,visibleBiquoteMarketStatus} from '../src/biquote-market-status.js';
import {createLiveMarketView} from '../src/live-market-view.js';
import {describeMarketReadiness} from '../src/market-readiness.js';

let now=Date.parse('2026-12-06T12:00:00Z');
const copper={key:'copper',symbol:['COPPERUSDT','','','COPPERUSDT'],interval:'60'};
const gold={key:'gold',symbol:['XAU/USD','','','XAUUSD'],interval:'60'};
const kraken={key:'btc',symbol:['BTC/USD','XBTUSD'],interval:'60'};
const quote={symbol:'COPPERUSDT',bid:5.61,ask:5.63,mid:5.62,marketState:'closed',stale:true,timestamp:'2026-12-04T21:00:00.000Z'};
async function fetcher(data,scope=copper) {
  return loadBiquoteMarketStatus(scope,undefined,async path=>{
    assert.equal(path,'/api/latest?symbols=COPPERUSDT');
    return {COPPERUSDT:data};
  },()=>now);
}
const closed=await fetcher(quote);
assert.equal(closed.kind,'closed');
assert.equal(closed.checkedAt,now);
assert.equal(closed.quoteAt,Date.parse(quote.timestamp));
assert.equal(await fetcher(quote,kraken),null);
assert.equal(await fetcher({...quote,symbol:'XCUUSD'}),null);
assert.equal(await fetcher({...quote,marketState:undefined}),null);
assert.equal(await fetcher({...quote,marketState:'open'}),null);
assert.equal((await fetcher({...quote,marketState:'open',stale:false,timestamp:new Date(now).toISOString()})).kind,'open');
assert.equal(visibleBiquoteMarketStatus({marketStatus:closed},now+120000),null);

const read=(extras={})=>describeMarketReadiness({source:'biquote',sourceLabel:'biquote · COPPERUSDT',state:'ready',
  now:now/1000,lastOpen:Math.floor(closed.quoteAt/1000),interval:60,view:'bars',...extras},(_,tr)=>tr);
assert.equal(read().kind,'stale');
const display=read({marketState:'closed',refreshFailed:true});
assert.equal(display.headline,'Piyasa kapalı · son kapanmış mum');
assert.match(display.detail,/biquote · COPPERUSDT/);
assert.equal(display.stale,false);
const noBars=read({marketState:'closed',lastOpen:undefined,sessionCheckedAt:now/1000});
assert.equal(noBars.kind,'closed-empty');
assert.match(noBars.detail,/Seans kontrolü: .*biquote · COPPERUSDT/);
assert.equal(noBars.lastClosed,null);
assert.doesNotMatch(read({marketState:'closed',online:false,sessionCheckedAt:now/1000}).detail,/Seans kontrolü/);
assert.doesNotMatch(read({marketState:'closed',sessionCheckedAt:now/1000+1}).detail,/Seans kontrolü/);
assert.equal(read({marketState:'closed',online:false}).kind,'offline');
assert.equal(read({marketState:'closed',replay:true}).kind,'replay');
assert.equal(read({marketState:'closed',panned:true}).kind,'history');
assert.equal(read({marketState:'closed',source:'CSV'}).kind,'archive');
assert.equal(read({marketState:'closed',source:'Kraken'}).kind,'stale');

const jobs=[],streams=[];
const view=createLiveMarketView(async()=>null,()=>{},{
  now:()=>now,setTimer:()=>1,cancelTimer:()=>{},
  loadStatus:(scope,signal)=>new Promise((resolve,reject)=>jobs.push({scope,signal,resolve,reject})),
  connect:(_scope,_onBar,_onDown,onQuote)=>{streams.push(onQuote);return ()=>{};},
});
view.set(copper);
await new Promise(setImmediate);
assert.equal(jobs.length,1);
jobs[0].resolve(closed);
await new Promise(setImmediate);
assert.equal(view.state().marketStatus.kind,'closed');
streams[0]({price:5.62,timestamp:now});
assert.equal(view.state().marketStatus,undefined);
view.set(gold);
view.set(kraken);
assert.equal(jobs.length,2);
assert.equal(jobs[1].signal.aborted,true);
jobs[1].resolve(closed);
await new Promise(setImmediate);
assert.equal(view.state().marketStatus,undefined);
assert.equal(view.state().quote,undefined);
view.set(copper);
streams[3]({price:5.63,timestamp:now});
jobs[2].resolve(closed);
await new Promise(setImmediate);
assert.equal(view.state().marketStatus,undefined);
assert.equal(view.state().quote.price,5.63);
view.set(null);
assert.equal(view.state().kind,'idle');
console.log('Biquote market state: provider-only closure, offline/replay precedence, stale expiry, fresh tick wins and symbol switch cancels.');
