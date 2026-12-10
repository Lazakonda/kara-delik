import { constants, promises as fs } from 'node:fs';
import { randomUUID } from 'node:crypto';
import path from 'node:path';
import { createAlertEngine } from './alerts.mjs';
import { validatePushEndpoint,validatePushSubscription } from './push-transport.mjs';

const maxDevices=5, maxBytes=80_000;
const missing={version:1,entries:[]};
function bad(label,status){
  const e=Error(label);e.status=status;return e;
}
function queue(){
  let pending=Promise.resolve();
  return fn=>{const run=pending.then(fn);pending=run.catch(()=>{});return run;};
}

/** Single process, single runtime directory owner. Every mutation uses the same queue. */
export function createPersonalPush({runtimeDir,publicKey,send,load,now=()=>Date.now()/1000,interval=60000}){
  const lock=queue(), tasks=new Map(), filename=path.join(runtimeDir,'push.json');
  let timer=null, generation=0, scheduled=false;
  async function read(){
    let handle;
    try{
      handle=await fs.open(filename,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
      const st=await handle.stat();
      if(!st.isFile()||st.size>maxBytes||(st.mode&0o077))throw bad('push-storage',503);
      const raw=Buffer.alloc(maxBytes+1);
      let length=0;
      while(length<raw.length){
        const next=await handle.read(raw,length,raw.length-length,null);
        if(!next.bytesRead)break;length+=next.bytesRead;
      }
      if(length>maxBytes)throw bad('push-storage',503);
      const state=JSON.parse(raw.subarray(0,length).toString('utf8'));
      if(state?.version!==1||!Array.isArray(state.entries)||state.entries.length>maxDevices||
        state.entries.some(row=>!row?.id||typeof row.id!=='string'||!validatePushEndpoint(row.subscription?.endpoint)))throw bad('push-storage',503);
      return state;
    }catch(e){
      if(e.code==='ENOENT'&&!handle)return {...missing,entries:[]};
      throw bad('push-storage',503);
    }finally{await handle?.close().catch(()=>{});}
  }
  async function write(state){
    const tmp=path.join(runtimeDir,'.push-'+randomUUID());let file;
    try {
      const text=JSON.stringify(state);
      if(Buffer.byteLength(text)>maxBytes)throw bad('push-storage',503);
      file=await fs.open(tmp,'wx',0o600);
      await file.writeFile(text);await file.sync();await file.close();file=null;
      await fs.rename(tmp,filename);
    }catch{throw bad('push-storage',503);}
    finally{await file?.close().catch(()=>{});await fs.unlink(tmp).catch(()=>{});}
  }
  async function removeRecord(match){
    await lock(async()=>{
      const state=await read(), kept=state.entries.filter(r=>!match(r));
      if(kept.length!==state.entries.length)await write({...state,entries:kept});
    });
  }
  const controller={
    status:()=>({enabled:true,publicKey}),
    async subscribe(raw,{locale}={}){
      const subscription=validatePushSubscription(raw,{now:Math.floor(now()*1000)});
      if(!subscription)throw bad('unrecognized-push-provider',400);
      const language=locale==='en'?'en':'tr';
      await lock(async()=>{
        const state=await read();
        const existing=state.entries.find(r=>r.subscription.endpoint===subscription.endpoint);
        if(existing){
          // Re-registering a device must not resend old alerts.
          if(JSON.stringify(existing.subscription)===JSON.stringify(subscription)&&existing.locale===language)return;
          tasks.get(existing.id)?.abort();
          existing.id=randomUUID();existing.subscription=subscription;existing.locale=language;
        }else{
          if(state.entries.length>=maxDevices)throw bad('push-devices-full',409);
          state.entries.push({id:randomUUID(),subscription,locale:language,snapshot:null});
        }
        await write(state);
      });
    },
    async unsubscribe(endpoint){
      if(!validatePushEndpoint(endpoint))throw bad('unrecognized-push-provider',400);
      await removeRecord(record=>{
        if(record.subscription.endpoint!==endpoint)return false;
        tasks.get(record.id)?.abort();return true;
      });
    },
  };
  async function tick(readWatch){
    const watch=await readWatch();
    const {entries}=await lock(read);
    const group=new Map();
    // Coalesce same requests across subscribed devices for this minute.
    const shared=(symbol,span,signal)=>{
      const id=JSON.stringify([symbol,span]);
      if(!group.has(id))group.set(id,load(symbol,span,AbortSignal.timeout(8500)));
      return group.get(id).then(data=>{signal?.throwIfAborted();return data;});
    };
    for(const row of entries){
      const controller=new AbortController();
      tasks.set(row.id,controller);
      const engine=createAlertEngine({
        load:shared,send,now,
        persist:snapshot=>lock(async()=>{
          const current=await read(), entry=current.entries.find(r=>r.id===row.id);
          if(!entry||controller.signal.aborted)return false;
          entry.snapshot=snapshot;await write(current);return true;
        }),
      });
      try {
        const result=await engine.poll({items:watch.items,subscription:row.subscription,locale:row.locale,
          snapshot:row.snapshot,signal:controller.signal});
        if(result.gone)await removeRecord(candidate=>candidate.id===row.id);
      }finally{tasks.delete(row.id);}
    }
  }
  function start(readWatch){
    if(scheduled)return;
    scheduled=true;
    const version=++generation;
    const turn=async()=>{
      await tick(readWatch).catch(()=>{});
      if(version===generation){timer=setTimeout(turn,interval);timer.unref?.();}
    };
    timer=setTimeout(turn,interval);timer.unref?.();
  }
  function stop(){
    scheduled=false;++generation;clearTimeout(timer);
    for(const req of tasks.values())req.abort();
  }
  return {controller,start,stop,tick};
}
