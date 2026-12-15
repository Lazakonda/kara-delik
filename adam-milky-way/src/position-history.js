import {validBar} from './market.js?v=99341';
const horizon=12000;
const scopes=new Set(['Kraken','biquote']);
const intervals=new Set(['5','60','240']);
const keyOf=(symbol,source,interval)=>typeof symbol==='string'&&symbol.length>0&&symbol.length<=64&&
  !/[\u0000-\u001f\u007f]/.test(symbol)&&scopes.has(source)&&intervals.has(String(interval))?
    JSON.stringify([source,symbol,String(interval)]):null;
const cleanRows=(rows,span,now)=>Array.isArray(rows)?rows.slice(-horizon).filter(row=>
  validBar(row)&&Number.isSafeInteger(row[0])&&row[0]+span<=now):[];
const latest=rows=>rows.reduce((head,row)=>Math.max(head,row[0]),0);
function mergeSnapshot(previous,series,interval,now,requestStartedAt=null){
  if(!intervals.has(String(interval)))return {rows:[],versions:[]};
  const span=Number(interval)*60;
  const before=cleanRows(previous?.rows??previous,span,now);
  const incoming=cleanRows(series,span,now);
  const priorHead=latest(before),incomingHead=latest(incoming);
  const versions=new Map(Array.isArray(previous?.versions)?previous.versions:[]);
  const keyed=new Map(before.map(row=>[row[0],row]));
  const incomingVersion=[incomingHead,Number.isSafeInteger(requestStartedAt)?requestStartedAt:0];
  for(const row of incoming){
    const t=row[0];
    const version=versions.get(t)??[priorHead,0];
    // The latest closed candle is the feed snapshot watermark. A request
    // started earlier cannot undo a correction at that same watermark.
    const newer=incomingHead>version[0]||
      (incomingHead===version[0]&&incomingVersion[1]>version[1]);
    if(!keyed.has(t)||newer){
      keyed.set(t,row);
      versions.set(t,incomingVersion);
    }else if(!versions.has(t)){
      versions.set(t,version);
    }
  }
  // Preserve provenance when migrating raw legacy rows, even if untouched.
  const rows=[...keyed.values()].sort((a,b)=>a[0]-b[0]).slice(-horizon).map(row=>row.slice(0,5));
  return {rows,versions:rows.map(row=>[row[0],versions.get(row[0])??[priorHead,0]])};
}
export function mergePositionHistory(previous,series,interval,now=Date.now()/1000){
  return mergeSnapshot(previous,series,interval,now).rows;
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
const revisionKey=key=>'ordered:'+key;
function readSnapshot(store,key,accept){
  const r=store.get(revisionKey(key));
  r.onsuccess=()=>{
    if(r.result){accept(r.result);return;}
    const legacy=store.get(key);
    legacy.onsuccess=()=>accept(legacy.result);
  };
}
export async function rememberPositionHistory(symbol,source,interval,series,{requestStartedAt=Date.now()}={}){
  const key=keyOf(symbol,source,interval);
  if(!key||!Array.isArray(series)||!series.length)return false;
  try{
    await useStore('readwrite',store=>readSnapshot(store,key,previous=>{
      store.put(mergeSnapshot(previous,series,interval,Date.now()/1000,requestStartedAt),revisionKey(key));
    }));
    return true;
  }catch{return false;}
}
export async function positionHistoryFor(symbol,source,interval,visible){
  const key=keyOf(symbol,source,interval);
  if(!key)return [];
  try{
    const stored=await useStore('readonly',(store,save)=>readSnapshot(store,key,save));
    // An unversioned chart slice can supply missing candles but cannot
    // replace recorded evidence for the same timestamp.
    const now=Date.now()/1000,span=Number(interval)*60;
    const cached=cleanRows(stored?.rows??stored,span,now);
    const known=new Set(cached.map(row=>row[0]));
    return [...cached,...cleanRows(visible,span,now).filter(row=>!known.has(row[0]))]
      .sort((a,b)=>a[0]-b[0]).slice(-horizon).map(row=>row.slice(0,5));
  }catch{return mergePositionHistory([],visible,interval);}
}
