import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parseKrakenLiveFrame,subscribeKrakenCandles} from '../src/kraken-live-candles.js';
import {createLiveMarketView} from '../src/live-market-view.js';
const t=Date.parse('2026-12-09T13:55:00Z');
const scope={key:'btc',symbol:['BTC/USD','XBTUSD'],interval:'5'};
const sample={symbol:'BTC/USD',interval:5,interval_begin:new Date(t).toISOString(),open:49000,high:49100,low:48950,close:49075,trades:7};
const packet=(row=sample,type='update')=>({channel:'ohlc',type,data:[row]});
assert.deepEqual(parseKrakenLiveFrame(packet(),'BTC/USD',5,t/1000+1).bar,[t/1000,49000,49100,48950,49075]);
assert.equal(parseKrakenLiveFrame(packet(),'ETH/USD',5,t/1000+1),null);
assert.equal(parseKrakenLiveFrame(packet({...sample,interval:60}),'BTC/USD',5,t/1000+1),null);
assert.equal(parseKrakenLiveFrame(packet(),'BTC/USD',5,t/1000+300),null);
assert.equal(parseKrakenLiveFrame(packet(),'BTC/USD',1,t/1000+1),null);
let ws,clock=t+5000,events=[],timers=new Map(),seq=0;
const setTimer=(fn,ms)=>{const id=++seq;timers.set(id,{fn,ms});return id;}, cancelTimer=id=>timers.delete(id);
class Socket {
 constructor(url){assert.equal(url,'wss://ws.kraken.com/v2');ws=this;}
 send(text){this.request=JSON.parse(text);}
 close(){this.closed=true;}
 message(payload){this.onmessage({data:JSON.stringify(payload)});}
}
const close=subscribeKrakenCandles(scope,bar=>events.push(bar),()=>events.push('down'),{socket:Socket,now:()=>clock,setTimer,cancelTimer});
ws.onopen();assert.deepEqual(ws.request.params,{channel:'ohlc',symbol:['BTC/USD'],interval:5,snapshot:true});
ws.message(packet());assert.equal(events.at(-1)[4],49075);
clock+=250;ws.message(packet({...sample,close:49060,trades:6}));assert.equal(events.length,1);
ws.message(packet({...sample,close:49095,trades:8}));assert.equal(events.at(-1)[4],49095);
ws.onerror();assert.equal(events.at(-1),'down');assert(ws.closed);assert.equal(timers.size,0);
close();
assert.equal(subscribeKrakenCandles({symbol:['XAU/USD'],interval:'5'},()=>{},()=>{},{socket:Socket}),null);

// A throttled update received before the candle closes must not report
// that same now-closed bar as a fresh open candle when the timer fires.
clock=t+299800;events=[];
const closeBoundary=subscribeKrakenCandles(scope,bar=>events.push(bar),()=>events.push('down'),{socket:Socket,now:()=>clock,setTimer,cancelTimer});
ws.onopen();ws.message(packet());
clock=t+299950;ws.message(packet({...sample,close:49095,trades:8}));
const trailing=[...timers.entries()].find(([,v])=>v.ms<220);
assert(trailing);
clock=t+300030;timers.delete(trailing[0]);trailing[1].fn();
assert.equal(events.length,1,'expired delayed frame must not refresh the live stream');
ws.message(packet({...sample,interval_begin:new Date(t+300000).toISOString(),trades:1,close:49099}));
if(events.length===1){const pending=[...timers.entries()].find(([,v])=>v.ms<220);clock+=220;timers.delete(pending[0]);pending[1].fn();}
assert.equal(events.at(-1)[0],t/1000+300,'new forming candle still flows normally');
closeBoundary();assert.equal(timers.size,0);
clock=t+5000;


let pushed,down,rest,disconnects=0;
events=[];
const live=createLiveMarketView(()=>new Promise(resolve=>{rest=resolve;}),x=>events.push(x),{
 setTimer,cancelTimer,now:()=>clock,connect:(_scope,onBar,onDown)=>{pushed=onBar;down=onDown;return ()=>disconnects++;},
});
live.set(scope);clock+=1;
pushed([t/1000,49000,49100,48950,49099]);
rest([t/1000,49000,49100,48950,49055]);await new Promise(setImmediate);
assert.equal(events.at(-1).bar[4],49099);
assert.equal(events.at(-1).mode,'stream');
down();assert.equal(events.at(-1).kind,'loading');
const [scheduled]=[...timers.entries()].filter(([,v])=>v.ms===0);timers.delete(scheduled[0]);scheduled[1].fn();
rest([t/1000,49000,49100,48950,49080]);await new Promise(setImmediate);
assert.equal(events.at(-1).mode,'poll');
assert.equal(events.at(-1).bar[4],49080);
live.set(null);assert.equal(timers.size,0);

const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const between=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)));
const persistence=between('function ensureCurrentJournal()', 'function savedPaperOutcome(');
const browser = new Function('localStorage','journalStorageBaseline',`
  let journalKey='k',journal=[],restoredJournalOutcomes={},backedUpPaperDecisions=[],journalPaperOutcomes={},journalReadStatus;
  const makeJournalBackup=()=>({version:3});
  ${persistence}
  return {save:persistJournal};
`);
const disk=new Map();
const shared={getItem:k=>disk.get(k)??null,setItem:(k,v)=>disk.set(k,v)};
const one=browser(shared,null),two=browser(shared,null);
one.save([{note:'first'}]);
assert.throws(()=>two.save([{note:'other'}]),/journal-changed/);
one.save([{note:'next'},{note:'first'}]);
assert.deepEqual(JSON.parse(shared.getItem('k')).entries,[{note:'next'},{note:'first'}]);
assert.throws(()=>browser(shared,undefined).save([]),/journal-unavailable/);
const touch=between('function useChartImagePoint(', "chart.addEventListener('click', (event)");
const touchTest=new Function('imageDisplayMode',`
 let view='image',scanPending=false,uploadState='',manualLines=[],priceAnchors=[];
 const capture={naturalWidth:720},byId=()=>({getAttribute:()=> 'false',value:'entry'});
 const draw=()=>{},trace=()=>{};
 ${touch}
 useChartImagePoint([.4,.4]);return manualLines.length;
`);
assert.equal(touchTest('detected'),0);assert.equal(touchTest('original'),0);assert.equal(touchTest('estimated'),1);
console.log('Kraken stream, invalid frame and REST fallback; stale journal write; no hidden screenshot annotations.');
