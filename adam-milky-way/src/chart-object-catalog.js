export const chartObjects=Object.freeze([
  ['horizontal','Lines','Horizontal line','Yatay çizgi',1],
  ['vertical','Lines','Vertical line','Dikey çizgi',1],
  ['trend','Lines','Trend line','Trend çizgisi',2],
  ['ray','Lines','Ray','Işın',2],
  ['extended','Lines','Extended line','Uzatılmış çizgi',2],
  ['channel','Lines','Parallel channel','Paralel kanal',3],
  ['arrow','Shapes','Arrow','Ok',2],
  ['rectangle','Shapes','Rectangle','Dikdörtgen',2],
  ['circle','Shapes','Circle','Daire',2],
  ['ellipse','Shapes','Ellipse','Elips',2],
  ['triangle','Shapes','Triangle','Üçgen',3],
  ['fib','Fibonacci','Fibonacci retracement','Fibonacci düzeltmesi',2],
  ['fibextension','Fibonacci','Fibonacci extension','Fibonacci uzatması',3],
  ['priceRange','Measures','Price range','Fiyat aralığı',2],
  ['timeRange','Measures','Time range','Zaman aralığı',2],
  ['datePrice','Measures','Price and time range','Fiyat ve zaman aralığı',2]
].map(([id,group,en,tr,points])=>Object.freeze({id,group,en,tr,points})));

export function readAdamChartObject(text){
  const normalized=String(text??'').normalize('NFC').toLocaleLowerCase('tr').trim()
    .replace(/[.!]+$/u,'').replace(/\s+/gu,' ');
  const match=/^(?:grafikte |grafiğe )?(.+?) (?:çiz|aracını aç)$/u.exec(normalized);
  if(!match)return null;
  const alias={'çizgi':'trend', 'fib':'fib', 'fibonacci':'fib','fibo':'fib','yuvarlak':'circle'};
  return chartObjects.find(o=>o.id===alias[match[1]]||o.tr.toLocaleLowerCase('tr')===match[1]||o.en.toLowerCase()===match[1])??null;
}
