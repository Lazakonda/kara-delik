const key=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9 ]+/g,' ').trim().replace(/\s+/g,' ');
const asks=new Set(['son kapanmis mumu oku','son kapanmis mumun ohlc si','son mumun ohlc si',
  'son mumun ohlc degerleri','son kapanmis mumun fiyatlari','son kapanmis mum acilis kapanis',
  'read the last closed candle','last closed candle ohlc','last candle ohlc']);
export const isAdamClosedCandleReading=value=>asks.has(key(value));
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
export function formatAdamClosedCandle(candle,{price=String,time=String,phrase=en=>en}={}){
  if(!candle)return null;
  return [
    phrase('Opened: ','Mum açılışı: ')+time(candle.openedAt)+' · '+phrase('Closed: ','Mum kapanışı: ')+time(candle.closedAt),
    phrase('Open: ','Açılış: ')+price(candle.open)+' · '+phrase('High: ','En yüksek: ')+price(candle.high)+
      ' · '+phrase('Low: ','En düşük: ')+price(candle.low)+' · '+phrase('Close: ','Kapanış: ')+price(candle.close),
    phrase('Closed candle, not a live quote.','Kapanmış mumdur; canlı kotasyon değildir.'),
  ];
}
