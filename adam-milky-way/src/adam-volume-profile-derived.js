// Private, temporary provenance for complete Kraken-derived candles.
// Keep the finer VWAP buckets instead of collapsing their volume into one price.
import {buildCandleVolumeProfile,candleVolume,sameCandleVolume} from './adam-volume-profile.js?v=99904';

const partsByParent=new WeakMap();
const baseCadence={7200:3600,28800:14400,43200:14400};
const samePrices=(a,b)=>a.every((value,i)=>value===b[i]);

export function attachDerivedVolume(parent,rows,cadence){
  const span=cadence*rows.length;
  if(!Object.hasOwn(baseCadence,span)||baseCadence[span]!==cadence||
    rows.some((row,i)=>row[0]!==parent[0]+i*cadence||!candleVolume(row)))return;
  partsByParent.set(parent,{parent:parent.slice(),rows,cadence});
}

export function refreshDerivedVolume(before,incoming){
  const known=new Map(before.map(bar=>[bar[0],bar]));
  let changed=false;
  for(const bar of incoming){
    const prior=known.get(bar[0]);
    if(!prior||!samePrices(prior,bar))continue;
    const old=partsByParent.get(prior),next=partsByParent.get(bar);
    if(!old&&!next)continue;
    if(old&&next&&old.cadence===next.cadence&&old.rows.length===next.rows.length&&
      old.rows.every((row,i)=>samePrices(row,next.rows[i])&&sameCandleVolume(row,next.rows[i])))continue;
    if(next)partsByParent.set(prior,next);else partsByParent.delete(prior);
    changed=true;
  }
  return changed;
}

// The data window can report the exact sum of the complete child volumes
// without collapsing their different price buckets used by VP.
export function derivedCandleVolume(bar,{cadence,now}={}){
  const base=baseCadence[cadence],parts=partsByParent.get(bar);
  if(!base||!parts||parts.cadence!==base||parts.rows.length!==cadence/base||
    !Number.isFinite(now)||!Number.isSafeInteger(bar[0])||bar[0]+cadence>now||
    !samePrices(bar,parts.parent))return null;
  let sum=0;
  for(let i=0;i<parts.rows.length;i++){
    const row=parts.rows[i],v=candleVolume(row)?.volume;
    if(row[0]!==bar[0]+i*base||!Number.isFinite(v)||v<0)return null;
    sum+=v;
  }
  return Number.isFinite(sum)?sum:null;
}

export function buildDerivedVolumeProfile(parent,{cadence,now}){
  const base=baseCadence[cadence],ratio=cadence/base;
  if(!Object.hasOwn(baseCadence,cadence)||parent.length<12||parent.length*ratio>720||
    !Number.isFinite(now))return {kind:'unavailable'};
  const rows=[];
  for(let i=0;i<parent.length;i++){
    const bar=parent[i],t=bar[0];
    if(!Number.isSafeInteger(t)||t<=0||t%cadence!==0||t+cadence>now)return {kind:'unavailable'};
    if(i&&t-parent[i-1][0]!==cadence)return {kind:'gap'};
    const parts=partsByParent.get(bar);
    if(!parts||parts.cadence!==base||parts.rows.length!==ratio||!samePrices(bar,parts.parent))
      return {kind:'missing-volume'};
    rows.push(...parts.rows);
  }
  const profile=buildCandleVolumeProfile(rows,{cadence:base,now});
  return profile.kind==='ready'?{...profile,count:parent.length,resolution:base/60,sampleCount:rows.length}:profile;
}

// A UTC session is anchored to the last *closed* candle's opening day.
// Unlike VP, use the feed's VWAP for each original bucket, not a histogram
// centre or a typical-price substitute. Never use synthetic parent prices.
export function sessionVwap(rows,{source,cadence,now}={}){
  if(source!=='Kraken')return {kind:'source'};
  if(![300,900,1800,3600,7200,14400,28800,43200].includes(cadence))return {kind:'period'};
  const at=Array.isArray(rows)?rows.at(-1)?.[0]:null;
  if(!Number.isFinite(now)||!Number.isSafeInteger(at)||at<=0||at>8640000000000||
    at%cadence!==0||at+cadence>now)return {kind:'gap'};
  const start=at-at%86400,count=(at-start)/cadence+1;
  if(rows.length<count)return {kind:'gap'};
  const points=[],base=baseCadence[cadence]??cadence;
  let weight=0,total=0;
  for(let i=0;i<count;i++){
    const bar=rows[rows.length-count+i];
    if(!Array.isArray(bar)||bar[0]!==start+i*cadence)return {kind:'gap'};
    let children=[bar];
    if(base!==cadence){
      const saved=partsByParent.get(bar);
      if(!saved||saved.cadence!==base||saved.rows.length!==cadence/base||
        !samePrices(bar,saved.parent))return {kind:'missing'};
      children=saved.rows;
      if(bar[1]!==children[0]?.[1]||bar[4]!==children.at(-1)?.[4]||
        bar[2]!==Math.max(...children.map(r=>r?.[2]))||
        bar[3]!==Math.min(...children.map(r=>r?.[3])))return {kind:'missing'};
    }
    for(let j=0;j<children.length;j++){
      const child=children[j],data=candleVolume(child);
      if(!data||!Array.isArray(child)||child.length<5||child[0]!==bar[0]+j*base||
        !child.slice(1,5).every(Number.isFinite)||child[3]<=0||
        child[2]<Math.max(child[1],child[4])||child[3]>Math.min(child[1],child[4]))
        return {kind:'missing'};
      const {vwap,volume}=data;
      if(volume===0){
        if(child[2]!==child[3])return {kind:'missing'};
        continue;
      }
      if(!(volume>0)||!Number.isFinite(vwap)||vwap<child[3]||vwap>child[2])
        return {kind:'missing'};
      weight+=volume;
      total+=vwap*volume;
      if(!Number.isFinite(total)||!Number.isFinite(weight)||!(total>0))return {kind:'missing'};
    }
    // A zero volume interval has no price weight. Carry the previous
    // reading only once a genuine trade has established the average.
    if(weight>0)points.push(total/weight);
  }
  if(!points.length)return {kind:'empty'};
  if(!points.every(p=>Number.isFinite(p)&&p>0))return {kind:'missing'};
  return {kind:'ready',start,until:at+cadence,count,points,weight,base};
}
