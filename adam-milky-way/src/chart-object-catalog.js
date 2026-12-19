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

// Exact tool labels and aliases only. This parser selects a mode, never a point.
const drawingToolKey=value=>String(value??'').normalize('NFD').toLowerCase().replace(/\p{M}/gu,'')
  .replaceAll('ı','i').replace(/[’']/gu,'').replace(/[-–]/gu,' ').trim().replace(/\s+/gu,' ');
const drawingAliases={
  text:['not','metin notu','text','note'],
  horizontal:['yatay','horizontal','hline'],vertical:['dikey','vertical','vline'],
  trend:['cizgi','trend','trendline','trend hatti'],ray:['isin','trend isini'],
  extended:['uzatilmis','uzun cizgi','extended trend line'],cycle:['dongu','dongu cizgisi','cycle line'],
  channel:['es uzaklikli kanal','parallel'],regression:['regresyon','linear regression channel'],
  stddev:['standart sapma','stddev channel'],andrews:['andrew','andrews','pitchfork','andrew yabasi'],
  gannline:['gann line'],gannfan:['gann fan'],ganngrid:['gann grid'],
  arrow:['oklu cizgi','ok isareti'],rectangle:['rectangle','dikdortgen sekli'],
  circle:['yuvarlak','cember'],ellipse:['oval'],triangle:['ucgen sekli'],
  fib:['fib','fibo','fibonacci','fib retracement'],fibextension:['fib uzatmasi','fibonacci genislemesi','fib extension'],
  fibtime:['fibonacci saat dilimleri','fib zaman','fib time zones'],fibarcs:['fib yayi','fib yaylari','fibonacci yayi','fib arcs'],
  fibfan:['fib yelpazesi','fib fan'],fibchannel:['fib kanali','fib channel'],
  elliott5:['elliott','elliott dalgasi','elliott 5','elliott 5 dalgasi','itici elliott'],
  elliott3:['elliott 3','elliott 3 dalgasi','duzeltici elliott'],
  priceRange:['fiyat mesafesi','fiyat olcumu'],timeRange:['sure araligi','zaman olcumu'],
  datePrice:['zaman ve fiyat araligi','price date range','date and price range'],
};
const drawingToolsByLabel=new Map(chartObjects.flatMap(object=>
  [object.tr,object.en,...(drawingAliases[object.id]??[])].map(label=>[drawingToolKey(label),object])));
const commandName=value=>value.replace(/ (?:araci(?:ni)?|cizim araci(?:ni)?|tool)$/u,'').trim();
function drawingToolFor(name){
  const key=commandName(name);
  const exact=drawingToolsByLabel.get(key);
  if(exact)return exact;
  // Accusative forms are accepted only when the stripped noun is an exact label.
  for(const ending of ['sini','sunu','yi','yu','ni','nu','i','u']){
    const match=key.endsWith(ending)&&drawingToolsByLabel.get(key.slice(0,-ending.length));
    if(match)return match;
  }
  return null;
}
export function readAdamChartObject(text){
  if(typeof text!=='string'||text.length>160||/[\p{Cc}\p{Cf}]/u.test(text))return null;
  const value=drawingToolKey(text.trim().replace(/[.!?]+$/u,'')).replace(/^(?:(?:adam|lutfen|simdi|bana|please) )+/u,'')
    .replace(/ (?:lutfen|please)$/u,'')
    .replace(/ (?:cizer misin|acar misin|secer misin|baslatir misin)$/u,part=>
      ' '+({'cizer misin':'ciz','acar misin':'ac','secer misin':'sec','baslatir misin':'baslat'}[part.trim()]));
  const drawing=/^(?:grafikte |grafige )?(.+?)(?: grafikte| grafige)? (?:ciz|yerlestir)$/u.exec(value);
  if(drawing)return drawingToolFor(drawing[1]);
  const tool=/^(?:grafikte |grafige )?(?:cizim araci olarak (.+?)|(.+?) (?:cizim )?araci(?:ni)?) (?:ac|sec|baslat)$/u.exec(value);
  if(tool)return drawingToolFor(tool[1]??tool[2]);
  const english=/^draw (?:a |an |the )?(.+?)(?: on (?:the )?chart)?$/u.exec(value)||
    /^(?:open|select|activate) (?:a |an |the )?(.+?) (?:drawing )?tool(?: on (?:the )?chart)?$/u.exec(value);
  return english?drawingToolFor(english[1]):null;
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
