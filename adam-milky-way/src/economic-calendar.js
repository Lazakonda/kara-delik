const zone='Europe/Istanbul',limit=200;
const fromISO=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,9})?(?:Z|[+-]\d{2}:\d{2})$/.test(value)?Date.parse(value):NaN;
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
