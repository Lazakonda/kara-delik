import {fetchBars,parseMarketCandles} from './market.js?v=99896';
import {matchesMarketResponse,requestBiquoteJson} from './quote-integrity.js?v=99896';

const cadence={'5':'5m','60':'1h','240':'4h'};

export async function requestBiquoteScanJson(path,signal,init={},options={}){
  const isCandles=/^\/api\/[A-Z0-9]+\/ohlc\?/.test(path);
  return requestBiquoteJson(path,signal,async (url,requestOptions)=>{
    const response=await globalThis.fetch(url,{...requestOptions,...init});
    // Let the common client classify HTTP errors before consuming a body.
    if(!response.ok||!isCandles)return response;
    return {ok:true,status:response.status,json:()=>readScanCandlesJson(response,requestOptions.signal)};
  },options);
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
  const payload=await requestBiquoteScanJson(path,signal,{}, {scanRetry});
  if(!matchesMarketResponse(payload,{symbol,interval:intervalCode,kraken:false}))
    throw new Error('Market response identity mismatch');
  return parseMarketCandles(payload,interval,false);
}
