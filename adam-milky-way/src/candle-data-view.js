import {chartDataWindow} from './chart-data-window.js?v=99950';

// Preserve market formatting unless rounding hides different prices or a nonzero value.
// Use one precision across the candle, without changing the underlying price series.
export function candlePriceLabels(values,formatPrice,locale){
 const labels=values.map(value=>formatPrice(value));
 if(!values.every(Number.isFinite))return labels;
 const distinct=new Set(values).size;
 if(new Set(labels).size===distinct&&!labels.some((s,i)=>values[i]!==0&&/^-?0$/.test(s)))return labels;
 for(const digits of [8,12,15,17]){
  const format=new Intl.NumberFormat(locale,{maximumSignificantDigits:digits});
  const precise=values.map(format.format);
  if(new Set(precise).size===distinct)return precise;
 }
 return labels;
}

export function candleChangeText(open,close,locale){
 if(!Number.isFinite(open)||!Number.isFinite(close)||open===0)return '—';
 const delta=(close-open)/Math.abs(open);
 if(!Number.isFinite(delta))return '—';
 if(delta!==0&&Math.abs(delta)<.0001){
  const bound=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2}).format(.0001);
  return (delta>0?'+':'−')+'<'+bound;
 }
 return new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2,signDisplay:'exceptZero'}).format(delta);
}

export function mountCandleDataView(doc,{phrase,formatPrice,formatDate,formatTime}){
 const root=doc.createElement('section');root.className='mw-candle-data-view';
 const status=doc.createElement('p'),facts=doc.createElement('dl'),meta=doc.createElement('small');
 status.className='mw-candle-data-status';facts.className='mw-candle-data-facts';meta.className='mw-candle-data-source';
 root.append(status,facts,meta);
 let key='';
 function update(scope,observed){
  const reading=chartDataWindow(scope,observed);
  // A backfill can repair the gap without changing this candle's prices.
  const gapBefore=reading!==null&&observed.gapBefore===true;
  const signature=JSON.stringify([reading,gapBefore,phrase('Data window','Veri penceresi')]);
  if(signature===key)return;key=signature;
  facts.hidden=!reading;
  const label=reading?.closed===true?phrase('Closed candle','Kapanmış mum'):
   reading?phrase('Open candle · values can change','Açık mum · değerler değişebilir'):phrase('No verified candle in this view.','Bu görünümde doğrulanmış mum yok.');
  status.textContent=gapBefore?label+phrase(' · Time gap before',' · Öncesinde zaman boşluğu'):label;
  if(!reading){facts.replaceChildren();meta.textContent='';return;}
  meta.textContent=[reading.symbol,reading.source,reading.minutes+phrase('m',' dk')].join(' · ');
  const [open,high,low,close]=candlePriceLabels([reading.open,reading.high,reading.low,reading.close],
   value=>formatPrice(value,reading.symbol),phrase('en-US','tr-TR'));
  const rows=[
   [phrase('Date','Tarih'),formatDate(reading.time)],
   [phrase('Candle open time','Mum açılış saati'),formatTime(reading.time)],
   [phrase('Open','Açılış'),open],
   [phrase('High','En yüksek'),high],
   [phrase('Low','En düşük'),low],
   [phrase('Close','Kapanış'),close],
   [phrase('Volume','Hacim'),reading.volume===null?'—':new Intl.NumberFormat(phrase('en','tr-TR'),{maximumSignificantDigits:15}).format(reading.volume)]
  ];
  facts.replaceChildren(...rows.flatMap(([label,value])=>{
   const term=doc.createElement('dt'),data=doc.createElement('dd');
   term.textContent=label;data.textContent=value;return [term,data];
  }));
 }
 update(null,null);
 return {element:root,update};
}
