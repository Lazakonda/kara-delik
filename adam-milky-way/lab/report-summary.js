export const maxReportBytes=5_000_000;
const count=x=>Number.isSafeInteger(x)&&x>=0;
const optional=x=>x===null||Number.isFinite(x);
const dateFormat=new Intl.DateTimeFormat('tr-TR',{dateStyle:'medium',timeZone:'UTC'});
const num=new Intl.NumberFormat('tr-TR',{maximumFractionDigits:6});
function when(seconds){
  if(!count(seconds)||seconds>253402300799)return '';
  return dateFormat.format(seconds*1000);
}
function periodValid(p){
  return p&&count(p.total)&&count(p.resolved)&&p.resolved<=p.total&&count(p.candles)&&optional(p.meanNet)&&optional(p.maxDrawdown);
}
const fmt=x=>Number.isFinite(x)?num.format(x):'hesaplanmadı';

export function summarizeAdamReport(value) {
  if(typeof value!=='string'||value.length>maxReportBytes)throw new Error('En fazla 5 MB boyutunda bir rapor seç.');
  let r;
  try{r=JSON.parse(value.replace(/^\uFEFF/,''));}
  catch{throw new Error('Dosya geçerli JSON değil. Atölye’den indirilen sabit raporu seç.');}
  const source=r?.source,settings=r?.settings,input=r?.input;
  const early=r?.periods?.earlier,later=r?.periods?.later;
  if(r?.version!=='adam-research-1'||typeof source?.symbol!=='string'||!source.symbol.trim()||
      !count(source.intervalMinutes)||source.intervalMinutes<1||!count(input?.candles)||
      !Number.isFinite(settings?.cost?.total)||settings.cost.total<0||!periodValid(early)||!periodValid(later)||
      early.candles+later.candles!==input.candles){
    throw new Error('Bu bir ADAM geçmiş test raporu değil. Atölye → Sabit raporu indir (JSON) seçeneğini kullan.');
  }
  const dates=Array.isArray(input.dates)&&input.dates.length===2?input.dates.map(when):[];
  const sample=dates.length&&dates.every(Boolean)?' · '+dates.join(' – ')+' UTC':'';
  const period=(label,p)=>label+': '+fmt(p.resolved)+' / '+fmt(p.total)+' sonuçlandı. Net ortalama: '+
    (p.meanNet===null?'hesaplanmadı':fmt(p.meanNet)+' R')+
    '. En büyük düşüş: '+(p.maxDrawdown===null?'hesaplanmadı':fmt(p.maxDrawdown)+' R')+'.';
  return [
    source.symbol.trim().replace(/\s+/g,' ').slice(0,80)+' · '+fmt(source.intervalMinutes)+' dk · '+fmt(input.candles)+' mum'+sample,
    'Rapordaki toplam maliyet varsayımı: '+fmt(settings.cost.total)+' baz puan.',
    period('Önceki dönem',early),
    period('Sonraki bağımsız dönem',later),
    later.resolved<20?'Sonraki dönemde 20’den az sonuç var; tutarlılık değerlendirmesi sınırlı.':'',
    'R, başlangıç risk birimidir. Bu özet geçmiş testten alınır; tahmin değildir.',
  ].filter(Boolean).join('\n');
}
