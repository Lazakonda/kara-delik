import {validBar} from './market.js?v=86';
const horizon=12000;
const scopes=new Set(['Kraken','biquote']);
const intervals=new Set(['5','60','240']);
const keyOf=(symbol,source,interval)=>typeof symbol==='string'&&symbol.length>0&&symbol.length<=64&&
  !/[\u0000-\u001f\u007f]/.test(symbol)&&scopes.has(source)&&intervals.has(String(interval))?
    JSON.stringify([source,symbol,String(interval)]):null;
export function mergePositionHistory(previous,series,interval,now=Date.now()/1000){
  const minutes=Number(interval), cap=minutes*60;
  if(!intervals.has(String(interval)))return [];
  const keyed=new Map();
  for(const row of [...(Array.isArray(previous)?previous.slice(-horizon):[]),...(Array.isArray(series)?series.slice(-horizon):[])]){
    if(validBar(row)&&Number.isSafeInteger(row[0])&&row[0]+cap<=now)keyed.set(row[0],row.slice(0,5));
  }
  return [...keyed.values()].sort((a,b)=>a[0]-b[0]).slice(-horizon);
}
function db(){
  return new Promise((resolve,reject)=>{
    const request=indexedDB.open('adam-closed-position-history-v1',1);
    if(!request)throw Error('storage');
    let abandoned=false;const timeout=setTimeout(()=>{abandoned=true;reject(Error('storage-timeout'));},1500);
    request.onupgradeneeded=()=>request.result.createObjectStore('candles');
    request.onerror=()=>{clearTimeout(timeout);reject(request.error);};
    request.onsuccess=()=>{
      clearTimeout(timeout);
      if(abandoned)request.result.close();else resolve(request.result);
    };
  });
}
async function useStore(mode,fn){
  const handle=await db();
  try{return await new Promise((resolve,reject)=>{
    const tx=handle.transaction('candles',mode), store=tx.objectStore('candles');
    let output;
    tx.oncomplete=()=>resolve(output);
    tx.onerror=tx.onabort=()=>reject(tx.error??Error('storage'));
    fn(store,value=>{output=value;});
  });}finally{handle.close();}
}
export async function rememberPositionHistory(symbol,source,interval,series){
  const key=keyOf(symbol,source,interval);
  if(!key||!Array.isArray(series)||!series.length)return false;
  try{
    await useStore('readwrite',(store)=>{
      const req=store.get(key);
      req.onsuccess=()=>store.put(mergePositionHistory(req.result,series,interval),key);
    });
    return true;
  }catch{return false;}
}
export async function positionHistoryFor(symbol,source,interval,visible){
  const key=keyOf(symbol,source,interval);
  if(!key)return [];
  try{
    const stored=await useStore('readonly',(store,save)=>{
      const req=store.get(key);
      req.onsuccess=()=>save(req.result);
    });
    return mergePositionHistory(stored,visible,interval);
  }catch{return mergePositionHistory([],visible,interval);}
}
