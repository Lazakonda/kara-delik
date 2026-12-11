export const maxReportBytes=5_000_000;
const count=x=>Number.isSafeInteger(x)&&x>=0;
const optional=x=>x===null||Number.isFinite(x);
function periodValid(p){
  return p&&count(p.total)&&count(p.resolved)&&p.resolved<=p.total&&count(p.candles)&&optional(p.meanNet)&&optional(p.maxDrawdown);
}

export function summarizeAdamReport(value) {
  if(typeof value!=='string'||value.length>maxReportBytes)throw new Error('En fazla 5 MB boyutunda bir rapor seç.');
  let r;
  try{r=JSON.parse(value.replace(/^\uFEFF/,''));}
  catch{throw new Error('Dosya geçerli JSON değil. Atölye’den indirilen sabit raporu seç.');}
  return formatAdamReport(r);
}

export function formatAdamReport(r, locale='tr-TR') {
  const tr=locale==='tr-TR';
  const choose=(en,translated)=>tr?translated:en;
  const datesFormat=new Intl.DateTimeFormat(tr?'tr-TR':'en-GB',{dateStyle:'medium',timeZone:'UTC'});
  const num=new Intl.NumberFormat(tr?'tr-TR':'en-GB',{maximumFractionDigits:6});
  const notDone=choose('not calculated','hesaplanmadı');
  const fmt=x=>Number.isFinite(x)?num.format(x):notDone;
  const when=seconds=>count(seconds)&&seconds<=253402300799?datesFormat.format(seconds*1000):'';
  const source=r?.source,settings=r?.settings,input=r?.input;
  const early=r?.periods?.earlier,later=r?.periods?.later;
  if(r?.version!=='adam-research-1'||typeof source?.symbol!=='string'||!source.symbol.trim()||
      !count(source.intervalMinutes)||source.intervalMinutes<1||!count(input?.candles)||
      !Number.isFinite(settings?.cost?.total)||settings.cost.total<0||!periodValid(early)||!periodValid(later)||
      early.candles+later.candles!==input.candles){
    throw new Error(choose('Select an ADAM frozen backtest report (JSON).','Bu bir ADAM geçmiş test raporu değil. Atölye → Sabit raporu indir (JSON) seçeneğini kullan.'));
  }
  const dates=Array.isArray(input.dates)&&input.dates.length===2?input.dates.map(when):[];
  const sample=dates.length&&dates.every(Boolean)?' · '+dates.join(' – ')+' UTC':'';
  const period=(label,p)=>label+': '+fmt(p.resolved)+' / '+fmt(p.total)+ choose(' resolved. Net mean: ',' sonuçlandı. Net ortalama: ')+
    (p.meanNet===null?notDone:fmt(p.meanNet)+' R')+choose('. Max drawdown: ','. En büyük düşüş: ')+
    (p.maxDrawdown===null?notDone:fmt(p.maxDrawdown)+' R')+'.';
  const outcomeLine=p=>{
    const d=p.disposition;
    if(!d||![d.target,d.stop,d.invalidatedBeforeConfirmation,d.timeoutWithoutConfirmation,d.timeoutAfterConfirmation,
      d.ambiguousBeforeConfirmation,d.ambiguousAfterConfirmation,d.gapBeforeConfirmation,d.gapAfterConfirmation,d.other].every(count)
      ||[d.target,d.stop,d.invalidatedBeforeConfirmation,d.timeoutWithoutConfirmation,d.timeoutAfterConfirmation,
        d.ambiguousBeforeConfirmation,d.ambiguousAfterConfirmation,d.gapBeforeConfirmation,d.gapAfterConfirmation,d.other]
        .reduce((a,b)=>a+b,0)!==p.total) return '';
    return [
      choose('Targets ','Hedef ')+fmt(d.target),choose('Stops ','Stop ')+fmt(d.stop),
      choose('Invalidated before confirmation ','Teyitten önce geçersiz ')+fmt(d.invalidatedBeforeConfirmation),
      choose('Timeouts (before/after confirmation) ','Süre dolumu (teyit öncesi/sonrası) ')+fmt(d.timeoutWithoutConfirmation)+' / '+fmt(d.timeoutAfterConfirmation),
      choose('Ambiguous (before/after) ','Belirsiz (önce/sonra) ')+fmt(d.ambiguousBeforeConfirmation)+' / '+fmt(d.ambiguousAfterConfirmation),
      choose('Gaps (before/after) ','Eksik mum (önce/sonra) ')+fmt(d.gapBeforeConfirmation)+' / '+fmt(d.gapAfterConfirmation),
      ...(d.other?[choose('Other ','Diğer ')+fmt(d.other)]:[]),
    ].join(' · ');
  };
  return [
    source.symbol.trim().replace(/\s+/g,' ').slice(0,80)+' · '+fmt(source.intervalMinutes)+choose(' min · ',' dk · ')+fmt(input.candles)+choose(' candles',' mum')+sample,
    choose('Total assumed cost: ','Rapordaki toplam maliyet varsayımı: ')+fmt(settings.cost.total)+choose(' basis points.',' baz puan.'),
    period(choose('Earlier period','Önceki dönem'),early),outcomeLine(early),
    period(choose('Later independent period','Sonraki bağımsız dönem'),later),outcomeLine(later),
    later.resolved<20?choose('Fewer than 20 resolved cases in the later period; consistency cannot be assessed reliably.',
      'Sonraki dönemde 20’den az sonuç var; tutarlılık değerlendirmesi sınırlı.'):'',
    choose('R is initial risk. This summary describes a historical test, not a forecast.',
      'R, başlangıç risk birimidir. Bu özet geçmiş testten alınır; tahmin değildir.'),
  ].filter(Boolean).join('\n');
}
