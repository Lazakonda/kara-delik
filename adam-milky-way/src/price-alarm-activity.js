// UI projection of the existing in-page alarm. It never arms, removes, or changes timing.
const identity=['symbol','source','interval','mode','direction','level'];
const finite=value=>Number.isFinite(value)&&value>0;
const time=value=>Number.isSafeInteger(value)&&value>0;
const valid=a=>a&&typeof a.symbol==='string'&&a.symbol.length>0&&a.symbol.length<=52&&
 ['Kraken','biquote'].includes(a.source)&&['5','60','240'].includes(String(a.interval))&&
 ['touch','close'].includes(a.mode)&&['up','down'].includes(a.direction)&&finite(a.level);
const same=(a,b,keys)=>a&&b&&keys.every(k=>String(a[k])===String(b[k]));
const copy=a=>Object.fromEntries(identity.map(k=>[k,a[k]]));
export function priceAlarmCard(current,chart,event,{visualOnly=false}={}){
 if(!valid(current)||!time(current.armedAt)||!['armed','fired'].includes(current.state))return null;
 const scopeMatches=same(current,chart,['symbol','source','interval']);
 let kind='paused',reason=scopeMatches?'feed':'other-chart',evidence=null;
 if(current.state==='armed'&&scopeMatches&&chart?.ready===true){kind='active';reason=null;}
 if(current.state==='fired'){
  if(!valid(event)||!same(event,current,identity)||!time(event.at)||event.at<=current.armedAt||
    event.at!==current.firedAt||!finite(event.price))return null;
  kind='fired';reason=null;evidence={at:event.at,price:event.price};
 }
 return {...copy(current),kind,reason,armedAt:current.armedAt,visualOnly:Boolean(visualOnly),evidence};
}
export function createTabAlarmEvents({limit=30}={}){
 const max=Number.isSafeInteger(limit)?Math.min(50,Math.max(1,limit)):30;let records=[];
 return {
  record(item){
   if(item?.kind!=='fired'||!valid(item)||!time(item.armedAt)||!time(item.evidence?.at)||
     item.evidence.at<=item.armedAt||!finite(item.evidence?.price))return false;
   if(records.some(row=>same(row,item,identity)&&row.armedAt===item.armedAt&&row.evidence.at===item.evidence.at))return false;
   records=[{...copy(item),kind:'fired',armedAt:item.armedAt,visualOnly:Boolean(item.visualOnly),evidence:{...item.evidence}},...records].slice(0,max);
   return true;
  },
  read(){return records.map(row=>({...row,evidence:{...row.evidence}}));}
 };
}
