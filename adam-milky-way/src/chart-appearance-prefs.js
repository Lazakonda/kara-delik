// Only implemented, presentation-only knobs are accepted. No data retrieval,
 // indicator math, candle archive or alert evaluation uses this state.
const defaults=Object.freeze({watermark:true,ohlc:true,candleChange:true,smaLegend:true,
 priceLine:true,priceLabel:true,horizontalGrid:true,verticalGrid:true,
 gridColor:'#24262a',axisText:'#a4a9b2',axisBackground:'#151719',axisLabelSize:12,zone:'UTC'});
const colors=new Set(['gridColor','axisText','axisBackground']);
const zones=new Set(['UTC','Europe/Istanbul','Europe/London','America/New_York']);
const encodedColor=/^#[0-9a-f]{6}$/i;
export function normalizeAppearance(raw={}){
 const next={...defaults};
 if(!raw||typeof raw!=='object')return next;
 for(const key of Object.keys(defaults)){
  if(!Object.hasOwn(raw,key))continue;
  const value=raw[key];
  if(typeof defaults[key]==='boolean'&&typeof value==='boolean')next[key]=value;
  if(colors.has(key)&&typeof value==='string'&&encodedColor.test(value))next[key]=value.toLowerCase();
  if(key==='axisLabelSize'&&Number.isFinite(value))next[key]=Math.min(15,Math.max(9,Math.round(value)));
  if(key==='zone'&&zones.has(value))next[key]=value;
 }
 return next;
}
export function createAppearancePrefs(storage,storageKey='adam-chart-appearance-v1'){
 let settings={...defaults};
 try{settings=normalizeAppearance(JSON.parse(storage?.getItem(storageKey)||'null'));}catch{}
 function persist(){try{storage?.setItem(storageKey,JSON.stringify(settings));return Boolean(storage);}catch{return false;}}
 return {
  read:()=>({...settings}),
  set(key,value){
   if(!Object.hasOwn(defaults,key))return {kind:'invalid'};
   const type=typeof defaults[key];
   const valid=type==='boolean'?typeof value==='boolean':type==='number'?Number.isFinite(value):
    key==='zone'?zones.has(value):typeof value==='string'&&encodedColor.test(value);
   if(!valid)return {kind:'invalid'};
   const next=normalizeAppearance({...settings,[key]:value});
   if(next[key]===settings[key])return {kind:'unchanged',settings:{...settings}};
   settings=next;return {kind:'changed',settings:{...settings},saved:persist()};
  },
  reset(){settings={...defaults};return {kind:'changed',settings:{...settings},saved:persist()};}
 };
}
const formatters=new Map();
// Keep only a small working set of labels. Cursor motion redraws the same
// ticks many times; no candle or price object is retained here.
function localStamp(seconds,language,timeZone){
 if(!Number.isFinite(seconds)||Math.abs(seconds)>8.64e12)return null;
 const ms=seconds*1000;
 const key=language+'|'+timeZone;
 if(!formatters.has(key)){
  const clock={timeZone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'};
  formatters.set(key,{
   normal:new Intl.DateTimeFormat(language,{...clock,day:'numeric',month:'short'}),
   calendar:new Intl.DateTimeFormat('en-GB',{...clock,year:'numeric',month:'2-digit',day:'2-digit'}),
   recent:new Map()
  });
 }
 const {normal,calendar,recent}=formatters.get(key);
 if(recent.has(seconds))return recent.get(seconds);
 const normalLabel=normal.format(ms);
 const {year,month,day,hour,minute}=Object.fromEntries(calendar.formatToParts(ms).map(part=>[part.type,part.value]));
 let offset='';
 // The supported zones repeat a local hour on a backwards clock change.
 // Check both neighbours even when the other hour has scrolled offscreen.
 if(timeZone!=='UTC'&&Math.abs(ms)<=8.64e15-3600000&&
    (normalLabel===normal.format(ms-3600000)||normalLabel===normal.format(ms+3600000))){
  const minutes=Date.UTC(+year,+month-1,+day,+hour,+minute)/60000-Math.floor(ms/60000);
  const remainder=Math.abs(minutes)%60;
  offset=' UTC'+(minutes<0?'-':'+')+Math.floor(Math.abs(minutes)/60)+(remainder?':'+String(remainder).padStart(2,'0'):'');
 }
 const stamp={normalLabel,year,date:day+'.'+month,time:hour+':'+minute,offset};
 if(recent.size>=128)recent.delete(recent.keys().next().value);
 recent.set(seconds,stamp);
 return stamp;
}

export function axisCandleLabel(seconds,locale,zone,visibleBars,detail=false){
 const timeZone=zones.has(zone)?zone:'UTC',language=locale==='tr-TR'?'tr-TR':'en-GB';
 const stamp=localStamp(seconds,language,timeZone);
 if(!stamp)return '';
 const first=localStamp(visibleBars?.[0]?.[0],language,timeZone);
 const last=localStamp(visibleBars?.at(-1)?.[0],language,timeZone);
 const years=first&&last&&first.year!==last.year;
 if(!years&&!stamp.offset)return stamp.normalLabel;
 const {date,year,time,offset}=stamp;
 if(detail)return date+'.'+year+' '+time+offset;
 if(years)return date+'.'+year.slice(-2)+' '+time+offset;
 const sameDay=first&&last&&first.date===last.date;
 return (sameDay?'':date+' ')+time+offset;
}
