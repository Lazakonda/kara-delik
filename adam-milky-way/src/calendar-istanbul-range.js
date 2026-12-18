import {calendarLocalDay} from './economic-calendar.js?v=99572';
const one=86400000;
const isoDay=/^\d{4}-\d{2}-\d{2}$/;
const stamp=key=>{
 if(typeof key!=='string'||!isoDay.test(key))return NaN;
 const at=Date.parse(key+'T00:00:00Z');
 return Number.isFinite(at)&&new Date(at).toISOString().slice(0,10)===key?at:NaN;
};
export function shiftCalendarDate(key,days){
 const at=stamp(key);
 if(!Number.isFinite(at)||!Number.isSafeInteger(days)||Math.abs(days)>366)return null;
 const next=new Date(at+days*one).toISOString().slice(0,10);
 return isoDay.test(next)?next:null;
}
export function startIstanbulDate(key){
 const at=stamp(key);if(!Number.isFinite(at))return null;
 let lo=at-one,hi=at+one;
 // Civil days are monotone in this IANA zone; do not hard-code UTC+3 for historic civil days.
 while(hi-lo>1){
  const mid=lo+Math.floor((hi-lo)/2);
  if(calendarLocalDay(mid)<key)lo=mid;else hi=mid;
 }
 return calendarLocalDay(hi)===key?hi:null;
}
export function calendarDayRange(key){
 const next=shiftCalendarDate(key,1),start=startIstanbulDate(key),end=startIstanbulDate(next);
 if(start===null||end===null||end<=start)return null;
 return {day:key,from:new Date(start).toISOString(),to:new Date(end).toISOString(),start,end};
}
