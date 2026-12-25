import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {runInNewContext} from 'node:vm';

const source=await readFile(new URL('../src/adam-device-worker.js',import.meta.url),'utf8');
const dependency="import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1')";
assert.equal(source.split(dependency).length,2);
function fixture(requestAdapter){
  const timeline=[],messages=[],options={allowLocalModels:true};
  const self={postMessage:message=>messages.push({...message})};
  runInNewContext(source.replace(dependency,'loadRuntime()'),{
    self,navigator:requestAdapter?{gpu:{requestAdapter:async()=>{
      timeline.push('adapter');return requestAdapter();
    }}}:{},
    loadRuntime:async()=>{
      timeline.push('runtime');
      return {env:options,pipeline:async(task,model,settings)=>{
        timeline.push('pipeline');
        assert.equal(task,'text-generation');
        assert.equal(model,'onnx-community/Qwen3-0.6B-ONNX');
        assert.equal(settings.device,'webgpu');
        assert.equal(settings.dtype,'q4f16');
        assert.equal(options.allowLocalModels,false);
        return async()=>[{generated_text:[{content:'latest'}]}];
      }};
    },
  });
  return {timeline,messages,send:data=>self.onmessage({data})};
}
for(const [adapter,expected] of [
  [null,[]],
  [()=>null,['adapter']],
  [()=>({features:new Set()}),['adapter']],
  [()=>{throw new Error('unavailable');},['adapter']],
]){
  const isolated=fixture(adapter);
  await isolated.send({kind:'load'});
  assert.deepEqual(isolated.timeline,expected,'an unsupported adapter must not load the third-party runtime');
  assert.deepEqual(isolated.messages.map(m=>m.kind),['failed']);
  await isolated.send({kind:'classify',turn:1,message:'son mum',options:'latest'});
  assert.equal(isolated.messages.length,1);
}
const supported=fixture(()=>({features:new Set(['shader-f16'])}));
assert.deepEqual(supported.timeline,[],'no runtime before an explicit load');
await supported.send({kind:'load'});
assert.deepEqual(supported.timeline,['adapter','runtime','pipeline']);
assert.deepEqual(supported.messages,[{kind:'ready'}]);
await supported.send({kind:'classify',turn:2,message:'son mum',options:'latest'});
assert.deepEqual(supported.messages.at(-1),{kind:'choice',id:'latest',turn:2});
console.log('Optional ADAM model checks the WebGPU adapter before loading any remote runtime; supported devices keep local classification.');
