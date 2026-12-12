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

export const marketStatusMaxAgeMs=120000;

export function visibleBiquoteMarketStatus(state,now=Date.now()){
  const market=state?.marketStatus;
  if(!market||!Number.isFinite(market.checkedAt)||market.checkedAt>now||now-market.checkedAt>=marketStatusMaxAgeMs)return null;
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
  // Keep recovery bounded even if the session endpoint is unhealthy across
  // several batches. A transport failure never means that a market is closed.
  let splitAvailable=true;
  const query=async(members,parent,budget)=>{
    const params=new URLSearchParams();
    for(const code of members)params.append('symbols',code);
    const timeout=AbortSignal.timeout(budget);
    const active=parent?AbortSignal.any([parent,timeout]):timeout;
    const payload=await request('/api/latest?'+params,active);
    active.throwIfAborted();
    const at=now();
    return new Map(members.map(code=>[code,readBiquoteMarketStatus(payload,code,at)]));
  };
  const readGroup=async members=>{
    try{
      // requestBiquoteJson gives its primary host 3.8s. Leave its alternate
      // host a useful window instead of cancelling it after about 0.2s.
      return await query(members,signal,6200);
    }catch(error){
      signal?.throwIfAborted();
      if(error?.message==='HTTP 429')throw error;
      const transient=error instanceof TypeError||['TimeoutError','AbortError'].includes(error?.name)||
        /^HTTP 5\d\d$/.test(error?.message??'');
      if(!transient||members.length<2||!splitAvailable)return null;
      splitAvailable=false;
      const stop=new AbortController(),parent=signal?AbortSignal.any([signal,stop.signal]):stop.signal;
      const middle=Math.ceil(members.length/2);
      const recover=async part=>{
        try{return await query(part,parent,4500);}
        catch(failure){
          signal?.throwIfAborted();
          if(failure?.message==='HTTP 429')throw failure;
          return new Map();
        }
      };
      try{
        const [left,right]=await Promise.all([recover(members.slice(0,middle)),recover(members.slice(middle))]);
        return new Map([...left,...right]);
      }finally{stop.abort();}
    }
  };
  return async name=>{
    signal?.throwIfAborted();
    const code=codes.get(name),group=groups.get(code);
    if(!group)return null;
    group.promise??=readGroup(group.codes);
    const states=await group.promise;
    signal?.throwIfAborted();
    return visibleBiquoteMarketStatus({marketStatus:states?.get(code)},now());
  };
}
