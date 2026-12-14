import {fetchBars,parseMarketCandles} from './market.js?v=99188';
import {matchesMarketResponse} from './quote-integrity.js?v=99188';
import {withinRequestBudget} from './request-budget.js?v=99188';

const stages=[['https://biquote.io',6000],['https://api.biquote.io',5000]];
const cadence={'5':'5m','60':'1h','240':'4h'};

// Let a single transport retry wait for slow OHLC from the same public
// hosts. The first read, ordinary quotes and Kraken remain unchanged.
export async function fetchScanMarketCandles(instrument, interval, signal,{scanRetry=false}={}){
  const [name,kraken,,marketSymbol]=instrument;
  const symbol=marketSymbol||name.replace('/','');
  if(!scanRetry||kraken||!Object.hasOwn(cadence,interval)||!(/^[A-Z0-9]+$/).test(symbol))
    return fetchBars(instrument,interval,signal);
  const intervalCode=cadence[interval];
  const path='/api/'+encodeURIComponent(symbol)+'/ohlc?'+new URLSearchParams({interval:intervalCode,limit:'720'});
  for(const [i,[host,ms]] of stages.entries()){
    signal?.throwIfAborted();
    let phase='transport', payload;
    try{
      payload=await withinRequestBudget([signal],ms,async active=>{
        const response=await fetch(host+path,{signal:active});
        phase=response.status>=500?'server':'response';
        if(!response.ok)throw new Error('HTTP '+response.status);
        return response.json();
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
