// Decide when the next closed candle can change a cached result.
// No network work happens between these deadlines.
export const autoScanBatch=8;
export const autoScanPaceMs=20000;
export const autoScanPauseKey='adam-auto-scan-paused';
const autoStaleSpotIntervalMs=900000;
const cadenceByInterval={'5':300000,'60':3600000,'240':14400000};
export function windowRecoveryDue(row){
  if(row.kind!=='gap'&&row.kind!=='insufficient')return Infinity;
  const cadence=cadenceByInterval[row.interval],close=row.gapRecheckCloseAt;
  if(!cadence||!Number.isFinite(row.closedAt)||row.closedAt<=0||
    !Number.isSafeInteger(close)||close<=row.closedAt||close>row.closedAt+23*cadence/1000)return Infinity;
  return close*1000+12000;
}
export function planAutoScan(rows,attempts,now,limit=autoScanBatch,notBefore=()=>0){
  const due=rows.flatMap(row=>{
    const cadence=cadenceByInterval[row.interval];
    if(!cadence||!Number.isFinite(row.closedAt)||row.closedAt<=0)return [];
    const last=attempts.get(row.symbol),providerDue=notBefore(row.symbol,row.source);
    if(row.kind==='stale'&&row.source==='Kraken'){
      const at=row.scanCheck?.at;
      if(!Number.isFinite(at)||at<=0||at>now)return [];
      // Spot has no separate market-session route. Do not poll an old
      // series every candle while its producer recovers.
      return [[row.symbol,Math.max(Math.max(at,Number.isFinite(last)?last:0)+autoStaleSpotIntervalMs,providerDue)]];
    }
    const due=windowRecoveryDue(row);
    if(Number.isFinite(due)){
      if(!Number.isFinite(last)||last<due)return [[row.symbol,Math.max(due,providerDue)]];
      // Biquote can fall back to a session probe. Kraken spot has no
      // session route; recheck an unchanged valid gap no faster than
      // stale-spot recovery or this timeframe's own close cadence.
      return row.source==='Kraken'?
        [[row.symbol,Math.max(last+Math.max(autoStaleSpotIntervalMs,cadence),providerDue)]]:[];
    }
    if(!['scenario','none','adaptive-context'].includes(row.kind))return [];
    const nextClose=row.closedAt*1000+cadence+12000;
    return [[row.symbol,Math.max(nextClose,Number.isFinite(last)?last+cadence:0,providerDue)]];
  }).sort((a,b)=>a[1]-b[1]);
  return {scope:due.filter(item=>item[1]<=now).slice(0,limit).map(item=>item[0]),next:due[0]?.[1]??Infinity};
}

// Closed, stale, and overdue gap rows use the lightweight provider status route.
// A stale candle is never proof of closure: only a new verified status can
// relabel it or schedule a read after the next close.
export const autoSessionIntervalMs=900000;
export const autoSessionGroupPaceMs=60000;
export function reopenReadNeedsStatus(row){
  return row.source==='biquote'&&row.kind==='unavailable'&&['timeout','network','no-candles','server'].includes(row.issue);
}
export function canProbeScanSession(row){
  return row.source==='biquote'&&(['closed','stale'].includes(row.kind)||
    Number.isFinite(windowRecoveryDue(row))||(row.reopenStatusOnly===true&&reopenReadNeedsStatus(row))||
    (row.heldWindowStatusOnly===true&&row.kind==='unavailable'&&row.issue==='limit-deferred'));
}
// The latest failure remains the visible diagnosis. Its previous same-feed
// gap is only a clock hint for a lightweight status check, not valid data.
export function scanSessionRecoveryRow(row,prior){
  if(row.kind==='unavailable'&&['network','timeout','server'].includes(row.issue)&&prior&&Number.isFinite(windowRecoveryDue(prior))&&
    row.symbol===prior.symbol&&row.source===prior.source&&row.interval===prior.interval&&canProbeScanSession(prior))
    return {...prior,scanCheck:row.scanCheck};
  return row;
}
export function planAutoSessions(rows,attempts,now,globalDue=0,limit=24){
  const due=rows.flatMap(row=>{
    if(!canProbeScanSession(row))return [];
    const at=row.kind==='closed'?row.sessionCheckedAt:row.scanCheck?.at;
    if(!Number.isFinite(at)||at<=0||at>now)return [];
    const due=windowRecoveryDue(row);
    const anchor=Number.isFinite(due)?Math.max(at,due):at;
    return [[row.symbol,Math.max(anchor,attempts.get(row.symbol)??0)+autoSessionIntervalMs]];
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
