// Decide when the next closed candle can change a cached result.
// No network work happens between these deadlines.
export const autoScanBatch=8;
export const autoScanPaceMs=20000;
export const autoScanPauseKey='adam-auto-scan-paused';
export function planAutoScan(rows,attempts,now,limit=autoScanBatch){
  const cadenceByInterval={'5':300000,'60':3600000,'240':14400000};
  const due=rows.flatMap(row=>{
    const cadence=cadenceByInterval[row.interval];
    if(!cadence||!['scenario','none','adaptive-context'].includes(row.kind)||
      !Number.isFinite(row.closedAt)||row.closedAt<=0)return [];
    const nextClose=row.closedAt*1000+cadence+12000;
    const last=attempts.get(row.symbol);
    return [[row.symbol,Math.max(nextClose,Number.isFinite(last)?last+cadence:0)]];
  }).sort((a,b)=>a[1]-b[1]);
  return {scope:due.filter(item=>item[1]<=now).slice(0,limit).map(item=>item[0]),next:due[0]?.[1]??Infinity};
}
