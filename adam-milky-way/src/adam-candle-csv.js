// Build a local, numeric OHLC export. No fetch, uploads, positions or private
// workspace records are involved; scope and visible replay limits belong to caller.
const periods=new Set([1,5,15,30,60,120,240,480,720,1440]);
const sourceNames=new Set(['Kraken','biquote','CSV']);
export function readAdamCandleCsvIntent(text,normalize){
 const t=normalize(text).replace(/^(?:(?:adam|bana|lutfen|simdi) )+/,'').replace(/ lutfen$/,'');
 const m=/^(?:(?:bu|acik|aktif) grafigin )?(?:son (\d{1,7}) )?(?:kapanmis |kapanan )?mum(?:lari|larini|unu|u) csv(?: ye| olarak)? (?:indir|disa aktar|kaydet|ver|cikar)$/.exec(t);
 if(!m)return /^(?:csv(?: dosyasini)? (?:indir|disa aktar)|csv olarak kaydet)$/.test(t)?{kind:'choose'}:null;
 if(/[-−+][ \t]*\d/u.test(String(text)))return {kind:"limit"};
 const limit=m[1]?Number(m[1]):null;
 return limit!==null&&(!Number.isInteger(limit)||limit<1||limit>5000)?{kind:'limit'}:{kind:'candles',limit};
}
const valid=row=>Array.isArray(row)&&row.slice(0,5).length===5&&row.slice(0,5).every(Number.isFinite)&&
 Number.isSafeInteger(row[0])&&row[0]>0&&row[0]<=253402300799&&row[2]>=Math.max(row[1],row[3],row[4])&&
 row[3]<=Math.min(row[1],row[2],row[4]);
export function buildAdamCandleCsv(bars,{limit=null,interval,source,symbol,now}={}){
 const period=Number(interval),step=period*60;
 if(!Array.isArray(bars)||!bars.length||!periods.has(period)||!sourceNames.has(source)||!Number.isFinite(now)||
    typeof symbol!=='string'||!/^[A-Za-z0-9][A-Za-z0-9/._-]{0,31}$/.test(symbol)||
    limit!==null&&(!Number.isInteger(limit)||limit<1||limit>5000))return null;
 // Reject a malformed or out-of-order candidate slice rather than silently reordering or trusting its last row.
 const sample=bars.slice(-Math.min(5001,(limit??5000)+1));
 if(sample.some((r,i)=>!valid(r)||i>0&&r[0]<=sample[i-1][0]))return null;
 const rows=sample.filter(r=>r[0]+step<=now).slice(-(limit??5000));
 if(!rows.length)return null;
 const stamp=r=>new Date(r[0]*1000).toISOString();
 // Use only validated enum/ASCII identifiers to avoid spreadsheet formula injection.
 const csv=['time,open,high,low,close,symbol,source,interval_minutes',...rows.map(r=>
   [stamp(r),...r.slice(1,5),symbol,source,period].join(','))].join('\r\n')+'\r\n';
 const filename='samanyolu-'+symbol.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+period+'dk-'+stamp(rows.at(-1)).slice(0,10)+'.csv';
 return {filename,csv,count:rows.length,gaps:rows.filter((r,i)=>i>0&&r[0]-rows[i-1][0]!==step).length};
}
