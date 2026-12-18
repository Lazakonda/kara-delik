import {economicRows} from './economic-calendar.js?v=99572';
import {calendarDayRange} from './calendar-istanbul-range.js?v=99572';

const base='https://biquote.io/api/calendar';
export async function fetchCalendarDay(day,{request=globalThis.fetch,signal,now=Date.now,limit=500}={}){
 const range=calendarDayRange(day);
 if(!range||!Number.isSafeInteger(limit)||limit<1||limit>500)throw new Error('Invalid calendar window');
 const query=new URLSearchParams({from:range.from,to:range.to,limit:String(limit)});
 const response=await request(base+'?'+query,{signal});
 if(!response?.ok)throw new Error('Calendar unavailable');
 const raw=await response.json();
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
