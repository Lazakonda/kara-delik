const list=Object.freeze([
  {id:'yardim',aliases:['help','komutlar','ne-var'],tr:'Komutları göster',en:'Show commands'},
  {id:'gri',aliases:['grey','gray','snipe'],tr:'gri',en:'Grey zones'},
  {id:'vp',aliases:['hacim-profili','volume-profile','volumeprofile'],tr:'VP çiz',en:'Show the volume profile'},
  {id:'fvg',tr:'FVG nedir?',en:'What is FVG?'},
  {id:'fvg-goster',tr:'FVG nerede?',en:'Where is FVG?'},
  {id:'fx',tr:'FX çiz',en:'Draw FX'},
  {id:'ict',tr:'ICT çiz',en:'Draw ICT'},
  {id:'bos',tr:'BOS nedir?',en:'What is BOS?'},
  {id:'kirilim',tr:'Grafikte kırılımı göster',en:'Show structure break'},
  {id:'yon',tr:'Yönü incele',en:'Trend'},
  {id:'baski',tr:'Alıcı ve satıcı baskısı',en:'Buyers vs sellers'},
  {id:'zaman',tr:'Üst zaman dilimi',en:'Timeframes'},
  {id:'kirilim-liste',tr:'Son 3 kırılımı listele',en:'List the last 3 structure breaks'},
  {id:'fvg-liste',tr:'Son 3 FVG’yi listele',en:'List last 3 FVGs'},
  {id:'kanal',tr:'Kanal geçişini özetle',en:'Summarize channel transition'},
  {id:'kaynak',aliases:['veri-kaynagi','data-source'],tr:'Grafik verisi nereden geliyor?',en:'Where does this chart data come from?'},
  {id:'alarm-durumu',tr:'Fiyat alarmım kurulu mu?',en:'Price alarm status'},
  {id:'analiz',aliases:['analiz-et','analyze','analyse'],tr:'Analiz et',en:'Analyze'},
  {id:'test-onizle',aliases:['backtest-preview'],tr:'Geçmiş test ön izlemesi',en:'Preview the backtest'},
  {id:'test-ozeti',aliases:['backtest-summary'],tr:'Geçmiş test özeti',en:'Backtest summary'},
  {id:'karsilastirma-ozeti',tr:'Karşılaştırma özeti',en:'Comparison summary'},
]);
const normalize=text=>text.toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'');
export function adamSlashMatches(input){
  if(typeof input!=='string'||!/^\/[\p{L}\p{N}-]{0,24}$/u.test(input))return null;
  const prefix=normalize(input.slice(1));
  // Match aliases without duplicating menu rows or sending raw slash commands.
  const matches=key=>normalize(key).startsWith(prefix);
  return list.filter(({id,aliases})=>matches(id)||aliases?.some(matches))
    .map(({id,tr,en})=>({id:normalize(id),tr,en}));
}
