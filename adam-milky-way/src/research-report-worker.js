import { buildResearchReport, fingerprintCandles } from './research-review.js?v=99148';

globalThis.onmessage=async({data})=>{
  try{
    const {candles,settings}=data??{};
    if(!Array.isArray(candles)||!settings||typeof settings!=='object')throw Error('research-input');
    // The UI can supply an already captured fingerprint, or let the worker
    // hash the same immutable snapshot before calculating the report.
    const fingerprint=settings.fingerprint===undefined?await fingerprintCandles(candles):settings.fingerprint;
    const report=buildResearchReport(candles,{...settings,fingerprint});
    globalThis.postMessage({ok:true,report});
  }catch{globalThis.postMessage({ok:false});}
};
