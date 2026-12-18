const fields=['symbol','interval','source'];
export const captureAlarmFormScope=chart=>
  chart&&fields.every(key=>typeof chart[key]==='string'&&chart[key])?
    Object.fromEntries(fields.map(key=>[key,chart[key]])):null;
export function differentAlarmFormScope(origin,chart){
 return Boolean(origin&&(!chart||fields.some(key=>chart[key]!==origin[key])));
}
export function staleUntouchedAlarmCopy(copy,chart,values){
 if(!copy?.scope||!values||!Number.isSafeInteger(copy.revision)||copy.revision!==values.revision||
   copy.price!==values.price||copy.mode!==values.mode||copy.direction!==values.direction)return false;
 return differentAlarmFormScope(copy.scope,chart);
}
