import assert from 'node:assert/strict';
import {subscribeBiquoteQuotes} from '../src/biquote-live-quotes.js';
import {createLiveMarketView} from '../src/live-market-view.js';
import {armPriceAlert,evaluatePriceAlert} from '../src/price-alert-shadow.js';
const t=1800000000000, sep='\u001e';
const scope={key:'gold',symbol:['XAU/USD','','','XAUUSD'],interval:'5'};
const spec={symbol:'XAU/USD',source:'biquote',basis:'mid',interval:'5',level:101,mode:'touch',direction:'up'};
let clock=t,ws,current,stops=0;
const displays=[], alerts=[], events=[];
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
 now:()=>clock,setTimer,cancelTimer,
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
live.set(scope);clock+=400;old.raw({price:103,timestamp:clock});
assert.equal(events.length,3,'same-key restart still fences old stream token');
current.down(); current.raw({price:103,timestamp:clock});
assert.equal(events.length,3,'disconnected stream cannot emit further samples');
live.set(null);
console.log('Price alarm samples a brief verified crossing between chart paints without another subscription; offline stream callbacks are fenced.');
