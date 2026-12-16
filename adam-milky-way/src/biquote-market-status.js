import {withinRequestBudget} from './request-budget.js?v=99188';
import { readSnapshotQuote, requestBiquoteJson } from './quote-integrity.js?v=99188';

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
  { preservePartialStatuses=false, request=(path,active)=>requestBiquoteJson(path,active,(url,init)=>
      globalThis.fetch(url,{...init,cache:'no-store'})), now=Date.now }={}){
  const codes=new Map();
  for(const name of scope){
    const tuple=instrumentFor(name),code=tuple?.[3]||tuple?.[0]?.replace('/','');
    if(tuple&&!tuple[1]&&/^[A-Z0-9]{3,20}$/.test(code??''))codes.set(name,code);
  }
  const groups=new Map(),unique=[...new Set(codes.values())];
  for(let i=0;i<unique.length;i+=24){
    const group={codes:unique.slice(i,i+24),promise:null,recheck:null,delivered:new Set()};
    for(const code of group.codes)groups.set(code,group);
  }
  // Keep recovery bounded even if the session endpoint is unhealthy across
  // several batches. A transport failure never means that a market is closed.
  let splitAvailable=true;
  const query=async(members,parent,budget)=>{
    const params=new URLSearchParams();
    for(const code of members)params.append('symbols',code);
    const payload=await withinRequestBudget(parent,budget,active=>request('/api/latest?'+params,active));
    const at=now();
    return new Map(members.map(code=>[code,readBiquoteMarketStatus(payload,code,at)]));
  };
  const readGroup=async members=>{
    try{
      // requestBiquoteJson gives its primary host 3.8s. Leave its alternate
      // host a useful window instead of cancelling it after about 0.2s.
      return {states:await query(members,[signal],6200)};
    }catch(error){
      signal?.throwIfAborted();
      if(error?.message==='HTTP 429')throw error;
      const transient=error instanceof TypeError||['TimeoutError','AbortError'].includes(error?.name)||
        /^HTTP 5\d\d$/.test(error?.message??'');
      if(!transient||members.length<2||!splitAvailable)return null;
      splitAvailable=false;
      const stop=new AbortController(),parent=[signal,stop.signal];
      const middle=Math.ceil(members.length/2);
      let limited=null;
      const recover=async part=>{
        try{return await query(part,parent,4500);}
        catch(failure){
          signal?.throwIfAborted();
          if(failure?.message==='HTTP 429'){
            if(!preservePartialStatuses)throw failure;
            if(!limited){limited=failure;stop.abort();}
          }
          return new Map();
        }
      };
      try{
        const [left,right]=await Promise.all([recover(members.slice(0,middle)),recover(members.slice(middle))]);
        return {states:new Map([...left,...right]),limited};
      }finally{stop.abort();}
    }
  };
  return async name=>{
    signal?.throwIfAborted();
    const code=codes.get(name),group=groups.get(code);
    if(!group)return null;
    group.promise??=readGroup(group.codes);
    const outcome=await group.promise;
    signal?.throwIfAborted();
    const previous=outcome?.states.get(code);
    const at=now();
    let visible=visibleBiquoteMarketStatus({marketStatus:previous},at);
    if(!visible&&outcome?.limited)throw outcome.limited;
    if(!visible&&(group.recheck||!group.delivered.has(code))&&previous?.kind==='closed'&&at-previous.checkedAt>=marketStatusMaxAgeMs){
      // A long scan can outlive a batch's closed status. Refresh the untouched
      // lanes once, together, instead of requesting each one's candles.
      group.recheck??=query(group.codes.filter(member=>!group.delivered.has(member)),[signal],6200).catch(error=>{
        signal?.throwIfAborted();
        if(error?.message==='HTTP 429')throw error;
        return null;
      });
      const fresh=await group.recheck;
      signal?.throwIfAborted();
      visible=visibleBiquoteMarketStatus({marketStatus:fresh?.get(code)},now());
    }
    group.delivered.add(code);
    return visible;
  };
}
