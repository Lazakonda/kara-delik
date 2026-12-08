const model = 'onnx-community/Qwen3-0.6B-ONNX-OPT';
const revision = '4799e655597b49210adb5c1ebe5b9d3bd04005a0';
const runtimeURL = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js';
const host = 'https://huggingface.co';
const path = '/' + model + '/resolve/' + revision + '/';
const dataNames = /^(?:config\.json|generation_config\.json|tokenizer\.json|tokenizer_config\.json|special_tokens_map\.json|added_tokens\.json|chat_template\.jinja|vocab\.json|merges\.txt|onnx\/model_q4(?:f16)?\.onnx(?:_data)?)$/;
const getLimit = 150_000;
const questionLimit = 650;
const prefix = /^(?:genel\s+soru|general\s+question)\s*:\s*/iu;

const problem = code => Object.assign(new Error(code), { code });
const check = signal => { if (signal?.aborted) throw problem('cancelled'); };

export function unwrapLocalGeneral(question) {
  return typeof question === 'string' && prefix.test(question.trim())
    ? question.trim().replace(prefix, '').trim() : null;
}

export async function localGeneralAvailability(gpu = globalThis.navigator?.gpu) {
  if (!gpu || typeof gpu.requestAdapter !== 'function') return { available: false, reason: 'webgpu' };
  let adapter;
  try { adapter = await gpu.requestAdapter(); }
  catch { return { available: false, reason: 'webgpu' }; }
  if (!adapter || adapter.info?.isFallbackAdapter) return { available: false, reason: 'webgpu' };
  const fp16 = adapter.features?.has('shader-f16');
  return { available: true, device: 'webgpu', dtype: fp16 ? 'q4f16' : 'q4', weightsMB: fp16 ? 355 : 403 };
}

/** The download callback accepts only pinned, anonymous model-file reads. */
export function localModelAssetFetch(fetcher, signal) {
  return (request, init = {}) => {
    const raw = typeof request === 'string' || request instanceof URL ? request : request?.url;
    let url;
    try { url = new URL(raw); } catch { throw problem('download'); }
    const file = url.pathname.startsWith(path) ? url.pathname.slice(path.length) : '';
    const method = init.method || request?.method || 'GET';
    if (!['GET','HEAD'].includes(method) || init.body || request?.body || url.origin !== host || !dataNames.test(file) ||
        url.hash || url.username || url.password || (url.search && url.search !== '?download=true')) throw problem('download');
    return fetcher(url.href, { method, credentials:'omit', referrerPolicy:'no-referrer', signal });
  };
}

function answerText(output) {
  const raw = output?.[0]?.generated_text;
  const value = Array.isArray(raw) ? (raw.at(-1)?.role === 'assistant' ? raw.at(-1).content : '') : raw;
  if (typeof value !== 'string') return '';
  let result = value.replace(/<think(?:\s[^>]*)?>[\s\S]*?<\/think>/gi,'').trim();
  if (/<think\b|<\/think>/i.test(result)) return ''; // don't expose partial or unrecognized reasoning blocks
  result = result.replaceAll('<|im_end|>', '').trim();
  return result.slice(0, 1500);
}

function tell(callback, update) {
  try { callback?.(update); } catch { /* a UI failure is not a model error */ }
}

async function waitAbort(promise, signal, code) {
  if (signal.aborted) throw problem(code());
  let stop;
  const halt = new Promise((_, reject) => {
    stop = () => reject(problem(code()));
    signal.addEventListener('abort', stop, { once:true });
  });
  try { return await Promise.race([promise, halt]); }
  finally { signal.removeEventListener('abort', stop); }
}

export function createLocalGeneral({
  gpu = () => globalThis.navigator?.gpu,
  loadRuntime = () => import(runtimeURL),
  fetcher = (...args) => globalThis.fetch(...args),
  deadlineMS = getLimit,
} = {}) {
  let cached;
  let active = false;
  return async function askLocalGeneral(question, { onProgress, signal } = {}) {
    check(signal);
    const text = typeof question === 'string' ? question.trim() : '';
    if (!text || text.length > questionLimit) throw problem('input');
    if (active) throw problem('busy');
    active = true;
    const controller = new AbortController();
    const cancel = () => controller.abort();
    signal?.addEventListener('abort', cancel, { once:true });
    let timedOut = false;
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, deadlineMS);
    const errorCode = () => timedOut ? 'timeout' : 'cancelled';
    const task = (async () => {
      let stage = 'unsupported';
      const jobSignal = controller.signal;
      let interrupt;
      try {
        tell(onProgress, {phase:'checking'});
        const support = await localGeneralAvailability(gpu());
        if (jobSignal.aborted) throw problem(errorCode());
        if (!support.available) throw problem('unsupported');
        if (!cached || cached.dtype !== support.dtype) {
          stage = 'download';
          tell(onProgress, {phase:'load', weightsMB:support.weightsMB});
          const runtime = await loadRuntime();
          if (jobSignal.aborted) throw problem(errorCode());
          if (typeof runtime.pipeline !== 'function' || typeof runtime.InterruptableStoppingCriteria !== 'function' || !runtime.env) throw problem('download');
          // Transformers.js 4.3.2 uses the module-global environment; production
          // calls always run in this feature's dedicated worker, separate from the lab.
          runtime.env.allowLocalModels = false;
          runtime.env.remoteHost = host;
          // The pipeline's preliminary metadata/config lookup omits its revision parameter.
          runtime.env.remotePathTemplate = '{model}/resolve/' + revision + '/';
          runtime.env.useWasmCache = false; // runtime assets use ONNX's pinned paths, not our model download callback
          runtime.env.fetch = localModelAssetFetch(fetcher, jobSignal);
          const pipeline = await runtime.pipeline('text-generation', model, {
            device:'webgpu', dtype:support.dtype, revision, use_external_data_format:true,
            progress_callback: info => {
              if (jobSignal.aborted) return;
              const percent = info?.status === 'progress' && Number.isFinite(info.progress) ?
                Math.max(0, Math.min(100, Math.round(info.progress))) : undefined;
              tell(onProgress, {phase:'load', weightsMB:support.weightsMB, ...(percent === undefined ? {} : {percent})});
            },
          });
          if (jobSignal.aborted) {
            await pipeline.dispose?.();
            throw problem(errorCode());
          }
          cached = {pipeline, dtype:support.dtype, Interrupt:runtime.InterruptableStoppingCriteria};
        }
        stage = 'generation';
        // Only this explicit question enters the local pipeline; no chart, archive, or account is read.
        const stopping = new cached.Interrupt();
        interrupt = () => stopping.interrupt();
        jobSignal.addEventListener('abort', interrupt, { once:true });
        tell(onProgress, {phase:'generate'});
        if (jobSignal.aborted) throw problem(errorCode());
        const result = await cached.pipeline([
          { role:'system', content:'You are a small offline explainer. Answer briefly in the user’s language. You cannot access current information, charts, files, accounts, or tools. Say when unsure. Do not present guesses as facts, cite unverifiable sources, give personalized investment/medical/legal advice, or promise actions. /no_think' },
          { role:'user', content:text },
        ], { max_new_tokens:120, do_sample:true, temperature:.7, top_p:.8, top_k:20,
          return_full_text:false, tokenizer_encode_kwargs:{enable_thinking:false}, stopping_criteria: [stopping] });
        if (jobSignal.aborted) throw problem(errorCode());
        const value = answerText(result);
        if (!value) throw problem('generation');
        return value;
      } catch (error) {
        if (jobSignal.aborted) throw problem(errorCode());
        if (stage === 'generation' && error?.code !== 'generation') {
          const broken = cached;
          cached = null;
          try { await broken?.pipeline.dispose?.(); } catch { /* a failed GPU may also reject disposal */ }
        }
        throw problem(stage);
      } finally {
        if (interrupt) jobSignal.removeEventListener('abort', interrupt);
      }
    })();
    // Hold the single-session lock until GPU/model work actually stops, not merely until UI's timeout.
    task.finally(() => {
      active = false;
      clearTimeout(timer);
      signal?.removeEventListener('abort', cancel);
    }).catch(() => {});
    return await waitAbort(task, controller.signal, errorCode);
  };
}

export function createWorkerLocalGeneral({
  spawn = () => new Worker(new URL(import.meta.url), { type:'module', name:'adam-local-general' }),
  timeoutMS = getLimit + 15_000,
} = {}) {
  let worker = null;
  let nextId = 0;
  const requests = new Map();
  function finish(id, error, answer) {
    const job = requests.get(id);
    if (!job) return;
    requests.delete(id);
    clearTimeout(job.timer);
    job.signal?.removeEventListener('abort', job.cancel);
    if (error) job.reject(problem(error));
    else job.resolve(answer);
  }
  function unload(reason) {
    const old = worker;
    worker = null;
    old?.terminate();
    for (const id of requests.keys()) finish(id, reason);
  }
  function begin() {
    const instance = spawn();
    instance.addEventListener('error', () => { if (worker === instance) unload('download'); });
    instance.addEventListener('messageerror', () => { if (worker === instance) unload('generation'); });
    instance.addEventListener('message', ({ data }) => {
      if (worker !== instance) return;
      const job = requests.get(data?.id);
      if (!job) return;
      if (data.kind === 'progress') tell(job.onProgress, data.progress);
      else if (data.kind === 'answer' && typeof data.answer === 'string') finish(data.id, null, data.answer);
      else if (data.kind === 'error') finish(data.id, data.code || 'generation');
    });
    worker = instance;
    return worker;
  }
  return async function askLocalGeneral(question, { onProgress, signal } = {}) {
    check(signal);
    const text = typeof question === 'string' ? question.trim() : '';
    if (!text || text.length > questionLimit) throw problem('input');
    if (requests.size) throw problem('busy');
    let instance;
    try { instance = worker || begin(); } catch { throw problem('unsupported'); }
    const id = ++nextId;
    return new Promise((resolve,reject) => {
      const cancel = () => {
        try { instance.postMessage({ kind:'cancel', id }); } catch { /* already closed */ }
        finish(id,'cancelled');
      };
      const timer = setTimeout(() => unload('timeout'), timeoutMS);
      requests.set(id,{ resolve,reject,onProgress,signal,cancel,timer });
      signal?.addEventListener('abort',cancel,{once:true});
      try { instance.postMessage({kind:'ask',id,question:text}); }
      catch { unload('download'); }
    });
  };
}

export const askLocalGeneral = createWorkerLocalGeneral();

if (typeof DedicatedWorkerGlobalScope !== 'undefined' && globalThis instanceof DedicatedWorkerGlobalScope) {
  const answer = createLocalGeneral();
  const running = new Map();
  addEventListener('message', async ({ data }) => {
    if (!data || !Number.isInteger(data.id)) return;
    if (data.kind === 'cancel') { running.get(data.id)?.abort(); return; }
    if (data.kind !== 'ask' || running.has(data.id)) return;
    const controller = new AbortController();
    running.set(data.id,controller);
    try {
      const rendered = await answer(data.question, {
        signal:controller.signal,
        onProgress:progress => postMessage({kind:'progress',id:data.id,progress}),
      });
      postMessage({kind:'answer',id:data.id,answer:rendered});
    } catch (error) {
      postMessage({kind:'error',id:data.id,code:error?.code || 'generation'});
    } finally { running.delete(data.id); }
  });
}

