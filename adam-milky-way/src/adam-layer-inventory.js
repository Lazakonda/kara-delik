const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const queries=new Set(['grafikte hangi gostergeler acik','hangi indikatorler acik','acik katmanlar',
 'acik indikatorler','grafikte hangi katmanlar acik','which indicators are on','active indicators','active chart layers']);
export const isAdamLayerInventory=value=>queries.has(key(value));
export function chartLayerInventory({catalog,enabled,spotlight,phrase=en=>en}){
  if(!catalog||typeof catalog!=='object'||!Array.isArray(enabled))return null;
  const label=id=>{
    if(typeof id!=='string'||!Object.hasOwn(catalog,id))return null;
    const pair=catalog[id];
    return Array.isArray(pair)&&pair.length===2&&pair.every(value=>typeof value==='string'&&value.trim())?phrase(...pair):null;
  };
  const saved=[...new Set(enabled)].map(label).filter(Boolean);
  const focused=label(spotlight);
  if(spotlight&&!focused)return null;
  return {active:focused?[focused]:saved,preset:focused?saved:null,focused};
}
