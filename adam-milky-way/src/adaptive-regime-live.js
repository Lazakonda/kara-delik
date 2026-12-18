import {closedWindow} from './closed-window.js?v=99113';
import {inspectScenarioRegime,regimeFromClosedHigher} from './scenario-regime.js?v=99135';

const required=24;
const symbols=new Set(['EUR/USD','XAU/USD','XCU/USD']);
// Biquote's short rolling M5 window can leave a partial first UTC hour.
// This cohort can request native H1, but it still must pass exact OHLC overlap.
const verifiedHourlyOnly=new Set(['COPPERUSDT','Brent','WTI','GBP/USD','USD/JPY','AUD/USD','USD/CAD','USD/CHF','NZD/USD']);
const recipes={
  '5':{step:300,width:3600,interval:'60',kind:'native-hourly'},
  '60':{step:3600,width:14400,interval:'240',kind:'native-four-hour'},
};
const nativeRecipe=(scope)=> {
  const interval=String(scope?.interval);
  // Native data is limited by both instrument and cadence. All overlap checks still apply.
  const approved=symbols.has(scope?.symbol)||(verifiedHourlyOnly.has(scope?.symbol)&&interval==='5');
  return scope?.source==='biquote'&&approved&&Object.hasOwn(recipes,interval)?recipes[interval]:null;
};
export const nativeAdaptiveInterval=(scope)=>nativeRecipe(scope)?.interval??null;
export const supportsNativeAdaptive=(scope)=>Boolean(nativeAdaptiveInterval(scope));
const barOk=row=>Array.isArray(row)&&row.length===5&&row.every(Number.isFinite)&&
  Number.isSafeInteger(row[0])&&row[2]>=Math.max(row[1],row[4])&&row[3]<=Math.min(row[1],row[4]);

export function inspectLiveAdaptiveRegime(lower,context,cutoff){
  const derived=inspectScenarioRegime(lower,context.interval,cutoff);
  const recipe=nativeRecipe(context);
  if(derived.kind!=='no-context'||!recipe)return derived;
  const {step,width,interval,kind}=recipe,parts=width/step;
  const coverageFor=(detail)=>({...derived,coverage:{...detail,...(interval==='60'?{}:{interval})}});
  const native=context.nativeAdaptive;
  if(native?.source!==context.source||native.symbol!==context.symbol||native.interval!==interval||!Array.isArray(native.series))return derived;
  const end=Math.floor(cutoff/width)*width,start=end-required*width;
  const expected=new Set(Array.from({length:required},(_,i)=>start+i*width));
  const selected=closedWindow(native.series,width,end,required).filter(b=>b[0]>=start);
  for(const b of selected){
    if(!barOk(b)||!expected.delete(b[0]))return coverageFor({issue:'conflict'});
  }
  if(expected.size)return coverageFor({issue:'gaps',hours:required-expected.size,required});
  const higher=selected;
  if(!higher.every((b,i)=>b[0]===start+i*width))return coverageFor({issue:'conflict'});

  const visible=closedWindow(lower,step,end,required*parts);
  const indexed=new Map();
  for(const b of visible){
    if(b[0]<start)continue;
    if(!barOk(b)||(b[0]-start)%step!==0||indexed.has(b[0]))return coverageFor({issue:'conflict'});
    indexed.set(b[0],b);
  }
  let matches=0;
  for(const h of higher){
    const slots=Array.from({length:parts},(_,i)=>indexed.get(h[0]+i*step));
    if(slots[0]&&slots[0][1]!==h[1]||slots[parts-1]&&slots[parts-1][4]!==h[4]||
      slots.some(b=>b&&(b[2]>h[2]||b[3]<h[3])))return coverageFor({issue:'conflict'});
    if(slots.every(Boolean)){
      if(Math.max(...slots.map(b=>b[2]))!==h[2]||Math.min(...slots.map(b=>b[3]))!==h[3])return coverageFor({issue:'conflict'});
      matches++;
    }
  }
  // Only supplement the higher-timeframe calculation. Never manufacture lower-timeframe candles.
  if(matches<18)return coverageFor({issue:'overlap',matches,required:18});
  const regime=regimeFromClosedHigher(higher,width);
  return regime?{kind:'ready',regime,contextSource:kind}:derived;
}
