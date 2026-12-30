const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
export function readCandleDirectionQuestion(value){
  if(typeof value!=='string'||value.length>140||/["'“”‘’«»`]/u.test(value))return null;
  const text=key(value);
  const tr=text.match(/^son (\d{1,3}) (?:(?:kapanmis|kapanan) )?mum(?:un|dan|larin|lardan)? (?:(?:kaci|kac tanesi) (yesil|kirmizi|yatay)(?: kapandi)?|yon dagilimi(?: nedir| ne)?)$/) ??
    text.match(/^son (\d{1,3}) (?:(?:kapanmis|kapanan) )?mumda kac (yesil|kirmizi|yatay)(?: mum)? var$/);
  const en=text.match(/^(?:direction of the )?last (\d{1,3}) (?:closed )?candles(?: (green|red|flat))?$/) ??
    text.match(/^how many of the last (\d{1,3}) (?:closed )?candles (?:are|were) (green|red|flat)$/);
  const enReversed=text.match(/^how many (green|red|flat) (?:closed )?candles in the last (\d{1,3})$/);
  const match=tr??en??(enReversed?[enReversed[0],enReversed[2],enReversed[1]]:null);if(!match)return null;
  const limit=Number(match[1]);
  if(!Number.isSafeInteger(limit)||limit<1||limit>100)return null;
  return {limit,focus:({yesil:'up',green:'up',kirmizi:'down',red:'down',yatay:'flat',flat:'flat'})[match[2]]??null};
}
export function candleDirectionStats(bars,{limit,cadence,now}={}){
  if(!Array.isArray(bars)||!Number.isInteger(limit)||limit<1||limit>100||
    !Number.isSafeInteger(cadence)||cadence<=0||!Number.isFinite(now))return null;
  const counts={up:0,down:0,flat:0};
  let checked=0,invalid=0,open=0,gaps=0,firstOpen=null,lastClose=null,previous=null;
  for(const row of bars.slice(-limit)){
    if(!Array.isArray(row)||!Number.isSafeInteger(row[0])||row[0]<=0){invalid++;continue;}
    const [at,o,h,l,c]=row;
    if(previous!==null){
      if(at<=previous)return null;
      if(at-previous!==cadence)gaps++;
    }
    previous=at;
    if(at+cadence>now){open++;continue;}
    if(![o,h,l,c].every(Number.isFinite)||l>Math.min(o,c)||h<Math.max(o,c)){invalid++;continue;}
    firstOpen??=at;lastClose=at+cadence;
    counts[c>o?'up':c<o?'down':'flat']++;checked++;
  }
  return {limit,checked,invalid,open,gaps,firstOpen,lastClose,counts};
}
export function formatCandleDirectionStats(stats,request,{phrase=en=>en,time=String}={}){
  if(!stats?.checked)return null;
  const labels={up:phrase('Up','Yükseliş'),down:phrase('Down','Düşüş'),flat:phrase('Flat','Yatay')};
  const target=request.focus&&Object.hasOwn(labels,request.focus)?request.focus:null;
  return [
    phrase('Closed candles counted: ','Sayılan kapanmış mum: ')+stats.checked+' / '+stats.limit,
    phrase('Window: ','Aralık: ')+time(stats.firstOpen)+' – '+time(stats.lastClose),
    target?labels[target]+': '+stats.counts[target]+' / '+stats.checked:'',
    Object.keys(labels).map(key=>labels[key]+' '+stats.counts[key]).join(' · '),
    stats.gaps?phrase('Time gaps in the sample: ','Örnekte zaman boşluğu: ')+stats.gaps:'',
    stats.invalid?phrase('Invalid rows excluded: ','Dışarıda bırakılan geçersiz satır: ')+stats.invalid:'',
    stats.open?phrase('Open candles excluded: ','Dışarıda bırakılan açık mum: ')+stats.open:'',
    phrase('These are historical counts, not a forecast.','Bunlar geçmiş sayımlardır, tahmin değildir.'),
  ].filter(Boolean);
}
