import {closedWindow} from './closed-window.js?v=99113';
import {inspectScenarioRegime,regimeFromClosedHigher} from './scenario-regime.js?v=99135';

const five=300,hour=3600,required=24;
const symbols=new Set(['EUR/USD','XAU/USD','XCU/USD']);
export const supportsNativeAdaptive=(scope)=>scope?.source==='biquote'&&symbols.has(scope.symbol)&&String(scope.interval)==='5';
const barOk=row=>Array.isArray(row)&&row.length===5&&row.every(Number.isFinite)&&
  Number.isSafeInteger(row[0])&&row[2]>=Math.max(row[1],row[4])&&row[3]<=Math.min(row[1],row[4]);

export function inspectLiveAdaptiveRegime(lower,context,cutoff){
  const derived=inspectScenarioRegime(lower,context.interval,cutoff);
  if(derived.kind!=='no-context'||!supportsNativeAdaptive(context))return derived;
  const native=context.nativeAdaptive;
  if(native?.source!==context.source||native.symbol!==context.symbol||native.interval!=='60'||!Array.isArray(native.series))return derived;
  const end=Math.floor(cutoff/hour)*hour,start=end-required*hour;
  const expected=new Set(Array.from({length:required},(_,i)=>start+i*hour));
  const selected=closedWindow(native.series,hour,end,required).filter(b=>b[0]>=start);
  for(const b of selected){
    if(!barOk(b)||!expected.delete(b[0]))return {...derived,coverage:{issue:'conflict'}};
  }
  if(expected.size)return {...derived,coverage:{issue:'gaps',hours:required-expected.size,required}};
  const higher=selected;
  if(!higher.every((b,i)=>b[0]===start+i*hour))return {...derived,coverage:{issue:'conflict'}};

  const visible=closedWindow(lower,five,end,required*12);
  const indexed=new Map();
  for(const b of visible){
    if(b[0]<start)continue;
    if(!barOk(b)||(b[0]-start)%five!==0||indexed.has(b[0]))return {...derived,coverage:{issue:'conflict'}};
    indexed.set(b[0],b);
  }
  let matches=0;
  for(const h of higher){
    const slots=Array.from({length:12},(_,i)=>indexed.get(h[0]+i*five));
    if(slots[0]&&slots[0][1]!==h[1]||slots[11]&&slots[11][4]!==h[4]||
      slots.some(b=>b&&(b[2]>h[2]||b[3]<h[3])))return {...derived,coverage:{issue:'conflict'}};
    if(slots.every(Boolean)){
      if(Math.max(...slots.map(b=>b[2]))!==h[2]||Math.min(...slots.map(b=>b[3]))!==h[3])return {...derived,coverage:{issue:'conflict'}};
      matches++;
    }
  }
  // Only supplement the higher-timeframe calculation. Never manufacture M5 candles.
  if(matches<18)return {...derived,coverage:{issue:'overlap',matches,required:18}};
  const regime=regimeFromClosedHigher(higher,hour);
  return regime?{kind:'ready',regime,contextSource:'native-hourly'}:derived;
}
