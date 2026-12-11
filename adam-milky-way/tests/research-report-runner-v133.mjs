import assert from 'node:assert/strict';
import {runResearchReport} from '../src/research-report-runner.js';

class StubWorker{
  static instances=[];
  constructor(_url,options){assert.equal(options.type,'module');this.stopped=0;StubWorker.instances.push(this);}
  postMessage(payload){this.payload=payload;}
  terminate(){this.stopped++;}
}
const candles=[[1,2,3,1,2]],settings={interval:5};
const success=runResearchReport(candles,settings,undefined,{WorkerType:StubWorker});
const first=StubWorker.instances.at(-1);
assert.deepEqual(first.payload,{candles,settings});
const report={rows:[{count:1}]};
first.onmessage({data:{ok:true,report}});
assert.deepEqual(await success,report);
assert(Object.isFrozen(report.rows[0]));
assert.equal(first.stopped,1);assert.equal(first.onmessage,null);
const controller=new AbortController();
const aborted=runResearchReport(candles,settings,controller.signal,{WorkerType:StubWorker});
const second=StubWorker.instances.at(-1);
controller.abort(Error('leave-workshop'));
await assert.rejects(aborted,/leave-workshop/);
assert.equal(second.stopped,1);
const count=StubWorker.instances.length;
await assert.rejects(runResearchReport(candles,settings,controller.signal,{WorkerType:StubWorker}),/leave-workshop/);
assert.equal(StubWorker.instances.length,count);
await assert.rejects(runResearchReport(candles,settings,undefined,{WorkerType:null}),/research-worker-unavailable/);
for(const event of ['onerror','onmessageerror']){
  const p=runResearchReport(candles,settings,undefined,{WorkerType:StubWorker});
  const worker=StubWorker.instances.at(-1);
  worker[event]({});
  await assert.rejects(p,/research-failed/);
  assert.equal(worker.stopped,1);
}
const malformed=runResearchReport(candles,settings,undefined,{WorkerType:StubWorker});
StubWorker.instances.at(-1).onmessage({data:{ok:true,report:null}});
await assert.rejects(malformed,/research-failed/);
const lag=runResearchReport(candles,settings,undefined,{WorkerType:StubWorker,timeoutMs:5});
const slow=StubWorker.instances.at(-1);
await assert.rejects(lag,/research-timeout/);
assert.equal(slow.stopped,1);
assert.equal(slow.onmessage,null);

// Exercise the real worker handler against the real report builder, without
// relying on a browser Worker implementation in the Node test runner.
let workerResult;
globalThis.postMessage=result=>{workerResult=result;};
await import('../src/research-report-worker.js');
const bars=Array.from({length:100},(_,i)=>[1700000000+i*300,100,101,99,100]);
await globalThis.onmessage({data:{candles:bars,settings:{...settings,mode:'breakout',cost:{total:0}}}});
assert.equal(workerResult.ok,true);
assert.equal(workerResult.report.input.candles,100);
assert.match(workerResult.report.input.sha256,/^[a-f0-9]{64}$/);
await globalThis.onmessage({data:{candles:null,settings}});
assert.deepEqual(workerResult,{ok:false});
delete globalThis.onmessage;delete globalThis.postMessage;
console.log('Historical report worker: real report and hash, abort, timeout, failure and immutable results.');
