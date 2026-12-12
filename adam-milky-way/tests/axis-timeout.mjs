import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {withRecognitionAbort,imageAxisTimeoutMs} from '../src/image-axis.js';
assert.equal(imageAxisTimeoutMs,45000);
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const axis=source.slice(source.indexOf('async function readScreenshotAxis()'),source.indexOf('let analysis = null;'));
const harness=new Function('withRecognitionAbort',`
  let view='image',imageUrl='first',uploadState='',axisState='',automaticAxis=null,axisReason=null,
      imageAxisRequest=null,screenshotMarket=null,readRequests=[],timeouts=[],painted=[],instruments=[];
  const capture={naturalWidth:950}, byId=()=>({value:'auto'}),imageAxisTimeoutMs=45000;
  const clearImageMatch=()=>{},renderImageScenarios=()=>{},draw=()=>{},readImageIdentity=(heading)=>heading;
  const renderAxisStatus=()=>painted.push(axisState);
  const ocrCancellation=(parent,ms)=>{
    if(ms!==45000)throw Error('Unexpected timeout');
    const controller=new AbortController();timeouts.push(controller);
    return {signal:AbortSignal.any([parent,controller.signal]),get timedOut(){return controller.signal.aborted;},dispose(){}};
  };
  const detectImageAxis=(_image,_preference,_region,signal)=>withRecognitionAbort(signal,
    ()=>new Promise(resolve=>readRequests.push({resolve,signal})));
  ${axis}
  return {readScreenshotAxis,readRequests,timeouts,painted,state:()=>({axisState,automaticAxis,screenshotMarket,imageAxisRequest}),replace:()=>{
    imageAxisRequest?.abort();imageAxisRequest=null;imageUrl='second';axisState='';
  }};
`);
const h=harness(withRecognitionAbort);
const first=h.readScreenshotAxis();
await Promise.resolve();
assert.equal(h.state().axisState,'reading');
h.timeouts[0].abort(new DOMException('timed out','TimeoutError'));
await first;
assert.equal(h.state().axisState,'timeout');
assert.equal(h.state().imageAxisRequest,null);
assert.deepEqual(h.painted,['reading','timeout']);
const retry=h.readScreenshotAxis();
await Promise.resolve();
h.replace();
const newest=h.readScreenshotAxis();
await Promise.resolve();
await retry;
assert.equal(h.state().axisState,'reading','a canceled image cannot render timeout over its replacement');
h.readRequests[2].resolve({axis:{count:7},heading:'XAUUSDm H1'});
await newest;
h.readRequests[0].resolve({axis:{count:99},heading:'obsolete'});
assert.deepEqual(h.state().automaticAxis,{count:7,preference:'auto'});
assert.equal(h.state().screenshotMarket,'XAUUSDm H1');
assert.equal(h.state().axisState,'ready');
console.log('Axis timeout: failed OCR settles, retry succeeds, stale OCR cannot paint the new screenshot.');
