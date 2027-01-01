const reportsKey='adam-local-stat-reports-v1', maxReports=20, maxBytes=24000;
const whole=(n,max=500)=>Number.isSafeInteger(n)&&n>=0&&n<=max?n:null;
const token=(value,pattern)=>typeof value==='string'&&pattern.test(value)?value:null;
function normalizeReport(input){
  const {kind,symbol,source,interval,measure}=input??{};
  const asset=token(symbol,/^[A-Za-z0-9 /&.\-]{1,50}$/),feed=token(source,/^[A-Za-z0-9 .\-]{1,32}$/);
  const minutes=whole(Number(interval),525600);
  if(!['counts','streak'].includes(kind)||!asset||!feed||!minutes||!measure)return null;
  const {firstOpen,lastClose}=measure;
  if(!whole(firstOpen,253402300799)||!whole(lastClose,253402300799)||lastClose<=firstOpen)return null;
  const core={kind,symbol:asset,source:feed,interval:minutes,firstOpen,lastClose};
  if(kind==='counts'){
    const limit=whole(measure.limit,100),checked=whole(measure.checked,100),up=whole(measure.counts?.up,100),
      down=whole(measure.counts?.down,100),flat=whole(measure.counts?.flat,100);
    if(!limit||!checked||checked>limit||[up,down,flat].includes(null)||up+down+flat!==checked)return null;
    return {...core,limit,checked,up,down,flat};
  }
  const length=whole(input.length,10),valid=whole(measure.valid),green=whole(measure.green),
    resolved=whole(measure.resolved),unresolved=whole(measure.unresolved);
  if(!length||length<2||!valid||[resolved,green,unresolved].includes(null)||green>resolved||resolved+unresolved>valid)return null;
  return {...core,length,valid,green,resolved,unresolved};
}
export function checkedAdamStoredReport(raw){
  if(!raw||typeof raw!=='object')return null;
  const measure=raw.kind==='counts'?{...raw,counts:{up:raw.up,down:raw.down,flat:raw.flat}}:raw;
  const item=normalizeReport({...raw,measure});
  if(!item||!whole(raw.savedAt,253402300799)||raw.savedAt<item.lastClose)return null;
  return {...item,savedAt:raw.savedAt};
}
function identity(record){const {savedAt,...data}=record;return JSON.stringify(data);}
// Rows are normalized in a fixed key order. Bind UI actions to the saved
// timestamp too, without changing the on-disk schema or content deduplication.
const savedIdentity=row=>JSON.stringify(row);
export function createAdamLocalStatReports(storage,{now=()=>Math.floor(Date.now()/1000)}={}){
  function load(){
    try{
      if(!storage)return null;
      const raw=storage.getItem(reportsKey);
      if(raw===null)return [];
      if(typeof raw!=='string'||raw.length>maxBytes)return null;
      const rows=JSON.parse(raw);if(!Array.isArray(rows)||rows.length>maxReports)return null;
      const decoded=rows.map(checkedAdamStoredReport);
      return decoded.every(Boolean)&&new Set(decoded.map(identity)).size===decoded.length?decoded:null;
    }catch{return null;}
  }
  function write(rows){
    try{const text=JSON.stringify(rows);if(text.length>maxBytes)return false;storage.setItem(reportsKey,text);return true;}catch{return false;}
  }
  return {
    list(){
      const rows=load();
      if(!rows)return {kind:'unavailable',rows:[]};
      const current=now();
      // The device clock can move backwards; it cannot invalidate a local historical record.
      const clockMismatch=whole(current,253402300799)!==null&&rows.some(row=>row.savedAt>current);
      return {kind:'ready',rows:rows.map(row=>({...row,id:savedIdentity(row)})),...(clockMismatch?{clockMismatch:true}:{})};
    },
    save(input){
      const item=normalizeReport(input),rows=load(),stamp=now();
      if(!item||!whole(stamp,253402300799)||stamp<item.lastClose)return {kind:'invalid'};
      if(!rows)return {kind:'unavailable'};
      if(rows.some(row=>identity(row)===identity(item)))return {kind:'exists'};
      if(rows.length>=maxReports)return {kind:'full'};
      return {kind:write([{...item,savedAt:stamp},...rows])?'saved':'unavailable'};
    },
    remove(id){
      if(typeof id!=='string'||id.length>400)return {kind:'invalid'};
      const rows=load();if(!rows)return {kind:'unavailable'};
      const next=rows.filter(row=>savedIdentity(row)!==id);
      if(next.length===rows.length)return {kind:'missing'};
      return {kind:write(next)?'removed':'unavailable'};
    },
  };
}
