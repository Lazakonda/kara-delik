import { readSnapshotQuote, requestBiquoteJson } from './quote-integrity.js?v=65';

export async function loadBiquoteMarketStatus({symbol}, signal, request=requestBiquoteJson, now=Date.now) {
  const code=symbol?.[3]||symbol?.[0]?.replace('/','');
  if(symbol?.[1]||!code||!/^[A-Z0-9]{3,20}$/.test(code))return null;
  const payload=await request('/api/latest?'+new URLSearchParams({symbols:code}),signal);
  return readBiquoteMarketStatus(payload,code,now());
}

function readBiquoteMarketStatus(payload,code,at){
  const entry=payload?.[code];
  const quote=readSnapshotQuote(entry,code,at);
  // No times or empty candle arrays can distinguish a shutdown from an outage.
  if(!quote || !['open','closed'].includes(entry.marketState))return null;
  if(entry.marketState==='open'&&quote.stale)return null;
  return {kind:entry.marketState, checkedAt:at, quoteAt:quote.timestamp};
}

export function visibleBiquoteMarketStatus(state,now=Date.now()){
  const market=state?.marketStatus;
  if(!market||!Number.isFinite(market.checkedAt)||market.checkedAt>now||now-market.checkedAt>120000)return null;
  return market;
}

// Scan-only lookup. Read each batch on demand, so the first result does not
// decide the session for every market for the duration of a long scan.
export function createBiquoteScanStatus(scope, instrumentFor, signal,
  { request=(path,active)=>requestBiquoteJson(path,active,(url,init)=>
      globalThis.fetch(url,{...init,cache:'no-store'})), now=Date.now }={}){
  const codes=new Map();
  for(const name of scope){
    const tuple=instrumentFor(name),code=tuple?.[3]||tuple?.[0]?.replace('/','');
    if(tuple&&!tuple[1]&&/^[A-Z0-9]{3,20}$/.test(code??''))codes.set(name,code);
  }
  const groups=new Map(),unique=[...new Set(codes.values())];
  for(let i=0;i<unique.length;i+=24){
    const group={codes:unique.slice(i,i+24),promise:null};
    for(const code of group.codes)groups.set(code,group);
  }
  return async name=>{
    signal?.throwIfAborted();
    const code=codes.get(name),group=groups.get(code);
    if(!group)return null;
    if(!group.promise){
      const params=new URLSearchParams();
      for(const member of group.codes)params.append('symbols',member);
      const timeout=AbortSignal.timeout(4000);
      const active=signal?AbortSignal.any([signal,timeout]):timeout;
      group.promise=(async()=>{
        try{
          const payload=await request('/api/latest?'+params,active);
          active.throwIfAborted();
          return {payload,at:now()};
        }catch(error){
          signal?.throwIfAborted();
          // A provider limit is not a network fallback and must pause its scan.
          if(error?.message==='HTTP 429')throw error;
          return null;
        }
      })();
    }
    const snapshot=await group.promise;
    if(!snapshot)return null;
    return visibleBiquoteMarketStatus({marketStatus:readBiquoteMarketStatus(snapshot.payload,code,snapshot.at)},now());
  };
}
