const list=Object.freeze([
  {id:'yardim',tr:'Komutları göster',en:'Show commands'},
  {id:'fvg',tr:'FVG nedir?',en:'What is FVG?'},
  {id:'fvg-goster',tr:'FVG nerede?',en:'Where is FVG?'},
  {id:'bos',tr:'BOS nedir?',en:'What is BOS?'},
  {id:'kirilim',tr:'Grafikte kırılımı göster',en:'Show structure break'},
  {id:'yon',tr:'Yönü incele',en:'Trend'},
  {id:'baski',tr:'Alıcı ve satıcı baskısı',en:'Buyers vs sellers'},
  {id:'zaman',tr:'Üst zaman dilimi',en:'Timeframes'},
  {id:'orümcek',tr:'Örümcekle çiz',en:'Draw with Spider'},
]);
const normalize=text=>text.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'');
export function adamSlashMatches(input){
  if(typeof input!=='string'||!/^\/[\p{L}\p{N}-]{0,24}$/u.test(input))return null;
  const prefix=normalize(input.slice(1));
  return list.filter(({id})=>normalize(id).startsWith(prefix)).map(({id,tr,en})=>({id:normalize(id),tr,en}));
}
