const norm=s=>String(s??'').toLocaleLowerCase('tr').replaceAll('ı','i').normalize('NFD').replace(/\p{M}/gu,'')
 .replace(/[^a-z0-9/ _.-]+/g,' ').trim().replace(/\s+/g,' ');
const key=s=>norm(s).replace(/[^a-z0-9]/g,'');
const limits=Object.freeze({
 context:['higher timeframe data missing','üst zaman dilimi eksik'],
 candles:['missing or interrupted candles','mumlar eksik veya kesintili'],
 stale:['stale candles','mumlar güncel değil'],
 provider:['provider declined or failed','veri kaynağı isteği karşılayamadı'],
 connection:['connection or timeout','bağlantı veya zaman aşımı'],
 integrity:['market or price mismatch','sembol veya fiyat uyuşmazlığı'],
 refresh:['scan needs a refresh','tarama yenilenmeli'],
 unknown:['data issue not verified in more detail','veri sorununun ayrıntısı doğrulanmadı'],
 checked:['evaluated','değerlendirildi'],
 closed:['session closed, provider confirmed','seans kapalı, kaynak teyitli'],
 'session-open':['reopened, waiting for a candle close','seans açıldı, mum kapanışı bekleniyor'],
 'session-expired':['session needs rechecking','seans yeniden doğrulanacak'],
 expired:['evaluation expired','değerlendirme eskidi'],
 deferred:['check is deferred','kontrol ertelendi'],
 'not-started':['no check started in this scan','bu taramada kontrol başlamadı'],
});
const contextDetails=Object.freeze({
 'not-configured':['direct H1 is not configured for this market','bu sembolde doğrudan H1 okuması yapılandırılmamış'],
 'provider-limit':['provider rate limit','sağlayıcı sorgu sınırı'],
 conflict:['the candle records did not match','mum kayıtları uyuşmadı'],
 overlap:['too few matching candles','eşleşen mum sayısı yetersiz'],
 gaps:['higher timeframe history has gaps','üst zaman dilimi geçmişi kesintili'],
 connection:['the request did not complete','üst zaman dilimi isteği tamamlanamadı'],
});
export function readScanSymbolCoverage(input){
 const t=norm(input).replace(/^(?:(?:adam|lutfen|bana) )+/,'');
 if(/\b(?:emir|alarm|islem|al|sat|sil|iptal|acma|kapat|tp|sl)\b/.test(t))return null;
 if(/^(?:taramada )?hangi (?:semboller|piyasalar)(?: (?:degerlendirilemedi|taranmadi|atlandi|elendi|verisiz|eksik|veri sorunu yasadi))$/.test(t))
  return {kind:'examples'};
 const target=t.match(/^(?:taramada (?:neden )?)?([a-z0-9/._-]{2,18}) (?:taramada )?(?:(?:neden )?(?:degerlendirilemedi|taranmadi|atlandi|elendi)|tarama (?:durumu|sebebi))$/)?.[1];
 return target?{kind:'symbol',target}:null;
}
function numericContext(row,phrase){
 const e=row.contextEvidence;
 const matches=row.contextDetail==='overlap',required=matches?18:24;
 if(row.code!=='context'||(!matches&&row.contextDetail!=='gaps')||!['H1','H4'].includes(e?.interval)||
   e.required!==required||!Number.isSafeInteger(e.observed)||e.observed<0||e.observed>=required)return '';
 const count=e.interval+': '+e.observed+'/'+required+' ';
 return count+(matches?phrase('exact candle matches','birebir mum eşleşmesi'):phrase('closed candles in window','penceredeki kapanmış mum'));
}
const label=(code,phrase)=>Object.hasOwn(limits,code)?phrase(...limits[code]):'';
export function formatScanSymbolCoverage(request,report,phrase=(en)=>en){
 if(!request||!Array.isArray(report?.symbolStatus)||!report.symbolStatus.length)return phrase('There is no scan record to examine yet.','Henüz incelenebilecek tarama kaydı yok.');
 const rows=report.symbolStatus.filter(row=>typeof row?.symbol==='string'&&label(row.code,phrase));
 if(request.kind==='symbol'){
  const matching=rows.filter(row=>key(row.symbol)===key(request.target));
  if(matching.length!==1)return matching.length?phrase('Use the full listed symbol.','Katalogdaki tam sembolü yaz.'):
   phrase('That symbol is not in the scope of this scan.','Bu sembol bu taramanın kapsamında değil.');
  const row=matching[0];
  const origin=row.source==='Kraken'||row.source==='biquote'?row.source:'';
  const detail=row.code==='context'&&Object.hasOwn(contextDetails,row.contextDetail)?phrase(...contextDetails[row.contextDetail]):'';
  return [row.symbol,origin,label(row.code,phrase),detail,numericContext(row,phrase)].filter(Boolean).join(' · ');
 }
 const issues=rows.filter(row=>['context','candles','stale','provider','connection','integrity','refresh','unknown'].includes(row.code));
 if(!issues.length)return phrase('No recorded data failures in this scan. Unchecked markets are not counted.','Bu taramada kayda geçmiş veri sorunu yok. Henüz kontrol edilmeyenler buna dahil değil.');
 return [phrase('Examples from this scan','Bu taramadan örnekler')+' · '+issues.length+' '+phrase('recorded data issues','kayıtlı veri sorunu'),
  ...issues.slice(0,5).map(row=>row.symbol+' · '+label(row.code,phrase))].join('\n');
}
