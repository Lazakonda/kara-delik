import {readLocalFileBytes} from './restore-scope.js?v=99876';
import {readAdamCsvIdentity} from './adam-csv-identity.js?v=99646';
import {withinRequestBudget} from './request-budget.js?v=99188';
import { csvHasBrokerDates, readCsvBytes } from './csv-input.js?v=50';
import { parseBrokerCsv, parseBrokerOffset } from './broker-data.js?v=50';
import { parseArchive, parseCandleCsv } from './history.js?v=99896';

export function parseImportedCsv(buffer, interval, [label, zone], archive, expectedSymbol) {
  const text = readCsvBytes(buffer);
  const identity=expectedSymbol?readAdamCsvIdentity(text,interval,expectedSymbol):null;
  if(identity){
    if(label&&label!==identity.source||zone&&!['UTC','+00:00','-00:00'].includes(zone))throw Error('csv-identity');
    return {series:archive?parseArchive(text,interval):parseCandleCsv(text,interval),identity};
  }
  if ((csvHasBrokerDates(text) || zone) && !label) throw new Error('broker');
  if (label && !zone) throw new Error('timezone');
  if (label) {
    const offset = parseBrokerOffset(zone);
    return parseBrokerCsv(text, interval, archive ? { offset, minimum:36, coverage:.75 } : { offset });
  }
  return { series: archive ? parseArchive(text, interval) : parseCandleCsv(text, interval) };
}

// Transfer the bytes instead of duplicating them on the UI thread.
export async function parseCsvFile(file, interval, inputs, archive, signal, expectedSymbol) {
  const buffer = await withinRequestBudget([signal],25000,readSignal=>readLocalFileBytes(file,readSignal)).catch(error=>{
    if(error?.name==='TimeoutError')throw Error('timedout');
    throw error;
  });
  signal?.throwIfAborted();
  let worker;
  try { worker = new Worker(new URL('./csv-worker.js?v=99896', import.meta.url), { type:'module' }); }
  catch { return parseImportedCsv(buffer, interval, inputs, archive, expectedSymbol); }
  return new Promise((resolve,reject) => {
    let settled=false;
    const finish = (value,error) => {
      if(settled)return;
      settled=true;
      clearTimeout(deadline);
      signal?.removeEventListener('abort',abort);
      worker.terminate();
      if (error) reject(error);
      else resolve(value);
    };
    const deadline = setTimeout(() => finish(null,new Error('timedout')), 25000);
    const abort=()=>finish(null,signal.reason);
    signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted){abort();return;}
    worker.onmessage = ({data}) => data.ok ? finish(data.value) :
      finish(null,Object.assign(new Error(data.code || 'row'),{row:data.row}));
    worker.onerror = () => finish(null,new Error('read'));
    worker.onmessageerror = worker.onerror;
    try { worker.postMessage({buffer,interval,inputs,archive,expectedSymbol},[buffer]); }
    catch (error) { finish(null,error); }
  });
}
