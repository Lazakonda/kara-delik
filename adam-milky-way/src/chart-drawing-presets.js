import {chartObjects,normalizeChartNote,gannChartObject} from './chart-object-catalog.js?v=99657';
const storageKey='samanyolu-drawing-presets-v1';
const objects=new Map(chartObjects.map(o=>[o.id,o]));
const validTime=t=>Number.isSafeInteger(t)&&t>=0&&t<=100000000000;
const validPrice=n=>Number.isFinite(n)&&Math.abs(n)<1e18;
const nameOf=x=>typeof x==='string'&&!/[\p{Cc}\p{Cf}]/u.test(x)&&x.trim().length<=48?x.normalize('NFC').trim().replace(/\s+/gu,' '):'';
function scopeOf(value){
  let s;
  if(typeof value!=='string'||value.length>256)return null;
  try{s=JSON.parse(value);}catch{return null;}
  return Array.isArray(s)&&s.length===5&&s[4]===null&&s.slice(0,4).every(x=>typeof x==='string')&&s[0]&&s[1]&&/^\d{1,7}$/u.test(s[2])&&Number(s[2])>0?JSON.stringify(s):null;
}
export function validatePresetObjects(raw){
  if(!Array.isArray(raw)||!raw.length||raw.length>24)return null;
  const result=[];
  for(const o of raw){
    const def=objects.get(o?.kind);
    if(!def)return null;
    const item={kind:def.id};
    if(def.id==='horizontal'){
      if(!validPrice(o.price))return null;
      item.price=o.price;
    }else for(const key of ['a','b','c','d','e','f'].slice(0,def.points)){
      if(!validTime(o[key]?.time)||!validPrice(o[key]?.price))return null;
      item[key]={time:o[key].time,price:o[key].price};
    }
    if(['regression','stddev'].includes(def.id)){
      if(!validPrice(o.width)||o.width<0||!(item.b.time>item.a.time))return null;
      item.width=o.width;
    }
    if(def.id==='text'){item.text=normalizeChartNote(o.text);if(!item.text)return null;}
    if((item.kind==='fibarcs'||gannChartObject(item.kind))&&(item.a.time===item.b.time||item.a.price===item.b.price))return null;
    if(item.a&&item.b&&item.a.time===item.b.time&&(item.a.price===item.b.price||['trend','channel'].includes(item.kind)))return null;
    result.push(item);
  }
  return result;
}
export function createDrawingPresetStore(storage){
  function read(){
    try{
      if(!storage)return {kind:'unavailable',sets:[]};
      const raw=storage.getItem(storageKey);
      if(raw==null)return {kind:'ok',sets:[]};
      if(raw.length>500000)return {kind:'corrupt',sets:[]};
      const data=JSON.parse(raw),sets=[];
      if(!Array.isArray(data)||data.length>32)return {kind:'corrupt',sets:[]};
      for(const item of data){
        const scope=scopeOf(item?.scope),name=nameOf(item?.name),objects=validatePresetObjects(item?.objects);
        if(!scope||!name||!objects||!validTime(item.updatedAt))return {kind:'corrupt',sets:[]};
        sets.push({scope,name,objects,updatedAt:item.updatedAt});
      }
      return {kind:'ok',sets};
    }catch{return {kind:'unavailable',sets:[]};}
  }
  function list(scope){
    const current=scopeOf(scope),data=read();
    return {...data,sets:current?data.sets.filter(v=>v.scope===current):[]};
  }
  function save(scope,name,raw,now=Math.floor(Date.now()/1000)){
    const s=scopeOf(scope),n=nameOf(name),objects=validatePresetObjects(raw),data=read();
    if(!s||!n||!objects||!validTime(now))return {kind:'invalid'};
    if(data.kind!=='ok')return {kind:data.kind};
    if(data.sets.some(v=>v.scope===s&&v.name===n))return {kind:'duplicate'};
    if(data.sets.length>=32)return {kind:'full'};
    try{
      storage.setItem(storageKey,JSON.stringify([...data.sets,{scope:s,name:n,objects,updatedAt:now}]));
      return {kind:'saved'};
    }catch{return {kind:'unavailable'};}
  }
  function findSet(scope,name){
    const data=list(scope),n=nameOf(name);
    if(data.kind!=='ok')return {kind:data.kind};
    const matches=data.sets.filter(v=>v.name===n);
    if(!matches.length)return {kind:'missing'};
    if(matches.length!==1)return {kind:'ambiguous'};
    return {kind:'found',set:matches[0]};
  }
  function anchorTimes(objects){
    return [...new Set(objects.flatMap(o=>[o.a,o.b,o.c,o.d,o.e,o.f]).filter(Boolean).map(p=>p.time))]
      .sort((a,b)=>a-b);
  }
  function anchorStatus(scope,name,bars){
    const found=findSet(scope,name);
    if(found.kind!=='found')return found;
    const times=new Set(bars);
    return {kind:'anchors',anchors:anchorTimes(found.set.objects).map(time=>({time,loaded:times.has(time)}))};
  }
  function restore(scope,name,bars,current=[]){
    const found=findSet(scope,name);
    if(found.kind!=='found')return found;
    const chosen=found.set,times=new Set(bars);
    const missing=anchorTimes(chosen.objects).filter(time=>!times.has(time)).length;
    if(missing)return {kind:'history',missing};
    const existing=new Set(current.map(o=>JSON.stringify(o)));
    const toAdd=chosen.objects.filter(o=>!existing.has(JSON.stringify(o)));
    return current.length+toAdd.length<=24?{kind:'restore',objects:[...current,...toAdd],added:toAdd.length}:{kind:'full'};
  }
  return {list,save,restore,anchorStatus};
}
