import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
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
const server=createServer((_,res)=>res.setHeader('content-type','text/html').end(fixture));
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
  await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
