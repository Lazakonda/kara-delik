const zone='Europe/Istanbul',limit=200;
// Date.parse normalizes impossible civil dates (e.g. February 30).
// Validate the provider's wall-clock components before applying its offset.
function fromISO(value){
 if(typeof value!=='string')return NaN;
 const match=value.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2})(\.\d{1,9})?(Z|[+-]\d{2}:\d{2})$/);
 if(!match)return NaN;
 const [,wall,fraction='',offset]=match;
 const stamp=Date.parse(wall+fraction+'Z');
 if(!Number.isFinite(stamp)||new Date(stamp).toISOString().slice(0,19)!==wall)return NaN;
 if(offset!=='Z'){
  const h=Number(offset.slice(1,3)),m=Number(offset.slice(4,6));
  if(h>14||m>59||h===14&&m!==0)return NaN;
 }
 return Date.parse(value);
}
const safeText=(value,max)=>typeof value==='string'&&!/[\p{Cc}\p{Cf}]/u.test(value)?value.trim().slice(0,max):'';
const reading=v=>typeof v==='number'&&Number.isFinite(v)?v:null;
const hour=new Intl.DateTimeFormat('tr-TR',{timeZone:zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
const day=new Intl.DateTimeFormat('en-CA',{timeZone:zone,year:'numeric',month:'2-digit',day:'2-digit'});
export const calendarLocalDay=ms=>Number.isFinite(ms)?day.format(ms):null;
export function economicRows(raw,{dayKey,now}={}){
 if(!Array.isArray(raw)||raw.length>500||!/^\d{4}-\d{2}-\d{2}$/.test(dayKey)||!Number.isFinite(now))return null;
 const rows=new Map(),conflicts=new Set();
 for(const item of raw){
  const at=fromISO(item?.time),id=safeText(item?.id,96),name=safeText(item?.name,140),country=safeText(item?.countryCode,2);
  if(!id||!name||!/^[A-Z]{2}$/.test(country)||calendarLocalDay(at)!==dayKey)continue;
  const exact=item.timeMode==='exact',actual=at<=now?reading(item.actual):null;
  const record={id,at,country,name,clock:exact?hour.format(at):null,
    actual,forecast:reading(item.forecast),previous:reading(item.previous),
    importance:['high','medium','low'].includes(item.importance)?item.importance:null,unit:safeText(item.unit,32),
    phase:at>now?'scheduled':actual===null?'awaiting':'released',precision:exact?'exact':'unspecified'};
  if(rows.has(id)&&JSON.stringify(rows.get(id))!==JSON.stringify(record))conflicts.add(id);
  else rows.set(id,record);
 }
 return [...rows.values()].filter(x=>!conflicts.has(x.id)).sort((a,b)=>a.at-b.at||a.id.localeCompare(b.id)).slice(0,limit);
}
