// Research-only event evaluator. No sound, networking, orders or hidden wake.
const intervalMs={5:300000,60:3600000,240:14400000};
const closedGraceMs=75000; // One minute polling plus 15 seconds of delivery tolerance.
const nowValid=t=>Number.isSafeInteger(t)&&t>0;
const priceValid=p=>Number.isFinite(p)&&p>0;
const allowedSource=new Set(['Kraken','biquote']);
const matches=(a,b)=>['symbol','source','interval','basis'].every(x=>a[x]===b[x]);
const validSpec=a=>a&&typeof a.symbol==='string'&&a.symbol.length>0&&a.symbol.length<=52&&
  typeof a.basis==='string'&&a.basis.length>0&&a.basis.length<=32&&allowedSource.has(a.source)&&
  Object.hasOwn(intervalMs,a.interval)&&priceValid(a.level)&&['touch','close'].includes(a.mode)&&
  ['up','down'].includes(a.direction);
const cadence=a=>intervalMs[a.interval];
function usable(a,b,now,baseline=false){
  if(!nowValid(now)||!b||!matches(a,b)||b.verified!==true||b.replay||b.online===false||
     !nowValid(b.at)||b.at>now||!priceValid(b.price))return false;
  if(a.mode==='touch')return b.kind==='quote'&&now-b.at<=15000;
  return b.kind==='closed'&&b.accepted===true&&!b.discontinuous&&b.at%cadence(a)===0&&now-b.at<=(baseline?cadence(a)+closedGraceMs:closedGraceMs);
}
export function armPriceAlert(spec,now,baseline=null){
  if(!validSpec(spec)||!nowValid(now))return null;
  const {symbol,source,interval,basis,level,direction,mode}=spec;
  const alert={symbol,source,interval,basis,level,direction,mode,armedAt:now,notBefore:now,state:'armed',previous:null};
  if(usable(alert,baseline,now,true))alert.previous={at:baseline.at,price:baseline.price};
  return alert;
}
export function resumePriceAlert(alert,now){
  if(!validSpec(alert)||!nowValid(now)||alert.state!=='armed')return alert;
  return {...alert,notBefore:Math.max(alert.notBefore,now),previous:null};
}
export function removePriceAlert(alert){return alert?{...alert,previous:null,state:'removed'}:null;}
export function evaluatePriceAlert(alert,sample,now){
  const ignored={alert,event:null};
  if(!validSpec(alert)||alert.state!=='armed'||!usable(alert,sample,now)||sample.at<=alert.notBefore||
    alert.previous&&sample.at<=alert.previous.at)return ignored;
  const prior=alert.previous,next={...alert,previous:{at:sample.at,price:sample.price}};
  if(!prior||(alert.mode==='touch'?sample.at-prior.at>30000:sample.at-prior.at!==cadence(alert)))return {alert:next,event:null};
  const direction=alert.direction==='up'?1:-1;
  const before=(prior.price-alert.level)*direction,after=(sample.price-alert.level)*direction;
  const crossed=alert.mode==='touch'?(before<0&&after>=0):(before<=0&&after>0);
  if(!crossed)return {alert:next,event:null};
  const {symbol,source,interval,basis,level,mode}=alert;
  return {alert:{...next,state:'fired',firedAt:sample.at},event:{
    symbol,source,interval,basis,level,mode,direction:alert.direction,price:sample.price,at:sample.at
  }};
}
