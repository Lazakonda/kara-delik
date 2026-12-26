import assert from 'node:assert/strict';
import {fetchScanMarketCandles,requestBiquoteScanJson} from '../src/scan-market-candles.js';
import {createBiquotePublicClient} from '../src/quote-integrity.js';
import {fetchOpenMarketCandle} from '../src/market.js';
import {createBiquoteScanStatus} from '../src/biquote-market-status.js';
import {scanTradeDeskFresh,scanAuditSnapshot} from '../src/trade-desk.js';

const original=globalThis.fetch;
const stamp=Date.UTC(2026,11,16,8);
const market=['XAU/USD',null,null,'XAUUSD'];
const originalNow=Date.now;
let clock=stamp;
const statusPath='/api/latest?symbols=XAUUSD';
try{
  Date.now=()=>clock;
  for(const [header,expected] of [
    ['1800',1800000],
    [new Date(stamp+7200000).toUTCString(),'http-date'],
    ['-4',60000],['2.5',60000],['NaN',60000],[null,60000],
  ]){
    const inputs=[];
    globalThis.fetch=async(url,init)=>{
      inputs.push([url,init.cache]);
      return new Response('',{status:429,headers:header===null?{}:{'Retry-After':header}});
    };
    const readStatus=createBiquoteScanStatus(['XAU/USD'],()=>market,undefined,
      {request:(path,signal)=>requestBiquoteScanJson(path,signal,{cache:'no-store'})});
    const deadline=expected==='http-date'?Date.parse(header):clock+expected;
    const check=error=>error.message==='HTTP 429'&&error.status===429&&error.retryAfterAt===deadline;
    await assert.rejects(readStatus('XAU/USD'),check);
    clock=deadline-1;
    await assert.rejects(fetchOpenMarketCandle(market,'5'),check);
    await assert.rejects(fetchScanMarketCandles(market,'5'),check);
    await assert.rejects(fetchScanMarketCandles(market,'5',undefined,{scanRetry:true}),check);
    assert.deepEqual(inputs,[['https://biquote.io'+statusPath,'no-store']],
      'status 429 blocks both candle loaders and alternate host across the page');
    clock=deadline;
    // At the deadline allow one probe only. Hold its response while a
    // second tab and express retry try to call the same provider.
    let complete;
    globalThis.fetch=(url,init)=>{inputs.push([url,init.cache]);return new Promise(resolve=>{complete=resolve;});};
    const probe=requestBiquoteScanJson(statusPath);
    assert.equal(inputs.length,2);
    await assert.rejects(fetchScanMarketCandles(market,'5',undefined,{scanRetry:true}),/HTTP 429/);
    assert.equal(inputs.length,2);
    complete(new Response('{}',{status:200}));
    assert.deepEqual(await probe,{});

  }
  let calls=0;
  globalThis.fetch=async()=>{calls++;return new Response('',{status:403,headers:{'Retry-After':'1800'}});};
  await assert.rejects(()=>requestBiquoteScanJson(statusPath),error=>
    error.message==='HTTP 403'&&error.retryAfterAt===undefined);
  assert.equal(calls,1);
}finally{globalThis.fetch=original;Date.now=originalNow;}

// Rate refusal from one route cannot be cleared by an unrelated request
// that was already in flight. With no server hint, backoff is bounded.
{
  let time=stamp, hits=0, complete;
  const request=createBiquotePublicClient({now:()=>time});
  const serve=async()=>{hits++;return new Response(null,{status:429});};
  const inFlight=request(statusPath,undefined,async()=>new Promise(resolve=>{complete=resolve;}));
  for(const delay of [60000,120000,240000,240000]){
    const deadline=time+delay;
    await assert.rejects(request(statusPath,undefined,serve),{message:'HTTP 429',retryAfterAt:deadline});
    if(complete){complete(new Response('{}'));complete=null;await inFlight;}
    await assert.rejects(request(statusPath,undefined,()=>assert.fail('early network request')),
      {message:'HTTP 429',retryAfterAt:deadline});
    time=deadline;
  }
  assert.equal(hits,4);
  await request(statusPath,undefined,async()=>new Response('{}'));
  await assert.rejects(request(statusPath,undefined,serve),{message:'HTTP 429',retryAfterAt:time+60000});
}

const hint=stamp+1800000;
const error=()=>Object.assign(Error('HTTP 429'),{retryAfterAt:hint});
let reads=0,lookups=0;
const bars=Array.from({length:30},(_,i)=>[stamp/1000-3600-(30-i)*300,100,101,99,100]);
const [row]=await scanTradeDeskFresh('fast',['XAU/USD'],async()=>{
  reads++;return {source:'biquote',series:bars};
},undefined,{allMarkets:true,pace:0,now:()=>stamp/1000,sourceFor:()=> 'biquote',
  sessionLookup:()=>++lookups===1?async()=>null:async()=>{throw error();},
  onFinishSessionLimit:at=>assert.equal(at,hint)});
assert.deepEqual([reads,lookups,row.kind],[1,2,'stale']);
const [limited]=await scanTradeDeskFresh('fast',['XAU/USD'],async()=>{throw error();},undefined,
  {allMarkets:true,pace:0,sourceFor:()=> 'biquote',now:()=>stamp/1000});
assert.equal(limited.retryAfterAt,hint);
console.log('Biquote scan Retry-After: numeric/date formats, status and both candle routes, no fallback, no change to 403.');

// Both providers can use the same wait, but the failing request must be identifiable
// from the export rather than reported as an attempted candle download.
const [statusLimit]=await scanTradeDeskFresh('fast',['XAU/USD'],async()=>{
  throw Error('preflight rate limiting must skip the candle load');
},undefined,{allMarkets:true,pace:0,sourceFor:()=> 'biquote',now:()=>stamp/1000,
  sessionLookup:()=>async()=>{throw error();}});
const [statusItem]=scanAuditSnapshot([statusLimit],{style:'fast',now:stamp}).items;
const [candleItem]=scanAuditSnapshot([limited],{style:'fast',now:stamp}).items;
const utc=new Date(hint).toISOString();
assert.deepEqual(statusItem.latestRecordedCheck.rateLimit,{stage:'session',retryAfter:utc});
assert.deepEqual(statusItem.firstCheck.rateLimit,statusItem.latestRecordedCheck.rateLimit);
assert.deepEqual(candleItem.latestRecordedCheck.rateLimit,{stage:'candles',retryAfter:utc});
assert.equal(statusItem.lastCandleClose,null);
const [withoutHint]=await scanTradeDeskFresh('fast',['XAU/USD'],async()=>{throw Error('HTTP 429');},undefined,
  {allMarkets:true,pace:0,sourceFor:()=> 'biquote',now:()=>stamp/1000});
assert.deepEqual(scanAuditSnapshot([withoutHint],{now:stamp}).items[0].latestRecordedCheck.rateLimit,
  {stage:'candles',retryAfter:null});
const exportedWithWait=scanAuditSnapshot([row],{now:stamp,biquoteNotBefore:hint});
assert.deepEqual(exportedWithWait.activeProviderCooldown,{source:'biquote',notBefore:utc});
assert.deepEqual(exportedWithWait.coverage,scanAuditSnapshot([row],{now:stamp}).coverage);
for(const due of [hint,stamp+1,Infinity,NaN]){
  const now=hint;
  assert.equal(scanAuditSnapshot([row],{now,biquoteNotBefore:due}).activeProviderCooldown,undefined);
}

// One timed-out download must not send a second request after a sibling
// has already hit a limit on that provider. Keep the actual diagnoses.
const concurrent=async sameProvider=>{
  const names=['SLOW','BLOCKED','BTC/USD'];
  const requests=[];
  const sourceFor=name=>name==='BTC/USD'||(name==='SLOW'&&!sameProvider)?'Kraken':'biquote';
  const fresh=Array.from({length:30},(_,i)=>[stamp/1000-(30-i)*300,100,101,99,100]);
  const rows=await scanTradeDeskFresh('fast',names,async(name,_interval,_signal,{scanRetry})=>{
    requests.push([name,scanRetry]);
    if(name==='BLOCKED')throw error();
    if(name==='SLOW'&&!scanRetry)throw new DOMException('Fixture times out','TimeoutError');
    return {source:sourceFor(name),series:fresh};
  },undefined,{sourceFor,now:()=>stamp/1000,pace:0,allMarkets:true});
  const [slow,blocked,other]=names.map(name=>rows.find(row=>row.symbol===name));
  assert.deepEqual(requests.filter(([name])=>name==='SLOW'),sameProvider?[['SLOW',false]]:[['SLOW',false],['SLOW',true]]);
  assert.equal(slow.issue,sameProvider?'timeout':undefined);
  assert.equal(slow.retryAfterAt,undefined,'never show a direct refusal for the timed-out symbol');
  assert.equal(blocked.issue,'limited');
  assert.equal(blocked.retryAfterAt,hint);
  assert.equal(other.kind,'none','independent Kraken lane still reads');
};
await concurrent(true);
await concurrent(false);

// The first candle request can also be waiting on a slower session
// preflight while a sibling on the same feed returns a rate limit.
for(const kind of ['open','closed']){
  const names=['SLOW','BLOCKED','BTC/USD'];
  const calls=[];
  let readSlow;
  const slowStatus=new Promise(resolve=>{readSlow=resolve;});
  const fresh=Array.from({length:30},(_,i)=>[stamp/1000-(30-i)*300,100,101,99,100]);
  const sourceFor=name=>name==='BTC/USD'?'Kraken':'biquote';
  const rows=await scanTradeDeskFresh('fast',names,async name=>{
    calls.push(name);
    if(name==='BLOCKED')throw error();
    return {source:sourceFor(name),series:fresh};
  },undefined,{sourceFor,now:()=>stamp/1000,pace:0,allMarkets:true,
    sessionLookup:()=>async name=>name==='SLOW'?slowStatus:null,
    onRow:row=>{if(row.symbol==='BLOCKED')readSlow({kind,checkedAt:stamp,quoteAt:stamp-1000});}
  });
  assert.deepEqual(calls,['BLOCKED','BTC/USD']);
  const slow=rows.find(row=>row.symbol==='SLOW');
  const blocked=rows.find(row=>row.symbol==='BLOCKED');
  assert.equal(slow.kind,kind==='closed'?'closed':'unavailable');
  assert.equal(slow.issue,kind==='closed'?undefined:'limit-deferred');
  assert.equal(slow.limitStage,undefined);
  assert.equal(slow.retryAfterAt,undefined);
  assert.equal(blocked.limitStage,'candles');
  assert.equal(blocked.retryAfterAt,hint);
  const audit=scanAuditSnapshot(rows,{style:'fast',now:stamp});
  if(kind==='open')assert.equal(audit.items.find(item=>item.symbol==='SLOW').latestRecordedCheck,null);
  else assert.equal(slow.sessionCheckedAt,stamp,'keep the actually verified closure');
}

// A full provider history must fit both scan paths, including split UTF-8.
for(const scanRetry of [true,false]){
  const boundary=512*1024;
  const now=Math.floor(Date.now()/300000)*300;
  const bar=i=>({openTime:(now-(720-i)*300)*1000,open:'2345.012345',high:'2346.012345',
    low:'2344.012345',close:'2345.512345',volume:'100.012345',isOpen:i===720});
  const encode=value=>new TextEncoder().encode(JSON.stringify(value));
  const normal={symbol:'XAUUSD',interval:'5m',bars:Array.from({length:721},(_,i)=>bar(i)),note:'Ç'};
  const wire=encode(normal), split=wire.lastIndexOf(195)+1;
  assert(split>0&&wire.length<boundary);
  const reply=(...parts)=>new Response(new ReadableStream({start(c){for(const part of parts)c.enqueue(part);c.close();}}));
  const scan=signal=>fetchScanMarketCandles(market,'5',signal,{scanRetry});
  let calls=[];
  try{
    globalThis.fetch=async url=>{
      calls.push(new URL(url).hostname);
      return calls.length===1?new Response(null,{status:503}):reply(wire.slice(0,split),wire.slice(split));
    };
    const result=await scan();
    assert.equal(result.series.length,720);
    assert.equal(result.series.at(-1)[0],now-300);
    assert.deepEqual(calls,['biquote.io','api.biquote.io']);
    globalThis.fetch=async()=>reply(encode({...normal,symbol:'EURUSD'}));
    await assert.rejects(scan(),/identity mismatch/);
    for (const mode of ['length','stream']){
      let canceled=0;
      calls=[];
      globalThis.fetch=async url=>{
        calls.push(url);
        return new Response(new ReadableStream({
          start(c){
            if(mode==='stream'){
              c.enqueue(new Uint8Array(boundary).fill(32));
              c.enqueue(Uint8Array.of(32));
            }
          },
          cancel(){canceled++;}
        }),{headers:mode==='length'?{'Content-Length':String(boundary+1)}:{}});
      };
      const stop=new AbortController();
      const timer=setTimeout(()=>stop.abort(),150);
      try{await assert.rejects(scan(stop.signal),/Market response too large/);}
      finally{clearTimeout(timer);}
      assert.equal(canceled,1);
      assert.equal(calls.length,1);
    }
    const stop=new AbortController();
    let release,started;
    const entered=new Promise(resolve=>{started=resolve;});
    let pulls=0,canceled=0;
    globalThis.fetch=async()=>new Response(new ReadableStream({
      pull(c){
        if(++pulls===1){c.enqueue(wire.slice(0,split));return;}
        return new Promise(resolve=>{release=resolve;started();});
      },
      cancel(){canceled++;release?.();}
    }));
    const pending=scan(stop.signal);
    await entered;
    stop.abort();
    await assert.rejects(pending,{name:'AbortError'});
    assert.equal(canceled,1,'a canceled scan releases its body even before the next chunk');
  }finally{globalThis.fetch=original;}
  console.log(`Biquote ${scanRetry?'slow':'initial'} scan accepts full closed history and cancels the bounded response without changing retry routing.`);
}
