const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const asks=new Set(['son kapanmis mumu oku','son kapanmis mumun ohlc si','son mumun ohlc si',
  'son mumun ohlc degerleri','son kapanmis mumun fiyatlari','son kapanmis mum acilis kapanis',
  'read the last closed candle','last closed candle ohlc','last candle ohlc']);
// Corrections select exactly one readable field, never an action chain.
export function readAdamCloseCorrection(value){
  if(typeof value!=='string'||value.length>140||/["'“”‘’«»`]/u.test(value))return null;
  const text=key(value).replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
  if(/^(?:(?:fiyati|kapanis fiyatini|fiyatini) degil (?:en )?son (?:kapanan |kapanmis )?mumun kapanis (?:saatini|zamanini) (?:soyle|goster|ver)|not (?:the )?(?:price|closing price) (?:tell me|show me) (?:when the last (?:closed )?candle closed|the (?:close time|closing time) of the last (?:closed )?candle))$/.test(text))return 'close-time';
  if(/^(?:(?:saatini|zamanini|kapanis saatini|kapanis zamanini) degil (?:en )?son (?:kapanan |kapanmis )?mumun kapanis (?:fiyatini|degerini) (?:soyle|goster|ver)|not (?:the )?(?:(?:close|closing) )?time (?:tell me|show me) (?:the )?(?:close|closing) price of (?:the )?last (?:closed )?candle)$/.test(text))
    return 'close-price-only';
  return null;
}
export function readAdamClosedCandleIntent(value){
  const correction=readAdamCloseCorrection(value);if(correction)return correction;
  const text=key(value).replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
  if(/^(?:son (?:kapanan |kapanmis )?mum onceki (?:mumun )?kapanis(?:a gore|ina gore|indan) (?:bosluklu mu|yukarida mi|asagida mi) acildi|son (?:kapanan |kapanmis )?mumun onceki kapanisa gore acilis farki (?:kac|ne|nedir|ne kadar)|(?:did the last closed candle (?:gap at the open|open (?:above|below) the previous close)|last closed candle opening gap))$/.test(text))
    return 'opening-gap';
  const compare=/^son (?:kapanan |kapanmis )?mumun (govdesi|araligi) onceki mum(?:dan|unkinden) (?:daha )?(?:buyuk|genis|uzun|kucuk|dar|kisa) m[ui]$/.exec(text) ??
    /^son iki (?:kapanan |kapanmis )?mumun (govdesini|govdelerini|araligini|araliklarini) karsilastir$/.exec(text) ??
    /^compare (?:the )?(?:body|range) of (?:the )?last two closed candles$/.exec(text);
  if(compare)return (compare[1]??text).includes('govde')||text.startsWith('compare the body')||text.startsWith('compare body')?'body':'range';
  if(/^(?:son (?:kapanan |kapanmis )?mum onceki mumdan (?:daha )?(?:buyuk|kucuk|genis|dar) m[ui]|son iki (?:kapanmis )?mumu karsilastir|is the last closed candle bigger than the previous one)$/.test(text))
    return 'measure';
  if(asks.has(text))return 'ohlc';
  if(/^(?:(?:(?:en )?son (?:kapanan |kapanmis )?|kapanmis son )mumun hacmi (?:kac|ne|nedir|ne kadar)|(?:what (?:is|was) the )?volume of the last closed candle|last closed candle volume)$/.test(text))
    return 'volume';

  const size=/^(?:(?:en )?son (?:kapanan |kapanmis )?|kapanmis son )mumun (govdesi|(?:fitiller dahil )?(?:tam )?araligi)(?: (?:boyu|uzunlugu|genisligi))? (?:kac|kacti|ne|nedir|ne kadar)$/.exec(text)||
    /^(?:what (?:is|was) the )?(?:last closed candle (body|(?:full )?range)(?: size)?|(body|(?:full )?range)(?: size)? of the last closed candle)(?: including wicks)?$/.exec(text);
  if(size){
    const body=['govdesi','body'].includes(size[1]??size[2]);
    if(body&&text.endsWith('including wicks'))return null;
    return body?'single-body':'single-range';
  }
  const wick=/^(?:(?:en )?son (?:kapanan |kapanmis )?|kapanmis son )mumun (ust ve alt|alt ve ust|ust|alt) fitil(?:(?:i|leri)(?: boyu| uzunlugu)?|inin (?:boyu|uzunlugu)) (?:kac|kacti|ne|nedir|ne kadar)$/.exec(text)||
    /^(?:what (?:is|was) the )?(?:last closed candle (upper|lower) wick(?: length)?|(upper|lower) wick(?: length)? of the last closed candle)$/.exec(text);
  if(wick){
    const name=wick[1]??wick[2];
    return ['ust','upper'].includes(name)?'upper-wick':['alt','lower'].includes(name)?'lower-wick':'both-wicks';
  }
  const field=/^(?:(?:en )?son (?:kapanan |kapanmis )?|kapanmis son )mumun (acilis|en yuksek(?: ve en dusuk)?|en dusuk)(?: fiyati| fiyatlari| degeri| degerleri)? (?:kac|kacti|ne|nedir|ne kadar)$/.exec(text)||
    /^(?:what (?:is|was) the )?(?:last closed candle (open|high|low)(?: price)?|(open|high|low)(?: price)? of the last closed candle)$/.exec(text);
  if(field){
    const name=field[1]??field[2];
    return {'acilis':'open','en yuksek':'high','en dusuk':'low','en yuksek ve en dusuk':'bounds'}[name]??name;
  }
  if(/^(?:(?:(?:en )?son (?:kapanan |kapanmis )?mumun |(?:en )?son )?kapanis(?: fiyati| degeri)? (?:kac|nedir|ne kadar|kacti|kactan oldu)|(?:en )?son (?:kapanan |kapanmis )?mum (?:kactan|kaca) kapandi|(?:what was the )?last (?:closed )?candle close(?: price)?)$/.test(text))
    return 'close';
  if(/^(?:(?:en )?son (?:kapanan |kapanmis )?mum (?:yesil mi|kirmizi mi|yesil mi kirmizi mi|kirmizi mi yesil mi|hangi renk|yukari mi kapandi|asagi mi kapandi|hangi yone kapandi)|(?:was|is) the last closed candle (?:green|red|flat)|last closed candle direction)$/.test(text))
    return 'direction';
  return null;
}
export const isAdamClosedCandleReading=value=>readAdamClosedCandleIntent(value)!==null;
export const isAdamScopedCandleField=detail=>['close-time','close-price-only','volume','open','high','low','bounds','upper-wick','lower-wick','both-wicks','single-body','single-range','opening-gap'].includes(detail);
export function readAdamClosedCandle(bar,{interval,verifiedClosedAt,now}={}){
  const cadence=Number(interval)*60;
  if(!Array.isArray(bar)||bar.length<5||!Number.isSafeInteger(cadence)||cadence<=0||
    !Number.isFinite(now)||!Number.isSafeInteger(verifiedClosedAt))return null;
  const [openedAt,open,high,low,close]=bar;
  if(!Number.isSafeInteger(openedAt)||openedAt<=0||openedAt+cadence!==verifiedClosedAt||
    verifiedClosedAt>now||![open,high,low,close].every(Number.isFinite)||
    low>Math.min(open,close)||high<Math.max(open,close))return null;
  return {openedAt,closedAt:verifiedClosedAt,open,high,low,close};
}
export function isAdamCandleStateQuestion(value){
  const text=key(value).replace(/^(?:(?:adam|lutfen|bana|please) )+/,'');
  return /^(?:(?:(?:bu|son|su anki|simdiki) )?mum (?:kapandi mi|henuz kapandi mi|kapali mi|(?:hala )?acik mi|(?:hala )?olusuyor mu)|(?:has|did) (?:this|the current|the last) candle close(?:d)?|is (?:this|the current|the last) candle (?:still )?(?:open|closed|forming))$/.test(text);
}
export function formatAdamCandleState({readiness,openAt,expectedClose},phrase,timeLabel){
  if(!readiness?.visible)return [phrase('I cannot verify a candle in this view.',
    'Bu görünümde mum durumunu doğrulayamıyorum.')];
  const last=Number.isFinite(readiness.lastClosed)&&readiness.lastClosed>0?readiness.lastClosed:null;
  if(Number.isFinite(openAt)&&openAt>0&&Number.isFinite(expectedClose)&&expectedClose>openAt)
    return [phrase('At the check, the rightmost candle was still forming.','Kontrol sırasında grafiğin sonundaki mum henüz oluşuyordu.'),
      phrase('Opened: ','Açılış: ')+timeLabel(openAt),
      phrase('Scheduled close: ','Planlanan kapanış: ')+timeLabel(expectedClose),
      phrase('This is not a confirmed candle close.','Bu, doğrulanmış bir mum kapanışı değildir.')];
  const historical=['replay','history','archive'].includes(readiness.kind);
  return [readiness.headline,
    !historical?phrase('No verified open candle sample at the check. I cannot say whether the current candle closed.',
      'Kontrol sırasında doğrulanmış açık mum örneği yok. Şu anki mumun kapanıp kapanmadığını söyleyemiyorum.'):
      phrase('This is a historical view, not the current candle.','Bu geçmiş görünüm; şu anki mumu göstermiyor.'),
    last===null?null:phrase('Last verified close in this view: ','Bu görünümde doğrulanmış son kapanış: ')+timeLabel(last),
  ].filter(Boolean);
}

export function isAdamCandleComparisonQuery(value){
  return ['body','range','measure','opening-gap'].includes(readAdamClosedCandleIntent(value));
}
export function readAdamCandleComparisonChoice(value){
  const text=key(value).replace(/^(?:(?:lutfen|please) )+/,'');
  if(/^(?:govde|mum govdesi|govdeler|body|bodies)$/.test(text))return 'body';
  if(/^(?:aralik|tam aralik|fitiller dahil|fitillerle birlikte|en yuksek en dusuk|range|full range|including wicks)$/.test(text))return 'range';
  return null;
}
export function compareAdamClosedCandles(latest,previous,context){
  const current=readAdamClosedCandle(latest,context);
  const prior=current&&readAdamClosedCandle(previous,{...context,verifiedClosedAt:current.openedAt});
  return current&&prior?{current,prior}:null;
}
export function formatAdamClosedCandleComparison(pair,{detail,price=String,time=String,phrase=en=>en}={}){
  if(!pair)return null;
  if(detail==='opening-gap'){
    const {open,closedAt}=pair.current,{close}=pair.prior;
    const difference=open-close;
    if(!Number.isFinite(difference))return null;
    const amount=price(Math.abs(difference)),roundedToZero=amount===price(0);
    const result=difference===0?phrase('Opened at the previous close (no price gap).',
      'Önceki kapanışla aynı fiyattan açıldı; açılış farkı yok.'):
      difference>0?phrase('Opened above the previous close.','Önceki kapanışın üzerinde açıldı.'):
        phrase('Opened below the previous close.','Önceki kapanışın altında açıldı.');
    return [
      result,
      phrase('Previous close: ','Önceki kapanış: ')+price(close)+' · '+phrase('Last candle open: ','Son mumun açılışı: ')+price(open),
      difference!==0&&roundedToZero?phrase('The difference is smaller than the displayed precision.',
        'Fark, gösterilen fiyat hassasiyetinden küçük.'):phrase('Opening difference: ','Açılış farkı: ')+
          (difference>0?'+':difference<0?'−':'')+amount,
      phrase('Last candle closed at: ','Son mumun kapanış zamanı: ')+time(closedAt)
    ];
  }
  if(!['body','range'].includes(detail))return null;
  const measure=row=>detail==='body'?Math.abs(row.close-row.open):row.high-row.low;
  const a=measure(pair.current),b=measure(pair.prior);
  if(![a,b].every(Number.isFinite))return null;
  const shownA=price(a),shownB=price(b);
  const label=detail==='body'?phrase('Body (absolute close minus open)','Gövde (kapanış ve açılış farkı)'):
    phrase('Range (high minus low)','Aralık (en yüksek − en düşük)');
  const relation=shownA===shownB?phrase('Equal at the displayed precision.','Gösterilen hassasiyette eşit.'):
    a>b?phrase('The last closed candle is larger by this measure.','Bu ölçüye göre son kapanan mum daha büyük.'):
      phrase('The last closed candle is smaller by this measure.','Bu ölçüye göre son kapanan mum daha küçük.');
  return [label,
    phrase('Last closed candle: ','Son kapanan mum: ')+shownA+' · '+time(pair.current.closedAt),
    phrase('Previous closed candle: ','Önceki kapanan mum: ')+shownB+' · '+time(pair.prior.closedAt),
    relation,phrase('Two closed candles, not a trend or a live quote.','İki kapanmış mumun karşılaştırması; trend veya canlı kotasyon değil.')];
}
export function formatAdamClosedCandle(candle,{price=String,time=String,phrase=en=>en,detail='ohlc'}={}){
  if(!candle)return null;
  if(detail==='close-time')return [phrase('Candle closed at: ','Mum kapanış zamanı: ')+time(candle.closedAt)];
  if(detail==='close-price-only')return [
    phrase('Last close: ','Son kapanış: ')+price(candle.close),
    phrase('Closed candle, not a live quote.','Kapanmış mumdur; canlı kotasyon değildir.')
  ];

  if(detail==='volume')return [
    phrase('The confirmed candle record available to ADAM has no verified volume value. This does not mean zero.',
      'ADAM’ın eriştiği kapanmış mum kaydında doğrulanmış hacim değeri yok. Bu, hacmin sıfır olduğu anlamına gelmez.'),
    phrase('Candle closed at: ','Mum kapanış zamanı: ')+time(candle.closedAt)
  ];
  if(detail==='single-body'||detail==='single-range'){
    const body=detail==='single-body';
    const value=body?Math.abs(candle.close-candle.open):candle.high-candle.low;
    if(!Number.isFinite(value)||value<0)return null;
    return [
      (body?phrase('Body (absolute open–close difference): ','Gövde (mutlak açılış–kapanış farkı): '):
        phrase('Full range (high minus low): ','Tam aralık (en yüksek − en düşük): '))+price(value),
      phrase('Candle closed at: ','Mum kapanış zamanı: ')+time(candle.closedAt)
    ];
  }
  if(['upper-wick','lower-wick','both-wicks'].includes(detail)){
    const upper=candle.high-Math.max(candle.open,candle.close);
    const lower=Math.min(candle.open,candle.close)-candle.low;
    if(![upper,lower].every(value=>Number.isFinite(value)&&value>=0))return null;
    const measurements=[
      detail==='lower-wick'?null:phrase('Upper wick: ','Üst fitil: ')+price(upper),
      detail==='upper-wick'?null:phrase('Lower wick: ','Alt fitil: ')+price(lower)
    ].filter(Boolean);
    return [
      measurements.join(' · '),
      phrase('Wick length is a price difference. Candle closed at: ',
        'Fitil boyu fiyat farkıdır. Mum kapanış zamanı: ')+time(candle.closedAt)
    ];
  }
  if(['open','high','low','bounds'].includes(detail)){
    const fields={open:['Open','Açılış'],high:['High','En yüksek'],low:['Low','En düşük']};
    const names=detail==='bounds'?['high','low']:[detail];
    return [
      names.map(name=>phrase(...fields[name])+': '+price(candle[name])).join(' · '),
      phrase('Candle closed at: ','Mum kapanış zamanı: ')+time(candle.closedAt),
      phrase('Closed candle, not a live quote.','Kapanmış mumdur; canlı kotasyon değildir.')
    ];
  }
  if(detail==='close')return [
    phrase('Last close: ','Son kapanış: ')+price(candle.close)+' · '+
      phrase('Candle closed at: ','Mum kapanış zamanı: ')+time(candle.closedAt),
    phrase('Closed candle, not a live quote.','Kapanmış mumdur; canlı kotasyon değildir.'),
  ];
  if(detail==='direction'){
    const {open,close,closedAt}=candle;
    const label=close>open?phrase('Up close (green).','Yukarı kapandı (yeşil).'):
      close<open?phrase('Down close (red).','Aşağı kapandı (kırmızı).'):
      phrase('Flat close: open and close were equal.','Yatay kapandı: açılış ve kapanış eşit.');
    return [label,phrase('Closed: ','Mum kapanışı: ')+time(closedAt)+' · '+
      phrase('Open: ','Açılış: ')+price(open)+' · '+phrase('Close: ','Kapanış: ')+price(close),
      phrase('One closed candle, not a trend or a live quote.','Bu yalnızca bir kapanmış mum; trend veya canlı kotasyon değil.')];
  }
  return [
    phrase('Opened: ','Mum açılışı: ')+time(candle.openedAt)+' · '+phrase('Closed: ','Mum kapanışı: ')+time(candle.closedAt),
    phrase('Open: ','Açılış: ')+price(candle.open)+' · '+phrase('High: ','En yüksek: ')+price(candle.high)+
      ' · '+phrase('Low: ','En düşük: ')+price(candle.low)+' · '+phrase('Close: ','Kapanış: ')+price(candle.close),
    phrase('Closed candle, not a live quote.','Kapanmış mumdur; canlı kotasyon değildir.'),
  ];
}
