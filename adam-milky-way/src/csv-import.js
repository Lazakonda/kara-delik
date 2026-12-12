import { csvHasBrokerDates, readCsvBytes } from './csv-input.js?v=50';
import { parseBrokerCsv, parseBrokerOffset } from './broker-data.js?v=50';
import { parseArchive, parseCandleCsv } from './history.js?v=99188';

export function parseImportedCsv(buffer, interval, [label, zone], archive) {
  const text = readCsvBytes(buffer);
  if ((csvHasBrokerDates(text) || zone) && !label) throw new Error('broker');
  if (label && !zone) throw new Error('timezone');
  if (label) {
    const offset = parseBrokerOffset(zone);
    return parseBrokerCsv(text, interval, archive ? { offset, minimum:36, coverage:.75 } : { offset });
  }
  return { series: archive ? parseArchive(text, interval) : parseCandleCsv(text, interval) };
}

// Transfer the bytes instead of duplicating them on the UI thread.
export async function parseCsvFile(file, interval, inputs, archive) {
  const buffer = await file.arrayBuffer();
  let worker;
  try { worker = new Worker(new URL('./csv-worker.js?v=99188', import.meta.url), { type:'module' }); }
  catch { return parseImportedCsv(buffer, interval, inputs, archive); }
  return new Promise((resolve,reject) => {
    const finish = (value,error) => {
      clearTimeout(deadline);
      worker.terminate();
      if (error) reject(error);
      else resolve(value);
    };
    const deadline = setTimeout(() => finish(null,new Error('timedout')), 25000);
    worker.onmessage = ({data}) => data.ok ? finish(data.value) :
      finish(null,Object.assign(new Error(data.code || 'row'),{row:data.row}));
    worker.onerror = () => finish(null,new Error('read'));
    worker.onmessageerror = worker.onerror;
    try { worker.postMessage({buffer,interval,inputs,archive},[buffer]); }
    catch (error) { finish(null,error); }
  });
}
