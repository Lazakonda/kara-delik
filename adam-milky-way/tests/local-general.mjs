import assert from 'node:assert/strict';
import { createLocalGeneral, createWorkerLocalGeneral, localGeneralAvailability, localModelAssetFetch, unwrapLocalGeneral } from '../src/local-general.js';

const adapter = { features:new Set(['shader-f16']) };
const gpu = () => ({ requestAdapter: async () => adapter });
const fixture = 'https://huggingface.co/onnx-community/Qwen3-0.6B-ONNX-OPT/resolve/4799e655597b49210adb5c1ebe5b9d3bd04005a0/config.json';
assert.equal(unwrapLocalGeneral('Genel soru: Bir örnek ver. '), 'Bir örnek ver.');
assert.equal(unwrapLocalGeneral('General question: example'), 'example');
assert.equal(unwrapLocalGeneral('Fiyat neden değişti?'), null);
assert.equal((await localGeneralAvailability(null)).available, false);
assert.equal((await localGeneralAvailability({ requestAdapter:async()=>({ ...adapter, info:{isFallbackAdapter:true} }) })).available, false);
assert.deepEqual(await localGeneralAvailability(gpu()), {available:true,device:'webgpu',dtype:'q4f16',weightsMB:355});
let loading = 0, downloading = 0, generating = 0, interrupts = 0;
let payload;
const runtime = {
  env:{},
  InterruptableStoppingCriteria: class { interrupt(){ interrupts++; } },
  async pipeline(kind, repo, options) {
    downloading++;
    assert.equal(kind,'text-generation');
    assert.equal(options.device,'webgpu');
    assert.equal(options.dtype,'q4f16');
    assert.equal(options.revision,'4799e655597b49210adb5c1ebe5b9d3bd04005a0');
    assert.equal(runtime.env.allowLocalModels,false);
    assert.equal(runtime.env.remotePathTemplate,'{model}/resolve/4799e655597b49210adb5c1ebe5b9d3bd04005a0/');
    const file = await runtime.env.fetch(fixture, { headers:{Authorization:'Bearer not-sent'} });
    assert.equal(file.status,200);
    options.progress_callback({status:'progress',progress:55});
    return async (messages, options) => {
      generating++;
      payload=messages;
      assert.equal(options.tokenizer_encode_kwargs.enable_thinking,false);
      assert.equal(options.return_full_text,false);
      assert.equal(options.max_new_tokens,120);
      assert.equal(options.stopping_criteria.length,1);
      return [{generated_text:[...messages, {role:'assistant',content:'<think>hidden trace</think> Yanıt.'}]}];
    };
  },
};
const updates=[];
const local = createLocalGeneral({
  gpu, loadRuntime:async()=>{loading++;return runtime;},
  fetcher:async(url, init)=>{
    assert.equal(url,fixture);assert.equal(init.credentials,'omit');
    assert.equal(init.referrerPolicy,'no-referrer');assert(!init.headers);
    return {status:200};
  }
});
assert.equal(loading,0);
await assert.rejects(local(''),{code:'input'});
await assert.rejects(local('a'.repeat(651)),{code:'input'});
assert.equal(loading,0);
const unavailable = createLocalGeneral({gpu:()=>null,loadRuntime:async()=>{throw Error('must not import');}});
await assert.rejects(unavailable('Örnek'),{code:'unsupported'});
assert.equal(await local('Gizli metin', {onProgress:state=>updates.push(state)}), 'Yanıt.');
assert.deepEqual(payload.filter(x=>x.role==='user'),[{role:'user',content:'Gizli metin'}]);
assert(updates.some(x=>x.phase==='load'&&x.percent===55));
assert(updates.some(x=>x.phase==='generate'));
assert.equal(await local('Başka soru'),'Yanıt.');
assert.equal(loading,1);
assert.equal(downloading,1);
assert.equal(generating,2);
const rejectAsset = localModelAssetFetch(()=>{throw Error('untrusted must never fetch');});
for (const url of [fixture.replace('/config.json','/question.json'),fixture+'?prompt=no',fixture.replace('huggingface.co','example.com'),fixture.replace('4799e6','stable')]) {
  assert.throws(()=>rejectAsset(url),{code:'download'});
}
assert.throws(()=>rejectAsset(fixture, {method:'POST',body:'Question'}),{code:'download'});
const downloadFailure = createLocalGeneral({gpu,loadRuntime:async()=>{throw Error('CDN failed');}});
await assert.rejects(downloadFailure('Test'),{code:'download'});
let resolveGeneration;
let generationReady;
const started = new Promise(resolve=>{ generationReady = resolve; });
const cancel = new AbortController();
const suspended = createLocalGeneral({
  gpu, loadRuntime:async()=>({...runtime,pipeline:async()=>async()=>{
    generationReady();
    return new Promise(resolve=>{resolveGeneration=resolve;});
  }})
});
const pending = suspended('Bunu iptal et',{signal:cancel.signal});
await started;
await assert.rejects(suspended('Busy'),{code:'busy'});
cancel.abort();
await assert.rejects(pending,{code:'cancelled'});
assert.equal(interrupts,1);
resolveGeneration([{generated_text:'must not show'}]);
const slow = createLocalGeneral({gpu,deadlineMS:8,loadRuntime:()=>new Promise(resolve=>setTimeout(()=>resolve(runtime),50))});
await assert.rejects(slow('Timeout'),{code:'timeout'});
let spawned = 0;
const outbound = [];
const browserWorker = createWorkerLocalGeneral({ spawn() {
  spawned++;
  const handlers = new Map();
  return {
    addEventListener(name, callback) { handlers.set(name, callback); },
    postMessage(data) {
      outbound.push(data);
      if (data.kind === 'ask') queueMicrotask(() => handlers.get('message')({
        data:{kind:'answer',id:data.id,answer:'Worker answer.'}
      }));
    },
    terminate() {},
  };
}});
assert.equal(spawned, 0);
await assert.rejects(browserWorker(' '),{code:'input'});
assert.equal(spawned, 0);
assert.equal(await browserWorker('explicit worker message'), 'Worker answer.');
assert.equal(await browserWorker('second'), 'Worker answer.');
assert.equal(spawned, 1);
assert.deepEqual(outbound,[{kind:'ask',id:1,question:'explicit worker message'},{kind:'ask',id:2,question:'second'}]);
console.log('Local general fixtures passed: explicit parse, unsupported WebGPU, pinned downloads, generation, reuse, cancellation, input caps and timeouts.');

