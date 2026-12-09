import { readSnapshotQuote, requestBiquoteJson } from './quote-integrity.js?v=65';

export async function loadBiquoteMarketStatus({symbol}, signal, request=requestBiquoteJson, now=Date.now) {
  const code=symbol?.[3]||symbol?.[0]?.replace('/','');
  if(symbol?.[1]||!code||!/^[A-Z0-9]{3,20}$/.test(code))return null;
  const payload=await request('/api/latest?'+new URLSearchParams({symbols:code}),signal);
  const entry=payload?.[code], at=now();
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
