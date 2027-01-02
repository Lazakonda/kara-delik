// Build a local, numeric OHLC export. No fetch, uploads, positions or private
// workspace records are involved; scope and visible replay limits belong to caller.
const periods=new Set([1,5,15,30,60,120,240,480,720,1440]);
const sourceNames=new Set(['Kraken','biquote','CSV']);
// These two catalog display names are not ticker codes. Preserve the full
// labels in the CSV without allowing punctuation in arbitrary symbols.
const indexNames=new Set(['S&P 500 CFD','NASDAQ 100 CFD']);
const exportableSymbol=(symbol,source)=>typeof symbol==='string'&&(
 /^[A-Za-z0-9][A-Za-z0-9/._-]{0,31}$/.test(symbol)||
 (source==='biquote'||source==='CSV')&&indexNames.has(symbol));
export function readAdamCandleCsvIntent(text,normalize){
 // Check the original request before punctuation folding. A quoted command,
 // a question or a second line must never initiate a local download.
 if(typeof text!=='string'||text.length>150||/[\r\n]/.test(text))return null;
 const line=text.normalize('NFC').trim().replace(/\bcsv['’]ye\b/iu,'csv ye');
 if(!/^[a-zA-ZçÇğĞıİöÖşŞüÜ0-9 \t+−-]+[.!]?$/u.test(line))return null;
 const t=normalize(line).replace(/^(?:(?:adam|bana|lutfen|simdi|please) )+/,'').replace(/ (?:lutfen|please)$/,'')
   .replace(/\bson ((?:kapanmis |kapanan )?mum(?:u|unu)) csv /,'son 1 $1 csv ')
   .replace(/\blast (?:1 )?(closed )?candle (as|to) csv$/,'last 1 $1candles $2 csv');
 const tr=/^(?:(?:bu|acik|aktif) grafigin )?(?:son (\d{1,7}) )?(?:kapanmis |kapanan )?mum(?:lari|larini|unu|u) csv(?: ye| olarak)? (?:indir|disa aktar|kaydet|ver|cikar)$/.exec(t);
 const en=/^(?:download|export|save) (?:the )?(?:last (\d{1,7}) )?(?:closed )?candles (?:as|to) csv$/.exec(t);
 const m=tr??en;
 if(!m)return /^(?:csv(?: dosyasini)? (?:indir|disa aktar)|csv olarak kaydet|(?:download|export) (?:the )?csv)$/.test(t)?{kind:'choose'}:null;
 if(/[-−+]/u.test(line))return /[-−+][ \t]*\d/u.test(line)?{kind:'limit'}:null;
 const limit=m[1]?Number(m[1]):null;
 return limit!==null&&(!Number.isInteger(limit)||limit<1||limit>5000)?{kind:'limit'}:{kind:'candles',limit};
}
const valid=row=>Array.isArray(row)&&row.slice(0,5).length===5&&row.slice(0,5).every(Number.isFinite)&&
 Number.isSafeInteger(row[0])&&row[0]>0&&row[0]<=253402300799&&row[2]>=Math.max(row[1],row[3],row[4])&&
 row[3]<=Math.min(row[1],row[2],row[4]);
export function buildAdamCandleCsv(bars,{limit=null,interval,source,symbol,now}={}){
 const period=Number(interval),step=period*60;
 if(!Array.isArray(bars)||!bars.length||!periods.has(period)||!sourceNames.has(source)||!Number.isFinite(now)||
    !exportableSymbol(symbol,source)||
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
