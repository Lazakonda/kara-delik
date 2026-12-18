export function isAdamResearchCompareSummary(input){
 const key=String(input??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
  .split(/[^\p{L}\p{N}]+/u).filter(Boolean).join(' ').replace(/^adam /,'');
 return /^(?:karsilastirma ozeti|iki yontem sonucu|comparison summary)(?: (?:goster|please))?$/.test(key);
}
// Local citation, not a rerun or ranking. Scope matching is supplied by Workshop.
export function compareSummaryRows(report){
 const integer=x=>Number.isSafeInteger(x)&&x>=0;
 const modes=new Set(['breakout','pullback','range-up','range-down']);
 if(report?.schema!=='adam-workshop-comparison-1'||!modes.has(report.first?.mode)||!modes.has(report.second?.mode)||report.first.mode===report.second.mode)return null;
 const row=leg=>{
   const r=leg.later;
   if(![r?.candles,r?.total,r?.resolved,r?.unresolved].every(integer)||r.resolved>r.total||r.unresolved>r.total)return null;
   return {mode:leg.mode,candles:r.candles,total:r.total,resolved:r.resolved,unresolved:r.unresolved,
     meanNet:r.resolved>=20&&Number.isFinite(r.meanNet)?r.meanNet:null};
 };
 const first=row(report.first),second=row(report.second),shared=report.sharedResolvedLater;
 if(!first||!second||first.candles!==second.candles||!integer(shared)||shared>Math.min(first.resolved,second.resolved))return null;
 return {first,second,shared,small:first.resolved<20||second.resolved<20};
}
