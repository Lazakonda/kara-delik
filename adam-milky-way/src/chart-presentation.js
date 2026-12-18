export const chartPresentations=Object.freeze([
  ['candles','Candlesticks','Mum'],['line','Line','Çizgi'],['area','Area','Alan'],
  ['markers','Line with markers','İşaretli çizgi'],['stepped','Step line','Basamaklı çizgi'],
  ['ohlc','OHLC bars','OHLC çubuk'],['hollow','Hollow candles','Boş mum'],['heikin','Heikin Ashi','Heikin Ashi'],
  ['baseline','Baseline','Baz çizgisi'],['columns','Price columns','Fiyat sütunları'],
]);

export function mountChartPresentations(container,onChange){
  const doc=container.ownerDocument,select=doc.createElement('select');
  select.className='chart-presentation-picker';
  container.querySelectorAll('button[data-chart-type]').forEach(el=>el.remove());
  for(const [value,en,tr] of chartPresentations){
    const option=doc.createElement('option');
    option.value=value;option.textContent=en;option.dataset.tr=tr;
    select.append(option);
    const button=doc.createElement('button');
    button.type='button';button.dataset.chartType=value;button.dataset.tr=tr;button.textContent=en;
    button.className='chart-presentation-shortcut';
    button.setAttribute('aria-pressed',String(value==='candles'));
    container.append(button);
  }
  container.prepend(select);
  function choose(type){
    if(!chartPresentations.some(([id])=>id===type))return;
    select.value=type;
    container.querySelectorAll('button[data-chart-type]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.chartType===type)));
    onChange(type);
  }
  select.addEventListener('change',()=>choose(select.value));
  container.addEventListener('click',event=>choose(event.target.closest('button')?.dataset.chartType));
  return phrase=>select.setAttribute('aria-label',phrase('Chart type','Grafik türü'));
}

// Visual transformation only. Actual market candles remain unchanged for
// alerts, analysis, cursor readings and recorded prices.
export function heikinAshiBars(bars,interval){
  const period=Number(interval)*60;
  let previous=null;
  return bars.map(([time,open,high,low,close])=>{
    const hc=(open+high+low+close)/4;
    const carry=previous&&period>0&&time-previous[0]<=period*1.12;
    const ho=carry?(previous[1]+previous[4])/2:(open+close)/2;
    return previous=[time,ho,Math.max(high,ho,hc),Math.min(low,ho,hc),hc];
  });
}
