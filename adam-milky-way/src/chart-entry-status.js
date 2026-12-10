import {confirmedChartDecision} from './confirmed-chart-levels.js?v=9910';

const completed=new Set(['target','stop','unresolved','cancelled','expired']);
export function chartEntryStatus(input){
  const {plan,read,report,cost,matching,hasBars,view,isReplay,offset,state,online,follow,feedReady}=input;
  const no=reason=>({reason,levels:null});
  if(view!=='bars'||isReplay)return no('history');
  if(state==='loading')return no('loading');
  if(!hasBars||state!=='ready')return no('no-data');
  if(offset)return no('history');
  if(!online)return no('offline');
  if(!follow)return no('paused');
  if(!feedReady)return no('feed');
  if(!plan||!matching)return no(read?.status==='source-mismatch'?'source-mismatch':'no-scenario');
  if(!read)return no('checking');
  if(completed.has(read.status))return no('finished');
  if(['gap','ambiguous','source-mismatch'].includes(read.status))return no(read.status);
  if(['waiting','retested'].includes(read.status))return no(read.status);
  return confirmedChartDecision(plan,read,report,cost);
}
export const chartEntryCopy={
  history:['Return to the latest market candles for current levels.','Güncel seviyeler için son piyasa mumlarına dön.'],
  loading:['Market candles are loading.','Piyasa mumları yükleniyor.'],
  'no-data':['No market candles are available.','Piyasa mumlarına ulaşılamadı.'],
  offline:['No current levels while offline.','Çevrimdışıyken güncel seviye gösterilmez.'],
  paused:['Turn on automatic refresh to check current levels.','Güncel seviyeler için otomatik yenilemeyi aç.'],
  feed:['Fresh, consecutive candles from the original source are required.','Aynı kaynaktan güncel ve ardışık mumlar gerekiyor.'],
  'no-scenario':['No confirmed setup on this chart.','Bu grafikte teyitli senaryo yok.'],
  checking:['Checking the selected plan against current candles.','Seçili plan güncel mumlarla kontrol ediliyor.'],
  finished:['This setup ended. Its levels are not a new entry.','Bu senaryo sona erdi; seviyeleri yeni giriş sayılmaz.'],
  gap:['A candle is missing after the trigger. Outcome is unknown.','Tetikten sonraki dizide mum eksik; sonuç bilinmiyor.'],
  ambiguous:['The candle does not establish which level was reached first.','Mum hangi seviyeye önce değildiğini doğrulamıyor.'],
  'source-mismatch':['The current chart uses a different source.','Açık grafik farklı bir kaynaktan geliyor.'],
  waiting:['Waiting for confirmation by a closed candle.','Teyit için uygun mum kapanışı bekleniyor.'],
  retested:['Retest seen; waiting for a later directional close.','Geri çekilme görüldü; sonraki yönlü kapanış bekleniyor.'],
  window:['Confirmation is too old for a new entry.','Teyit eski kaldı; yeni giriş süresi doldu.'],
  reverted:['Price closed back inside the trigger.','Fiyat tetiğin içine geri kapandı.'],
  risk:['After costs, remaining reward falls short of risk.','Masraf sonrası kalan hedef mesafesi riski karşılamıyor.'],
  invalid:['The plan or its price levels could not be verified.','Plan veya seviyeleri doğrulanamadı.'],
  'not-confirmed':['The trigger is not confirmed.','Tetik teyit edilmedi.'],
};
export function chartTriggerLabel(reason,phrase=en=>en){
  if(reason==='retested')return phrase('Retest · next close needed','Geri test · kapanış bekleniyor');
  if(reason==='finished'||reason==='window')return phrase('Past trigger','Geçmiş tetik');
  if(reason==='risk'||reason==='reverted')return phrase('Trigger · no current entry','Tetik · güncel giriş yok');
  if(['feed','offline','paused','gap','ambiguous','source-mismatch','no-data','loading','checking','invalid'].includes(reason))
    return phrase('Trigger · not verified','Tetik · doğrulanmadı');
  return phrase('Trigger · confirmation pending','Tetik · teyit bekleniyor');
}

export function selectRecentChartPlan(matches,mode,explicit=false){
  const list=Array.isArray(matches)?matches:[];
  return list.find(({plan})=>plan?.mode===mode)?.plan??(explicit?null:list[0]?.plan??null);
}
