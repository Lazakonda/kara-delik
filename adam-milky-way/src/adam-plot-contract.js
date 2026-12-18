// JavaScript adaptation of tool argument validation and final-result checks.
// See ADAM-OPEN-SOURCE.md for upstream references. No runtime dependencies.
const ROLES=['entry','stop','target'];
const approved=new Set(['technical','supported','adaptive']);
const validPrice=value=>Number.isFinite(value)&&value>0;
const knownFeed=new Set(['Kraken','biquote']);

export function adamPlotScope(symbol,interval,feed){
  return typeof symbol==='string'&&/^[A-Za-z0-9/._-]{2,28}$/.test(symbol)&&
    /^[1-9]\d{0,4}$/.test(String(interval))&&knownFeed.has(feed)?
    JSON.stringify([symbol,String(interval),feed]):null;
}

export function adamProjectedRoles(points,clip){
  if(!Array.isArray(points)||!Array.isArray(clip)||clip.length!==4||!clip.every(Number.isFinite))return [];
  const [left,top,right,bottom]=clip;
  if(right<=left||bottom<=top)return [];
  return points.flatMap(point=>{
    if(!Array.isArray(point))return [];
    const [start,y,end,,,,,,,role]=point;
    return [...ROLES,'trigger'].includes(role)&&[start,y,end].every(Number.isFinite)&&
      end>start&&end>left&&start<right&&y>=top&&y<=bottom?[role]:[];
  });
}

export function adamPlotVerdict({scope,status,levels,projection}){
  if(!scope||projection?.scope!==scope)return 'unverified';
  const visible=projection.projectedRoles;
  if(!Array.isArray(visible))return 'unverified';
  if(!approved.has(status))return visible.includes('trigger')?'watch-only':'not-confirmed';
  if(!levels||!projection.levels||!ROLES.every(role=>validPrice(levels[role])&&
    projection.levels[role]===levels[role]))return 'unverified';
  const {entry,stop,target}=levels;
  if(!(stop<entry&&entry<target||target<entry&&entry<stop))return 'unverified';
  return ROLES.every(role=>visible.filter(item=>item===role).length===1)?'visible':'outside';
}
