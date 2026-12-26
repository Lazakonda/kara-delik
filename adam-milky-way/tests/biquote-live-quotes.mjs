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
assert.equal(events[0].timestamp,t);assert.equal(events[0].receivedAt,t);
clock=t+100;
ws.message(frame({...quote,timestamp:new Date(t+20).toISOString(),bid:5.654,ask:5.656,mid:5.655}));
assert.equal(events.length,1,'the paint throttle has not run');
const deferred=[...timers].find(([,item])=>item.ms===200);
assert(deferred,'a paint is pending');
clock=t+300;timers.delete(deferred[0]);deferred[1].fn();
assert.equal(events.length,2);
assert.equal(events.at(-1).timestamp,t+20);
assert.equal(events.at(-1).receivedAt,t+100,'record packet receipt, not deferred paint time');

clock=t+700;
ws.message(frame({...quote,timestamp:new Date(t-1000).toISOString(),bid:5.7,ask:5.8,mid:5.75}));
assert.equal(events.length,2);
ws.message(frame({...quote,timestamp:new Date(t+20).toISOString(),bid:5.655,ask:5.657,mid:5.656}));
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
sendQuote({price:5.66,timestamp:clock-31001,receivedAt:clock});
assert.equal(last.quote.timestamp,clock,'a recent receipt cannot revive an expired quote event');

const serverBar=[t/1000,5.61,5.64,5.59,5.60];
pending(serverBar);await new Promise(setImmediate);
assert.equal(last.bar,serverBar);assert.equal(last.bar[4],5.60);assert.equal(last.quote.price,5.66);
down();
assert.equal(last.quote,undefined);assert.equal(last.bar,serverBar);
live.set(null);assert.equal(timers.size,0);
console.log('Biquote quotes: framed public handshake, strict symbol/mid/time, recovery and independent open candle.');

// The socket still responds to pings, but prices for the chosen symbol stop.
clock=t;
let id=0;
const due=new Map(), status=[];
const tickClock=ms=>{
 const until=clock+ms;
 while(true){
  const event=[...due].sort((a,b)=>a[1].at-b[1].at)[0];
  if(!event||event[1].at>until)break;
  due.delete(event[0]);clock=event[1].at;event[1].fn();
 }
 clock=until;
};
const closePaused=subscribeBiquoteQuotes(scope,x=>status.push(x),()=>status.push('disconnected'),{
 socket:MockSocket,now:()=>clock,setTimer:(fn,ms)=>{due.set(++id,{fn,at:clock+ms});return id;},cancelTimer:k=>due.delete(k),
});
ws.onopen();ws.message('{}'+sep);
const ping=JSON.stringify({type:6})+sep;
for(let j=0;j<4;j++){tickClock(15000);ws.message(ping);}
assert(!ws.closed,'do not reconnect a quiet market before any quote');
const fresh={...quote,timestamp:new Date(clock).toISOString()};
ws.message(frame(fresh));
tickClock(20000);ws.message(ping);
const nextFresh={...fresh,timestamp:new Date(clock).toISOString()};
ws.message(frame(nextFresh));
tickClock(15000);ws.message(ping);
assert(!ws.closed,'a real newer quote extends the watchdog');
ws.message(frame({...nextFresh,bid:5.655,ask:5.657,mid:5.656}));
tickClock(15000);ws.message(ping);ws.message(frame({...nextFresh,symbol:'XCUUSD'}));
tickClock(14999);
assert(!ws.closed);
tickClock(1);
assert(ws.closed,'heartbeat, another symbol or duplicate timestamp cannot extend the watchdog');
assert.equal(status.at(-1),'disconnected');assert.equal(due.size,0);
closePaused();
console.log('Biquote watchdog: silent quote stream reconnects despite heartbeats; a quiet market is not treated as an outage before the first quote.');
