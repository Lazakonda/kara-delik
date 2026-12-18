const norm=text=>String(text??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9/ ]+/g,' ').trim().replace(/\s+/g,' ');
export function readAdamMarketCompare(input){
 const text=norm(input).replace(/^(?:(?:adam|lutfen|bana) )+/,'');
 if(/\b(?:emir|al|sat|gecmis|backtest|atolye|strateji|kapat|acma|gosterme|karsilastirma yapma)\b/.test(text))return null;
 if(/^(?:paired chart|es grafik(?:i|leri)?(?: ac| goster)?|iki grafigi yan yana(?: ac| goster)?|grafikleri yan yana ac)$/.test(text))
  return {kind:'chart',targets:[]};
 if(/^(?:piyasa karsilastir(?:masi)?|piyasalari karsilastir|es piyasa ozeti)$/.test(text))return {kind:'summary',targets:[]};
 const rx=text.match(/^([a-z0-9/ ]{2,20}?) (?:ile|ve) ([a-z0-9/ ]{2,20}?) (karsilastir|yan yana ac|yan yana goster)$/);
 if(!rx)return null;
 return {kind:rx[3]==='karsilastir'?'summary':'chart',targets:[rx[1],rx[2]]};
}
export function adamComparableReturns(left,right,min=12){
 if(!Array.isArray(left)||!Array.isArray(right)||left.length!==right.length||left.length<min)return null;
 const track=left.map((bar,i)=>{
  const peer=right[i];
  return Number.isFinite(bar?.time)&&bar.time===peer?.time&&Number.isFinite(bar?.close)&&bar.close>0&&
    Number.isFinite(peer?.close)&&peer.close>0?bar.time:null;
 });
 if(track.some((t,i)=>t===null||i>0&&t<=track[i-1]))return null;
 const change=series=>(series.at(-1).close/series[0].close-1)*100;
 return {count:track.length,from:track[0],to:track.at(-1),left:change(left),right:change(right)};
}
