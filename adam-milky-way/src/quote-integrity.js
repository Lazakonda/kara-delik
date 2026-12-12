import {withinRequestBudget} from './request-budget.js?v=99188';
const currencies = /^[A-Z]{3}$/;
const metals = new Set(['XAU','XAG','XPT','XPD']);
const crypto = new Set(['BTC','ETH','SOL']);
const krakenResponse = {
  XBTUSD: ['XXBTZUSD','XBTUSD','BTCUSD'],
  ETHUSD: ['XETHZUSD','ETHUSD'],
  SOLUSD: ['SOLUSD'],
};

export function matchesMarketResponse(data,{symbol,interval,kraken}){
  if(!kraken) return data?.symbol === symbol && data?.interval === interval;
  const keys=Object.keys(data?.result ?? {}).filter(k=>Array.isArray(data.result[k]));
  return keys.length===1 && (krakenResponse[kraken]??[kraken]).includes(keys[0]);
}

export function quoteBasis(name,source,phrase=(en)=>en){
  if(source==='CSV')return '';
  const [base,quote]=name.split('/');
  if(name==='COPPERUSDT') return phrase('Aggregate copper · separate from XCUUSD OTC','Birleşik bakır serisi · XCUUSD OTC’den ayrı');
  if(name==='XCU/USD') return phrase('XCUUSD OTC · provider scale, unit unconfirmed','XCUUSD OTC · sağlayıcı ölçeği, birim teyitsiz');
  if(metals.has(base)&&currencies.test(quote)) return quote+'/'+phrase('troy oz','troy ons');
  if(name==='WTI'||name==='Brent')return 'USD/'+phrase('barrel','varil');
  if(name.endsWith(' CFD'))return phrase('CFD · index points','CFD · endeks puanı');
  if(currencies.test(base)&&currencies.test(quote))return quote+'/'+base;
  if(['AAPL','NVDA','MSFT'].includes(name))return 'USD/'+phrase('share','hisse');
  return '';
}

export function formatMarketPrice(value,name,scale,locale){
  if(!Number.isFinite(value))return '—';
  const [base,quote]=name.split('/');
  let digits=4;
  if(crypto.has(base))digits=Math.abs(scale)<10?6:2;
  else if(metals.has(base)||name.endsWith(' CFD')||name==='WTI'||name==='Brent')digits=3;
  else if(name==='XCU/USD'||name==='COPPERUSDT')digits=4;
  else if(currencies.test(base)&&currencies.test(quote))digits=quote==='JPY'?3:6;
  return value.toLocaleString(locale,{maximumFractionDigits:digits});
}

export function readSnapshotQuote(item,code,now=Date.now()){
  if(item?.symbol!==code || !Number.isFinite(item.mid)||item.mid<=0) return null;
  if(![item.bid,item.ask].every(Number.isFinite) || item.bid<=0 || item.bid>item.ask ||
      Math.abs(item.mid-(item.bid+item.ask)/2) > Math.max(0.00001,Math.abs(item.mid)*1e-8)) return null;
  const timestamp=Date.parse(item.lastQuoteAt||item.timestamp);
  if(!Number.isFinite(timestamp)||timestamp<=0||timestamp>now+60000)return null;
  const closed=item.marketState==='closed';
  return {mid:item.mid,timestamp,closed,stale:!closed&&(item.stale===true||now-timestamp>300000),
    change:!closed&&Number.isFinite(item.dayDiffPercent)?item.dayDiffPercent:null};
}

export function compareFeedRevision(before,incoming){
  const previous=before.at(-1)?.[0], newest=incoming.at(-1)?.[0];
  if(!Number.isFinite(newest))return 'older';
  if(!Number.isFinite(previous)||newest>previous)return 'new';
  if(newest<previous)return 'older';
  const known = new Map(before.map(bar=>[bar[0],bar]));
  return incoming.some(bar=>{
    const earlier=known.get(bar[0]);
    return !earlier || bar.some((value,index)=>value!==earlier[index]);
  }) ? 'revised' : 'unchanged';
}

export function mergeFeedCandles(before,incoming){
  const known=new Map(before.map(bar=>[bar[0],bar]));
  for(const bar of incoming)known.set(bar[0],bar);
  return [...known.values()].sort((a,b)=>a[0]-b[0]).slice(-720);
}

// Both addresses are the same public provider, not fallback instruments.
const biquoteHosts=['https://biquote.io','https://api.biquote.io'];
export async function requestBiquoteJson(path, signal, request=globalThis.fetch) {
  if(!/^\/api\/(?:latest\?|[A-Z0-9]+\/ohlc\?)/.test(path)) throw new Error('Unsupported public price route');
  for(const [index,host] of biquoteHosts.entries()){
    signal?.throwIfAborted();
    let phase='transport';
    try {
      return await withinRequestBudget([signal], index===0?3800:5000, async active=>{
        const response=await request(host+path,{signal:active});
        phase='response';
        if(!response.ok){
          if(response.status>=500)phase='server';
          throw new Error('HTTP '+response.status);
        }
        return response.json();
      });
    } catch(error) {
      signal?.throwIfAborted();
      if(index===0&&(phase!=='response'||error?.name==='TimeoutError'))continue;
      throw error;
    }
  }
  throw new Error('Provider unavailable');
}

export function retryDelay(failures){
  return Math.min(240000,60000*2**Math.min(2,Math.max(0,failures-1)));
}
