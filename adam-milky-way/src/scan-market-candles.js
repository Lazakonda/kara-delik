import {fetchBars,parseMarketCandles} from './market.js?v=99341';
import {matchesMarketResponse,requestBiquoteJson} from './quote-integrity.js?v=99188';
import {withinRequestBudget} from './request-budget.js?v=99188';

const stages=[['https://biquote.io',6000],['https://api.biquote.io',5000]];
const cadence={'5':'5m','60':'1h','240':'4h'};

// Read only a header the browser already exposes. Seconds are relative to
// receipt; an HTTP date is absolute (RFC 9110, section 10.2.3).
function responseRetryAfterAt(response,now=Date.now()){
  if(response.status!==429)return 0;
  const value=response.headers?.get?.('Retry-After')?.trim();
  if(!value)return 0;
  if(/^\d+$/.test(value))return Math.min(Number.MAX_SAFE_INTEGER,now+Number(value)*1000);
  if(!/^(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun)[A-Za-z]*[, ]/.test(value))return 0;
  const at=Date.parse(value);
  return Number.isFinite(at)&&at>now?at:0;
}

export async function requestBiquoteScanJson(path,signal,init={}){
  const isCandles=/^\/api\/[A-Z0-9]+\/ohlc\?/.test(path);
  let retryAfterAt=0;
  try{
    return await requestBiquoteJson(path,signal,async (url,options)=>{
      const response=await globalThis.fetch(url,{...options,...init});
      retryAfterAt=responseRetryAfterAt(response);
      // Let the request budget classify HTTP errors before consuming a body.
      if(!response.ok||!isCandles)return response;
      return {ok:true,status:response.status,json:()=>readScanCandlesJson(response,options.signal)};
    });
  }catch(error){
    if(retryAfterAt&&error?.message==='HTTP 429')error.retryAfterAt=retryAfterAt;
    throw error;
  }
}

// Both candle scan paths request at most 720 OHLC records. Bound both the advertised
// size and the decoded stream: the header may be omitted or compressed.
const maxScanCandleBytes=512*1024;
async function readScanCandlesJson(response,signal){
  if(signal.aborted || Number(response.headers.get('Content-Length'))>maxScanCandleBytes){
    void response.body?.cancel().catch(()=>{});
    signal.throwIfAborted();
    throw Error('Market response too large');
  }
  const reader=response.body?.getReader();
  if(!reader)throw Error('Market response unavailable');
  const cancel=()=>{void reader.cancel().catch(()=>{});};
  const decoder=new TextDecoder('utf-8',{fatal:true});
  let size=0,text='',finished=false;
  signal.addEventListener('abort',cancel,{once:true});
  try{
    while(true){
      signal.throwIfAborted();
      const {done,value}=await reader.read();
      signal.throwIfAborted();
      if(done){finished=true;break;}
      size+=value.byteLength;
      if(size>maxScanCandleBytes)throw Error('Market response too large');
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  }finally{
    signal.removeEventListener('abort',cancel);
    if(!finished)cancel();
    reader.releaseLock();
  }
}

// Let a single transport retry wait for slow OHLC from the same public
// hosts. Ordinary chart data and Kraken remain unchanged.
export async function fetchScanMarketCandles(instrument, interval, signal,{scanRetry=false}={}){
  const [name,kraken,,marketSymbol]=instrument;
  const symbol=marketSymbol||name.replace('/','');
  if(kraken||!Object.hasOwn(cadence,interval)||!(/^[A-Z0-9]+$/).test(symbol))
    return fetchBars(instrument,interval,signal);
  const intervalCode=cadence[interval];
  const path='/api/'+encodeURIComponent(symbol)+'/ohlc?'+new URLSearchParams({interval:intervalCode,limit:'720'});
  if(!scanRetry){
    const payload=await requestBiquoteScanJson(path,signal);
    if(!matchesMarketResponse(payload,{symbol,interval:intervalCode,kraken:false}))
      throw new Error('Market response identity mismatch');
    return parseMarketCandles(payload,interval,false);
  }
  for(const [i,[host,ms]] of stages.entries()){
    signal?.throwIfAborted();
    let phase='transport', payload;
    try{
      payload=await withinRequestBudget([signal],ms,async active=>{
        const response=await fetch(host+path,{signal:active});
        phase=response.status>=500?'server':'response';
        if(!response.ok){
          const error=new Error('HTTP '+response.status), retryAfterAt=responseRetryAfterAt(response);
          if(retryAfterAt)error.retryAfterAt=retryAfterAt;
          throw error;
        }
        return readScanCandlesJson(response,active);
      });
    }catch(error){
      signal?.throwIfAborted();
      if(i===0&&(phase!=='response'||error?.name==='TimeoutError'))continue;
      throw error;
    }
    if(!matchesMarketResponse(payload,{symbol,interval:intervalCode,kraken:false}))
      throw new Error('Market response identity mismatch');
    return parseMarketCandles(payload,interval,false);
  }
  throw new Error('Provider unavailable');
}
