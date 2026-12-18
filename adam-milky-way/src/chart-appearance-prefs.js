// Only implemented, presentation-only knobs are accepted. No data retrieval,
 // indicator math, candle archive or alert evaluation uses this state.
const defaults=Object.freeze({watermark:true,ohlc:true,candleChange:true,smaLegend:true,
 priceLine:true,priceLabel:true,horizontalGrid:true,verticalGrid:true,
 gridColor:'#24262a',axisText:'#a4a9b2',axisBackground:'#151719',axisLabelSize:11,zone:'UTC'});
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
export function axisCandleLabel(seconds,locale,zone){
 if(!Number.isFinite(seconds))return '';
 const timezone=zones.has(zone)?zone:'UTC';
 const language=locale==='tr-TR'?'tr-TR':'en-GB',key=language+'|'+timezone;
 if(!formatters.has(key))formatters.set(key,new Intl.DateTimeFormat(language,{
   timeZone:timezone,day:'numeric',month:'short',hour:'2-digit',minute:'2-digit',hourCycle:'h23'
 }));
 return formatters.get(key).format(seconds*1000);
}
