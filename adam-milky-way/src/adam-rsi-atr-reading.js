import {readSpiderIndicators} from './spider-indicators.js?v=75';
import {readAdamClosedCandle} from './adam-closed-candle-reading.js?v=99762';

const normalize=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\b(rsi|atr) 14\b/g,(match,key)=>key+'14');
export function readAdamRsiAtrQuestion(value){
 const key=normalize(value);
 if(/^(?:bu atr(?:14)? kac|what is the current atr(?:14)? value)$/.test(key))return ['atr'];
 const one=/^(?:grafikte )?(rsi|atr)(?:14)? (?:kac|degeri(?: kac)?|oku|degerini oku)$/.exec(key);
 if(one)return [one[1]];
 if(/^(?:grafikte )?(?:rsi(?:14)? (?:ve )?atr(?:14)?|atr(?:14)? (?:ve )?rsi(?:14)?) (?:kac|degerleri(?: kac)?|oku)$/.test(key))return ['rsi','atr'];
 return null;
}
export function adamRsiAtrEvidence(bars,types,{end,interval,verifiedClosedAt,now}={}){
 const cadence=Number(interval)*60;
 if(!Array.isArray(bars)||!Number.isSafeInteger(end)||end<1||end>bars.length||
    !Array.isArray(types)||!types.length||types.some(p=>p!=='rsi'&&p!=='atr'))return null;
 if(!readAdamClosedCandle(bars[end-1],{interval,verifiedClosedAt,now}))return null;
 const sample=bars.slice(Math.max(0,end-15),end).map(row=>Array.isArray(row)?row.slice(0,5):null);
 const continuous=sample.length===15&&sample.every((row,i)=>row?.[0]===verifiedClosedAt-(15-i)*cadence);
 const result=continuous?readSpiderIndicators(sample,{verified:true,intervalMinutes:Number(interval),now}):null;
 return {closedAt:verifiedClosedAt,types,values:types.map(type=>[type,result?.[type]??null]),signature:JSON.stringify(sample)};
}
export function formatAdamRsiAtrReading(evidence,{phrase=en=>en,number=String,price=String,time=String}={}){
 if(!evidence)return null;
 return [phrase('Candle closed: ','Mum kapanışı: ')+time(evidence.closedAt),
  ...evidence.values.map(([type,result])=>type.toUpperCase()+'14: '+(result?
    (type==='rsi'?number(result.value):price(result.value)+(Number.isFinite(result.percent)?
      ' · '+phrase('% of close: ','Kapanışa oranı: %')+number(result.percent):'')):
    phrase('Not enough valid consecutive closed candles','Yeterli geçerli ve ardışık kapanmış mum yok'))),
  phrase('Simple window, not Wilder smoothing. This is not a trade signal.',
    'Basit pencere; Wilder yumuşatması kullanılmaz. Bu bir işlem sinyali değil.')];
}
