import assert from 'node:assert/strict';
import {withinRequestBudget} from '../src/request-budget.js';
import { screenshotDecodeFailure, screenshotHeaderMatches } from '../src/screenshot-input.js';
import { readFile } from 'node:fs/promises';
const scripts = async name => readFile(new URL('../src/' + name + '.js', import.meta.url), 'utf8');
const code = await scripts('observatory');
const functions = code.slice(code.indexOf('function releaseScreenshot('), code.indexOf("byId('quick-image').addEventListener('click'"));
const deferred = () => { let resolve; const promise = new Promise(r => {resolve = r;}); return {promise, resolve}; };
const setup = new Function('screenshotDecodeFailure', 'screenshotHeaderMatches', 'deferred','withinRequestBudget', `
  let uploadState='',uploadMessage=null,view='image',imageUrl='old', screenshotUpload=0, chartUpload=0, screenshotRequest=null;
  let imageMatchRequest=null,observedImageLines=[],candleRequest=null,scanPending=false,scanError=false,keyboardImagePoint=null,inspectingImage,imageDisplayMode,screenshotViewport,viewportDrag,suppressImageClickUntil,evidenceVisible,imageAxisRequest=new AbortController(),imageMatch={};
  let automaticAxis,axisReason,axisState='reading',screenshotMarket,focusArea,manualLines,progress,evidenceFraction;
  const language=1, defaultScanViewport={}, reduced={matches:true};
  const stored=new Map(), releases=[], jobs=[], focus=[];
  const chart={focus:()=>focus.push('chart'),scrollIntoView:()=>focus.push('scroll')};
  const byId = id => stored.get(id) || (stored.set(id,{setAttribute(){},scrollIntoView(){}}),stored.get(id));
  let mounted, capture={id:'capture',src:'old',removeAttribute(){this.src='';},replaceWith(img){mounted=img;},
    async decode(){throw Error('late-decode');}};
  const stage={classList:{add(){},remove(){}}};
  const URL={createObjectURL(file){return file.name;},revokeObjectURL(url){ releases.push(url); }};
  const Image=class { naturalWidth=100; naturalHeight=100; async decode(){ if (this.src.startsWith('bad')) throw Error('decode'); if(this.src==='hung')return new Promise(()=>{}); } };
  const checkScreenshotFile=file=>['image/png','image/heic'].includes(file.type)?null:'type',checkScreenshotDimensions=()=>null;
  const readChartAutomatically=async (image,{signal})=>{ const waiting=deferred(); jobs.push({source:image.src,waiting,signal}); return waiting.promise; };
  const resetTrace=()=>{},renewMarketRequest=()=>{},stopReplay=()=>{},stopHistorySearch=()=>{},resetCalibration=()=>{},stopSelecting=()=>{},useImageResult=()=>{},log=()=>{},closeChartDrawer=()=>{},render=()=>{},trace=()=>{},draw=()=>{},readScreenshotAxis=()=>{},showPhase=()=>{},motionAllowed=()=>false,renderScreenshotReview=()=>{};
  const state='ready',imageMarks=[];
  ${functions}
  return { loadScreenshot, returnToMarket, releases,jobs,focus, axis:imageAxisRequest, mounted:()=>mounted, state:()=>({uploadState,uploadMessage,imageUrl,view,chartUpload}), setCsvPreview:()=>++chartUpload };
`);
const get = () => setup(screenshotDecodeFailure, screenshotHeaderMatches, deferred,(parents,delay,op)=>withinRequestBudget(parents,80,op));
const png=[137,80,78,71,13,10,26,10];
const heif=[0,0,0,20,102,116,121,112,104,101,105,99,0,0,0,0,109,105,102,49];
const blobFile=(name,type,bytes)=>Object.assign(new Blob([typeof bytes==='string'?bytes:Uint8Array.from(bytes)],{type}),{name});
const file=(name,type='image/png',bytes=type==='image/heic'?heif:png)=>blobFile(name,type,bytes);
for(const input of [
  file('chart.png'),blobFile('chart.png','',png),blobFile('chart.jpg','image/jpeg',[255,216,255,224]),
  blobFile('chart.webp','image/webp',[82,73,70,70,4,0,0,0,87,69,66,80]),
  file('chart.heic','image/heic'),blobFile('chart.heif','',heif)
])assert.equal(await screenshotHeaderMatches(input),true,input.name);
for(const invalid of [file('notes.png','image/png','chart notes only'),file('wrong.png','image/png',heif),file('too-short.png','image/png',[137,80])])
  assert.equal(await screenshotHeaderMatches(invalid),false,invalid.name);
{
  const browser=get();
  await browser.loadScreenshot(file('notes.png','image/png','chart notes only'));
  assert.match(browser.state().uploadMessage[1],/Dosya içeriği desteklenen bir görselle eşleşmiyor/);
  assert.equal(browser.state().imageUrl,'old');
  assert.equal(browser.axis.signal.aborted,false);
  assert.deepEqual(browser.releases,[]);
  assert.deepEqual(browser.jobs,[]);
}
{
  const browser=get(),checking=deferred(),delayed=file('old-queued');
  delayed.slice=()=>({arrayBuffer:()=>checking.promise});
  const before=browser.loadScreenshot(delayed);
  const after=browser.loadScreenshot(file('notes.png','image/png','chart notes only'));
  await after;
  checking.resolve(Uint8Array.from(png).buffer);
  await before;
  assert.equal(browser.state().imageUrl,'old');
  assert.match(browser.state().uploadMessage[1],/Dosya içeriği desteklenen bir görselle eşleşmiyor/);
  assert.deepEqual(browser.releases,[]);
  assert.deepEqual(browser.jobs,[]);
}
{
  const browser=get();
  await browser.loadScreenshot(file('bad-image'));
  assert.deepEqual(browser.state(),{uploadState:'',uploadMessage:['The image could not be opened. Export a new PNG, JPEG or WebP file.','Görsel açılamadı. Yeni bir PNG, JPEG veya WebP dosyası kaydet.'],imageUrl:'old',view:'image',chartUpload:0});
  assert.equal(browser.axis.signal.aborted,false);
  assert.deepEqual(browser.releases,['bad-image']);
}
{
  const browser=get();
  await browser.loadScreenshot(file('bad-iphone.heic','image/heic'));
  assert.match(browser.state().uploadMessage[1],/HEIC\/HEIF.*PNG veya JPEG/);
  assert.equal(browser.state().imageUrl,'old');
  assert.equal(browser.axis.signal.aborted,false);
}
{
  const browser=get();
  const old=browser.loadScreenshot(file('earlier'));
  await new Promise(setImmediate);
  const next=browser.loadScreenshot(file('newest'));
  await new Promise(setImmediate);
  assert.equal(browser.jobs[0].signal.aborted,true);
  browser.setCsvPreview();
  browser.jobs[0].waiting.resolve({result:{},palette:'standard'});
  await old;
  assert.equal(browser.state().imageUrl,'old');
  browser.jobs[1].waiting.resolve({result:{},palette:'standard'});
  await next;
  assert.equal(browser.state().imageUrl,'newest');
  assert.equal(browser.state().uploadMessage,null,'success must not re-decode the old image element');
  assert.equal(browser.mounted().src,'newest');
  assert.equal(browser.mounted().id,'capture');
  assert.deepEqual(browser.releases,['earlier','old']);
  assert.equal(browser.state().uploadState,'');
  assert.equal(browser.state().chartUpload,2);
  assert.equal(browser.axis.signal.aborted,true);
}
{
  const browser=get();
  const waiting=browser.loadScreenshot(file('delayed'));
  await new Promise(setImmediate);
  browser.returnToMarket();
  browser.jobs[0].waiting.resolve({result:{},palette:'standard'});
  await waiting;
  assert.equal(browser.jobs[0].signal.aborted,true);
  assert.equal(browser.state().view,'bars');
  assert.equal(browser.state().uploadState,'');
  assert.equal(browser.state().imageUrl,'');
  assert.deepEqual(browser.focus,['chart','scroll']);
}
{
  const browser=get();
  await browser.loadScreenshot(file('hung'));
  assert.match(browser.state().uploadMessage[1],/zamanında açılamadı/);
  assert.equal(browser.state().imageUrl,'old');assert.equal(browser.state().uploadState,'');
  assert.equal(browser.axis.signal.aborted,false);
  assert.deepEqual(browser.releases,['hung']);
}
{
  const browser=get();
  const waiting=browser.loadScreenshot(file('hung'));
  await new Promise(setImmediate);
  browser.returnToMarket();
  await waiting;
  assert.equal(browser.state().view,'bars');assert.deepEqual(browser.releases,['old','hung']);
}
const workerCode=await scripts('screenshot-candles');
const {runCandleWorker}=await import('data:text/javascript;base64,'+Buffer.from(workerCode).toString('base64'));
let stops=0;
await assert.rejects(runCandleWorker({terminate(){stops++;},postMessage(){}},{pixels:new Uint8Array(4)},'standard',undefined,5),/scan-worker-timeout/);
assert.equal(stops,1);
console.log('Screenshot replacement: undecodable file preserves prior reading and OCR, concurrent image/CSV actions settle, obsolete work is canceled, hung worker terminates.');
