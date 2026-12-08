// Model suggestions are reviewed and mapped to one fixed local action. No arbitrary DOM, code or URLs.
const proposals=new Map([
  ['T4',{intent:{type:'set-context-interval',interval:'240'},text:['Switch to 4 hours','4 saatlik grafiğe geç']}],
  ['T1',{intent:{type:'set-context-interval',interval:'60'},text:['Switch to 1 hour','1 saatlik grafiğe geç']}],
  ['T5',{intent:{type:'set-context-interval',interval:'5'},text:['Switch to 5 minutes','5 dakikalık grafiğe geç']}],
  ['REFRESH',{intent:{type:'refresh-context'},text:['Refresh the open chart','Açık grafiği yenile']}],
  ['RESCAN',{intent:{type:'rescan-image'},text:['Scan the image again','Görseli yeniden tara']}],
  ['PREVIOUS',{intent:{type:'replay-context',move:-1},text:['Show previous candle','Önceki mumu göster']}],
  ['NEXT',{intent:{type:'replay-context',move:1},text:['Show next candle','Sonraki mumu göster']}],
  ['LATEST',{intent:{type:'replay-context',move:0},text:['Return to latest candle','Son muma dön']}],
  ['ARCHIVE',{panel:'archive',text:['Open the archive','Arşivi aç']}],
  ['JOURNAL',{panel:'journal',text:['Open the journal','Günlüğü aç']}],
  ['BACKTEST',{panel:'backtest',text:['Open backtesting','Geçmiş testi aç']}],
  ['SETTINGS',{panel:'settings',text:['Open chart settings','Grafik ayarlarını aç']}],
]);
export function possibleAction(value) {
  const q=String(value??'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replaceAll('ı','i');
  return /\b(?:grafik\w*|grafig\w*|chart\w*|panel\w*|arsiv\w*|gunlu\w*|journal\w*|gorsel\w*|resim\w*|mum\w*|candle\w*|ekran\w*|ayar\w*|settings\w*|backtest)\b/.test(q) &&
    !/\b(?:nedir|ne demek|ne anlat\w*|why|what is|explain|emir\w*|pozisyon\w*|para\w*|lot|al|sat|buy|sell|delete|sil|password|parola|do not|dont|acma|kapatma|yapma)\b/.test(q);
}
export function actionSuggestionPrompt(value, kind = '') {
  return 'Classify a website user request. Reply only with one code, never take an action. '+
    'Codes: T4=4h, T1=1h, T5=5m, REFRESH=reload market, RESCAN=scan attached image, PREVIOUS/NEXT/LATEST=move candle, '+
    'ARCHIVE=archive, JOURNAL=journal, BACKTEST=historical test, SETTINGS=settings. '+
    'If informational, unclear, unsupported, deletion, external, or trading, output NONE. '+
    'Current view: '+(kind==='image'?'image':kind==='symbol'||kind==='compare'?'market':'none')+
    '. User request: '+JSON.stringify(String(value??'').slice(0,195)).slice(0,218);
}
export function decodeActionSuggestion(output, kind) {
  if(typeof output!=='string') return null;
  const code=output.trim().replace(/^\x60([A-Z0-9]+)\x60$/,'$1');
  const result=proposals.get(code);
  if(!result)return null;
  if(result.intent?.type==='rescan-image'&&kind!=='image') return null;
  if(['set-context-interval','replay-context'].includes(result.intent?.type)&&!['symbol','compare'].includes(kind))return null;
  if(result.intent?.type==='refresh-context'&&!['symbol','compare','image'].includes(kind))return null;
  return result;
}
