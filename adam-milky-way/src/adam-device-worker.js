// Optional, user-initiated model download. No inference endpoint, credentials or remote chat.
let generator;
self.onmessage=async({data})=>{
  try{
    if(data.kind==='load'){
      // Unsupported adapters must not fetch or execute the third-party runtime.
      const adapter=await navigator.gpu?.requestAdapter();
      if(!adapter?.features.has('shader-f16'))throw new Error('device');
      const {pipeline,env}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.8.1');
      env.allowLocalModels=false;
      generator=await pipeline('text-generation','onnx-community/Qwen3-0.6B-ONNX',{
        // Keep weights, tokenizer and configuration on one audited model snapshot.
        revision:'79346d370dfae34801d26993fda9ae2372900fd0',
        device:'webgpu',dtype:'q4f16',progress_callback:p=>{
          if(p.status==='progress'&&p.file.endsWith('.onnx')&&Number.isFinite(p.progress))
            self.postMessage({kind:'load',percent:Math.floor(p.progress)});
        }
      });
      self.postMessage({kind:'ready'});return;
    }
    if(!generator||data.kind!=='classify')return;
    // The only accepted model result is a single option in a fixed dictionary.
    const prompt=[
      {role:'system',content:'Classify a Turkish or English chart request. Reply with ONE exact lowercase id from this list or unknown. Do not answer the question. No reasoning.\n'+data.options},
      {role:'user',content:data.message.slice(0,500)+' /no_think'}
    ];
    const result=await generator(prompt,{do_sample:false,max_new_tokens:28});
    const id=result[0].generated_text.at(-1).content.replace(/<think>[\s\S]*?<\/think>/g,'').trim();
    self.postMessage({kind:'choice',id:/^[a-z]{2,18}$/.test(id)?id:'unknown',turn:data.turn});
  }catch(error){self.postMessage({kind:'failed',device:error?.message==='device'});}
};
