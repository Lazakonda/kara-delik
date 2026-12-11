// Search local history off the UI thread; large CSV archives should not block
// zoom, touch, changing the chosen symbol or replacing the image.
export function runScreenshotMatch(observed,evidence,feeds,seconds,signal,{WorkerType=globalThis.Worker,timeout=20000}={}){
  if(signal?.aborted)return Promise.reject(signal.reason);
  if(typeof WorkerType!=='function')return Promise.reject(Error('match-worker-unavailable'));
  let worker;
  try{worker=new WorkerType(new URL('./screenshot-match-worker.js?v=99151',import.meta.url),{type:'module'});}
  catch{return Promise.reject(Error('match-worker-unavailable'));}
  return new Promise((resolve,reject)=>{
    let done=false;
    const finish=(error,value)=>{
      if(done)return;done=true;clearTimeout(timer);
      signal?.removeEventListener('abort',abort);
      worker.onmessage=worker.onerror=worker.onmessageerror=null;
      worker.terminate();
      if(error)reject(error);else resolve(value);
    };
    const timer=setTimeout(()=>finish(Error('match-timeout')),timeout);
    const abort=()=>finish(signal.reason??Error('match-cancelled'));
    signal?.addEventListener('abort',abort,{once:true});
    if(signal?.aborted){abort();return;}
    worker.onmessage=({data})=>{
      if(data?.ok!==true||!['match','ambiguous','none','insufficient','no-data','context-conflict'].includes(data.result?.state)){
        finish(Error('match-worker-failed'));return;
      }
      finish(null,data.result);
    };
    worker.onerror=worker.onmessageerror=()=>finish(Error('match-worker-failed'));
    try{worker.postMessage({observed,evidence,feeds,seconds});}catch{finish(Error('match-worker-failed'));}
  });
}
