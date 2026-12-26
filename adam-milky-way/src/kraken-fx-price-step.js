import {withinRequestBudget} from './request-budget.js?v=99188';

const pairs=new Map([
  ['BTC/USD',['XBTUSD','XXBTZUSD','XBT/USD']],
  ['ETH/USD',['ETHUSD','XETHZUSD','ETH/USD']],
  ['SOL/USD',['SOLUSD','SOLUSD','SOL/USD']],
]);
const maxBytes=16*1024;
const budget=4500;

function pairFor(symbol){
  const pair=Array.isArray(symbol)&&pairs.get(symbol[0]);
  return pair&&symbol[1]===pair[0]?pair:null;
}

export function readKrakenFxPriceStep(payload,symbol){
  const pair=pairFor(symbol);
  if(!pair||!Array.isArray(payload?.error)||payload.error.length||
    !payload.result||Array.isArray(payload.result)||typeof payload.result!=='object')return null;
  const [code,key,wsname]=pair, keys=Object.keys(payload.result);
  if(keys.length!==1||keys[0]!==key)return null;
  const record=payload.result[key];
  if(record?.altname!==code||record.wsname!==wsname||typeof record.tick_size!=='string'||
    !/^\d{1,6}(?:\.\d{1,8})?$/.test(record.tick_size))return null;
  const decimals=(record.tick_size.split('.')[1]??'').replace(/0+$/,'').length;
  const increment=Number(record.tick_size);
  if(!(increment>0)||!Number.isInteger(record.pair_decimals)||record.pair_decimals<decimals||record.pair_decimals>8)return null;
  return Object.freeze({increment,decimals,source:'Kraken',symbol:symbol[0]});
}

async function readBoundedJson(response,signal){
  const reader=response?.body?.getReader?.();
  if(!reader)return null;
  let finished=false;
  try{
    if(!response.ok||Number(response.headers.get('content-length'))>maxBytes)return null;
    const decode=new TextDecoder('utf-8',{fatal:true});
    let bytes=0,value='';
    for(;;){
      signal.throwIfAborted();
      const next=await reader.read();
      if(next.done){finished=true;break;}
      bytes+=next.value.byteLength;
      if(bytes>maxBytes)return null;
      value+=decode.decode(next.value,{stream:true});
    }
    return JSON.parse(value+decode.decode());
  }finally{
    if(!finished)void reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

export function createKrakenFxPriceSteps({request=globalThis.fetch,now=Date.now}={}){
  const records=new Map();
  return {
    read(symbol){
      if(!pairFor(symbol))return null;
      const entry=records.get(symbol[0]);
      return entry&&entry.until>now()?entry.value:null;
    },
    warm(symbol){
      const pair=pairFor(symbol);
      if(!pair||typeof request!=='function')return Promise.resolve(null);
      const name=symbol[0], existing=records.get(name);
      if(existing?.job)return existing.job;
      if(existing&&existing.until>now())return Promise.resolve(existing.value);
      const entry={value:null,until:0,job:null};
      records.set(name,entry);
      entry.job=withinRequestBudget([],budget,async signal=>{
        const response=await request('https://api.kraken.com/0/public/AssetPairs?'+new URLSearchParams({pair:pair[0]}),
          {signal,cache:'no-store',credentials:'omit',redirect:'error'});
        signal.throwIfAborted();
        if(response?.redirected)return null;
        return readKrakenFxPriceStep(await readBoundedJson(response,signal),[name,pair[0]]);
      }).catch(()=>null).then(value=>{
        entry.value=value;entry.until=now()+(value?3600000:300000);entry.job=null;
        return value;
      });
      return entry.job;
    },
  };
}

// Only source-grid values get exact tick arithmetic. Unaligned historical
// prices remain unchanged instead of being silently rounded onto today's grid.
export function withinFxTipTolerance(left,right,tolerance,step){
  const increment=step?.increment;
  if(!Number.isFinite(increment)||!(increment>0))return Math.abs(left-right)<=tolerance;
  const tick=value=>{
    const units=value/increment,closest=Math.round(units);
    const noise=Math.min(1e-5,Math.max(1,Math.abs(units))*Number.EPSILON*8);
    return Number.isSafeInteger(closest)&&Math.abs(units-closest)<=noise?closest:null;
  };
  const a=tick(left),b=tick(right);
  if(a===null||b===null)return Math.abs(left-right)<=tolerance;
  const limit=tolerance/increment;
  return Math.abs(a-b)<=limit+Math.max(1,Math.abs(limit))*Number.EPSILON*8;
}

export function fxVerifiedPriceText(value,step,locale,fallback){
  if(!Number.isFinite(value)||!Number.isInteger(step?.decimals)||step.decimals<0||step.decimals>8)return fallback(value);
  return value.toLocaleString(locale,{minimumFractionDigits:step.decimals,maximumFractionDigits:step.decimals+2});
}
