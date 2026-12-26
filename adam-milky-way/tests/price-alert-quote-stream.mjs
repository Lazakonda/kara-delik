import assert from 'node:assert/strict';
import {subscribeBiquoteQuotes} from '../src/biquote-live-quotes.js';
import {createLiveMarketView} from '../src/live-market-view.js';
import {armPriceAlert,evaluatePriceAlert,resumePriceAlert} from '../src/price-alert-shadow.js';
const t=1800000000000, sep='\u001e';
const scope={key:'gold',symbol:['XAU/USD','','','XAUUSD'],interval:'5'};
const spec={symbol:'XAU/USD',source:'biquote',basis:'mid',interval:'5',level:101,mode:'touch',direction:'up'};
let clock=t,ws,current,stops=0;
const displays=[], alerts=[], events=[], ended=[];
let alarm=armPriceAlert(spec,t);
const timers=new Map();let seq=0;
const setTimer=fn=>{timers.set(++seq,fn);return seq;},cancelTimer=id=>timers.delete(id);
class Socket{
 constructor(){ws=this;}
 close(){this.closed=true;}
 send(){}
 call(message){this.onmessage({data:JSON.stringify(message)+sep});}
}
const live=createLiveMarketView(async()=>null,()=>{},{
 now:()=>clock,setTimer,cancelTimer,onQuoteStreamEnd:scope=>ended.push(scope.key),
 connect:(scope,_onBar,down,view,raw)=>{
  current={down,raw};
  const stop=subscribeBiquoteQuotes(scope,quote=>{displays.push(quote);view(quote);},down,
    {socket:Socket,now:()=>clock,setTimer,cancelTimer,onSample:raw});
  return ()=>{stops++;stop();};
 },
 onQuoteSample:(quote,active)=>{
  events.push(quote);
  assert.equal(active.key,'gold');
  const out=evaluatePriceAlert(alarm,{...spec,kind:'quote',verified:true,at:quote.timestamp,price:quote.price},clock);
  alarm=out.alert;if(out.event)alerts.push(out.event);
 },
});
live.set(scope);
ws.onopen();ws.call({});
const tick=(ms,mid,symbol='XAUUSD')=>{
 clock=t+ms; ws.call({type:1,target:'ReceiveTick',arguments:[{symbol,bid:mid-.01,ask:mid+.01,mid,timestamp:new Date(clock).toISOString()}]});
};
tick(10,100);tick(50,101,'OTHER');tick(90,101.2);tick(110,100);
assert.equal(displays.length,1,'chart rendering remains throttled');
assert.equal(events.length,3,'alarm lane receives valid prices before paint batching');
assert.equal(alerts.length,1,'a brief crossing between paints is retained');
tick(110,105);assert.equal(events.length,3,'same timestamp does not rearm or produce a second alarm');
const old=current;
live.set(scope,{suspended:true});old.raw({price:103,timestamp:clock+1});
assert.equal(stops,1);assert.equal(events.length,3,'obsolete callbacks cannot cross a suspension');
assert.deepEqual(ended,['gold'],'explicit suspension ends the current quote reference once');
old.down();
assert.deepEqual(ended,['gold'],'an obsolete disconnect cannot invalidate another quote reference');
live.set(scope);clock+=400;old.raw({price:103,timestamp:clock});
assert.equal(events.length,3,'same-key restart still fences old stream token');
current.down(); current.raw({price:103,timestamp:clock});
assert.equal(events.length,3,'disconnected stream cannot emit further samples');
assert.deepEqual(ended,['gold','gold'],'only the current disconnect invalidates the reference');
live.set(null);
assert.deepEqual(ended,['gold','gold'],'clearing an already disconnected chart does not re-notify');
console.log('Only the active Biquote quote stream can invalidate its alarm reference on disconnect or suspension.');
console.log('Price alarm samples a brief verified crossing between chart paints without another subscription; offline stream callbacks are fenced.');

// A socket reconnect can deliver a snapshot of the same quote before its next
// genuinely new tick. That replay is not a crossing baseline.
clock=t+800;
const reconnectAt=clock;
const al=armPriceAlert(spec,clock-1);
let tracked=al, streamSeen=null, reconnectJob;
const afterReconnect=[], crossings=[];
let reconnectSocket;
class ReconnectSocket extends Socket{
 constructor(){super();reconnectSocket=this;}
}
const replayView=createLiveMarketView(async()=>null,()=>{},{
 now:()=>clock,
 setTimer:(fn,ms)=>{if(ms===15000)reconnectJob=fn;return ++seq;},
 cancelTimer:()=>{},
 connect:(scope,_bar,down,paint,raw)=>subscribeBiquoteQuotes(scope,paint,down,
   {socket:ReconnectSocket,now:()=>clock,setTimer:()=>++seq,cancelTimer:()=>{},onSample:raw}),
 onQuoteSample:(quote,scope,token)=>{
  if(streamSeen&&streamSeen!==token)tracked=resumePriceAlert(tracked,quote.timestamp-1);
  streamSeen=token;
  const result=evaluatePriceAlert(tracked,{...spec,kind:'quote',verified:true,
    at:quote.timestamp,price:quote.price},clock);
  tracked=result.alert;
  afterReconnect.push(quote);
  if(result.event)crossings.push(result.event);
 }
});
const send=(timestamp,mid)=>reconnectSocket.call({type:1,target:'ReceiveTick',arguments:[
 {symbol:'XAUUSD',bid:mid-.01,ask:mid+.01,mid,timestamp:new Date(timestamp).toISOString()}
]});
const boot=()=>{reconnectSocket.onopen();reconnectSocket.call({});};
replayView.set(scope);boot();send(reconnectAt,100);
reconnectSocket.onclose();
clock=reconnectAt+15000;
reconnectJob();boot();
send(reconnectAt,100);          // reconnect snapshot
send(reconnectAt,100.5);        // same provider timestamp, different midpoint
clock+=1;send(clock,102);       // first genuinely new quote is above the level
assert.equal(afterReconnect.length,2,'a replayed provider timestamp cannot cross a same-chart reconnect');
assert.equal(crossings.length,0,'the first new quote establishes only a baseline');
clock+=100;send(clock,100);
clock+=100;send(clock,101);
assert.equal(crossings.length,1,'a fresh crossing on the reconnected stream still fires once');
const checkpoint=clock;
replayView.set(scope,{suspended:true});
clock+=100;replayView.set(scope);boot();
send(checkpoint,101.5);
assert.equal(afterReconnect.length,4,'same chart suspension also retains the timestamp guard');
replayView.set({...scope,key:'new-chart'});boot();send(checkpoint,101.5);
assert.equal(afterReconnect.length,5,'a new chart identity starts independent observation');
replayView.set(null);
console.log('Price alarms do not use an old quote as a crossing baseline after a same-chart reconnect or suspension.');
