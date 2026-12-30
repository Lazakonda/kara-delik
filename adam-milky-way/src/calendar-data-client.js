import {economicRows} from './economic-calendar.js?v=99959';
import {calendarDayRange} from './calendar-istanbul-range.js?v=99959';

const base='https://biquote.io/api/calendar';
// At most 500 event rows: reject oversized or broken UTF-8 responses before
// creating parsed objects, and cancel a stalled stream when changing days.
const maxCalendarBytes=512*1024;
async function readCalendarReply(response,signal){
 const advertised=response.headers.get('Content-Length');
 if(signal?.aborted||advertised!==null&&Number(advertised)>maxCalendarBytes){
  void response.body?.cancel().catch(()=>{});
  signal?.throwIfAborted();throw Error('Calendar response too large');
 }
 const reader=response.body?.getReader();
 if(!reader)throw Error('Calendar unavailable');
 const cancel=()=>{void reader.cancel().catch(()=>{});};
 const decoder=new TextDecoder('utf-8',{fatal:true});
 let bytes=0,text='',finished=false;
 signal?.addEventListener('abort',cancel,{once:true});
 try{
  while(true){
   signal?.throwIfAborted();
   const {done,value}=await reader.read();
   signal?.throwIfAborted();
   if(done){finished=true;break;}
   bytes+=value.byteLength;
   if(bytes>maxCalendarBytes)throw Error('Calendar response too large');
   text+=decoder.decode(value,{stream:true});
  }
  return JSON.parse(text+decoder.decode());
 }finally{
  signal?.removeEventListener('abort',cancel);
  if(!finished)cancel();
  reader.releaseLock();
 }
}
export async function fetchCalendarDay(day,{request=globalThis.fetch,signal,now=Date.now,limit=500}={}){
 const range=calendarDayRange(day);
 if(!range||!Number.isSafeInteger(limit)||limit<1||limit>500)throw new Error('Invalid calendar window');
 const query=new URLSearchParams({from:range.from,to:range.to,limit:String(limit)});
 const response=await request(base+'?'+query,{signal});
 if(!response?.ok)throw new Error('Calendar unavailable');
 const raw=await readCalendarReply(response,signal);
 signal?.throwIfAborted();
 const checked=economicRows(raw,{dayKey:day,now:now()});
 if(checked===null)throw new Error('Calendar format unsupported');
 return {rows:checked,capped:raw.length>=limit||checked.length>=200};
}
export function mountCalendarRequest({load,paint,now=Date.now,timeout=8000}){
 let pending=null,current=null;
 function cancel(){const old=pending;pending=null;old?.abort();clearTimeout(old?.timer);}
 async function show(day){
  if(!calendarDayRange(day))return;
  cancel();const controller=new AbortController();pending=controller;
  const previous=current?.day===day?current:null;
  paint({status:'loading',day,previous});
  // A provider or browser response can outlive the user-visible timeout.
  // This guard rejects late continuations even when the provider ignores AbortSignal.
  controller.timer=setTimeout(()=>{
   if(pending!==controller)return;
   cancel();paint({status:'failed',day,previous});
  },timeout);
  try{
   const data=await load(day,controller.signal);
   if(pending!==controller)return;
   if(!Array.isArray(data?.rows))throw new Error('Unrecognized rows');
   current={status:'ready',day,rows:data.rows,capped:Boolean(data.capped),observedAt:now()};
   cancel();paint(current);
  }catch{
   if(pending!==controller)return;
   cancel();paint({status:'failed',day,previous});
  }
 }
 return {show,cancel};
}
