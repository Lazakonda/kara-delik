import assert from 'node:assert/strict';
import {openPinnedOcr} from '../src/pinned-ocr.js';

const calls=[], messages=[], workers=[];
const core='775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687';
const language='45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91';
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{subtle:{digest:async(method,bytes)=>{
  assert.equal(method,'SHA-256');
  return Buffer.from(bytes[0]===1?'0'.repeat(64):bytes.length===3954181?core:language,'hex');
}}}});
globalThis.fetch=async (url,options)=>{
  calls.push([new URL(url).hostname,options.credentials,options.referrerPolicy]);
  if(url.startsWith('file:'))return new Response(null,{status:404}); // local bundle missing; try pinned mirrors
  const bytes=new Uint8Array(url.endsWith('.js')?3954181:2952873);
  if(url.startsWith('https://unpkg.com'))bytes[0]=1; // correct length, corrupt digest
  return new Response(bytes);
};
let hang=false;
class WorkerMock {
  constructor(url){assert.match(String(url),/vendor\/tesseract-6\.0\.1\/worker\.min\.js/);workers.push(this);}
  postMessage(message){
    messages.push(message);
    if(hang)return;
    queueMicrotask(()=>this.onmessage({data:{workerId:message.workerId,jobId:message.jobId,action:message.action,status:'resolve',data:{}}}));
  }
  terminate(){this.stopped=true;}
}
globalThis.Worker=WorkerMock;
const worker=await openPinnedOcr();
assert.equal(calls.filter(([host])=>host==='unpkg.com').length,2);
assert.equal(calls.filter(([host])=>host==='raw.githubusercontent.com').length,2);
assert(calls.every(([,credentials,policy])=>credentials==='omit'&&policy==='no-referrer'));
assert.deepEqual(messages.map(m=>m.action),['load','loadLanguage','initialize']);
assert.equal(messages[1].payload.langs[0].data[0],0);
await worker.recognize({toBlob(cb){cb(new Blob([new Uint8Array([11,42])]));}});
assert.deepEqual([...messages.at(-1).payload.image],[11,42]);
worker.terminate();
assert.equal(workers[0].stopped,true);

hang=true;
const controller=new AbortController();
const aborted=openPinnedOcr(controller.signal);
await new Promise(setImmediate);
controller.abort();
await assert.rejects(aborted,{name:'AbortError'});
assert.equal(workers[1].stopped,true);
assert.equal(calls.length,6,'same tab reuses proven assets without network');
console.log('OCR: corrupt primary falls back; exact asset verification, local pixels, same-tab cache, startup cancellation.');
