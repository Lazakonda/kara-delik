export const chartObjects=Object.freeze([
  ['text','Notes','Text note','Metin',1],
  ['horizontal','Lines','Horizontal line','Yatay çizgi',1],
  ['vertical','Lines','Vertical line','Dikey çizgi',1],
  ['trend','Lines','Trend line','Trend çizgisi',2],
  ['ray','Lines','Ray','Işın',2],
  ['extended','Lines','Extended line','Uzatılmış çizgi',2],
  ['cycle','Lines','Cycle lines','Döngü çizgileri',2],
  ['channel','Channels','Parallel channel','Paralel kanal',3],
  ['regression','Channels','Regression channel','Regresyon kanalı',2],
  ['stddev','Channels','Standard deviation channel','Standart sapma kanalı',2],
  ['andrews','Channels',"Andrews’ pitchfork",'Andrews yabası',3],
  ['gannline','Gann','Gann line','Gann çizgisi',2],
  ['gannfan','Gann','Gann fan','Gann yelpazesi',2],
  ['ganngrid','Gann','Gann grid','Gann ızgarası',2],
  ['arrow','Shapes','Arrow','Ok',2],
  ['rectangle','Shapes','Rectangle','Dikdörtgen',2],
  ['circle','Shapes','Circle','Daire',2],
  ['ellipse','Shapes','Ellipse','Elips',2],
  ['triangle','Shapes','Triangle','Üçgen',3],
  ['fib','Fibonacci','Fibonacci retracement','Fibonacci düzeltmesi',2],
  ['fibextension','Fibonacci','Fibonacci extension','Fibonacci uzatması',3],
  ['fibtime','Fibonacci','Fibonacci time zones','Fibonacci zaman dilimleri',2],
  ['fibarcs','Fibonacci','Fibonacci arcs','Fibonacci yayları',2],
  ['fibfan','Fibonacci','Fibonacci fan','Fibonacci yelpazesi',2],
  ['fibchannel','Fibonacci','Fibonacci channel','Fibonacci kanalı',3],
  ['elliott5','Elliott','Elliott impulse wave','İtici Elliott dalgası',6],
  ['elliott3','Elliott','Elliott corrective wave','Düzeltici Elliott dalgası',4],
  ['priceRange','Measures','Price range','Fiyat aralığı',2],
  ['timeRange','Measures','Time range','Zaman aralığı',2],
  ['datePrice','Measures','Price and time range','Fiyat ve zaman aralığı',2]
].map(([id,group,en,tr,points])=>Object.freeze({id,group,en,tr,points})));

export const gannChartObject=id=>id==='gannline'||id==='gannfan'||id==='ganngrid';

export function normalizeChartNote(value){
  return typeof value==='string'&&!/[\p{Cc}\p{Cf}]/u.test(value)&&value.trim().length<=100?value.normalize('NFC').trim():'';
}
function normalizedCommand(text){
  return String(text??'').normalize('NFC').toLocaleLowerCase('tr').trim()
    .replace(/[.!]+$/u,'').replace(/\s+/gu,' ');
}
function findChartObject(name){
  const alias={'çizgi':'trend', 'fib':'fib', 'fibonacci':'fib','fibo':'fib','yuvarlak':'circle','andrew':'andrews','fibonacci saat dilimleri':'fibtime','fib yayı':'fibarcs','fib yayları':'fibarcs','fibonacci yayı':'fibarcs','fibonacci genişlemesi':'fibextension','eş uzaklıklı kanal':'channel','oklu çizgi':'arrow','elliott':'elliott5','elliott dalgası':'elliott5','not':'text','metin notu':'text'};
  return chartObjects.find(o=>o.id===alias[name]||o.tr.toLocaleLowerCase('tr')===name||o.en.toLowerCase()===name)??null;
}

export function readAdamChartObject(text){
  const match=/^(?:grafikte |grafiğe )?(.+?) (?:çiz|aracını aç)$/u.exec(normalizedCommand(text));
  return match?findChartObject(match[1]):null;
}
export function readAdamChartObjectRemoval(text){
  const value=normalizedCommand(text);
  const match=/^(?:grafikten )?(.+?)(?: grafikten)? (?:kaldır|kaldir|sil|remove)$/u.exec(value)||
    /^remove (.+?)(?: from (?:the )?chart)?$/u.exec(value);
  const name=match?.[1]?.replace(/ (?:çizimini|çizgilerini|nesnesini)$/u,'');
  return name?findChartObject(name):null;
}
export function readAdamChartClarification(text){
  const value=normalizedCommand(text);
  if(/^(?:grafikte|grafiğe) (?:çiz|ciz|işaretle)$/u.test(value))return 'draw';
  if(value==='obp')return 'obp';
  return null;
}
