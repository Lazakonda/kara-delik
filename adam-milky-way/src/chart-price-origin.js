// Keep the visibly displayed quote type separate from the historical candle type.
// Biquote does not identify a Historical Bid/Ask/Mid basis in its OHLC response.
export function chartPriceOrigin({source,hasClosed,marketCode,broker,midpoint=false}={},phrase=(en)=>en){
  const label=(en,tr)=>phrase(en,tr);
  if(!source||!hasClosed)return null;
  if(source==='biquote')return {
    source:['Biquote',marketCode].filter(Boolean).join(' · '),
    candles:label('Closed candles: price type unverified','Kapanmış mumlar: fiyat türü teyitsiz'),
    live:midpoint?label('Live quote: bid/ask midpoint','Canlı kotasyon: alış/satış orta fiyatı'):'',
  };
  if(source==='Kraken')return {
    source:label('Kraken spot','Kraken spot'),
    candles:label('Candles: exchange trades','Mumlar: borsada gerçekleşen işlemler'),live:'',
  };
  if(source==='CSV')return {
    source:[label('Local CSV','Yerel CSV'),broker].filter(Boolean).join(' · '),
    candles:label('Imported candles: price type unverified','Aktarılan mumlar: fiyat türü teyitsiz'),live:'',
  };
  return null;
}

export function mountChartPriceOrigin(anchor){
  const doc=anchor.ownerDocument, row=doc.createElement('p');
  row.className='chart-price-origin';row.hidden=true;
  const title=doc.createElement('strong'), detail=doc.createElement('span');
  row.append(title,detail);
  anchor.append(row);
  return (origin,phrase)=>{
    row.hidden=!origin;
    const header=origin?phrase('Source: ','Kaynak: ')+origin.source:'';
    const copy=origin?[origin.candles,origin.live].filter(Boolean).join(' · '):'';
    if(title.textContent!==header)title.textContent=header;
    if(detail.textContent!==copy)detail.textContent=copy;
  };
}
