const key=value=>String(value??'').toLowerCase().normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i')
  .replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const requests=new Set([
  'giris neden bekliyor','giris niye bekliyor','kurulum neyi bekliyor',
  'tp ve sl neden yok','tp sl neden yok','niye tp sl yok','giris neden yok','giris tp sl neden yok',
  'why is entry waiting','why are tp and sl missing','why is there no entry',
]);
export const isAdamEntryDiagnosis=value=>requests.has(key(value));
const nextData={
  loading:['Wait for closed candles to finish loading.','Kapanmış mumların yüklenmesini bekle.'],
  closed:['The feed reports the market is closed. No new live setup is assessed.',
    'Kaynak piyasayı kapalı bildiriyor. Yeni canlı kurulum değerlendirilmiyor.'],
  offline:['Reconnect before asking for live levels.','Canlı seviye için önce bağlantıyı geri getir.'],
  stale:['Wait for fresh closed candles before rechecking.','Tekrar kontrol için güncel kapanmış mumları bekle.'],
  gap:['A continuous run of closed candles is needed.','Kesintisiz kapanmış mum dizisi gerekiyor.'],
  history:['Return to the latest candles for a live assessment.','Canlı değerlendirme için son mumlara dön.'],
  archive:['A live candle chart is required for a live assessment.','Canlı değerlendirme için canlı mum grafiğini aç.'],
};
const nextEntry={
  waiting:['A wick alone does not satisfy this setup’s closing condition.',
    'Fitil teması bu kurulumun kapanış şartını tek başına karşılamaz.'],
  'waiting-retest':['The retest must occur before a separate confirming close.',
    'Önce geri test, ardından ayrı bir teyit kapanışı gerekiyor.'],
  retested:['The retest is already observed; the subsequent close is still needed.',
    'Geri test görülmüş; sonrasında ayrı bir teyit kapanışı gerekiyor.'],
  'no-context':['The required higher-timeframe context could not be verified.',
    'Gerekli üst zaman dilimi bağlamı doğrulanamadı.'],
  'cost-impossible':['The available target does not meet the required risk after costs.',
    'Eldeki hedef, masraf sonrası gereken risk ölçütünü karşılamıyor.'],
  risk:['The available target does not meet the required risk after costs.',
    'Eldeki hedef, masraf sonrası gereken risk ölçütünü karşılamıyor.'],
  window:['The earlier confirmation is outside its entry window; it is not a new entry.',
    'Eski teyit giriş süresinin dışında; yeni giriş olarak kullanılamaz.'],
  managed:['The display is managing a prior setup, not proposing a new entry.',
    'Bu görünüm önceki kurulumun yönetimini gösteriyor; yeni giriş yok.'],
  technical:['The chart has a technical reference, not an instruction or an order.',
    'Grafikte teknik referans var; bu bir emir veya talimat değil.'],
  supported:['The chart has a reference backed by an existing historical test, not an order.',
    'Grafikte geçmiş test destekli bir referans var; bu bir emir değil.'],
  adaptive:['The chart has an experimental reference, not an instruction or an order.',
    'Grafikte deneme amaçlı referans var; bu bir emir veya talimat değil.'],
};
export function explainAdamEntryStatus(status,phrase=en=>en){
  if(typeof status?.text!=='string'||!status.text.trim())return null;
  const reasons=status.data==='ready'?nextEntry:nextData;
  const code=status.data==='ready'?status.entry:status.data;
  const detail=Object.hasOwn(reasons,code)?phrase(...reasons[code]):'';
  return [status.text,detail,phrase('This explains the chart status only; no levels or orders were added.',
    'Bu yalnızca grafik durumunu açıklar; seviye veya emir eklenmedi.')].filter(Boolean);
}
