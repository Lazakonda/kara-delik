import {attachDerivedVolume} from './adam-volume-profile-derived.js?v=99935';
import {fetchBars,parseOhlcTime,parseOhlcNumber,validBar} from './market.js?v=99904';
import {attachCandleVolume,clearCandleVolume,sameCandleVolume} from './adam-volume-profile.js?v=99904';
import {matchesMarketResponse,requestBiquoteJson} from './quote-integrity.js?v=99896';

const extra=Object.freeze({'15':'15m','30':'30m','1440':'1d'});
const derived=Object.freeze({'120':'60','480':'240','720':'240'});
const labels=[
  ['1','1m · CSV','1 dk · CSV'],['5','5m','5 dk'],['15','15m','15 dk'],
  ['30','30m','30 dk'],['60','1h','1 sa'],['120','2h','2 sa'],['240','4h','4 sa'],
  ['480','8h','8 sa'],['720','12h','12 sa'],['1440','1D','1 gün'],
];
export const isExtraChartPeriod=minutes=>Object.hasOwn(extra,String(minutes))||Object.hasOwn(derived,String(minutes));
export const chartPeriodBaseMinutes=minutes=>Object.hasOwn(derived,String(minutes))?Number(derived[String(minutes)]):null;


export function mountChartPeriods(select){
  if(!select)return;
  select.setAttribute?.('aria-label','Timeframe');
  const selected=select.value;
  select.replaceChildren(...labels.map(([value,en,tr])=>{
    const option=select.ownerDocument.createElement('option');
    option.value=value; option.textContent=en; option.dataset.tr=tr;
    return option;
  }));
  select.value=labels.some(([value])=>value===selected)?selected:'5';
}

export function readExtraChartBars(payload,{symbol,kraken,minutes,now=Date.now()/1000}){
  const interval=extra[String(minutes)];
  if(!interval||!matchesMarketResponse(payload,{symbol,interval,kraken})||payload?.error?.length)
    throw new Error('Market response identity mismatch');
  const rows=kraken?Object.values(payload.result).find(Array.isArray).slice(0,-1):payload.bars;
  if(!Array.isArray(rows))throw new Error('No candles');
  const step=Number(minutes)*60, closed=new Map();
  for(const row of rows){
    const fields=kraken?(Array.isArray(row)?row.slice(0,5):[]):row&&!row.isOpen?
      [row.openTime,row.open,row.high,row.low,row.close]:[];
    if(fields.length!==5)continue;
    const bar=[parseOhlcTime(fields[0]),...fields.slice(1).map(value=>parseOhlcNumber(value))];
    if(!validBar(bar)||bar[0]%step!==0||bar[0]+step>now)continue;
    if(kraken&&row.length===8)attachCandleVolume(bar,parseOhlcNumber(row[5]),parseOhlcNumber(row[6]));
    const prior=closed.get(bar[0]);
    if(prior?.some((value,index)=>value!==bar[index]))throw new Error('Conflicting closed candles');
    if(prior&&kraken&&!sameCandleVolume(prior,bar))clearCandleVolume(prior);
    if(!prior)closed.set(bar[0],bar);
  }
  const series=[...closed.values()].sort((a,b)=>a[0]-b[0]).slice(-720);
  if(!series.length)throw new Error('No closed candles');
  return {series,source:kraken?'Kraken':'biquote'};
}

export function combineChartBars(series,inputMinutes,outputMinutes,{keepKrakenVolume=false}={}){
  const step=Number(inputMinutes)*60, span=Number(outputMinutes)*60, count=span/step;
  if(!Number.isSafeInteger(count)||count<2||!Number.isSafeInteger(span)||!Number.isSafeInteger(step)||step<=0)return [];
  const slots=new Map(series.filter(validBar).map(bar=>[bar[0],bar]));
  const starts=[...slots.keys()].filter(time=>time%span===0).sort((a,b)=>a-b);
  return starts.flatMap(time=>{
    const complete=Array.from({length:count},(_,i)=>slots.get(time+i*step));
    if(!complete.every(Boolean))return [];
    const bar=[time,complete[0][1],Math.max(...complete.map(row=>row[2])),
      Math.min(...complete.map(row=>row[3])),complete.at(-1)[4]];
    if(keepKrakenVolume)attachDerivedVolume(bar,complete,step);
    return [bar];
  });
}

// One pair: 720 completed Kraken OHLC records plus the current interval.
// The full-history fixture is under one third of this transfer budget.
const maxExtraKrakenBytes=512*1024;
async function readExtraKrakenReply(response,signal){
  const reported=response.headers.get('Content-Length');
  if(reported!==null&&Number(reported)>maxExtraKrakenBytes){
    void response.body?.cancel().catch(()=>{});
    throw Error('Market response too large');
  }
  const reader=response.body?.getReader();
  if(!reader)throw Error('Market response unavailable');
  const decoder=new TextDecoder('utf-8',{fatal:true});
  let size=0,text='',finished=false;
  try{
    while(true){
      signal?.throwIfAborted();
      const {done,value}=await reader.read();
      signal?.throwIfAborted();
      if(done){finished=true;break;}
      size+=value.byteLength;
      if(size>maxExtraKrakenBytes)throw Error('Market response too large');
      text+=decoder.decode(value,{stream:true});
    }
    return JSON.parse(text+decoder.decode());
  }finally{
    if(!finished)void reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

export async function fetchExtraChartBars(instrument,minutes,signal){
  const [name,kraken,,marketSymbol]=instrument;
  minutes=String(minutes);
  if(!isExtraChartPeriod(minutes))throw new Error('Unsupported market interval');
  if(Object.hasOwn(derived,minutes)){
    const input=derived[minutes], data=await fetchBars(instrument,input,signal);
    const series=combineChartBars(data.series,input,minutes,{keepKrakenVolume:Boolean(kraken)&&data.source==='Kraken'});
    if(!series.length)throw new Error('No closed candles');
    return {...data,series};
  }
  const symbol=marketSymbol||name.replace('/','');
  let payload;
  if(kraken){
    const response=await fetch('https://api.kraken.com/0/public/OHLC?'+new URLSearchParams({pair:kraken,interval:minutes}),{signal});
    if(!response.ok)throw new Error('HTTP '+response.status);
    payload=await readExtraKrakenReply(response,signal);
  }else{
    const query=new URLSearchParams({interval:extra[minutes],limit:'720'});
    payload=await requestBiquoteJson('/api/'+encodeURIComponent(symbol)+'/ohlc?'+query,signal);
  }
  return readExtraChartBars(payload,{symbol,kraken,minutes});
}
