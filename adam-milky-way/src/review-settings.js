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

export function reviewCostContext(cost,phrase) {
  if(!Number.isFinite(cost?.total))return '';
  if(cost.specified===false)return phrase('No cost entered · 0 bp assumed','Masraf girilmedi · 0 bp varsayıldı');
  if(cost.total===0&&cost.specified===true)return phrase('Explicit 0 bp round trip','Açıkça girilen 0 bp gidiş-dönüş');
  if(cost.total===0)return phrase('0 bp round trip · input not recorded','0 bp gidiş-dönüş · giriş durumu kaydedilmemiş');
  return cost.total+phrase(' bp round trip',' bp gidiş-dönüş');
}
