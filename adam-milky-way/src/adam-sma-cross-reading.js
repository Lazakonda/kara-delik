import {closedSmaSeries} from "./closed-sma-series.js?v=99981";
import {readAdamClosedCandle} from "./adam-closed-candle-reading.js?v=99762";

const normal=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
  .replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\bsma (20|50)\b/g,(_,p)=>'sma'+p);
export function readSmaCrossQuestion(value){
  const key=normal(value);
  if(/^(?:grafikte )?(?:son sma kesisimi(?: nerede| ne zaman)?|sma20 sma50 yi ne zaman kesti)$/.test(key))return 'recent';
  if(/^(?:grafikte )?(?:sma20 sma50 yi kesti mi|son mumda sma kesisimi var mi)$/.test(key))return 'last';
  return null;
}
export function compareSmaSeriesForCross({fast,slow,opens,cadence,limit=120}={}){
  if(!Array.isArray(fast)||!Array.isArray(slow)||!Array.isArray(opens)||fast.length!==slow.length||
     fast.length!==opens.length||!Number.isSafeInteger(cadence)||cadence<=0||
     !Number.isSafeInteger(limit)||limit<1||limit>120)return null;
  const start=Math.max(0,fast.length-limit);
  let previous=null,lastValid=null,comparable=0,valid=0,last=null,latest=null,latestComparable=false;
  const first=Math.max(0,start-1);
  for(let idx=first;idx<fast.length;idx++){
    const at=opens[idx],f=fast[idx],s=slow[idx];
    if(!Number.isSafeInteger(at)||at<=0||!Number.isFinite(f)||!Number.isFinite(s)){
      previous=null;lastValid=null;continue;
    }
    if(lastValid!==null&&at-lastValid!==cadence)previous=null;
    if(idx>=start)valid++;
    const tol=16*Number.EPSILON*Math.max(Math.abs(f),Math.abs(s),1);
    const sign=Math.abs(f-s)<=tol?0:Math.sign(f-s);
    if(previous&&idx>=start){
      comparable++;
      if(idx===fast.length-1)latestComparable=true;
      if(sign&&sign!==previous.sign){
        const between=(at+cadence-previous.closedAt)/cadence-1;
        const crossed={equalClosesBetween:between,side:sign>0?'above':'below',closedAt:at+cadence,from:previous.closedAt,fast:f,slow:s,previousFast:previous.fast,previousSlow:previous.slow};
        last=crossed;
        if(idx===fast.length-1)latest=crossed;
      }
    }
    if(sign)previous={sign,closedAt:at+cadence,fast:f,slow:s};
    lastValid=at;
  }
  return {last,latest,latestComparable,comparable,valid,limit};
}

export function adamSmaCrossEvidence(bars,mode,{end,interval,verifiedClosedAt,now}={}){
  const limit=120,cadence=Number(interval)*60;
  if((mode!=='recent'&&mode!=='last')||!Array.isArray(bars)||
     !Number.isSafeInteger(end)||end<1||end>bars.length||
     !readAdamClosedCandle(bars[end-1],{interval,verifiedClosedAt,now}))return null;
  // 49 warmup bars plus one comparable predecessor are outside the 120-candle sample.
  const sample=bars.slice(Math.max(0,end-limit-50),end).map(row=>Array.isArray(row)?row.slice(0,5):null);
  const fast=closedSmaSeries(sample,{period:20,cadence,now});
  const slow=closedSmaSeries(sample,{period:50,cadence,now});
  const comparison=compareSmaSeriesForCross({fast,slow,opens:sample.map(row=>row?.[0]),cadence,limit});
  if(!comparison)return null;
  const first=sample.at(-Math.min(sample.length,limit))?.[0];
  return {mode,closedAt:verifiedClosedAt,fromAt:Number.isSafeInteger(first)&&first>0&&first+cadence<=verifiedClosedAt?first+cadence:null,
    measured:Math.min(sample.length,limit),comparison,signature:JSON.stringify(sample)};
}

export function formatAdamSmaCross(evidence,{phrase=en=>en,price=String,time=String}={}){
  if(!evidence)return null;
  const {mode,closedAt,fromAt,measured,comparison}=evidence;
  const event=mode==='last'?comparison.latest:comparison.last;
  const readable=mode==='last'?comparison.latestComparable:comparison.comparable>0;
  const lines=[phrase('Visible close: ','Görünen kapanış: ')+time(closedAt)];
  if(mode==='recent'){
    lines.push(phrase('Sample: ','Örneklem: ')+measured+phrase(' closed candles',' kapanmış mum')+' · '+
     comparison.comparable+phrase(' verified comparisons',' doğrulanmış karşılaştırma')+
     (fromAt!==null?' · '+time(fromAt)+' → '+time(closedAt):''));
  }
  if(!readable)lines.push(phrase('Not enough consecutive verified data to check a crossing.',
    'Kesişimi kontrol etmek için yeterli ardışık ve doğrulanmış veri yok.'));
  else if(!event)lines.push(mode==='last'?phrase('No confirmed crossing on the last visible closed candle.',
    'Son görünür kapanmış mumda teyitli kesişim yok.'):phrase('No confirmed crossing in the checked sample.',
    'Kontrol edilen örneklemde teyitli kesişim yok.'));
  else lines.push(phrase('Crossing close: ','Kesişim kapanışı: ')+time(event.closedAt)+' · '+
    (event.side==='above'?phrase('SMA20 crossed above SMA50.','SMA20, SMA50’nin üzerine geçti.'):
      phrase('SMA20 crossed below SMA50.','SMA20, SMA50’nin altına geçti.')),
    (event.equalClosesBetween>0?phrase('Last close with unequal SMAs: ','SMA’ların eşit olmadığı son kapanış: '):phrase('Previous close: ','Bir önceki kapanış: '))+'SMA20 '+price(event.previousFast)+' · SMA50 '+price(event.previousSlow)+' · '+time(event.from),
    phrase('At crossing: ','Kesişimde: ')+'SMA20 '+price(event.fast)+' · SMA50 '+price(event.slow));
  if(event?.equalClosesBetween>0){
    const count=event.equalClosesBetween;
    lines.push(phrase(
      count===1?'Between these closes, the averages were equal within tolerance at 1 close.':`Between these closes, the averages were equal within tolerance at ${count} closes.`,
      `Aradaki ${count} kapanışta ortalamalar tolerans içinde eşitti.`));
  }
  lines.push(phrase('Closed candles only. This is not a trade signal.','Yalnız kapanmış mumlar. Bu bir işlem sinyali değil.'));
  return lines;
}
