import assert from 'node:assert/strict';

const core='775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687';
const model='45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91';
Object.defineProperty(globalThis,'crypto',{configurable:true,value:{subtle:{async digest(_,bytes){
  return Buffer.from(bytes[0]!==0?'0'.repeat(64):bytes.length===3954181?core:model,'hex');
}}}});
globalThis.location=new URL('https://milky.example/kara-delik/adam-milky-way/index.html');
const storage=new Map();
const cache={
  async match(req){return storage.get(String(req?.url??req))?.clone();},
  async put(req,value){storage.set(String(req?.url??req),value.clone());},
  async delete(req){return storage.delete(String(req?.url??req));},
  async keys(){return [...storage.keys()].map(x=>new Request(x));},
};
globalThis.caches={open:async()=>cache,keys:async()=>[],delete:async()=>true};
let online=true, requests=0;
globalThis.fetch=async url=>{
  requests++;
  if(!online)throw new TypeError('offline fixture');
  return new Response(new Uint8Array(String(url).endsWith('.js')?3954181:2952873));
};
globalThis.Worker=class {
  postMessage(m){queueMicrotask(()=>this.onmessage({data:{...m,status:'resolve',data:{}}}));}
  terminate(){}
};
const visit=async id=>{
  const {openPinnedOcr}=await import('../src/pinned-ocr.js?visit='+id);
  const worker=await openPinnedOcr();worker.terminate();
};
online=false;
await assert.rejects(visit('cold'),{code:'ocr-assets-unavailable'},'a first visit with both mirrors blocked reports asset unavailability');
assert.equal(storage.size,0,'failed downloads must not populate the asset cache');
online=true;
await visit(1);
await new Promise(setImmediate);
assert.equal(storage.size,2,'only the pinned model and core are stored');
const before=requests;
online=false;
await visit(2);
assert.equal(requests,before,'a new application instance uses the persistent assets offline');
const key=[...storage.keys()].find(k=>k.includes(core))??[...storage.keys()][0];
const existing=await storage.get(key).clone().arrayBuffer();
new Uint8Array(existing)[0]=1;
storage.set(key,new Response(existing));
await assert.rejects(visit(3),{code:'ocr-assets-unavailable'},'a corrupt persistent asset never executes');
assert(requests>before);
storage.clear();
await assert.rejects(visit('cleared'),{code:'ocr-assets-unavailable'},'cleared storage has the same limitation as a first visit');
console.log('OCR checks: cold and cleared storage report missing assets, warm cache works across visits, and corruption is rejected.');
