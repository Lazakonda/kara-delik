// Decide when the next closed candle can change a cached result.
// No network work happens between these deadlines.
export const autoScanBatch=8;
export const autoScanPaceMs=20000;
export const autoScanPauseKey='adam-auto-scan-paused';
export function planAutoScan(rows,attempts,now,limit=autoScanBatch){
  const cadenceByInterval={'5':300000,'60':3600000,'240':14400000};
  const due=rows.flatMap(row=>{
    const cadence=cadenceByInterval[row.interval];
    if(!cadence||!Number.isFinite(row.closedAt)||row.closedAt<=0)return [];
    const last=attempts.get(row.symbol);
    if(row.kind==='gap'){
      const close=row.gapRecheckCloseAt;
      if(!Number.isSafeInteger(close)||close<=row.closedAt||close>row.closedAt+23*cadence/1000)return [];
      const due=close*1000+12000;
      // A retry without a newer window must not hammer the provider.
      return Number.isFinite(last)&&last>=due?[]:[[row.symbol,due]];
    }
    if(!['scenario','none','adaptive-context'].includes(row.kind))return [];
    const nextClose=row.closedAt*1000+cadence+12000;
    return [[row.symbol,Math.max(nextClose,Number.isFinite(last)?last+cadence:0)]];
  }).sort((a,b)=>a[1]-b[1]);
  return {scope:due.filter(item=>item[1]<=now).slice(0,limit).map(item=>item[0]),next:due[0]?.[1]??Infinity};
}

// Closed and stale Biquote rows use the lightweight provider status route.
// A stale candle is never proof of closure: only a new verified status can
// relabel it or schedule a read after the next close.
export const autoSessionIntervalMs=900000;
export const autoSessionGroupPaceMs=60000;
export function planAutoSessions(rows,attempts,now,globalDue=0,limit=24){
  const due=rows.flatMap(row=>{
    if(row.source!=='biquote'||!['closed','stale'].includes(row.kind))return [];
    const at=row.kind==='closed'?row.sessionCheckedAt:row.scanCheck?.at;
    if(!Number.isFinite(at)||at<=0||at>now)return [];
    return [[row.symbol,Math.max(at,attempts.get(row.symbol)??0)+autoSessionIntervalMs]];
  }).sort((a,b)=>a[1]-b[1]);
  const next=Math.max(globalDue,due[0]?.[1]??Infinity);
  return {scope:next<=now?due.filter(([,t])=>t<=now).slice(0,limit).map(([symbol])=>symbol):[],next};
}
export function autoReopenCandleDue(interval,checkedAt){
  const step=({'5':300000,'60':3600000,'240':14400000})[interval];
  return step&&Number.isFinite(checkedAt)?(Math.floor(checkedAt/step)+1)*step+12000:Infinity;
}
export function autoProfileForChart(interval){
  return ({'60':'intraday','240':'swing'})[String(interval)]??'fast';
}
