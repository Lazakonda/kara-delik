const fields=['symbol','interval','source'];
export const captureAlarmFormScope=chart=>
  chart&&fields.every(key=>typeof chart[key]==='string'&&chart[key])?
    Object.fromEntries(fields.map(key=>[key,chart[key]])):null;
export function staleUntouchedAlarmCopy(copy,chart,values){
 if(!copy?.scope||!values||!Number.isSafeInteger(copy.revision)||copy.revision!==values.revision||
   copy.price!==values.price||copy.mode!==values.mode||copy.direction!==values.direction)return false;
 return !chart||fields.some(key=>chart[key]!==copy.scope[key]);
}
