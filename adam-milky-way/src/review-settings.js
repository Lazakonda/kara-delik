export const reviewSettingsKey='adam-review-settings-v1';
export const reviewCostFields=['review-cost','review-spread','review-fee','review-slippage'];
export function normalizeReviewSettings(value){
  if(!value||!Array.isArray(value.costs)||value.costs.length!==4||![6,12,24,48].includes(value.horizon))return null;
  const costs=value.costs.map(raw=>raw===''?'':typeof raw==='string'&&raw.length<=32&&
    /^(?:\d+(?:\.\d+)?|\.\d+)(?:e[+-]?\d+)?$/i.test(raw)&&Number.isFinite(Number(raw))&&Number(raw)<=1000?raw:null);
  return costs.includes(null)?null:{costs,horizon:value.horizon};
}
export function readReviewSettings(storage){
  try{return normalizeReviewSettings(JSON.parse(storage?.getItem(reviewSettingsKey)??'null'));}catch{return null;}
}
