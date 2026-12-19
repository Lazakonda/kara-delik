const normalize=text=>String(text??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9/ ]+/g,' ').trim().replace(/\s+/g,' ');
export function asksAdamScanCoverage(input){
 const t=normalize(input).replace(/^(?:(?:adam|bana|lutfen) )+/,'');
 if(/\b(?:alarm|emir|giris|pozisyon|tara|sil|kapat|yapma|don t|dont|tp|sl)\b/.test(t))return false;
 const why=/\b(?:neden|nicin|kapsam(?:i|inda)?|eksik|sebebi|why|coverage)\b/.test(t);
 const scan=/\b(?:tarama|taramada|sembol|sembolden|semboller|piyasa|piyasalar|scan|symbols|markets)\b/.test(t);
 return (/\b(?:neden|why)\b/.test(t)&&/\b\d{1,3}\s*\/\s*\d{1,3}\b/.test(t))||
 (why&&scan&&/\b(?:tarama|taramada|kapsam(?:i|inda)?|degerlendirildi|degerlendirilemedi|degerlendirilen|taranmadi|scan|assessed)\b/.test(t));
}
const sourceReasons=Object.freeze({
 stale:['Outdated candles','Güncel olmayan mumlar'],
 context:['Higher timeframe missing','Üst zaman dilimi eksik'],
 candles:['Missing or interrupted candles','Eksik veya kesintili mumlar'],
 connection:['Connection or timeout','Bağlantı veya zaman aşımı'],
 provider:['Source refused or failed','Kaynak isteği reddetti veya hata verdi'],
 integrity:['Instrument or price mismatch','Sembol veya fiyat uyuşmazlığı'],
 refresh:['Settings or scan changed','Ayar değişti veya yeniden tarama gerekiyor'],
 unknown:['Other data issues','Diğer veri sorunları']
});
const contextReasons=Object.freeze({
 'not-configured':['direct H1 not configured','doğrudan H1 yapılandırılmamış'],
 'provider-limit':['provider limit','kaynak sınırı'],
 conflict:['records disagree','mum kayıtları uyuşmuyor'],
 overlap:['too few matching candles','eşleşen mum yetersiz'],
 gaps:['gaps in higher-timeframe data','üst dilim geçmişi kesintili'],
 connection:['request did not complete','üst dilim isteği tamamlanmadı'],
 unknown:['details not recorded','ayrıntı kayıtlı değil']
});
function formatContextReasons(rows,expected,phrase){
 if(!expected||!Array.isArray(rows))return null;
 const current=new Map();
 for(const row of rows)if(typeof row?.symbol==='string'&&row.symbol.trim())
  current.set(row.symbol.trim().toUpperCase(),row);
 const context=[...current.values()].filter(row=>row.code==='context');
 // Only break down a complete, internally consistent report. Older reports
 // may not have per-symbol records, and an unknown detail is not a diagnosis.
 if(context.length!==expected)return null;
 const counts=new Map();
 for(const row of context){
  const detail=Object.hasOwn(contextReasons,row.contextDetail)?row.contextDetail:'unknown';
  counts.set(detail,(counts.get(detail)??0)+1);
 }
 if(counts.size===1&&counts.has('unknown'))return null;
 return phrase('Higher timeframe detail: ','Üst zaman dilimi ayrıntısı: ')+
  Object.entries(contextReasons).filter(([key])=>counts.has(key))
   .map(([key,label])=>phrase(...label)+' '+counts.get(key)).join(' · ');
}
const count=n=>Number.isSafeInteger(n)&&n>=0?n:0;
export function formatAdamScanCoverage(report,phrase=(en)=>en){
 const c=report?.coverage;
 if(!report?.total||!c||!count(c.checked))return phrase('There is no completed scan to explain yet. No missing market was counted as “no setup”.','Henüz açıklanacak tamamlanmış tarama yok. Veri gelmeyen piyasa “kurulum yok” sayılmadı.');
 const scores=[count(c.assessed),count(c.issues),count(c.pending),count(c.closed),count(c.awaitingClose),count(c.expiredAssessments),count(c.expiredSessions)];
 const [done,issues,pending,closed,closing,expired,session]=scores,total=count(report.total);
 const status=[
  pending&&phrase(pending+' pending',pending+' tarama bekliyor'),
  expired&&phrase(expired+' expired evaluations',expired+' eski değerlendirme'),
  session&&phrase(session+' sessions need rechecking',session+' seans yeniden doğrulanacak'),
  closed&&phrase(closed+' closed',closed+' seans kapalı'),
  closing&&phrase(closing+' waiting for candle close',closing+' mum kapanışı bekliyor')
 ].filter(Boolean);
 const reasons=Object.entries(report.dataReasons??{}).filter(([id,n])=>Object.hasOwn(sourceReasons,id)&&count(n)>0&&count(n)<=issues)
  .sort((a,b)=>b[1]-a[1]).slice(0,3);
 return [
  phrase(done+'/'+total+' markets evaluated; '+count(c.checked)+' checked.',done+'/'+total+' piyasa değerlendirildi, '+count(c.checked)+' kontrol edildi.'),
  status.length?status.join(' · '):null,
  issues?phrase(issues+' data issues',issues+' veri sorunu')+(reasons.length?': '+reasons.map(([id,n])=>phrase(...sourceReasons[id])+' '+n).join(' · '):'.'):null,
  formatContextReasons(report.symbolStatus,count(report.dataReasons?.context)<=issues?count(report.dataReasons?.context):0,phrase),
  total>done?phrase('An unevaluated market is not counted as “no setup”.','Değerlendirilemeyen piyasa “kurulum yok” sayılmaz.'):null
 ].filter(Boolean).join('\n');
}
