import {closedSmaSeries} from './closed-sma-series.js?v=99503';
import {readAdamClosedCandle} from './adam-closed-candle-reading.js?v=99489';

const normalize=value=>String(value??'').toLocaleLowerCase('tr').replace(/ı/g,'i').normalize('NFD')
 .replace(/\p{M}/gu,'').replace(/[^a-z0-9]+/g,' ').trim().replace(/\bsma (20|50)\b/g,'sma$1');
export function readAdamSmaQuestion(value){
 const key=normalize(value);
 const one=/^(?:grafikte )?sma(20|50) (?:kac|degeri(?: kac)?|yi oku|yi soyle)$/.exec(key);
 if(one)return [Number(one[1])];
 if(/^(?:grafikte )?sma(?:20 (?:ve )?sma50|50 (?:ve )?sma20)(?: yi)? (?:karsilastir|kac|degerleri(?: kac)?|oku)$/.test(key))return [20,50];
 return null;
}
export function adamSmaEvidence(bars,periods,{end,interval,verifiedClosedAt,now}={}){
 const cadence=Number(interval)*60;
 if(!Array.isArray(bars)||!Number.isSafeInteger(end)||end<1||end>bars.length||
    !Array.isArray(periods)||!periods.length||periods.some(p=>p!==20&&p!==50))return null;
 if(!readAdamClosedCandle(bars[end-1],{interval,verifiedClosedAt,now}))return null;
 const sample=bars.slice(Math.max(0,end-Math.max(...periods)),end);
 return {closedAt:verifiedClosedAt,values:periods.map(period=>[period,closedSmaSeries(sample,{period,cadence,now}).at(-1)]),
   signature:JSON.stringify(sample.map(row=>Array.isArray(row)?row.slice(0,5):null))};
}
export function formatAdamSmaReading(evidence,{phrase=en=>en,price=String,time=String}={}){
 if(!evidence)return null;
 return [phrase('Candle closed: ','Mum kapanışı: ')+time(evidence.closedAt),
   ...evidence.values.map(([period,value])=>'SMA'+period+': '+(Number.isFinite(value)?price(value):
     phrase('Not enough consecutive closed candles','Yeterli ardışık kapanmış mum yok'))),
   phrase('Calculated from regular candle closes. This is not a trade signal.','Normal mum kapanışlarından hesaplandı. Bu bir işlem sinyali değil.')];
}
