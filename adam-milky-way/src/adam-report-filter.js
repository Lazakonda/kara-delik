const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,'');
const kinds=new Set(['all','counts','streak']);
export function filterAdamLocalReports(rows,{kind='all',search=''}={}){
  if(!Array.isArray(rows)||!kinds.has(kind)||typeof search!=='string')return [];
  const query=key(search.slice(0,64));
  return rows.filter(row=>row&&['counts','streak'].includes(row.kind)&&
    (kind==='all'||row.kind===kind)&&(!query||[row.symbol,row.source].some(field=>key(field).includes(query))));
}
