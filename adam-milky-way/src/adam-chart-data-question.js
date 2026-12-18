const key = value => String(value??'').toLocaleLowerCase('tr').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const questions = new Set([
  'grafik canli mi','bu grafik canli mi','grafik guncel mi','bu grafik guncel mi',
  'grafik verisi nereden geliyor','bu grafik verisi nereden geliyor','grafik veri kaynagi','grafik veri kaynagi nedir',
  'bu mum verisi ne kadar guncel','mum verisi ne kadar guncel','mum verisi guncel mi',
  'son kapanmis mum ne zaman','son mum ne zaman kapandi','son mum kapanisi ne zaman',
  'is this chart live','is the chart live','where does this chart data come from','chart data source',
  'how current is the candle data','when did the last candle close',
]);
export function isAdamChartDataQuestion(value) {return questions.has(key(value));}

export function adamChartDataRows({symbol,interval,readiness,streaming=false,checkedAt},phrase){
  if(!symbol||!interval||!readiness?.visible)return [phrase('Open a candle chart to check its data.','Verisini kontrol etmek için bir mum grafiği aç.')];
  const rows=[
    symbol+' · '+interval+phrase('m',' dk'),
    readiness.headline,
    readiness.detail,
    checkedAt?phrase('Checked: ','Kontrol: ')+checkedAt:'',
  ];
  if(readiness.lastClosed!==null)rows.push(
    streaming && readiness.kind==='latest'?phrase(
      'A live quote is available separately; the time above is a closed candle.',
      'Ayrı bir canlı kotasyon var; yukarıdaki saat kapanmış muma ait.'):
      phrase('This is closed-candle information, not a live price quote.',
      'Bu, kapanmış mum bilgisidir; canlı fiyat kotasyonu değildir.'));
  return rows.filter(Boolean);
}
