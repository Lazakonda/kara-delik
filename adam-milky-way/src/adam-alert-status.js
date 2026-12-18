const normalize=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim();
const asks=new Set(['alarm durumu','fiyat alarmi durumu','fiyat alarmim kurulu mu','alarmim kurulu mu',
 'bu grafikte alarm var mi','grafikte alarm var mi','alarmim aktif mi','fiyat alarmim aktif mi','alarm caldi mi','price alarm status','is my price alarm set','is there an alarm on this chart']);
export const isAdamAlertStatus=value=>asks.has(normalize(value));

export function summarizePriceAlertStatus(chart,current,scope,{visualOnly=false,readable=true}={}){
 const keys=['symbol','interval','source'];
 if(!scope||keys.some(key=>typeof scope[key]!=='string'||!scope[key]))return {kind:'unavailable'};
 if(current&&keys.some(key=>current[key]!==scope[key]))return {kind:'other'};
 if(!chart||keys.some(key=>chart[key]!==scope[key]))return {kind:'unavailable'};
 if(!current)return {kind:chart.ready&&readable?'none':'unavailable'};
 if(!Number.isFinite(current.level)||current.level<=0||!['touch','close'].includes(current.mode)||
    !['up','down'].includes(current.direction)||!['armed','fired'].includes(current.state))return {kind:'unavailable'};
 return {kind:current.state==='fired'?'fired':chart.ready&&readable?'armed':'paused',
   level:current.level,mode:current.mode,direction:current.direction,visualOnly:Boolean(visualOnly)};
}

export function formatAdamAlertStatus(status,{phrase=en=>en,price=String}={}){
 if(status?.kind==='other')return [phrase('An alarm is attached to another chart. It was not changed.',
   'Alarm başka bir grafiğe bağlı. Değişiklik yapılmadı.')];
 if(status?.kind==='none')return [phrase('No price alarm is set for this chart.','Bu grafikte fiyat alarmı kurulu değil.')];
 if(!status||status.kind==='unavailable')return [phrase('No price alarm status could be verified in this view.',
   'Bu görünümde fiyat alarmı durumu doğrulanamadı.')];
 const label=status.kind==='armed'?phrase('Alarm set','Alarm kurulu'):status.kind==='fired'?phrase('Alarm fired','Alarm tetiklendi'):
   phrase('Alarm paused','Alarm bekliyor');
 const mode=status.mode==='touch'?phrase('On touch','Temasta'):phrase('On candle close','Mum kapanışında');
 const direction=status.direction==='up'?phrase('Above','Yukarı'):phrase('Below','Aşağı');
 return [[label,price(status.level),mode,direction,status.visualOnly?phrase('Visual only','Yalnız görsel'):null].filter(Boolean).join(' · '),
   phrase('One shot; only while this chart is open and active.','Tek seferlik; yalnız bu grafik açık ve etkin kalırken çalışır.')];
}
