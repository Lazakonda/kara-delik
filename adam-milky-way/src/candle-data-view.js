import {chartDataWindow} from './chart-data-window.js?v=99950';
export function mountCandleDataView(doc,{phrase,formatPrice,formatDate,formatTime}){
 const root=doc.createElement('section');root.className='mw-candle-data-view';
 const status=doc.createElement('p'),facts=doc.createElement('dl'),meta=doc.createElement('small');
 status.className='mw-candle-data-status';facts.className='mw-candle-data-facts';meta.className='mw-candle-data-source';
 root.append(status,facts,meta);
 let key='';
 function update(scope,observed){
  const reading=chartDataWindow(scope,observed);
  const signature=JSON.stringify([reading,phrase('Data window','Veri penceresi')]);
  if(signature===key)return;key=signature;
  facts.hidden=!reading;
  status.textContent=reading?.closed===true?phrase('Closed candle','Kapanmış mum'):
   reading?phrase('Open candle · values can change','Açık mum · değerler değişebilir'):phrase('No verified candle in this view.','Bu görünümde doğrulanmış mum yok.');
  if(!reading){facts.replaceChildren();meta.textContent='';return;}
  meta.textContent=[reading.symbol,reading.source,reading.minutes+phrase('m',' dk')].join(' · ');
  const price=value=>formatPrice(value,reading.symbol);
  const rows=[
   [phrase('Date','Tarih'),formatDate(reading.time)],
   [phrase('Candle open time','Mum açılış saati'),formatTime(reading.time)],
   [phrase('Open','Açılış'),price(reading.open)],
   [phrase('High','En yüksek'),price(reading.high)],
   [phrase('Low','En düşük'),price(reading.low)],
   [phrase('Close','Kapanış'),price(reading.close)],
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
