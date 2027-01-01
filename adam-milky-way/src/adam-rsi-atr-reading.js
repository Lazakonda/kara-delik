import {atrLabel,closedTail,studyValues} from './adam-technical.js?v=100069';
import {rsiText,rsiZone} from './adam-rsi-display.js?v=99988';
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
 // Wilder's seed depends on the whole uninterrupted history, not only the
 // latest 14 changes. A replay cursor is a hard boundary on both studies.
 const withRsi=types.includes('rsi');
 const sample=closedTail(bars.slice(withRsi?0:Math.max(0,end-15),end),cadence,now);
 const recent=sample.slice(-15).map(row=>row.slice(0,5));
 const signature=JSON.stringify([withRsi?sample.slice(0,-15).map(row=>row[4]):[],recent]);
 const result={};
 if(sample.length>=15&&verifiedClosedAt===sample.at(-1)[0]+cadence&&sample.at(-1)[0]<=253402300799){
  const values=studyValues(sample,14);
  const rsi=values.rsi.at(-1),atr=values.atr.at(-1);
  if(Number.isFinite(rsi))result.rsi={period:14,value:rsi,zone:rsiZone(rsi)};
  const percent=100*(atr/sample.at(-1)[4]);
  if(Number.isFinite(atr))result.atr={period:14,value:atr,percent:Number.isFinite(percent)?percent:null};
 }
 return {closedAt:verifiedClosedAt,types,values:types.map(type=>[type,result[type]??null]),signature};
}
export function formatAdamRsiAtrReading(evidence,{phrase=en=>en,number=String,price=String,time=String}={}){
 if(!evidence)return null;
 return [phrase('Candle closed: ','Mum kapanışı: ')+time(evidence.closedAt),
  ...evidence.values.map(([type,result])=>{
   const label=type.toUpperCase()+'14: ';
   if(!result)return label+phrase('Not enough valid consecutive closed candles','Yeterli geçerli ve ardışık kapanmış mum yok');
   if(type==='rsi')return label+rsiText(result.value,phrase,1,number)+' · Wilder RSI';
   return label+atrLabel(result.value,price(result.value),phrase)+(Number.isFinite(result.percent)?
    ' · '+phrase('% of close: ','Kapanışa oranı: %')+atrLabel(result.percent,number(result.percent),phrase):'')+
    phrase(' · ATR: simple average, not Wilder smoothing.',' · ATR: basit ortalama; Wilder yumuşatması kullanılmaz.');
  }),
  phrase('This is not a trade signal.','Bu bir işlem sinyali değil.')];
}
