// Reconstruct on a copy of eligible closed prices. Never run on the chart UI thread.
export function runPositionEvidence(series,options,signal,candidates=[],{WorkerType=globalThis.Worker}={}){
  if(typeof WorkerType!=='function')return Promise.reject(Error('worker-unavailable'));
  if(signal?.aborted)return Promise.reject(signal.reason);
  const cap=Array.isArray(series)?series.slice(-12000):[];
  let worker;
  try{worker=new WorkerType(new URL('./position-evidence-worker.js?v=99151',import.meta.url),{type:'module'});}
  catch{return Promise.reject(Error('worker-unavailable'));}
  return new Promise((resolve,reject)=>{
    const done=(error,result)=>{
      clearTimeout(timer);signal?.removeEventListener('abort',abort);
      worker.terminate();error?reject(error):resolve(result);
    };
    const timer=setTimeout(()=>done(Error('evidence-timeout')),10000);
    const abort=()=>done(signal.reason??Error('cancelled'));
    signal?.addEventListener('abort',abort,{once:true});
    worker.onmessage=e=>e.data?.ok?done(null,e.data.result):done(Error('evidence-failed'));
    worker.onerror=()=>done(Error('evidence-failed'));
    try{worker.postMessage({series:cap,options,candidates});}catch(e){done(e);}
  });
}
