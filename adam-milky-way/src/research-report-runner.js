// Build the report outside the UI thread; never fall back to running a large
// historical test synchronously if workers are unavailable.
function freezeResult(value){
  if(value&&typeof value==='object'&&!Object.isFrozen(value)){
    for(const child of Object.values(value))freezeResult(child);
    Object.freeze(value);
  }
  return value;
}

export function runResearchReport(candles,settings,signal,{WorkerType=globalThis.Worker,timeoutMs=25000}={}){
  const cancel=()=>signal?.reason??Error('research-cancelled');
  if(signal?.aborted)return Promise.reject(cancel());
  if(typeof WorkerType!=='function')return Promise.reject(Error('research-worker-unavailable'));
  let worker;
  try{worker=new WorkerType(new URL('./research-report-worker.js?v=99172',import.meta.url),{type:'module'});}
  catch{return Promise.reject(Error('research-worker-unavailable'));}
  return new Promise((resolve,reject)=>{
    let finished=false;
    const done=(error,result)=>{
      if(finished)return;
      finished=true;clearTimeout(timer);
      signal?.removeEventListener('abort',abort);
      worker.onmessage=worker.onerror=worker.onmessageerror=null;
      worker.terminate();
      if(result===undefined)reject(error);else resolve(result);
    };
    const abort=()=>done(cancel());
    const delay=Number.isFinite(timeoutMs)&&timeoutMs>0?timeoutMs:25000;
    const timer=setTimeout(()=>done(Error('research-timeout')),delay);
    signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted){abort();return;}
    worker.onmessage=({data})=>{
      if(data?.ok!==true||!data.report||typeof data.report!=='object'||Array.isArray(data.report)){
        done(Error('research-failed'));return;
      }
      try{done(null,freezeResult(data.report));}catch{done(Error('research-failed'));}
    };
    worker.onerror=worker.onmessageerror=()=>done(Error('research-failed'));
    try{worker.postMessage({candles,settings});}catch{done(Error('research-failed'));}
  });
}
