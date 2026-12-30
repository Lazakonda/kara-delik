import assert from 'node:assert/strict';
import {fetchOpenMarketCandle,parseMarketCandles,parseOpenMarketCandle,supportsOpenMarketDisplay} from '../src/market.js';
import {createLiveMarketView,visibleOpenCandle} from '../src/live-market-view.js';
const t=1_704_067_200, interval=60;
const open={openTime:t+3600,open:5.61,high:5.64,low:5.60,close:5.625,isOpen:true};
const closed={openTime:t,open:5.59,high:5.63,low:5.56,close:5.61,isOpen:false};
const data={symbol:'COPPERUSDT',interval:'1h',bars:[open,closed]};
assert.deepEqual(parseOpenMarketCandle(data,interval,false,t+3660),[t+3600,5.61,5.64,5.60,5.625]);
assert.equal(parseOpenMarketCandle(data,interval,false,t+3590),null);
assert.equal(parseOpenMarketCandle(data,interval,false,t+7200),null);
assert.equal(parseOpenMarketCandle({...data,bars:[closed]},interval,false,t+3650),null);
const history=parseMarketCandles(data,interval,false,t+3660).series;
assert.equal(history.length,1);assert.equal(history[0][0],t);
const kraken={result:{XXBTZUSD:[[t,100,103,98,101],[t+3600,101,104,99,102]],last:t}};
assert.equal(parseOpenMarketCandle(kraken,interval,true,t+3660)[4],102);
assert.equal(parseMarketCandles(kraken,interval,true,t+3660).series.at(-1)[4],101);
const s={kind:'ready',receivedAt:t+3650,bar:parseOpenMarketCandle(data,interval,false,t+3660)};
assert(visibleOpenCandle(s,history[0],interval,t+3660));
assert.equal(visibleOpenCandle(s,history[0],interval,t+3700),null);
assert.equal(visibleOpenCandle(s,s.bar,interval,t+3660),null);
assert.equal(visibleOpenCandle(s,history[0],interval,t+7201),null);
const old=globalThis.fetch;
try{
 const now=Math.floor(Date.now()/1000), current=now-5;
 globalThis.fetch=async url=>{
  assert.equal(new URL(url).searchParams.get('limit'),'2');
  return {ok:true,json:async()=>({symbol:'COPPERUSDT',interval:'1h',bars:[{...open,openTime:current}]})};
 };
 assert.equal((await fetchOpenMarketCandle(['COPPERUSDT','','','COPPERUSDT'],'60'))[4],5.625);
 await assert.rejects(fetchOpenMarketCandle(['COPPERUSDT'],'1'),/Unsupported/);
}finally{globalThis.fetch=old;}
const events=[],jobs=[],timers=new Map();
let run=0;
const view=createLiveMarketView((scope,signal)=>new Promise((resolve,reject)=>jobs.push({scope,signal,resolve,reject})),state=>events.push(state),
 {now:()=> (t+3660)*1000,setTimer:(fn,ms)=>{const id=++run;timers.set(id,{fn,ms});return id;},cancelTimer:id=>timers.delete(id)});
view.set({key:'one'});view.set({key:'two'});
assert(jobs[0].signal.aborted);
jobs[0].resolve([t,9,9,9,9]);jobs[1].resolve(s.bar);
await new Promise(setImmediate);
assert.equal(events.at(-1).bar,s.bar);
assert.equal(timers.size,1);
assert.equal([...timers.values()][0].ms,12000);
const scheduled=[...timers.entries()][0];timers.delete(scheduled[0]);scheduled[1].fn();
jobs[2].reject(new Error('offline'));
await new Promise(setImmediate);
assert.equal(events.at(-1).kind,'unavailable');
assert.equal([...timers.values()][0].ms,60000);
view.set(null);
assert.equal(timers.size,0);
assert.equal(view.state().kind,'idle');
console.log('Open candle: strict scope and window, unchanged closed series, no stale or duplicate candle, 12-second polling, cancellation and backoff.');

// Exercise the actual chart gates: historical pan retains only the preview
// stream, not live alarms or a forming candle inside the historical series.
const {readFileSync}=await import('node:fs');
const {runInNewContext}=await import('node:vm');
const wiring=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const a=wiring.indexOf('function canFollow()');
const b=wiring.indexOf('let priceAlarmPanel',a);
const instant=(t+3660)*1000;
const e={view:'bars',state:'ready',bars:history,source:'biquote',replayEnd:null,chartOffset:0,
  autoFollow:true,loadedInterval:60,request:1,isLiveInterval:value=>['5','60','240'].includes(String(value)),supportsOpenMarketDisplay,currentSymbol:()=>['HG'],
  document:{hidden:false},navigator:{onLine:true},liveState:{...s,key:'1|HG|60|biquote'},
  visibleOpenCandle:(state,bar,period)=>visibleOpenCandle(state,bar,period,instant/1000),
  visibleBiquoteMarketStatus:()=>null,visibleLiveQuote:()=>null};
runInNewContext(wiring.slice(a,b)+';this.getOpen=currentOpenCandle;this.getCandleScope=liveCandleScope;this.getSignalScope=liveViewScope;',e);
assert.deepEqual(e.getOpen(),s.bar);
e.chartOffset=1;
assert.equal(e.getSignalScope(),false);
assert(e.getCandleScope());
assert.equal(e.getOpen(),null,'the old chart cannot plot a current candle as an old one');
assert.deepEqual(e.getOpen({panned:true}),s.bar);
e.replayEnd=1;assert.equal(e.getOpen({panned:true}),null);
e.replayEnd=null;e.request=2;assert.equal(e.getOpen({panned:true}),null);
e.request=1;e.navigator.onLine=false;assert.equal(e.getOpen({panned:true}),null);
e.navigator.onLine=true;e.autoFollow=false;assert.equal(e.getOpen({panned:true}),null);
assert.equal(history.length,1,'the forming bar never mutates the closed series');
assert(wiring.includes('loadStatus:loadBiquoteMarketStatus,delay:6000'));

for(const mins of [15,30,1440]){
 const boundary=Math.floor(t/(mins*60))*mins*60;
 const bar=[boundary,100,103,99,102];
 const last=[boundary-mins*60,95,101,94,100];
 const live={kind:'ready',receivedAt:boundary+1,bar,key:'9|BTC/USD|'+mins+'|Kraken'};
 assert.deepEqual(parseOpenMarketCandle({result:{XXBTZUSD:[last,bar]}},mins,true,boundary+2),bar);
 assert.equal(parseOpenMarketCandle({result:{XXBTZUSD:[last,bar]}},mins,true,boundary+mins*60),null);
 const g={...e,source:'Kraken',loadedInterval:mins,bars:[last],autoFollow:true,view:'bars',state:'ready',
   request:9,navigator:{onLine:true},document:{hidden:false},chartOffset:0,liveState:live,
   currentSymbol:()=>['BTC/USD','XBTUSD'],visibleOpenCandle:(state,closed,interval)=>visibleOpenCandle(state,closed,interval,boundary+2)};
 runInNewContext(wiring.slice(a,b)+';this.getOpen=currentOpenCandle;this.getSignalScope=liveViewScope;',g);
 assert.deepEqual(g.getOpen(),bar);
 assert.equal(g.getSignalScope(),false,'extra timeframes may paint, never activate alerts or trading');
 g.chartOffset=4;
 assert.equal(g.getOpen(),null);
 assert.deepEqual(g.getOpen({panned:true}),bar);
 g.liveState={...live,key:'8|BTC/USD|5|Kraken'};
 assert.equal(g.getOpen({panned:true}),null,'late former-period update is discarded');
 g.liveState=live;g.bars=[bar];
 assert.equal(g.getOpen({panned:true}),null,'once closed, candle is not drawn twice');
 assert.equal(g.bars.length,1);
}
for(const mins of [1,120,480,720])assert.equal(supportsOpenMarketDisplay(mins),false);
console.log('15m, 30m and daily open candles are display-only; stale scope and duplicates never paint.');


// The current stream may have ticked just before a 5-minute boundary.
// Poll fallback must not wait 22 seconds for a fresh forming candle.
{
 const events=[],loads=[],timers=new Map();let seq=0,clock=(t+299)*1000,push;
 const live=createLiveMarketView(()=>new Promise(resolve=>loads.push(resolve)),state=>events.push(state),{
   now:()=>clock,delay:6000,setTimer:(fn,ms)=>{const id=++seq;timers.set(id,{fn,ms});return id;},
   cancelTimer:id=>timers.delete(id),connect:(_scope,onBar)=>{push=onBar;return ()=>{};}
 });
 live.set({key:'btc-boundary',symbol:['BTC/USD','XBTUSD'],interval:'5'});
 const old=[t,100,104,98,103],next=[t+300,103,106,101,105];
 push(old);loads[0](old);await new Promise(setImmediate);
 assert.equal(live.state().mode,'stream');
 clock=(t+301)*1000;
 push(old);assert.equal(live.state().receivedAt,t+299,'late expired stream callback cannot reset freshness');
 const [id,timer]=[...timers.entries()][0];timers.delete(id);timer.fn();
 assert.equal(loads.length,2,'expired stream candle must allow normal REST poll at the boundary');
 loads[1](next);await new Promise(setImmediate);
 assert.equal(live.state().mode,'poll');assert.deepEqual(live.state().bar,next);
 clock=(t+307)*1000;
 const [secondId,secondTimer]=[...timers.entries()][0];timers.delete(secondId);secondTimer.fn();
 assert.equal(loads.length,3,'REST result must not make the previous stream interval fresh');
 push(next);loads[2](old);await new Promise(setImmediate);assert.equal(live.state().mode,'stream');
 assert.deepEqual(live.state().bar,next);
 live.set(null);assert.equal(timers.size,0);
}
