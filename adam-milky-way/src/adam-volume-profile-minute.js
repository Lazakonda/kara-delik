// Kraken spot one-minute enhancement. Do not combine partial minute coverage
// with five-minute buckets: that would change the weighting across the chart.
import {attachCandleVolume,buildCandleVolumeProfile,candleVolume} from './adam-volume-profile.js?v=99904';
import {matchesMarketResponse} from './quote-integrity.js?v=99896';

const digit=/^(?:\d{1,16})(?:\.\d{1,12})?$/;
function positiveNumber(x,zero=false){
  if(typeof x!=='string'||!digit.test(x))return NaN;
  const n=Number(x);
  return Number.isFinite(n)&&(zero?n>=0:n>0)?n:NaN;
}
export function buildMinuteVolumeProfile(parent,payload,{pair,now,binCount=24}={}){
  if(!Array.isArray(parent)||parent.length<12||parent.length>144||!Number.isFinite(now)||
    !Array.isArray(payload?.error)||payload.error.length||!matchesMarketResponse(payload,{kraken:pair}))return null;
  const all=Object.values(payload.result).find(Array.isArray);
  if(!all||all.length<parent.length*5+1||all.length>721)return null;
  const first=parent[0]?.[0],end=parent.at(-1)?.[0]+300;
  if(!Number.isSafeInteger(first)||first<=0||first%300||!Number.isSafeInteger(end)||
    end-first!==parent.length*300||end>now)return null;
  const forming=all.at(-1)?.[0];
  if(!Number.isSafeInteger(forming)||forming<end)return null;
  const minute=new Map();
  for(let i=0;i<all.length-1;i++){
    const r=all[i],t=r?.[0];
    if(!(t>=first&&t<end))continue;
    if(!Array.isArray(r)||r.length!==8||!Number.isSafeInteger(t)||t%60||minute.has(t))return null;
    const [o,h,l,c,w,v]=r.slice(1,7).map((n,j)=>positiveNumber(n,j===4||j===5));
    if(![o,h,l,c,w,v].every(Number.isFinite)||h<Math.max(o,c)||l>Math.min(o,c)||
      (v>0&&(w<l||w>h))||!Number.isSafeInteger(r[7])||r[7]<0||((v===0)!==(r[7]===0)))return null;
    const row=[t,o,h,l,c];
    attachCandleVolume(row,w,v);
    if(!candleVolume(row))return null;
    minute.set(t,row);
  }
  if(minute.size!==parent.length*5)return null;
  const rows=[];
  for(let i=0;i<parent.length;i++){
    const large=parent[i],t=first+i*300, meta=candleVolume(large);
    if(large?.[0]!==t||!meta)return null;
    const small=[];
    for(let k=0;k<5;k++){
      const row=minute.get(t+k*60);
      if(!row)return null;
      small.push(row);
    }
    const volume=small.reduce((v,x)=>v+candleVolume(x).volume,0);
    if(small[0][1]!==large[1]||Math.max(...small.map(x=>x[2]))!==large[2]||
      Math.min(...small.map(x=>x[3]))!==large[3]||small[4][4]!==large[4]||
      !Number.isFinite(volume)||Math.abs(volume-meta.volume)>Math.max(1e-12,Number.EPSILON*8*Math.max(volume,meta.volume)))return null;
    rows.push(...small);
  }
  const profile=buildCandleVolumeProfile(rows,{cadence:60,now,binCount});
  return profile.kind==='ready'?{...profile,count:parent.length,sampleCount:rows.length,resolution:1}:null;
}

// One short, size-bounded public request. Existing chart data is always usable
// independently of this enhancement; never paginate from the browser.
let minuteRequestActive=false;
export async function loadMinuteVolumeProfile(parent,pair,now=Date.now()/1000){
  if(minuteRequestActive||!['XBTUSD','ETHUSD','SOLUSD'].includes(pair)||!Array.isArray(parent)||
    parent.length<12||parent.length>143||now-parent[0]?.[0]>43200)return null;
  minuteRequestActive=true;
  try{
    const signal=AbortSignal.timeout(1700);
    const query=new URLSearchParams({pair,interval:'1'});
    const response=await fetch('https://api.kraken.com/0/public/OHLC?'+query,{signal,redirect:'error',credentials:'omit'});
    if(!response.ok||!response.body)return null;
    const decoder=new TextDecoder('utf-8',{fatal:true}),reader=response.body.getReader();
    let size=0,body='';
    try {
      for(;;){
        const {value,done}=await reader.read();
        if(done)break;
        size+=value.byteLength;
        if(size>192*1024){void reader.cancel().catch(()=>{});return null;}
        body+=decoder.decode(value,{stream:true});
      }
    } finally {reader.releaseLock();}
    return buildMinuteVolumeProfile(parent,JSON.parse(body+decoder.decode()),{pair,now});
  }catch{return null;}finally{minuteRequestActive=false;}
}
