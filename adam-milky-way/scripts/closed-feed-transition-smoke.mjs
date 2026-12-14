import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const start=source.indexOf('function repaintClosedFeedState(');
const wiring=source.slice(start>=0?start:source.indexOf('async function followCandles()'),source.indexOf("byId('auto-follow').addEventListener"));
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<output id=feed></output><output id=levels></output><output id=scenario></output><canvas id=chart width=100 height=80></canvas>
<script>
const el=id=>document.getElementById(id);
let autoFollow=true,refreshBusy=false,request=3,loadedInterval='5',marketRequest=new AbortController();
let refreshDue=0, feedWarning=false,feedIssue=null,refreshFailures=0,source='Kraken',marketFetchedAt=0;
const now=Date.now();
const initial=[[1700000000,100,115,99,110]];let bars=initial;
let behavior='healthy', paints=0;
const canRetryMarket=()=>false,canFollow=()=>true,compareFeedRevision=(_a,v)=>v==='older'?'older':'unchanged';
const currentSymbol=()=>['BTC/USD'];
const withinRequestBudget=(_s,_t,run)=>run();
const fetchBars=()=>{
 if(behavior==='timeout')throw Error('timeout');
 if(behavior==='network')throw Error('network');
 return {source:behavior==='wrong'?'biquote':source,series:behavior==='older'?'older':initial};
};
const syncRecentChartPlan=()=>{};
const renderPairView=options=>assertPair(options);const assertPair=options=>{if(options.refreshPeer!==false)throw Error('unexpected companion request');};
const updateNavigation=()=>{el('feed').textContent=feedWarning?feedIssue:'ready';};
const refreshFrozenTradePanel=()=>{el('levels').textContent=feedWarning?'Giriş yok':'Entry 110 · TP 130 · SL 98';};
const renderScenarioComparison=()=>{el('scenario').textContent=feedWarning?'Bekle':'Teyit';};
const draw=()=>{paints++;const cx=el('chart').getContext('2d');cx.fillStyle=feedWarning?'#333':'#0f0';cx.fillRect(0,0,100,80);};
const log=()=>{},scanFailureReason=err=>err.message;
${wiring}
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
  assert.deepEqual(errors,[]);
  console.log(width+'px: timeout/network/wrong-source/older remove active lines immediately; matching unchanged bars recover without replacing them.');
  await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
