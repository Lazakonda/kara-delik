import {ocrCancellation} from './ocr-cancellation.js?v=99174';
// Only public OCR model/engine bytes are fetched. Screenshot pixels stay in the
// dedicated local worker. Versions and digests are from the official npm packs.
const core=Object.freeze({
  id:'core', bytes:3954181, sha:'775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687',
  paths:[
    new URL('./vendor/tesseract-assets/tesseract-core-lstm.wasm.js',import.meta.url).href,
    'https://unpkg.com/tesseract.js-core@6.0.0/tesseract-core-lstm.wasm.js',
    'https://raw.githubusercontent.com/naptha/tesseract.js-core/da1b50e0c4f3d289bb82e00306beac13fc580ed5/tesseract-core-lstm.wasm.js',
  ],
});
const language=Object.freeze({
  id:'language', bytes:2952873, sha:'45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91',
  paths:[
    new URL('./vendor/tesseract-assets/eng.traineddata.gz',import.meta.url).href,
    'https://unpkg.com/@tesseract.js-data/eng@1.0.0/4.0.0_best_int/eng.traineddata.gz',
    'https://raw.githubusercontent.com/naptha/tessdata/806cd9adc8c6e8abc11c782db1818c990576bebc/4.0.0_best_int/eng.traineddata.gz',
  ],
});
const cachedAssets=new Map();
const assetError=()=>Object.assign(new Error('OCR engine or its language assets could not start'),{code:'ocr-assets-unavailable'});

async function exactSizeBody(response,length) {
  if(!response.ok || !response.body)throw assetError();
  const reader=response.body.getReader(), bytes=new Uint8Array(length);
  let read=0, complete=false;
  try{
    for(;;){
      const {done,value}=await reader.read();
      if(done)break;
      if(read+value.length>length)throw assetError();
      bytes.set(value,read);
      read+=value.length;
    }
    if(read!==length)throw assetError();
    complete=true;
    return bytes;
  }finally{
    if(!complete)await reader.cancel().catch(()=>{});
    reader.releaseLock();
  }
}

const persistentCache='adam-milky-way-ocr-assets';
const cacheUrl=asset=>{
  const url=new URL(globalThis.location.href);
  url.pathname=url.pathname.replace(/[^/]*$/,'.ocr-cache/'+asset.id);
  url.search='';url.hash='';
  return url.href;
};
async function assetBytes(response,asset,signal){
  const bytes=await exactSizeBody(response,asset.bytes);
  const hash=await globalThis.crypto.subtle.digest('SHA-256',bytes);
  signal?.throwIfAborted();
  if(Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('')!==asset.sha)throw assetError();
  return bytes;
}
// Storage failure or a slow cache must not block the normal mirror path.
function diskOrNull(run,limit=1400){
  let timer;
  return Promise.race([Promise.resolve().then(run).catch(()=>null),
    new Promise(resolve=>{timer=setTimeout(()=>resolve(null),limit);})]).finally(()=>clearTimeout(timer));
}
async function readDisk(asset,signal){
  if(!globalThis.caches||!globalThis.location)return null;
  return diskOrNull(async()=>{
    const store=await globalThis.caches.open(persistentCache),key=cacheUrl(asset);
    const item=await store.match(key);
    if(!item)return null;
    try{return await assetBytes(item,asset,signal);}
    catch{if(!signal?.aborted)await store.delete(key).catch(()=>{});return null;}
  });
}
async function writeDisk(asset,bytes){
  if(!globalThis.caches||!globalThis.location)return;
  await diskOrNull(async()=>{
    const store=await globalThis.caches.open(persistentCache);
    await store.put(cacheUrl(asset),new Response(bytes,{headers:{'Content-Type':'application/octet-stream'}}));
  });
}
async function loadAsset(asset,signal) {
  signal?.throwIfAborted();
  if(cachedAssets.has(asset))return cachedAssets.get(asset);
  const saved=await readDisk(asset,signal);
  signal?.throwIfAborted();
  if(saved){cachedAssets.set(asset,saved);return saved;}
  for(const path of asset.paths){
    const budget=ocrCancellation(signal,9000);
    const request=budget.signal;
    try{
      const response=await fetch(path,{signal:request,credentials:'omit',referrerPolicy:'no-referrer'});
      const bytes=await assetBytes(response,asset,request);
      cachedAssets.set(asset,bytes);
      await writeDisk(asset,bytes);
      signal?.throwIfAborted();
      return bytes;
    }catch{signal?.throwIfAborted();}
    finally{budget.dispose();}
  }
  throw assetError();
}

export const pinnedPSM=Object.freeze({SINGLE_COLUMN:'4',SINGLE_LINE:'7',SPARSE_TEXT:'11'});

// Small, version-coupled interface to Tesseract 6.0.1's browser worker.
// Owning Worker here makes startup cancellable, even before any job completes.
export async function openPinnedOcr(signal) {
  const assetAbort=ocrCancellation(signal);
  const assetsSignal=assetAbort.signal;
  let binary, trained;
  try{[binary,trained]=await Promise.all([loadAsset(core,assetsSignal),loadAsset(language,assetsSignal)]);}
  finally{assetAbort.abort();}
  signal?.throwIfAborted();
  const coreUrl=URL.createObjectURL(new Blob([binary],{type:'text/javascript'}));
  let worker;
  try{worker=new Worker(new URL('./vendor/tesseract-6.0.1/worker.min.js?v=060001',import.meta.url));}
  catch{URL.revokeObjectURL(coreUrl);throw assetError();}
  const workerId='adam-ocr-6.0.1';
  let pending=null, next=0, stopped=false;
  const finish=(error,reply)=>{
    if(!pending)return;
    const current=pending;pending=null;
    if(error)current.reject(error);else current.resolve(reply);
  };
  function terminate(error=assetError()){
    if(stopped)return;
    stopped=true;signal?.removeEventListener('abort',abort);
    worker.terminate();URL.revokeObjectURL(coreUrl);finish(error);
  }
  const abort=()=>terminate(signal.reason);
  signal?.addEventListener('abort',abort,{once:true});
  worker.onerror=worker.onmessageerror=()=>terminate(assetError());
  worker.onmessage=({data})=>{
    if(data?.workerId!==workerId||data?.jobId!==pending?.jobId||data?.action!==pending?.action)return;
    if(data.status==='resolve')finish(null,{data:data.data});
    else if(data.status==='reject')finish(assetError());
  };
  const send=(action,payload)=>{
    if(signal?.aborted)return Promise.reject(signal.reason);
    if(stopped||pending)return Promise.reject(assetError());
    return new Promise((resolve,reject)=>{
      const jobId=String(++next);
      pending={resolve,reject,jobId,action};
      try{worker.postMessage({workerId,jobId,action,payload});}catch{finish(assetError());}
    });
  };
  try{
    // The pinned loader recognizes full script paths by their final letters.
    await send('load',{options:{lstmOnly:true,corePath:coreUrl+'#core.js',logging:false}});
    await send('loadLanguage',{langs:[{code:'eng',data:trained}],options:{cacheMethod:'none',lstmOnly:true}});
    await send('initialize',{langs:['eng'],oem:1,config:{}});
  }catch(error){terminate();signal?.throwIfAborted();throw error;}
  return {
    terminate,
    setParameters:(params)=>send('setParameters',{params}),
    async recognize(canvas,options={},output={text:true}){
      const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
      if(!blob)throw assetError();
      const image=new Uint8Array(await blob.arrayBuffer());
      return send('recognize',{image,options,output});
    },
  };
}
