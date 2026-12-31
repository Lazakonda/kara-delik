import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {scanFailureReason} from '../src/trade-desk.js';
import {withinRequestBudget} from '../src/request-budget.js';
import {retryDelay,compareFeedRevision,mergeFeedCandles} from '../src/quote-integrity.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const start=source.indexOf('function repaintClosedFeedState(');
const wiring=source.slice(start>=0?start:source.indexOf('async function followCandles()'),source.indexOf("byId('auto-follow').addEventListener"));
const connection=source.slice(source.indexOf('function updateConnectionDisplay()'),source.indexOf('const startupHash='));
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<output id=feed></output><output id=levels></output><output id=scenario></output><canvas id=chart width=100 height=80></canvas>
<script>
const el=id=>document.getElementById(id);
const pane={open:false},byId=id=>id==='pair-compare'?pane:el(id);
let marketConnectionEpoch=0;
let comparisonBars=[],pairChoice='',comparisonState='ready',comparisonLastStarted=0,peers=0,comparisonController=null,customPair=null;
const updateDefaultComparison=(interval,selected,signal)=>{
 if(interval!==loadedInterval||selected!==request||signal.aborted)throw Error('wrong peer scope');
 peers++;comparisonLastStarted=Date.now();
};
let autoFollow=true,refreshBusy=false,request=3,loadedInterval='5',marketRequest=new AbortController();
let refreshDue=0, feedWarning=false,feedIssue=null,refreshFailures=0,source='Kraken',marketFetchedAt=0;
const now=Date.now();
const initial=[[1700000000,100,115,99,110]];let bars=initial;
let behavior='healthy', paints=0, view='bars', state='ready', online=true, calls=0, release=null, refreshConnectionRequest=null;
Object.defineProperty(navigator,'onLine',{get:()=>online});

const refreshVolumeMetadata=()=>false; // This fixture transports only a feed-state sentinel, not candle tuples.
const canRetryMarket=()=>false,canFollow=()=>canFollowView,compareFeedRevision=(_a,v)=>v==='older'?'older':'unchanged';
let canFollowView=true;
const currentSymbol=()=>['BTC/USD'];
let liveBoundaryProbe=null, liveState={key:'fixture-btc-5'}, forming=null;
const currentOpenCandle=()=>forming;
const withinRequestBudget=(_s,_t,run)=>run();
const fetchBars=()=>{
 calls++;
 if(behavior==='held')return new Promise(resolve=>release=()=>resolve({source,series:initial}));
 if(behavior==='timeout')throw Error('timeout');
 if(behavior==='network')throw Error('network');
 return {source:behavior==='wrong'?'biquote':source,series:behavior==='older'?'older':initial};
};
const syncRecentChartPlan=()=>{};
let customRefreshes=0;
const renderPairView=options=>{
 if(options.refreshPeer===false)return;
 if(!pane.open||!pairChoice||options.catchUpTo!==bars.at(-1)[0])throw Error('unexpected companion request');
 customRefreshes++;
};
const alarmConnections=[];
const syncPriceAlarm=()=>alarmConnections.push({online:navigator.onLine,calls});
const updateNavigation=()=>{el('feed').textContent=feedWarning?feedIssue:'ready';};
const refreshFrozenTradePanel=()=>{el('levels').textContent=feedWarning?'Giriş yok':'Entry 110 · TP 130 · SL 98';};
const renderScenarioComparison=()=>{el('scenario').textContent=feedWarning?'Bekle':'Teyit';};
const draw=()=>{paints++;const cx=el('chart').getContext('2d');cx.fillStyle=feedWarning?'#333':'#0f0';cx.fillRect(0,0,100,80);};
const log=()=>{},scanFailureReason=err=>err.message;
const renderFavoriteWatch=()=>{},updateSnapshotVisibility=()=>{};
${wiring}
${connection}
window.network=value=>{
 online=value;window.dispatchEvent(new Event(value?'online':'offline'));
};
window.waitRead=()=>{behavior='held';refreshDue=0;void followCandles();};
window.resolveRead=()=>{behavior='healthy';release();};
window.resolveHeld=()=>release();
window.testPeer=async ({open=true,choice='',status='ready',age=61000,hasPeer=true,offset=-300,live=true}={})=>{
  pane.open=open;pairChoice=choice;comparisonState=status;comparisonLastStarted=Date.now()-age;canFollowView=live;
  comparisonBars=hasPeer?[[initial[0][0]+offset,1,2,0,1]]:[];
  behavior='healthy';refreshDue=0;const before=peers;await followCandles();return peers-before;
};
window.testBoundary=async()=>{
 const before=calls;
 behavior='held';refreshDue=0;canFollowView=true;
 const pending=followCandles();
 forming=[bars.at(-1)[0]+600,110,115,105,112];
 // The stream asks to look for the prior close while a read is in flight.
 if(typeof probeLiveClosedBoundary==='function')probeLiveClosedBoundary();
 const atSignal=calls;
 behavior='healthy';release();
 await pending;
 await new Promise(r=>setTimeout(r,0));
 const automatic=calls-before;
 if(typeof probeLiveClosedBoundary==='function')probeLiveClosedBoundary();
 const after=calls;
 forming=null;
 return {atSignal:atSignal-before,automatic,after:after-before,same:bars===initial};
};
window.snapshot=()=>({customRefreshes,calls,alarmConnections:alarmConnections.slice(),feed:el('feed').textContent,level:el('levels').textContent,same:bars===initial});
window.check=async value=>{
 behavior=value;refreshDue=0;
 await followCandles();
 return {paints,same:bars===initial,feed:el('feed').textContent,level:el('levels').textContent,scenario:el('scenario').textContent,
   green:el('chart').getContext('2d').getImageData(1,1,1,1).data[1]};
};
updateNavigation();refreshFrozenTradePanel();renderScenarioComparison();draw();
document.body.dataset.ready='yes';
</script>`;
const loadWiring=source.slice(source.indexOf('async function loadMarket('),source.indexOf('const liveViewScope='));
const loadingFixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<select id=lens><option value=5>5</option></select><output id=status></output>
<script>
let feedIssue=null,feedWarning=false,state='ready',source='Kraken',chartUpload=0,request=0,loadedInterval='5',chartBroker='';
let refreshDue=0,refreshFailures=0,marketRevision=0,uploadMessage=null,marketFetchedAt=10,view='bars',marketConnectionEpoch=0;
let pairChoice='',frozenTradePlan=null,chartGestureMarket='',chartRightSlots=0,manualPriceRange=null;
let comparisonBars=[],comparisonSource='',comparisonScope='',comparisonState='error',customPair=null;
let historyResult=null,historyMatch=null,historyMessage=null,replayEnd=null,chartOffset=0,hovered=null,keyboardCandle=null;
let refreshConnectionRequest=null,comparisonController=null,comparisonLastStarted=0,marketRequest=new AbortController();
let online=true,historyWrites=0,autoFollow=false,refreshBusy=false,uploadState='',hidden=false;
let tab='first',symbol='BTC/USD';
const activeChartCsvTab=()=>tab,requests=[];
Object.defineProperty(document,'hidden',{get:()=>hidden});
Object.defineProperty(navigator,'onLine',{get:()=>online});
const old=[[1800000000,100,105,99,102]],incoming=[[1800000300,102,107,101,106]];
let bars=old;
const byId=id=>document.getElementById(id),currentSymbol=()=>[symbol];
const isChartMarketPeriod=()=>true,isLiveInterval=()=>true,archiveKey=()=>'',restoreArchive=async()=>null;
const stopReplay=()=>{},stopHistorySearch=()=>{},resetTrace=()=>{},rememberWorkspace=()=>{},releaseScreenshot=()=>{};
const renewMarketRequest=()=>{marketRequest.abort();marketRequest=new AbortController();return ++request;};
const refreshVolumeMetadata=()=>false;
const updateDefaultComparison=()=>{},syncRecentChartPlan=()=>{},currentOpenCandle=()=>null;
${withinRequestBudget.toString()}
${scanFailureReason.toString()}
${retryDelay.toString()}
${compareFeedRevision.toString()}
${mergeFeedCandles.toString()}
const fetchBars=([name],interval,signal)=>new Promise((resolve,reject)=>{
 requests.push({name,interval,signal,resolve,reject});
});
const rememberPositionHistory=()=>{historyWrites++;};
const trace=()=>{},log=()=>{},syncPriceAlarm=()=>{},updateNavigation=()=>{},renderPairView=()=>{},refreshFrozenTradePanel=()=>{};
const renderScenarioComparison=()=>{},draw=()=>{};
const render=()=>{byId('status').textContent=state+' / '+(feedWarning?'stale':'no warning');};
${loadWiring}
const renderFavoriteWatch=()=>{},updateSnapshotVisibility=()=>{};
${wiring}
${connection}
window.fixture={
 begin(keep){window.load=loadMarket({keepCurrent:keep});},
 network(value){online=value;window.dispatchEvent(new Event(value?'online':'offline'));},
 async finish(){requests.at(-1).resolve({source,series:incoming});await window.load;return this.snapshot();},
 async interrupt(keep,mode){
  autoFollow=mode!=='paused';
  if(mode==='offlineStart')this.network(false);
  this.begin(keep);
  const oldLoad=window.load;
  if(mode!=='offlineStart'&&mode!=='normalFailure')this.network(false);
  if(mode==='panned')chartOffset=1;
  if(mode==='replay')replayEnd=1;
  if(mode==='hidden')hidden=true;
  if(mode==='upload')uploadState='reading';
  if(mode==='tab')tab='second';
  if(mode==='symbol')symbol='ETH/USD';
  if(mode==='period')loadedInterval='60';
  if(mode==='csv'){renewMarketRequest();source='CSV';state='ready';bars=old;}
  if(mode==='superseded'){symbol='ETH/USD';this.begin(false);}
  if(!['lateOnline','normalFailure','offline','limitedOffline'].includes(mode))this.network(true);
  if(mode==='network'||mode==='normalFailure')requests[0].reject(new TypeError('network'));
  else if(mode==='limited'||mode==='limitedOffline')requests[0].reject(Object.assign(new Error('HTTP 429'),{status:429,retryAfterAt:Date.now()+120000}));
  else if(mode==='server')requests[0].reject(new Error('HTTP 503'));
  else if(mode==='forbidden')requests[0].reject(new Error('HTTP 403'));
  else if(mode==='invalid')requests[0].reject(new Error('No closed candles'));
  else if(mode==='timeout')requests[0].reject(new DOMException('Deadline exceeded','TimeoutError'));
  else requests[0].resolve({source:'Kraken',series:incoming});
  await oldLoad;
  if(['lateOnline','limitedOffline'].includes(mode))this.network(true);
  await new Promise(resolve=>setTimeout(resolve,0));
  return {calls:requests.length,writes:historyWrites,latest:bars.at(-1)?.[4]??null,warning:feedWarning,
    issue:feedIssue,delay:refreshDue-Date.now(),last:[requests.at(-1).name,requests.at(-1).interval]};
 },
 async limitedRecovery(){
  requests[1].reject(Object.assign(new Error('HTTP 429'),{status:429,retryAfterAt:Date.now()+300000}));
  await new Promise(resolve=>setTimeout(resolve,0));
  this.network(false);this.network(true);
  return {calls:requests.length,writes:historyWrites,issue:feedIssue,delay:refreshDue-Date.now()};
 },
 async recover(){
  this.network(true);
  const latest=[[1800000600,106,112,105,111]];
  requests[1].resolve({source:'Kraken',series:latest});
  await new Promise(resolve=>setTimeout(resolve,0));
  return {...this.snapshot(),calls:requests.length};
 },
 snapshot(){return {state,warning:feedWarning,issue:feedIssue,latest:bars.at(-1)?.[4]??null,historyWrites};}
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer((req,res)=>res.setHeader('content-type','text/html').end(req.url==='/loading'?loadingFixture:fixture));
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:720},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const check=value=>page.evaluate(v=>window.check(v),value);
  for(const [i,k] of ['timeout','network','wrong','older'].entries()){
   const warning=await check(k);
   assert.equal(warning.feed,k==='wrong'?'wrong-source':k);
   assert.equal(warning.level,'Giriş yok','existing price lines must disappear in the failed response turn');
   assert.equal(warning.scenario,'Bekle');assert.equal(warning.green,51);assert(warning.same);
   const replay=await check(k);assert.equal(replay.paints,warning.paints);
   const ready=await check('healthy');assert.equal(ready.feed,'ready');
   assert.equal(ready.scenario,'Teyit');assert.match(ready.level,/TP 130/);assert.equal(ready.green,255);assert(ready.same);
   assert.equal((await check('healthy')).paints,ready.paints);
  }
  const baseline=await page.evaluate(()=>snapshot());
  await page.evaluate(()=>{network(false);behavior='held';network(true);});
  const holding=await page.evaluate(()=>snapshot());
  assert.equal(holding.calls,baseline.calls+1,'reconnect checks same market immediately');
  assert.deepEqual(holding.alarmConnections.slice(baseline.alarmConnections.length),[
   {online:false,calls:baseline.calls},{online:true,calls:baseline.calls},
  ],'alarm observes offline then online before the next market request');
  assert.equal(holding.level,'Giriş yok','reconnect alone does not revive levels');
  assert.equal(holding.feed,'browser');assert.equal(holding.same,true);
  await page.evaluate(()=>resolveRead());
  await page.waitForFunction(()=>snapshot().feed==='ready');
  assert.match((await page.evaluate(()=>snapshot())).level,/TP 130/);
  const beforeRace=(await page.evaluate(()=>snapshot())).calls;
  await page.evaluate(()=>{waitRead();network(false);network(true);});
  assert.equal((await page.evaluate(()=>snapshot())).calls,beforeRace+1);
  await page.evaluate(()=>resolveHeld());
  await page.waitForFunction(n=>snapshot().calls===n,beforeRace+2);
  const afterOld=await page.evaluate(()=>snapshot());
  assert.equal(afterOld.level,'Giriş yok','old response must not restore active lines');
  assert.equal(afterOld.feed,'browser');assert(afterOld.same);
  await page.evaluate(()=>resolveRead());
  await page.waitForFunction(()=>snapshot().feed==='ready');
  assert.match((await page.evaluate(()=>snapshot())).level,/TP 130/);
  const peer=options=>page.evaluate(o=>testPeer(o),options);
  assert.equal(await peer({}),1,'a delayed companion is checked even with unchanged primary bars');
  assert.equal(await peer({status:'error'}),1);
  for(const opts of [{open:false},{choice:'ETH/USD'},{status:'loading'},{age:10000},{offset:0},{live:false}]){
    assert.equal(await peer(opts),0,JSON.stringify(opts));
  }
  const customBefore=(await page.evaluate(()=>snapshot())).customRefreshes;
  assert.equal(await peer({choice:'ETH/USD'}),0,'never refresh the default for a custom choice');
  assert.equal((await page.evaluate(()=>snapshot())).customRefreshes,customBefore+1);
  assert.equal(await peer({open:false,choice:'ETH/USD'}),0);
  assert.equal((await page.evaluate(()=>snapshot())).customRefreshes,customBefore+1);
  assert.deepEqual(await page.evaluate(()=>testBoundary()),{atSignal:1,automatic:2,after:2,same:true},
   'an in-flight read is not overlapped and one later closed-only check covers the new boundary');
  assert.deepEqual(errors,[]);
  console.log(width+'px: timeout/network/wrong-source/older remove active lines immediately; matching unchanged bars recover without replacing them.');
  for(const retained of [true,false]){
   await page.goto('http://127.0.0.1:'+server.address().port+'/loading');
   await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
   const interrupted=await page.evaluate(async retained=>{
    fixture.begin(retained);fixture.network(false);fixture.network(true);
    return fixture.finish();
   },retained);
   assert.deepEqual(interrupted,{state:retained?'ready':'error',warning:retained,issue:'browser',latest:retained?102:null,historyWrites:0},
    'A load started before a disconnect cannot certify or archive the late response');
   const renewed=await page.evaluate(async keep=>{fixture.begin(keep);return fixture.finish();},retained);
   assert.deepEqual(renewed,{state:'ready',warning:false,issue:null,latest:106,historyWrites:1});
  }
  assert.deepEqual(errors,[]);
  console.log('Initial and retained candle loads reject responses from before a disconnect at '+width+'px.');
  for(const keep of [false,true]){
   const run=async mode=>{
    await page.goto('http://127.0.0.1:'+server.address().port+'/loading');
    return page.evaluate(args=>fixture.interrupt(...args),[keep,mode]);
   };
   for(const mode of ['earlyOnline','network','offlineStart','lateOnline','timeout']){
    const held=await run(mode);
    assert.equal(held.calls,2,mode+' must start one fresh read, not wait '+held.delay+' ms');
    assert.deepEqual(held.last,['BTC/USD','5']);
    assert.equal(held.writes,0);
    assert.equal(held.latest,keep?102:null);
    assert.equal(held.warning,keep);
    assert.deepEqual(await page.evaluate(()=>fixture.recover()),
     {state:'ready',warning:false,issue:null,latest:111,historyWrites:1,calls:2});
   }
   await run('earlyOnline');
   const blocked=await page.evaluate(()=>fixture.limitedRecovery());
   assert.equal(blocked.calls,2);assert.equal(blocked.writes,0);
   assert.equal(blocked.issue,'limited');assert(blocked.delay>290000);
   for(const mode of ['paused','offline','hidden','panned','replay','tab','symbol','period','upload','csv',
     'superseded','normalFailure','server','limited','limitedOffline','invalid','forbidden']){
    const held=await run(mode);
    assert.equal(held.calls,mode==='superseded'?2:1,mode+' must not add a read');
    assert.equal(held.writes,0,mode+' must not archive');
    if(mode==='superseded')assert.deepEqual(held.last,['ETH/USD','5']);
    if(mode.startsWith('limited')){
     assert.equal(held.issue,'limited');
     assert(held.delay>110000,'provider wait was shortened');
    }
    if(mode==='normalFailure'||mode==='server')assert(held.delay>50000);
   }
  }
  assert.deepEqual(errors,[]);
  console.log(width+'px: reconnect during opening or retained reload, no stale write, no duplicate read, scope and backoff preserved.');
  await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
