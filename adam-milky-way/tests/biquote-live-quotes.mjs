import assert from 'node:assert/strict';
import {readBiquoteTick,subscribeBiquoteQuotes} from '../src/biquote-live-quotes.js';
import {createLiveMarketView,visibleLiveQuote} from '../src/live-market-view.js';
const t=Date.parse('2026-12-09T14:18:16Z'), sep='\u001e';
const quote={symbol:'COPPERUSDT',bid:5.653,ask:5.654,mid:5.6535,last:0,timestamp:new Date(t).toISOString()};
assert.equal(readBiquoteTick(quote,'COPPERUSDT',t+5).price,5.6535);
assert.equal(readBiquoteTick(quote,'XCUUSD',t+5),null);
assert.equal(readBiquoteTick({...quote,mid:12270},'COPPERUSDT',t),null);
assert.equal(readBiquoteTick({...quote,bid:6},'COPPERUSDT',t),null);
assert.equal(readBiquoteTick(quote,'COPPERUSDT',t+31000),null);
assert.equal(readBiquoteTick(quote,'COPPERUSDT',t-2000),null);
assert.equal(visibleLiveQuote({quote:{price:5.6535,timestamp:t}},t+31000),null);
const events=[],sent=[],timers=new Map();
let ws,clock=t,seq=0;
const setTimer=(fn,ms)=>{const id=++seq;timers.set(id,{fn,ms});return id;};
const cancelTimer=id=>timers.delete(id);
class MockSocket {
 constructor(url){assert.equal(url,'wss://biquote.io/hubs/tick');ws=this;}
 send(text){assert(text.endsWith(sep));sent.push(JSON.parse(text.slice(0,-1)));}
 close(){this.closed=true;}
 message(data){this.onmessage({data});}
}
const scope={key:'copper',symbol:['COPPERUSDT','','','COPPERUSDT'],interval:'60'};
const stop=subscribeBiquoteQuotes(scope,value=>events.push(value),()=>events.push('disconnected'),{socket:MockSocket,now:()=>clock,setTimer,cancelTimer});
ws.onopen();
assert.deepEqual(sent[0],{protocol:'json',version:1});
ws.message('{}');assert.equal(sent.length,1);
ws.message(sep);
assert.deepEqual(sent[1],{type:1,invocationId:'1',target:'Subscribe',arguments:[['COPPERUSDT']]});
const frame=row=>JSON.stringify({type:1,target:'ReceiveTick',arguments:[row]})+sep;
ws.message(frame({...quote,symbol:'XCUUSD'})+frame(quote));
assert.equal(events.length,1);assert.equal(events[0].price,5.6535);
clock=t+400;
ws.message(frame({...quote,timestamp:new Date(t-1000).toISOString(),bid:5.7,ask:5.8,mid:5.75}));
assert.equal(events.length,1);
ws.message(frame({...quote,bid:5.655,ask:5.657,mid:5.656}));
assert.equal(events.at(-1).price,5.656);
ws.message(JSON.stringify({type:7})+sep);
assert.equal(events.at(-1),'disconnected');assert(ws.closed);assert.equal(timers.size,0);stop();

let pending,sendQuote,down,last;
const live=createLiveMarketView(()=>new Promise(resolve=>{pending=resolve;}),x=>last=x,{
  setTimer,cancelTimer,now:()=>clock,
  connect:(_scope,_onBar,onDown,onQuote)=>{sendQuote=onQuote;down=onDown;return ()=>{};},
});
live.set(scope);
sendQuote({price:5.66,timestamp:clock});
assert.equal(last.quote.price,5.66);assert.equal(last.bar,undefined);
const serverBar=[t/1000,5.61,5.64,5.59,5.60];
pending(serverBar);await Promise.resolve();
assert.equal(last.bar,serverBar);assert.equal(last.bar[4],5.60);assert.equal(last.quote.price,5.66);
down();
assert.equal(last.quote,undefined);assert.equal(last.bar,serverBar);
live.set(null);assert.equal(timers.size,0);
console.log('Biquote quotes: framed public handshake, strict symbol/mid/time, recovery and independent open candle.');
