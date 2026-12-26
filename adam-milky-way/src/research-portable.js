import {fingerprintCandles,maxResearchCandles,researchVersion} from './research-review.js?v=99896';
import {scenarioRuleVersion,validBar} from './market.js?v=99896';

export const maxPortableBytes=6_000_000;
const format='ADAM-Milky-Way-Local-Research';
const modes=new Set(['breakout','pullback','range-up','range-down']);
const validText=(s,max)=>typeof s==='string'&&s.length>0&&s.length<=max&&s.trim()===s&&!/[\u0000-\u001f\u007f]/.test(s);
const isLocal=source=>['CSV','CSV archive'].includes(source);
const finiteBps=(x,max)=>Number.isFinite(x)&&x>=0&&x<=max;
function validatePacket(packet){
  if(packet?.format!==format||![1,2].includes(packet.version)||packet.calculation!==researchVersion||packet.rules!==scenarioRuleVersion||
    !/^[a-f0-9]{64}$/.test(packet.sha256)||!Array.isArray(packet.candles)||packet.candles.length<25||packet.candles.length>maxResearchCandles)
    throw Error('research-packet');
  const {symbol,source,broker,interval,mode,horizon,cost,cap,cutoff}=packet.settings??{};
  if(!isLocal(source)||!validText(symbol,80)||(broker!==null&&broker!==''&&!validText(broker,64))||
    !Number.isInteger(interval)||interval<1||interval>1440||!modes.has(mode)||![6,12,24,48].includes(horizon)||
    !Number.isInteger(cap)||cap<packet.candles.length||cap>maxResearchCandles||
    (cutoff!==null&&(!Number.isSafeInteger(cutoff)||cutoff<packet.candles.at(-1)?.[0]))||
    (cost?.specified!==undefined&&typeof cost.specified!=='boolean')||(cost?.specified===false&&cost.total!==0)||typeof cost?.split!=='boolean'||!finiteBps(cost.total,cost.split?3000:1000)||
    ![cost.spread,cost.fee,cost.slippage].every(x=>finiteBps(x,1000))||
    (cost.split?Math.abs(cost.total-cost.spread-cost.fee-cost.slippage)>1e-8:cost.spread+cost.fee+cost.slippage!==0))
    throw Error('research-settings');
  const secondMode=packet.secondMode;
  if(packet.version===2?(!modes.has(secondMode)||secondMode===mode):Object.hasOwn(packet,'secondMode'))
    throw Error('research-settings');
  let previous=0;
  for(const row of packet.candles){
    if(!Array.isArray(row)||row.length!==5||!Number.isSafeInteger(row[0])||row[0]<=previous||
       !row.every(Number.isFinite)||!validBar(row))throw Error('research-candles');
    previous=row[0];
  }
  return {settings:{symbol,source,broker,interval,mode,horizon,cost:{total:cost.total,split:cost.split,
    spread:cost.spread,fee:cost.fee,slippage:cost.slippage,
    ...(typeof cost.specified==='boolean'?{specified:cost.specified}:{})},cap,cutoff},candles:packet.candles,sha256:packet.sha256,...(secondMode?{secondMode}:{})};
}
export function makePortableResearch(report,candles,{secondMode=''}={}){
  if(!isLocal(report?.source?.provider)||!report.input?.sha256)return null;
  const packet={format,version:secondMode?2:1,...(secondMode?{secondMode}:{}),calculation:report.version,rules:report.ruleVersion,sha256:report.input.sha256,
    settings:{symbol:report.source.symbol,source:report.source.provider,broker:report.source.broker,
      interval:report.source.intervalMinutes,mode:report.settings.mode,horizon:report.settings.horizon,cost:report.settings.cost,
      cap:report.input.cap,cutoff:report.input.replayCutoff},candles};
  try{validatePacket(packet);return packet;}catch{return null;}
}
export async function readPortableResearch(text){
  if(typeof text!=='string'||text.length>maxPortableBytes)throw Error('research-packet');
  const packet=validatePacket(JSON.parse(text));
  if(await fingerprintCandles(packet.candles)!==packet.sha256)throw Error('research-fingerprint');
  return packet;
}
