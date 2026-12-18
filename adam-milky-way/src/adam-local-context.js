import {checkedMemoryCorrection} from './checked-memory-correction.js?v=99491';
// On-device context only. Never stores chat text, market prices, or account identifiers.
const enabledKey='adam-local-context-enabled-v1',contextKey='adam-local-context-v1';
const maxRows=24,ttl=7*86400000,validStudy=new Set(['fvg','breaks']);
const safeScope=(scope={})=>{
 if(!scope||typeof scope!=="object"||Array.isArray(scope))return null;
 const {symbol,interval,source}=scope;
 if(typeof symbol!=='string'||!/^[-A-Za-z0-9 /&.]{1,50}$/.test(symbol))return null;
 if(!/^[1-9]\d{0,4}$/.test(String(interval)))return null;
 if(typeof source!=='string'||!/^[-A-Za-z0-9 .]{1,32}$/.test(source)||/^(?:CSV|MT5|archive)$/i.test(source))return null;
 return JSON.stringify([symbol,String(interval),source]);
};
export function createAdamLocalContext(storage,{now=Date.now}={}){
 const read=key=>{try{return storage?.getItem(key)??null;}catch{return null;}};
 const set=(key,val)=>{try{if(!storage)return false;storage.setItem(key,val);return true;}catch{return false;}};
 const remove=key=>{try{if(!storage)return false;storage.removeItem(key);return true;}catch{return false;}};
 const enabled=()=>read(enabledKey)==='1';
 const rows=()=>{
  try{
   const raw=read(contextKey);if(!raw||raw.length>12000)return [];
   const time=now();const parsed=JSON.parse(raw);if(!Array.isArray(parsed))return [];
   return parsed.slice(0,maxRows).filter(row=>{
    if(typeof row?.key!=='string'||!validStudy.has(row.study)||!Number.isFinite(row.time)||row.time>time||time-row.time>ttl)return false;
    try{const [symbol,interval,source]=JSON.parse(row.key);return safeScope({symbol,interval,source})===row.key;}catch{return false;}
   });
  }catch{return [];}
 };
 return {
  enabled,
  setEnabled(value){if(value===true)return set(enabledKey,'1');const a=remove(enabledKey),b=remove(contextKey);return a&&b;},
  clear:()=>remove(contextKey),
  get(scope){if(!enabled())return null;const key=safeScope(scope);return key?rows().find(r=>r.key===key)?.study??null:null;},
  remember(scope,study){
   const key=safeScope(scope);if(!enabled()||!key||!validStudy.has(study))return false;
   return set(contextKey,JSON.stringify([{key,study,time:now()},...rows().filter(r=>r.key!==key)].slice(0,maxRows)));
  },
  entries(){return enabled()?rows().map(r=>({scope:JSON.parse(r.key),study:r.study,time:r.time})):[];},
  correct(scope,expected,study){
   const key=safeScope(scope);
   if(!enabled()||!key)return {kind:'unavailable'};
   const updated=checkedMemoryCorrection({rows:rows(),key,expected,study,validStudy});
   if(!updated)return {kind:'changed'};
   return {kind:set(contextKey,JSON.stringify(updated))?'saved':'unavailable'};
  },
  forget(scope){const key=safeScope(scope);if(!enabled()||!key)return false;return set(contextKey,JSON.stringify(rows().filter(r=>r.key!==key)));},
 };
}
