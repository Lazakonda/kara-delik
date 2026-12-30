import assert from 'node:assert/strict';
import {fetchBars,fetchOpenMarketCandle} from '../src/market.js';
import {fetchExtraChartBars} from '../src/chart-periods.js';
import {candleVolume} from '../src/adam-volume-profile.js?v=99904';
const limit=512*1024, market=['BTC/USD','XBTUSD'], original=globalThis.fetch;
const encode=s=>new TextEncoder().encode(s);
const now=Math.floor(Date.now()/1000);
function full(minutes){
 const span=Number(minutes)*60, tail=Math.floor(now/span)*span;
 return {error:[],result:{XXBTZUSD:Array.from({length:721},(_,i)=>[tail-(720-i)*span,'100.1234567','102.1234567','99.1234567','101.1234567','101.01','1.23456789',42]),last:tail}};
}
const paths=[
 ...['5','60','240'].map(minutes=>({name:'native '+minutes,minutes,load:signal=>fetchBars(market,minutes,signal)})),
 ...['15','30','1440'].map(minutes=>({name:'extra '+minutes,minutes,load:signal=>fetchExtraChartBars(market,minutes,signal)})),
 ...['5','15','30','60','240','1440'].map(minutes=>({name:'forming '+minutes,minutes,forming:true,load:signal=>fetchOpenMarketCandle(market,minutes,signal)}))
];
try{
 for(const path of paths){
  const payload=full(path.minutes);
  let cancelled=false;
  const oversized={...payload,padding:'x'.repeat(600*1024)};
  globalThis.fetch=async()=>new Response(new ReadableStream({start(c){c.enqueue(encode(JSON.stringify(oversized)));c.close();},cancel(){cancelled=true;}}),{headers:{'Content-Length':String(limit+1)}});
  await assert.rejects(path.load(),/Market response too large/,path.name+' rejects oversized header');
  assert(cancelled,path.name+' cancels advertised oversized stream');
  cancelled=false;
  globalThis.fetch=async()=>new Response(new ReadableStream({start(c){c.enqueue(new Uint8Array(limit));c.enqueue(Uint8Array.of(32));},cancel(){cancelled=true;}}),{headers:{'Content-Length':'12'}});
  await assert.rejects(path.load(),/Market response too large/,path.name+' rejects oversized body regardless of header');
  assert(cancelled,path.name+' cancels oversized decoded body');
  globalThis.fetch=async()=>new Response(Uint8Array.of(123,34,120,34,58,34,0xc3,0x28,34,125));
  await assert.rejects(path.load(),TypeError,path.name+' rejects invalid UTF-8');
  globalThis.fetch=async()=>new Response(null,{status:429});
  await assert.rejects(path.load(),/HTTP 429/);
  globalThis.fetch=async()=>Response.json(payload);
  const result=await path.load();
  if(path.forming){assert.equal(result[0],payload.result.last);assert.equal(candleVolume(result),undefined);}
  else {assert.equal(result.series.length,720);assert.equal(result.series.at(-1)[0],payload.result.last-Number(path.minutes)*60);assert(result.series.every(b=>candleVolume(b)?.volume===1.23456789));}
 }
 const exact=full('5');exact.padding='';exact.padding='x'.repeat(limit-encode(JSON.stringify(exact)).byteLength);
 assert.equal(encode(JSON.stringify(exact)).byteLength,limit);
 globalThis.fetch=async()=>Response.json(exact);
 assert.equal((await fetchBars(market,'5')).series.length,720,'exact byte limit remains valid');
 const controller=new AbortController();let cancelled=false;
 globalThis.fetch=async()=>new Response(new ReadableStream({start(c){c.enqueue(encode('{"'));},cancel(){cancelled=true;}}));
 const pending=fetchBars(market,'5',controller.signal);
 const rejected=assert.rejects(pending,{name:'AbortError'});
 await new Promise(resolve=>setTimeout(resolve,0));controller.abort();
 await rejected;assert(cancelled,'abort cancels a stalled reader, without waiting for provider response');
 globalThis.fetch=async()=>Response.json(full('5'));
 assert.equal((await fetchBars(market,'5')).series.length,720,'normal retry recovers after cancelling a reader');
}finally{globalThis.fetch=original;}
console.log('All 12 Kraken OHLC routes share the bounded decoder; full history, forming candle, volume, HTTP and abort preserved.');
