import {checkedAdamStoredReport} from './adam-local-stat-reports.js?v=99497';
const csvCell=value=>{
  const raw=String(value);
  const safe=/^[\s]*[=+@-]|^[\t\r\n]/u.test(raw)?"'"+raw:raw;
  return '"'+safe.replaceAll('"','""')+'"';
};
const utc=seconds=>new Date(seconds*1000).toISOString();
export function adamReportCsv(input){
  const row=checkedAdamStoredReport(input);
  if(!row)return null;
  const {kind,symbol,source,interval,firstOpen,lastClose,savedAt}=row;
  const common={kind,symbol,source,interval_minutes:interval,first_open_utc:utc(firstOpen),last_close_utc:utc(lastClose),saved_utc:utc(savedAt)};
  const metrics=kind==='counts'?{requested_candles:row.limit,closed_candles_counted:row.checked,
    up:row.up,down:row.down,flat:row.flat,method:'close vs open'}:
    {streak_length:row.length,closed_candles_inspected:row.valid,next_green:row.green,
      next_close_observed:row.resolved,next_close_unverified:row.unresolved,method:'first threshold of a continuous red streak'};
  const data={...common,...metrics},asset=symbol.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'');
  const filename='samanyolu-'+(asset||'piyasa')+'-'+kind+'-'+utc(lastClose).slice(0,10)+'.csv';
  return {filename,csv:'\uFEFF'+Object.keys(data).map(csvCell).join(',')+'\r\n'+Object.values(data).map(csvCell).join(',')+'\r\n'};
}
export function downloadAdamStatReport(doc,row){
  return downloadAdamCsv(doc,adamReportCsv(row));
}
export function downloadAdamCsv(doc,payload){
  const bg=doc.defaultView;
  if(!payload||typeof bg?.URL?.createObjectURL!=='function'||typeof bg.URL.revokeObjectURL!=='function'||
    typeof bg.Blob!=='function')return false;
  let url=null,anchor=null;
  try{
    url=bg.URL.createObjectURL(new bg.Blob([payload.csv],{type:'text/csv;charset=utf-8'}));
    anchor=doc.createElement('a');anchor.href=url;anchor.download=payload.filename;anchor.hidden=true;
    doc.body.append(anchor);anchor.click();return true;
  }catch{return false;}
  finally{
    anchor?.remove();
    if(url)bg.setTimeout(()=>bg.URL.revokeObjectURL(url),1500);
  }
}
