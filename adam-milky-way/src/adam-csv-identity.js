import {csvRecords} from './csv-input.js?v=50';

export function readAdamCsvIdentity(text,interval,expectedSymbol){
 // Recognise the full exported schema, not arbitrary broker headers or names.
 const pattern=/^\s*"?time"?\s*[,;\t]\s*"?open"?\s*[,;\t]\s*"?high"?\s*[,;\t]\s*"?low"?\s*[,;\t]\s*"?close"?\s*[,;\t]\s*"?symbol"?\s*[,;\t]\s*"?source"?\s*[,;\t]\s*"?interval_minutes"?\s*(?:\r?\n|$)/i;
 if(!pattern.test(text))return null;
 const {records}=csvRecords(text,5001);
 const row=records[1];
 if(!row||row.length!==8||!['Kraken','biquote','CSV'].includes(row[6])||
    !/^[A-Za-z0-9][A-Za-z0-9/._-]{0,31}$/.test(row[5])||row[7]!==String(interval)||
    expectedSymbol&&row[5]!==expectedSymbol||
    records.slice(1).some(r=>r.length!==8||r[5]!==row[5]||r[6]!==row[6]||r[7]!==row[7]||
      !/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{3})?Z$/.test(r[0])))throw new Error('csv-identity');
 return {symbol:row[5],source:row[6],interval:Number(row[7])};
}
