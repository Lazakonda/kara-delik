// Presentation only: this never calculates, returns or upgrades trade levels.
const dataLabels={
  ready:['Recent closed candles','Güncel kapanmış mumlar'],
  archive:['Local archive','Yerel arşiv'],
  history:['Past candles','Geçmiş mumlar'],
  offline:['Offline','Çevrimdışı'],
  closed:['Provider reports closed','Kaynak piyasayı kapalı bildiriyor'],
  paused:['Refresh paused','Yenileme duraklatıldı'],
  loading:['Loading candles','Mumlar yükleniyor'],
  stale:['Closed candles are old','Kapanmış mumlar eski'],
  gap:['Candle sequence has a gap','Mum dizisinde boşluk var'],
  short:['Too few closed candles','Kapanmış mum sayısı az'],
  empty:['No usable closed candles','Kullanılabilir kapalı mum yok'],
  'unknown-source':['Source unverified','Kaynak teyitsiz'],
  timeout:['Source timed out','Kaynak zaman aşımına uğradı'],
  network:['Source not reachable','Kaynağa ulaşılamadı'],
  limited:['Provider request limit','Kaynak istek sınırı'],
  'wrong-source':['Wrong source or symbol','Kaynak veya sembol uyuşmuyor'],
  'conflicting-candles':['Conflicting candle prices','Mum fiyatları çelişkili'],
};
const entryLabels={
  'no-scenario':['No confirmed setup','Teyitli kurulum yok'],
  'no-match':['No setup meets the rules','Kurallara uyan kurulum yok'],
  skipped:['No setup for this mode','Bu moda uygun kurulum yok'],
  checking:['Checking setup','Kurulum kontrol ediliyor'],
  waiting:['Waiting for a confirming close','Teyit için mum kapanışı bekleniyor'],
  'waiting-retest':['Waiting for a retest, then a close','Önce geri test, sonra mum kapanışı bekleniyor'],
  retested:['Retest seen; next close needed','Geri test görüldü, ayrı bir kapanış bekleniyor'],
  'no-context':['Higher timeframe not verified','Üst zaman dilimi teyit edilemedi'],
  'cost-impossible':['Target falls short after costs','Masraf sonrası hedef riski karşılamıyor'],
  risk:['Target falls short after costs','Masraf sonrası hedef riski karşılamıyor'],
  'confirmation-risk':['Confirmation is no longer usable','Teyit artık girişe uygun değil'],
  window:['Entry window expired','Giriş süresi doldu'],
  finished:['Setup ended','Kurulum sona erdi'],
  reverted:['Price closed back inside trigger','Fiyat tetiğin içine geri kapandı'],
  ambiguous:['Outcome order is unclear','Önce hangi seviyeye ulaşıldığı belirsiz'],
  gap:['Candles after the trigger are missing','Tetikten sonra eksik mum var'],
  'candle-gap':['Recent candles are interrupted','Son mum dizisi kesintili'],
  'source-mismatch':['Setup came from a different source','Kurulum başka kaynaktan geliyor'],
  transition:['Higher-timeframe direction is unclear','Üst zaman diliminde yön net değil'],
  'range-style':['Higher timeframe is sideways','Üst zaman dilimi yatay'],
  'regime-mismatch':['Setup conflicts with the higher timeframe','Kurulum üst zaman dilimine uymuyor'],
  technical:['Technical reference, not an order','Teknik referans, emir değil'],
  supported:['Historical-test-backed reference, not an order','Geçmiş test destekli referans, emir değil'],
  adaptive:['Experimental reference, not an order','Deneme referansı, emir değil'],
  managed:['Exit management only; no new entry','Yalnızca çıkış yönetimi, yeni giriş yok'],
  'history-only':['No live entry in this view','Bu görünümde güncel giriş yok'],
  no:['No entry levels shown','Giriş seviyesi gösterilmiyor'],
};
const readableFailure=new Set(['timeout','network','limited','wrong-source','conflicting-candles']);
function labelData({readiness,feedKind,issue,freshnessWarning}){
  if(readiness==='hidden')return null;
  if(readiness==='archive'||readiness==='archive-empty')return 'archive';
  if(readiness==='history'||readiness==='replay')return 'history';
  if(['offline','offline-empty'].includes(readiness)||feedKind==='offline')return 'offline';
  if(['closed','closed-empty'].includes(readiness)||feedKind==='closed')return 'closed';
  if(readiness==='loading'||readiness==='refreshing')return 'loading';
  if(readiness==='paused')return 'paused';
  if((freshnessWarning||readiness==='unavailable'||readiness==='stale')&&readableFailure.has(issue))return issue;
  if(readiness==='stale'||feedKind==='stale')return 'stale';
  if(Object.hasOwn(dataLabels,feedKind))return feedKind;
  return 'empty';
}
function labelEntry(decision,mode,validUntil,now){
  if(!decision)return 'checking';
  const {kind,reason,trial,levels,decisionReason}=decision;
  const managed=kind==='adaptive'&&reason==='observed'&&trial==='managed'&&levels?.management===true;
  if(decisionReason==='window'&&!managed)return 'window';
  if(decisionReason==='risk'&&!managed)return 'risk';
  if(kind==='adaptive'&&decisionReason==='cost-impossible'&&!levels)return 'cost-impossible';
  if(levels&&[levels.entry,levels.target,levels.stop].every(Number.isFinite)){
    if(!Number.isFinite(validUntil)||!Number.isFinite(now))return 'checking';
    if(now>=validUntil)return 'window';
    if(kind==='adaptive'&&reason==='observed'){
      if(managed)return 'managed';
      if(trial==='active'&&!levels.management)return 'adaptive';
    }
    if(kind==='standard'&&['technical','supported'].includes(reason))return reason;
  }
  if(kind==='adaptive'&&reason==='observed'){
    if(trial==='retested')return 'retested';
    if(trial==='waiting')return 'waiting';
    return 'no';
  }
  if(reason==='waiting'&&mode==='pullback')return 'waiting-retest';
  return Object.hasOwn(entryLabels,reason)&&!['technical','supported','adaptive','managed'].includes(reason)?reason:'no';
}
export function describeChartDecision(input,phrase=en=>en){
  const data=labelData(input);
  if(!data)return null;
  const entry=data==='ready'?labelEntry(input.decision,input.planMode,input.validUntil,input.now):
    ['archive','history'].includes(data)?'history-only':
    data==='loading'?'checking':'no';
  return {data,entry,text:decisionSnapshotText({data,entry},phrase)};
}
export function decisionSnapshotText({data,entry},phrase=en=>en){
  if(!Object.hasOwn(dataLabels,data)||!Object.hasOwn(entryLabels,entry))return '';
  const expected=['archive','history'].includes(data)?'history-only':data==='loading'?'checking':'no';
  if((data!=='ready'&&entry!==expected)||(data==='ready'&&entry==='history-only'))return '';
  return phrase('Data: ','Veri: ')+phrase(...dataLabels[data])+' · '+phrase('Entry: ','Giriş: ')+phrase(...entryLabels[entry]);
}
export function appendJournalDecisionSnapshot(item,context,{phrase=en=>en,timeLabel=String}={}){
  const text=context&&decisionSnapshotText(context,phrase);
  if(!text||!Number.isSafeInteger(context.savedAt))return;
  const snapshot=item.ownerDocument.createElement('p');
  snapshot.className='journal-decision-context';
  snapshot.textContent=phrase('At the note timestamp: ','Not anında: ')+text+' · '+timeLabel(context.savedAt);
  item.append(snapshot);
}
export function mountChartDecision(anchor){
  const row=anchor.ownerDocument.createElement('p');
  row.className='chart-decision-summary';
  row.setAttribute('role','status');
  row.setAttribute('aria-atomic','true');
  row.hidden=true;
  anchor.append(row);
  return (input,phrase)=>{
    const summary=describeChartDecision(input,phrase);
    row.hidden=!summary;
    row.dataset.data=summary?.data??'';
    row.dataset.entry=summary?.entry??'';
    const text=summary?.text??'';
    if(text!==row.textContent)row.textContent=text;
  };
}
