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
