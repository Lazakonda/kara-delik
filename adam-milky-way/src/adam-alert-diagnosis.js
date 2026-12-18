const normalize=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i')
 .normalize('NFD').replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const asks=new Set(['alarm neden bekliyor','alarm niye bekliyor','alarm neden calismiyor','fiyat alarmim neden calismiyor',
 'alarm neden otmedi','fiyat alarmi neden otmedi','alarm niye calmadi','why is my price alarm paused','why did my price alarm not fire']);
export const isAdamAlarmDiagnosis=value=>asks.has(normalize(value));

export function alarmPauseReason(input={}){
 if(input.online===false)return 'offline';
 if(input.replay===true)return 'replay';
 if(input.historical===true)return 'history';
 if(input.hidden===true)return 'hidden';
 if(input.state==='loading')return 'loading';
 if(input.warning===true)return 'feed';
 return null;
}
export function formatAlarmDiagnosis(status,reason,{phrase=en=>en}={}){
 const pick=(en,tr)=>[phrase(en,tr)];
 if(status?.kind==='other')return pick('An alarm is attached to another chart. Open that chart to check it.',
  'Bir alarm başka grafiğe bağlı. Durumunu görmek için o grafiği aç.');
 if(status?.kind==='none')return pick('No price alarm is set for this chart.','Bu grafik için fiyat alarmı kurulu değil.');
 if(status?.kind==='fired')return pick('It already triggered. This is a one-time alarm.','Alarm zaten tetiklendi. Bu alarm tek seferlik.');
 if(status?.kind==='armed'){
  return [status.mode==='touch'?phrase('The alarm watches the live quote.','Alarm canlı fiyatı izliyor.'):
    phrase('The alarm checks only completed candle closes.','Alarm yalnız kapanmış mumları kontrol ediyor.'),
    status.direction==='up'?phrase('It needs an upward crossing.','Seviyenin yukarı yönde geçilmesi gerekiyor.'):
        phrase('It needs a downward crossing.','Seviyenin aşağı yönde geçilmesi gerekiyor.'),
    ...(status.visualOnly?pick('Visual only.','Alarm yalnız görsel.'):[])];
 }
 if(status?.kind!=='paused')return pick('The alarm state could not be verified in this view.','Bu görünümde alarm durumu doğrulanamadı.');
 const reasons={
  offline:['The alarm is waiting while the browser is offline.','Tarayıcı çevrimdışı olduğu için alarm bekliyor.'],
  replay:['The alarm is waiting while candle replay is open.','Mum tekrarı açık olduğu için alarm bekliyor.'],
  history:['The alarm is waiting while the chart is showing past candles.','Grafik geçmiş mumları gösterdiği için alarm bekliyor.'],
  hidden:['The alarm is waiting while the tab is hidden.','Sekme görünür olmadığı için alarm bekliyor.'],
  loading:['The alarm is waiting for the chart to finish loading.','Alarm, grafik yüklenene kadar bekliyor.'],
  feed:['The alarm is waiting because the chart data feed has a warning.','Grafik veri akışında uyarı olduğu için alarm bekliyor.']};
 return pick(...(reasons[reason]??['The alarm is waiting. The exact reason could not be verified.',
  'Alarm bekliyor. Kesin nedeni doğrulanamadı.']));
}
