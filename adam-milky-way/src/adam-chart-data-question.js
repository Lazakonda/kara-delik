const key = value => String(value??'').toLocaleLowerCase('tr').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
const questions = new Set([
  'grafik canli mi','bu grafik canli mi','grafik guncel mi','bu grafik guncel mi',
  'grafik verisi nereden geliyor','bu grafik verisi nereden geliyor','grafik veri kaynagi','grafik veri kaynagi nedir',
  'bu mum verisi ne kadar guncel','mum verisi ne kadar guncel','mum verisi guncel mi',
  'son kapanmis mum ne zaman','son mum ne zaman kapandi','son mum kapanisi ne zaman',
  'is this chart live','is the chart live','where does this chart data come from','chart data source',
  'how current is the candle data','when did the last candle close',
]);
export function isAdamChartDataQuestion(value) {return questions.has(key(value));}

export function readAdamDataTimingQuestion(value){
  const text=key(value).replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
  // A countdown is about the open bar on this chart, not the time of
  // the last verified close, a feed delay, or a request to set an alert.
  if(typeof value==='string'&&value.length<=120&&/^[\p{L}\p{M} \t]+[.?]?$/u.test(value.trim())){
    const q=text.replace(/^(?:bu|su anki|simdiki|mevcut|son) /,'');
    if(/^mum(?:un)? (?:kapanisina|kapanmasina) (?:(?:daha )?(?:ne kadar(?: sure)?|kac (?:dakika|dk|saniye|sn|saat)) (?:kaldi|var)|kalan (?:sure|zaman|saat)(?: ne kadar| nedir)?)$/.test(q)||
       /^mum (?:(?:kac (?:dakika|dk|saniye|sn|saat)|ne kadar) sonra|ne zaman|saat kacta) (?:kapanir|kapaniyor|kapanacak)$/.test(q)||
       /^(?:(?:how long|how much time|how many seconds|time)(?: (?:is )?left)? until (?:(?:this|the|the current) candle closes|candle close)|when (?:will|does) (?:this|the|the current) candle close)$/.test(text))
      return /\b(?:saniye|sn|seconds)\b/.test(text)?'candle-seconds':'candle-left';
  }
  if(/^(?:(?:bu )?(?:grafik|grafik verisi|veri|veriler) gecikmeli mi|(?:grafik verisi|fiyat verisi|veri) kac (?:dakika|saniye) gecikiyor|gecikme var mi|veri gecikmesi (?:ne kadar|kac)|is (?:this |the )?(?:chart|data|feed) delayed|how delayed is (?:the )?(?:chart|data|feed))$/.test(text))
    return 'delay';
  if(/^(?:(?:grafikteki )?son veri ne zaman (?:geldi|alindi)|veri (?:en son )?ne zaman (?:geldi|alindi)|when was (?:the )?(?:last )?data received|(?:son |canli |son canli )?kotasyon (?:ne zaman geldi|ne zaman alindi)|when did (?:the )?(?:last |live )?quote arrive)$/.test(text))
    return 'received';
  return null;
}

export function adamDataTimingRows({symbol,interval,readiness,quoteTime,quoteReceivedAt,checkedTime,checkedAt,closedWindowGap},phrase,timeLabel){
  if(!symbol||!interval||!readiness?.visible)return [phrase('There is no single readable candle chart in this view.',
    'Bu görünümde okunabilecek tek bir mum grafiği yok.')];
  const quote=Number.isFinite(quoteTime)&&quoteTime>0;
  const quoteReceipt=quote&&Number.isFinite(quoteReceivedAt)&&quoteReceivedAt>0&&
    Number.isFinite(checkedTime)&&quoteReceivedAt<=checkedTime;
  return [symbol+' · '+interval+phrase('m',' dk'),readiness.headline,readiness.detail,
    closedWindowGap===true?phrase(
      'The recent closed-candle sequence has a gap. Its cause is not verified; this is not evidence the market is closed.',
      'Son kapanmış mum dizisinde boşluk var. Sebebi doğrulanmadı; bu durum piyasanın kapalı olduğunu göstermez.'):'',
    quote?phrase('Live quote at check: ','Kontrol sırasındaki canlı kotasyon: ')+timeLabel(quoteTime)+
      phrase(' (provider event time)',' (sağlayıcının fiyat olay saati)'):
      phrase('No verified live quote at check.','Kontrol sırasında doğrulanmış canlı kotasyon yok.'),
    quoteReceipt?phrase('Same quote received by this browser: ','Aynı kotasyonun tarayıcıya geliş saati: ')+timeLabel(quoteReceivedAt):'',
    checkedAt?phrase('Checked: ','Kontrol: ')+checkedAt:'',
    Number.isFinite(readiness.fetchedAt)?phrase('The data receipt above is for the closed-candle series, not the quote.',
      'Verinin alındığı saat kapanmış mum dizisine aittir, kotasyona değil.'):'',
    phrase('Provider latency was not measured.','Sağlayıcı gecikmesi ölçülmedi.'),
  ].filter(Boolean);
}

const identityQuestions=new Set([
  'hangi paritedeyiz','hangi semboldeyiz','hangi enstrumandayiz','bu hangi grafik',
  'hangi grafik acik','hangi parite acik','hangi sembol acik','acik grafik hangisi',
  'hangi zaman dilimindeyiz','hangi periyottayiz','zaman dilimi ne','zaman dilimi nedir',
  'grafik kac dakikalik','bu grafik kac dakikalik','grafigin zaman dilimi ne','grafik periyodu ne',
  'which symbol is open','what chart is open','what symbol is this','what timeframe is it',
  'what timeframe is this chart','which timeframe is open',
]);
export function isAdamChartIdentityQuestion(value){
  return identityQuestions.has(key(value).replace(/^(?:(?:adam|lutfen|bana|please|su an|simdi) )+/,''));
}

export function adamChartIdentityText(scope,phrase){
  if(scope.kind==='paired')return phrase('Two charts are open. Return to a single chart and ask again.',
    'Yan yana iki grafik açık. Tek grafik görünümüne dönüp tekrar sor.');
  if(scope.kind!=='chart')return phrase('I cannot verify a symbol and timeframe in this view.',
    'Bu görünümde sembolü ve zaman dilimini doğrulayamıyorum.');
  const min=Number(scope.interval);
  const period=min%1440===0?min/1440+phrase('d',' gün'):min%60===0?min/60+phrase('h',' sa'):min+phrase('m',' dk');
  return [phrase('Open chart: ','Açık grafik: ')+scope.symbol,period,
    scope.feed==='CSV'?phrase('Local CSV','Yerel CSV'):scope.feed,
    scope.replay?phrase('Candle replay','Mum tekrarı'):null].filter(Boolean).join(' · ');
}

export function isAdamLiveQuoteQuestion(value){
  const text=key(value).replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
  return /^(?:(?:(?:su an(?:ki)?|suanki|simdiki|guncel|anlik|canli) )?fiyat (?:kac|nedir|ne kadar)|(?:anlik|canli|guncel) fiyati (?:goster|soyle)|(?:what is (?:the )?)?(?:live|current) price|(?:show|tell me) (?:the )?(?:live|current) price)$/.test(text);
}

export function adamLiveQuoteRows({symbol,feed,quote},phrase,priceText,timeLabel){
  const header=[symbol,feed].filter(Boolean).join(' · ');
  const value=quote?phrase('Last live midpoint: ','Son canlı orta fiyat: ')+priceText(quote.price)+
    ' · '+phrase('Quote time: ','Kotasyon zamanı: ')+timeLabel(quote.timestamp/1000):
    phrase('No verified live quote for this chart. I am not using a candle close as its live price.',
      'Bu grafik için doğrulanmış canlı kotasyon yok. Mum kapanışını canlı fiyat olarak kullanmıyorum.');
  return [header,value].filter(Boolean);
}

export function adamChartDataRows({symbol,interval,readiness,streaming=false,checkedAt},phrase){
  if(!symbol||!interval||!readiness?.visible)return [phrase('Open a candle chart to check its data.','Verisini kontrol etmek için bir mum grafiği aç.')];
  const rows=[
    symbol+' · '+interval+phrase('m',' dk'),
    readiness.headline,
    readiness.detail,
    checkedAt?phrase('Checked: ','Kontrol: ')+checkedAt:'',
  ];
  if(readiness.lastClosed!==null)rows.push(
    streaming && readiness.kind==='latest'?phrase(
      'A live quote is available separately; the time above is a closed candle.',
      'Ayrı bir canlı kotasyon var; yukarıdaki saat kapanmış muma ait.'):
      phrase('This is closed-candle information, not a live price quote.',
      'Bu, kapanmış mum bilgisidir; canlı fiyat kotasyonu değildir.'));
  return rows.filter(Boolean);
}
export function adamPreviousUtcRanges(bars,interval){
		const step=Number(interval)*60,day=86400,week=7*day;
		if(!Array.isArray(bars)||!bars.length||!Number.isInteger(step)||step<=0||day%step) return {day:null,week:null};
		const at=bars.at(-1)?.[0];
		if(!Number.isSafeInteger(at)||at%step!==0) return {day:null,week:null};
		const find=(start,end)=>{
				const group=bars.filter(bar=>Array.isArray(bar)&&bar[0]>=start&&bar[0]<end);
				if(group.length!==(end-start)/step) return null;
				let high=-Infinity,low=Infinity;
				for(let i=0;i<group.length;i++){
						const bar=group[i],time=bar[0],h=bar[2],l=bar[3];
						if(time!==start+i*step||![bar[1],h,l,bar[4]].every(Number.isFinite)||
              !(l>0)||h<Math.max(bar[1],bar[4])||l>Math.min(bar[1],bar[4])) return null;
						high=Math.max(high,h);low=Math.min(low,l);
				}
				return {start,end,high,low};
		};
		const dayStart=Math.floor(at/day)*day;
		const weekStart=Math.floor((at+3*day)/week)*week-3*day;
		return {day:find(dayStart-day,dayStart),week:find(weekStart-week,weekStart)};
}
