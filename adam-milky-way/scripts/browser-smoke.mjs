// Optional engineering smoke test. Use a local Playwright installation and a
// throwaway encrypted fixture; no production credentials or private uploads.
import assert from 'node:assert/strict';
import {leaves} from './build-chart-pack.mjs';
import http from 'node:http';
import { readFile, readdir } from 'node:fs/promises';
import { randomBytes, pbkdf2Sync, createCipheriv } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
const pkg = process.env.ADAM_PLAYWRIGHT_MODULE || 'playwright';
const testedBrowserModule=await import(pkg);
const chromium=testedBrowserModule.chromium??testedBrowserModule.default?.chromium;
const root = dirname(fileURLToPath(new URL('../index.html', import.meta.url)));
const [index, launcher, release, accessStyles, missionStyles] = await Promise.all(['index.html','src/access.js','src/release.js','src/access.css','src/mission-shell.css'].map(x=>readFile(join(root,x),'utf8')));
const version = release.match(/releaseVersion = '(\d+)'/)[1];
const classicStyles=await readFile(join(root,'src/classic-quality.css'),'utf8');
const clear = '<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="src/observatory.css?v=31"><script type="module" src="./src/observatory.js?v=31"></script></head><body><main><h1>Fixture terminal</h1><div id="watch-anchor"></div><output id="fixture-chart" aria-label="Fixture chart"></output></main></body></html>';
const password = randomBytes(20).toString('hex');
const salt = randomBytes(16), iv = randomBytes(12), key = pbkdf2Sync(password,salt,600000,32,'sha256');
const cipher = createCipheriv('aes-256-gcm',key,iv);
const ciphertext=Buffer.concat([cipher.update(clear,'utf8'),cipher.final(),cipher.getAuthTag()]);
const payload=JSON.stringify({format:1,salt:salt.toString('base64'),iv:iv.toString('base64'),ciphertext:ciphertext.toString('base64')});
const seen=[];
const sourceAssets=new Map(await Promise.all((await readdir(join(root,'src'))).filter(name=>/^[a-z][a-z0-9-]*\.js$/.test(name)&&name!=='observatory.js').map(async name=>['/src/'+name,['text/javascript',await readFile(join(root,'src',name),'utf8')]])));
for (const path of ['/src/vendor/papaparse-5.7.0.js','/lab/report-summary.js']){
 sourceAssets.set(path,['text/javascript',await readFile(join(root,path.slice(1)),'utf8')]);
}
const pairAsset='/src/vendor/lightweight-charts-5.0.9.standalone.production.mjs';
const pairBytes=await readFile(join(root,pairAsset.slice(1))).catch(error=>{
 if(error.code==='ENOENT')return null;
 throw error;
});
if(pairBytes)sourceAssets.set(pairAsset,['text/javascript',pairBytes]);
const scenarioFixture=`
import { finishTerminalBoot } from './release.js?v=${version}';
import { mountTradeDesk } from './trade-desk.js';
import { createBiquoteScanStatus } from './biquote-market-status.js';
import {mountTradeFollow,pinnedTradeView,freezeTradePlan} from './trade-follow.js';
import { adaptiveObservation } from './adaptive-observer.js';
import {chartLevelDisplay,adaptiveDisplayMessage} from './chart-level-display.js';
const span=3600, at=Math.floor(Date.now()/1000)-5;
const series=Array.from({length:27},(_,i)=>{const c=100+.25*i;return [at-(27-i)*span,c-.12,c+.9,c-.35,c];});
const chart=document.getElementById('fixture-chart');
let retentionTest=false,retentionSecond=false,standardWatch=false,slowWatch=false,watchTimeout=false,interrupt=false, connected=true, adaptive=false, confirmed=false, retested=false, wide=false, rateStop=false, diagnostics=false, isolation=false, expiryTest=false, sessionTest=false, diagnosisTest=false, chartRegimeChanged=false;
const wideNames=Array.from({length:26},(_,i)=>'TEST-'+String(i+1).padStart(2,'0'));
window.wideReads=[];
const edge=Math.floor((Date.now()/1000-1)/300)*300;
const adaptiveSeries=Array.from({length:312},(_,i)=>{const p=100+i*.03;return [edge+(i-312)*300,p-.02,p+.42,p-.58,p];});
const start=1700002800;
const confirmedSeries=Array.from({length:282},(_,i)=>{const p=100+i*.03;return [start+i*300,p-.02,p+.42,p-.58,p];});
let seed=463175608,p=confirmedSeries.at(-1)[4];
const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
for(let i=282;i<314;i++){
  const open=p;p+=(random()-.4)*.85;
  confirmedSeries.push([start+i*300,open,Math.max(open,p)+.03+random()*.24,Math.min(open,p)-.03-random()*.24,p]);
}
let rseed=108,rc=100;
const retestRandom=()=>((rseed=Math.imul(rseed,1664525)+1013904223|0)>>>0)/2**32;
const retestSeries=Array.from({length:309},(_,i)=>{
  const open=rc;rc+=.035+(retestRandom()-.5)*.19;
  return [start+i*300,open,Math.max(open,rc)+retestRandom()*.16,Math.min(open,rc)-retestRandom()*.16,rc];
});
const phrase=(_en,tr)=>tr, price=n=>Number(n).toFixed(2);
const updateFollow=mountTradeFollow(chart,phrase,{formatPrice:price,formatTime:String,clear:()=>{},study:()=>null});
window.scanFixture=(event)=>{
  if(event==='retention-test'){
    retentionTest=true;standardWatch=interrupt=adaptive=confirmed=retested=wide=diagnostics=isolation=expiryTest=sessionTest=diagnosisTest=false;
    connected=true;window.wideReads=[];return;
  }
  if(event==='retention-new-candle'){retentionSecond=true;return;}
  if(event==='slow-watch'){slowWatch=true;return;}
  if(event==='watch-timeout'){slowWatch=false;watchTimeout=true;return;}
  if(event==='standard-watch'){
    standardWatch=true;
    const plan=freezeTradePlan('ETH/USD','5',{source:'Kraken',closedAt:1740000000,
      mode:'breakout',direction:1,entry:100,stop:95,target:112},12);
    desk.restoreWatch([{plan,savedAt:1740000010,lastOutcome:null}]);
    return;
  }
  if(event==='wide'||event==='rate'){wide=true;rateStop=event==='rate';window.wideReads=[];adaptive=confirmed=true;retested=interrupt=false;return;}
  if(event==='clear-rate'){rateStop=false;return;}
  if(event==='diagnostics'){diagnostics=true;wide=false;adaptive=false;return;}
  if(event==='isolation'){diagnostics=wide=adaptive=false;isolation=rateStop=true;window.wideReads=[];return;}
  if(event==='scenario-test'){sessionTest=false;diagnosisTest=adaptive=true;return;}
  if(event==='session-test'){expiryTest=false;sessionTest=true;window.wideReads=[];return;}
  if(event==='expiry-test'){diagnostics=wide=adaptive=isolation=rateStop=false;expiryTest=true;window.wideReads=[];return;}
  if(event==='adaptive-retested'){interrupt=false;confirmed=false;adaptive=retested=true;return;}
  if(event==='chart-regime-changed'){chartRegimeChanged=true;return;}
  if(event==='adaptive-confirmed'){interrupt=retested=false;adaptive=confirmed=true;return;}
  if(event==='adaptive'){interrupt=false;adaptive=true;return;}
  if(event==='arm'){interrupt=true;return;}
  connected=event==='online';
  window.dispatchEvent(new Event(event));
};
const desk=mountTradeDesk(document,{
  anchor:document.querySelector('h1'),watchAnchor:document.getElementById('watch-anchor'),phrase:(_en,tr)=>tr,
  symbols:()=>interrupt?['BTC/USD','ETH/USD']:['BTC/USD'],otherSymbols:()=>retentionTest?['XAU/USD']:sessionTest?['XAU/USD','EUR/USD']:expiryTest?['XAU/USD']:isolation?['XAU/USD','EUR/USD','ETH/USD','SOL/USD']:diagnostics?['EUR/USD','XAU/USD','AAPL','MSFT']:wide?wideNames:[],sourceFor:s=>['BTC/USD','ETH/USD','SOL/USD'].includes(s)?'Kraken':'biquote',currentCost:()=>retested?2:confirmed?4:0,levelMode:()=>adaptive?'adaptive':'standard',online:()=>connected,
  sessionLookup:(scope,signal)=>sessionTest?createBiquoteScanStatus(scope,
    symbol=>[symbol,symbol==='BTC/USD'?'XBTUSD':''],signal,{request:async path=>{
      const symbols=new URLSearchParams(path.split('?')[1]).getAll('symbols');
      if(symbols.length>1)throw new DOMException('Fixture timed out','TimeoutError');
      return {XAUUSD:{symbol:'XAUUSD',marketState:'closed',bid:100,ask:102,mid:101,lastQuoteAt:new Date(Date.now()-3600000).toISOString()}};
    }}):null,
  load:async (symbol,interval,signal)=>{
    if(retentionTest){
      window.wideReads.push(symbol);
      const t=1800000000-(symbol==='BTC/USD'&&!retentionSecond?300:0);
      const series=Array.from({length:32},(_,i)=>[t-(32-i)*300,100,100,100,100]);
      return {source:symbol==='BTC/USD'?'Kraken':'biquote',series};
    }
    if(standardWatch){
      if(watchTimeout)throw new DOMException('Fixture','TimeoutError');
      if(slowWatch)await new Promise(resolve=>{window.releaseWatch=resolve;});
      const t=1740000000;
      return {source:'Kraken',series:[...Array.from({length:24},(_,i)=>[t+(i-24)*300,98,100,97,99]),
        [t,98,100.5,97,99],[t+300,99,103,98,102],[t+600,102,103,101,102]]};
    }
    if(diagnosisTest&&interval==='60'){
      const end=Math.floor(Date.now()/3600000)*3600;
      return {source:'Kraken',series:Array.from({length:108},(_,i)=>{
        const t=end-(108-i)*3600,p=100+(Math.floor(t/14400)%2)*.4;
        return [t,p,p+.9,p-.8,p];
      })};
    }
    if(sessionTest){
      window.wideReads.push(symbol);
      const latest=Math.floor(Date.now()/300000)*300-(symbol==='EUR/USD'?3600:0);
      return {source:symbol==='BTC/USD'?'Kraken':'biquote',series:Array.from({length:36},(_,i)=>[latest-(36-i)*300,100,101,99,100])};
    }
    if(expiryTest&&interval==='5'){
      window.wideReads.push(symbol);
      if(symbol==='XAU/USD')await new Promise(resolve=>{window.expiryRelease=resolve;});
      const last=Math.floor(Date.now()/300000)*300;
      return {source:symbol==='BTC/USD'?'Kraken':'biquote',series:Array.from({length:36},(_,i)=>[last-(36-i)*300,100,100,100,100])};
    }
    if(isolation&&interval==='5'){
      window.wideReads.push(symbol);
      if(rateStop&&symbol==='XAU/USD')throw Error('HTTP 429');
      return {source:['BTC/USD','ETH/USD','SOL/USD'].includes(symbol)?'Kraken':'biquote',series:confirmedSeries};
    }
    if(diagnostics&&interval==='5'){
      if(symbol==='XAU/USD')throw Error('HTTP 503');
      if(symbol==='AAPL')return {source:'biquote',series:[]};
      if(symbol==='MSFT'){
        const mark=Math.floor(Date.now()/300000)*300;
        return {source:'biquote',series:Array.from({length:36},(_,i)=>[mark-(36-i)*300,100,101,99,100]).filter((_,i)=>i!==27)};
      }
      if(symbol==='EUR/USD')return {source:'biquote',series:confirmedSeries.map(row=>[row[0]-3600,...row.slice(1)])};
      return {source:'Kraken',series:confirmedSeries.map(row=>[row[0],100,100,100,100])};
    }
    if(wide&&interval==='5'){window.wideReads.push(symbol);if(rateStop&&symbol==='TEST-02')throw Error('HTTP 429');return {source:'Kraken',series:confirmedSeries};}
    if(adaptive&&symbol==='BTC/USD'&&interval==='5')return {source:'Kraken',series:retested?retestSeries:confirmed?confirmedSeries:adaptiveSeries};
    if(interrupt&&symbol==='ETH/USD')return new Promise((_,reject)=>{
      signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
    });
    if(symbol!=='BTC/USD'||interval!=='60')throw Error('unexpected fixture scope');return {source:'Kraken',series};},
  formatPrice:n=>Number(n).toFixed(2),formatTime:n=>String(n),
  openChart:(symbol,interval,mode,plan,origin)=>{
    chart.dataset.scope=JSON.stringify([symbol,String(interval),mode,plan?.source,plan?.closedAt,plan?.entry,origin]);
    chart.textContent='Fixture chart: '+symbol;
    if(origin==='adaptive'&&(confirmed||retested)){
      const context={symbol,interval,source:'Kraken',view:'bars',state:'ready'};
      const now=Date.now()/1000, fixture=retested?retestSeries:confirmedSeries, baseline=pinnedTradeView(plan,context,fixture,{now});
      const observation=adaptiveObservation(plan,context,fixture,{now,cost:retested?2:4,baseline,latestContext:chartRegimeChanged?{regime:{kind:'trend',dir:-plan.direction}}:undefined});
      const d=chartLevelDisplay(origin,{reason:'waiting'},observation,plan);
      const note=document.createElement('p');note.id='fixture-adaptive-chart';note.textContent=adaptiveDisplayMessage(d,{phrase,price});
      chart.append(note);
      updateFollow(plan,baseline,d);
    }
  }
});
document.body.dataset.fixture='ready';finishTerminalBoot();`;
const server=http.createServer((request,response)=>{
 const url = new URL(request.url,'http://localhost');
 seen.push(url.pathname+url.search);
 const entries = {
  '/archive-restore-peer':['text/html','<!doctype html><title>Archive restore test tab</title>'],
  '/pair-fixture':['text/html','<!doctype html><meta name="viewport" content="width=device-width"><div id="left" style="height:220px"></div><div id="right" style="height:220px"></div>'],
  '/':['text/html',index.replace(/<link[^>]+fonts\.googleapis[^>]*>/,'')],
  '/src/access.css':['text/css',accessStyles],
  '/src/mission-shell.css':['text/css',missionStyles],
  '/src/classic-quality.css':['text/css',classicStyles],
  '/src/galaxy-photo.css':['text/css',''],
  '/src/access.js':['text/javascript',launcher],
  '/src/release.js':['text/javascript',release],
  '/src/terminal.v31.enc.json':['application/json',payload],
  '/src/observatory.css':['text/css','h1 { color: rgb(12, 34, 56) }'],
  '/src/observatory.js':['text/javascript',scenarioFixture],
 };
 const entry = entries[url.pathname]??sourceAssets.get(url.pathname);
 if (!entry) {response.writeHead(404).end();return;}
 response.writeHead(200,{'Content-Type':entry[0]}).end(entry[1]);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try {
 const executablePath=process.env.ADAM_CHROMIUM_PATH;
 browser=await chromium.launch(executablePath ? {executablePath,args:['--no-sandbox']} : {});
 const widths=[320,360,390,414,480,620,768,980,1280,1440];
 const lap=Math.max(1,Number(process.env.ADAM_AUDIT_LAP)||1), width=widths[(lap-1)%widths.length];
 const context=await browser.newContext({ viewport:{width,height:width<=480?760:900},
   isMobile:width<=480,hasTouch:width<=480,reducedMotion:'reduce',locale:'en-US' });
 if(process.env.ADAM_LEGACY_ABORT==="1")await context.addInitScript(()=>{delete AbortSignal.any;delete AbortSignal.timeout;});
 const productTowerBadge='https://www.product-tower.com/api/badge/milky-way-adam/featured?theme=light&lang=tr';
 const badgeMock=async route=>{
   const request=route.request();
   assert.equal(request.resourceType(),'image','Product-Tower is authorized for the footer badge only');
   assert.equal(request.headers().referer,undefined,'The badge must not disclose the page URL');
   return route.fulfill({contentType:'image/png',body:Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/lz8AAAAASUVORK5CYII=','base64')});
 };
 await context.route(productTowerBadge,badgeMock);
 const page=await context.newPage();
 const pairPage=await context.newPage();
 const pairOrigin='http://127.0.0.1:'+server.address().port;
 const externalPairRequests=[];
 await pairPage.route('**/*',route=>{
   const url=new URL(route.request().url());
   if(url.origin===pairOrigin)return route.continue();
   externalPairRequests.push(url.hostname);
   return route.abort('failed');
 });
 try{
   await pairPage.goto(pairOrigin+'/pair-fixture');
   await pairPage.evaluate(async()=>{
     const {alignedCandles,createPairCharts,pairCoverage}=await import('/src/pair-chart.js');
     const panes=[document.querySelector('#left'),document.querySelector('#right')];
     const points=Array.from({length:16},(_,i)=>[1710000000+300*i,100+i,104+i,98+i,103+i]);
     const peer=points.map(([t,...ohlc])=>[t,...ohlc.map(n=>n+60)]);
     const data=alignedCandles(points,peer);
     if(pairCoverage(data[0],300).matched!==16)throw Error('Missing fixture candles');
     const pair=await createPairCharts(panes,()=>{});
     pair.setData(data,[n=>n.toFixed(2),n=>n.toFixed(2)],'fixture');
   });
   for(const selector of ['#left','#right']){
     await pairPage.waitForFunction(id=>Array.from(document.querySelectorAll(id+' canvas')).some(canvas=>{
       if(canvas.width<10||canvas.height<10)return false;
       const context=canvas.getContext('2d');
       return context&&context.getImageData(0,0,canvas.width,canvas.height).data.some(value=>value!==0);
     }),selector);
     assert.equal(await pairPage.locator(selector+' a[href*="www.tradingview.com"]').count(),1);
   }
   assert.deepEqual(externalPairRequests,[]);
   const pairImport=sourceAssets.get('/src/pair-chart.js')[1].match(
     /import\(\s*['"](\.\/vendor\/lightweight-charts-5\.0\.9\.standalone\.production\.mjs\?v=\d+)['"]\s*\)/);
   assert(pairImport,'production comparison engine must retain an explicit asset revision');
   const expectedPairAsset=new URL(pairImport[1],pairOrigin+'/src/pair-chart.js');
   assert(seen.includes(expectedPairAsset.pathname+expectedPairAsset.search));
   console.log('Both comparison panes render from the pinned local chart engine with external requests blocked.');
 }finally{await pairPage.close();}

 if(width===390||process.env.ADAM_CHECK_BOOT_RECOVERY==='1'){
   // Use every real static import and a synthetic shell, never live prices.
   const mainSource=await readFile(join(root,'src/observatory.js'),'utf8');
   const stop=mainSource.indexOf('const byId = (id)');
   assert(stop>0);
   const startupGraph=mainSource.slice(0,stop)+`
     const first=[[1800000000,100,101,99,100],[1800000300,100,101,99,100.1]];
     if(!measureShortVisibleReading(first,{cadence:300,now:1800000600})||
       !Array.isArray(reactionZones(first,2,300).zones))throw new Error('Chart graph failed');
     window.chartMountCount=(window.chartMountCount||0)+1;
     document.body.dataset.graph='ready';finishTerminalBoot();`;
   const sizes=[];
   const sheets=['mission-shell','classic-quality'].map(n=>'/src/'+n+'.css?v='+version);
   const allSheets=[...sheets,'/src/observatory.css?v='+version];
   for(const offlinePack of [false,true]){
     const graph=await browser.newContext({viewport:{width,height:760},locale:'tr-TR'});
     await graph.route(productTowerBadge,badgeMock);
     const page=await graph.newPage(),files=[],errors=[];
     page.on('pageerror',e=>errors.push(e.message));
     page.on('request',req=>{const path=new URL(req.url()).pathname;if(path.endsWith('.js'))files.push(path);});
     await page.route(/\/src\/observatory[.]js[?]v=/,r=>r.fulfill({status:200,contentType:'text/javascript',body:startupGraph}));
     const css=[];
     let beforePack;
     page.on('request',request=>{
       const {pathname,search}=new URL(request.url());
       if(/^\/src\/(?:observatory|classic-quality|mission-shell)[.]css$/.test(pathname))css.push(pathname+search);
     });
     await page.route(/\/src\/chart-core-pack[.]js[?]v=/,async route=>{
       // Observe, rather than sleep: the pack has not responded yet.
       beforePack=await page.evaluate(()=>({
         hints:[...document.head.querySelectorAll('link[rel=preload][as=style]')].map(link=>{
           const u=new URL(link.href);
           return u.origin===location.origin?u.pathname+u.search:'external';
         }),
         cleared:document.getElementById('access-password')?.value==='',
         applied:[...document.styleSheets].some(sheet=>/mission-shell|classic-quality|observatory/.test(sheet.href))
       }));
       return offlinePack?route.fulfill({status:503,body:''}):route.continue();
     });
     await page.goto(pairOrigin+'/');
     await page.locator('#access-password').fill(password);
     assert(!files.includes('/src/chart-core-pack.js')&&!files.includes('/src/observatory.js'));
     assert.deepEqual(css,[],'no chart layout before unlock');
     await page.locator('#access-submit').click();
     await page.locator('body[data-graph=ready]').waitFor({timeout:15000});
     assert.deepEqual(beforePack,{hints:sheets,cleared:true,applied:false});
     assert.deepEqual(css.sort(),[...allSheets].sort(),'one request per chart stylesheet, including after a pack failure');
     assert.equal(await page.evaluate(()=>window.chartMountCount),1);
     assert.equal(files.filter(p=>p==='/src/chart-core-pack.js').length,1);
     assert.equal(files.includes('/src/reaction-zones.js'),offlinePack);
     assert.equal(files.filter(p=>p==='/src/observatory.js').length,1,'entry must run from one download');
     // No extra per-leaf requests on success. If the pack is unavailable,
     // each exact source must still be reachable through the original graph.
     for(const spec of leaves){
       const path='/src/'+spec.split('?')[0];
       assert.equal(files.filter(p=>p===path).length,Number(offlinePack),path);
     }
     assert.equal(await page.locator('script[type=importmap]').count(),offlinePack?0:1);
     assert.deepEqual(errors,[]);
     sizes.push(new Set(files).size);
     await graph.close();
   }
   assert(leaves.length>=108,'do not silently shrink the reviewed pack');
   assert.equal(sizes[1]-sizes[0],leaves.length,'every packed file should save one request');
   console.log('Authenticated chart graph with pack vs 503 fallback:',sizes);
   // A dropped entry file must recover once inside the same sealed session.
   const rescueContext=await browser.newContext({viewport:{width,height:760},locale:'en-US'});
   await rescueContext.route(productTowerBadge,badgeMock);
   const rescue=await rescueContext.newPage();
   const tries=[];
   await rescue.route(/\/src\/observatory\.js\?v=/,route=>{
     tries.push(new URL(route.request().url()).search);
     if(tries.length===1)return route.fulfill({status:503,contentType:'text/javascript',body:''});
     return route.continue();
   });
   await rescue.goto('http://127.0.0.1:'+server.address().port+'/');
   await rescue.getByRole('button',{name:'Türkçe'}).click();
   await rescue.getByLabel('Parola',{exact:true}).fill(password);
   await rescue.getByRole('button',{name:'Terminali aç'}).click();
   await rescue.locator('body[data-fixture=ready]').waitFor({timeout:12000});
   assert.deepEqual(tries,['?v='+version,'?v='+version+'&bootRetry=1']);
   assert.equal(await rescue.locator('#adam-entry-wait').count(),0);
   await rescueContext.close();
   let failures=0;
   const bootPage=await context.newPage();
   const blocked=/\/src\/observatory\.js\?v=/;
   await bootPage.route(blocked,route=>{failures++;return route.abort('failed');});
   await bootPage.goto('http://127.0.0.1:'+server.address().port+'/');
   await bootPage.getByRole('button',{name:'Türkçe'}).click();
   await bootPage.getByLabel('Parola',{exact:true}).fill(password);
   await bootPage.getByRole('button',{name:'Terminali aç'}).click();
   const retry=bootPage.getByRole('button',{name:'Giriş ekranına dön'});
   await retry.waitFor({timeout:6500});
   assert.equal(failures,3);
   assert.match(await bootPage.locator('#adam-entry-status').textContent(),/AÇ-01/);
   assert.equal(await bootPage.locator('html').getAttribute('data-adam-starting'),'');
   assert.equal(await retry.evaluate(el=>el===document.activeElement),true);
   await retry.click();
   await bootPage.getByLabel('Parola',{exact:true}).waitFor();
   await bootPage.close();
   // Main fixture below also verifies explicit language switching.
   await page.goto('http://127.0.0.1:'+server.address().port+'/');
   await page.evaluate(()=>localStorage.removeItem('adam-language'));
   seen.length=0;
 }

 if(process.env.ADAM_CHECK_BOOT_SLOW==='1'){
   const slowPage=await context.newPage();
   const fixtureOrigin='http://127.0.0.1:'+server.address().port;
   let started,release;
   const requested=new Promise(resolve=>started=resolve);
   const delayed=new Promise(resolve=>release=resolve);
   await slowPage.route(/\/src\/observatory\.js\?v=/,async route=>{started();await delayed;await route.continue();});
   await slowPage.goto(fixtureOrigin+'/');
   await slowPage.getByRole('button',{name:'Türkçe'}).click();
   await slowPage.getByLabel('Parola',{exact:true}).fill(password);
   await slowPage.getByRole('button',{name:'Terminali aç'}).click();
   await requested;
   const status=slowPage.locator('#adam-entry-status');
   await status.waitFor({timeout:3000});
   await slowPage.clock.install();
   await slowPage.clock.fastForward(12000);
   await slowPage.locator('#adam-entry-status[data-phase=slow]').waitFor({timeout:17000});
   assert.match(await status.textContent(),/Grafik hâlâ yükleniyor/);
   assert.equal(await slowPage.locator('html').getAttribute('data-adam-starting'),'');
   assert.equal(await slowPage.getByRole('button',{name:'Giriş ekranına dön'}).isVisible(),true);
   release();
   await slowPage.locator('body[data-fixture=ready]').waitFor({timeout:10000});
   assert.equal(await slowPage.locator('html').getAttribute('data-adam-starting'),null);
   assert.equal(await status.count(),0);
   await slowPage.close();
   await page.goto(fixtureOrigin+'/');
   await page.evaluate(()=>localStorage.removeItem('adam-language'));
   seen.length=0;
   console.log('Slow mobile entry recovers without a new password; verified failed script still offers sign-in.');
 }
 await page.addInitScript(()=>{ if(!window.location.hash) window.legacyAbortTimeout=AbortSignal.timeout; });
 await page.clock.setFixedTime(new Date((1700002800+314*300+1)*1000));
 const fixtureOrigin='http://127.0.0.1:'+server.address().port;
 page.on('request',request=>{
   const url=request.url();
   if(!(url===productTowerBadge&&request.resourceType()==='image')&&!url.startsWith(fixtureOrigin+'/')&&!url.startsWith('blob:'+fixtureOrigin+'/'))errors.push('Unexpected external request: '+url);
 });
 const errors=[]; page.on('pageerror',error=>errors.push(String(error)));
 await page.goto('http://127.0.0.1:'+server.address().port+'/');
 await page.getByLabel(index.match(/aria-label="(Release [^"]+)"/)[1]).waitFor();
 const credit=page.locator('footer.access-product-credit img');
 assert.equal(await credit.count(),1);
 assert.equal(await credit.getAttribute('referrerpolicy'),'no-referrer');
 assert.equal(await credit.evaluate(node=>node.naturalWidth),1,'The isolated badge fixture must load');

 const box = await page.getByRole('button',{name:'Open terminal'}).boundingBox();
 assert(box && box.height>=44,'The main action must have a large tap area');
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'The login must fit the viewport');
 await page.waitForFunction(()=>[...document.scripts].some(x=>(x.src||'').includes('access.js')));
 assert.equal(await page.locator('#access-galaxy').count(),0,'The locked terminal does not load the galaxy photo or renderer');
 await page.locator('.access-terminal-frame').waitFor({state:'visible'});
 await page.getByRole('button',{name:'Türkçe'}).click();
 const loginInput=page.getByLabel('Parola',{exact:true});
 await page.evaluate(()=>Object.defineProperty(AbortSignal,'timeout',{configurable:true,value:undefined}));
 const payloadRoute='**/terminal.v31.enc.json';
 await page.route(payloadRoute,route=>route.abort('failed'));
 await loginInput.fill('retry fixture value');
 await page.getByRole('button',{name:'Parolayı göster'}).click();
 assert.equal(await loginInput.getAttribute('type'),'text');
 assert.equal(await loginInput.evaluate(el=>el===document.activeElement),true);
 await loginInput.press('Escape');
 assert.equal(await loginInput.getAttribute('type'),'password');
 assert.equal(await loginInput.inputValue(),'retry fixture value');
 await page.getByRole('button',{name:'Parolayı göster'}).click();
 await page.getByRole('button',{name:'Terminali aç'}).click();
 await page.getByText('Terminal yüklenemedi. Bağlantını kontrol edip tekrar dene.',{exact:true}).waitFor();
 assert.equal(await loginInput.inputValue(),'retry fixture value');
 assert.equal(await loginInput.getAttribute('type'),'password');
 assert.equal(await page.locator('#access-submit').evaluate(el=>el===document.activeElement),true);
 await page.unroute(payloadRoute);
 await context.setOffline(true);
 await page.getByRole('button',{name:'Terminali aç'}).click();
 await page.getByText('Çevrimdışısın. Bağlanıp tekrar dene.',{exact:true}).waitFor();
 assert.equal(await loginInput.inputValue(),'retry fixture value');
 await context.setOffline(false);
 await page.route(payloadRoute,route=>route.fulfill({status:200,contentType:'application/json',body:'{not JSON'}));
 await page.getByRole('button',{name:'Terminali aç'}).click();
 await page.getByText('Terminal yüklenemedi. Bağlantını kontrol edip tekrar dene.',{exact:true}).waitFor();
 assert.equal(await loginInput.inputValue(),'retry fixture value');
 assert.equal(await loginInput.getAttribute('aria-invalid'),null);
 await page.unroute(payloadRoute);
 await loginInput.fill('incorrect fixture value');

 await page.getByRole('button',{name:'Terminali aç'}).click();
 await page.getByText('Parola yanlış.',{exact:true}).waitFor();
 assert.equal(await loginInput.getAttribute('aria-invalid'),'true');
 assert.equal(await loginInput.inputValue(),'');
 assert.equal(await loginInput.evaluate(el=>el===document.activeElement),true);
 await page.evaluate(()=>Object.defineProperty(AbortSignal,'timeout',{configurable:true,value:window.legacyAbortTimeout}));
 assert(!seen.some(url=>url.includes('observatory.js')||url.includes('chart-core-pack.js')||
   /^\/src\/(?:observatory|classic-quality|mission-shell)[.]css/.test(url)),'invalid password must not start chart downloads');
 await page.getByLabel('Parola',{exact:true}).fill(password);
 await page.getByRole('button',{name:'Terminali aç'}).click();
 await page.getByRole('heading',{name:'Fixture terminal'}).waitFor();
 await page.locator('body[data-fixture="ready"]').waitFor();
 assert(seen.includes('/src/observatory.js?v='+version));
 assert(seen.includes('/src/observatory.css?v='+version));
 assert(!seen.includes('/src/observatory.js?v=31'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Gün içi/}).click();
 const resultsFilter=page.getByRole('combobox',{name:'Sonuçları göster'});
 await resultsFilter.selectOption('all');
 const card=page.locator('.trade-desk-card[data-kind="scenario"] > .trade-plan:not(.trade-scan-confirmation)').first();
 await card.getByRole('button',{name:'Takibe al',exact:true}).click();
 await card.getByRole('button',{name:'Takip kaydını aç',exact:true}).click();
 const selectedWatchFilter=page.getByRole('combobox',{name:'Takiptekileri filtrele'});
 assert.equal(await selectedWatchFilter.inputValue(),'selected');
 const picked=page.locator('.trade-desk-watch article');
 assert.equal(await picked.count(),1);
 assert.match(await picked.locator('h3').textContent(),/BTC\/USD/);
 assert.equal(await picked.locator('h3').evaluate(el=>document.activeElement===el),true);
 await page.locator('#trade-desk .trade-desk-tabs').getByRole('button',{name:'Senaryo tara',exact:true}).click();
 await card.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).click();
 const chart=page.locator('#fixture-chart');
 await page.getByText('Fixture chart: BTC/USD',{exact:true}).waitFor();
 const selected=JSON.parse(await chart.getAttribute('data-scope'));
 assert.deepEqual(selected.slice(0,2),['BTC/USD','60']);
 assert(['breakout','pullback'].includes(selected[2])&&selected[3]==='Kraken');
 assert.equal(selected[6],'standard');
 assert(Number.isFinite(selected[4])&&Number.isFinite(selected[5]),'Scan selection must pass fixed anchor and trigger');
 await page.getByRole('button',{name:'Takiptekiler (1)',exact:true}).click();
 await page.getByRole('combobox',{name:'Takiptekileri filtrele'}).selectOption('pending');
 const watch=page.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true});
 await watch.waitFor();
 await chart.evaluate(el=>el.removeAttribute('data-scope'));
 await watch.click();
 assert.deepEqual(JSON.parse(await chart.getAttribute('data-scope')),selected,'Opening watch must restore the same scenario');
 await page.evaluate(()=>window.scanFixture('arm'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Gün içi/}).click();
 await page.getByText('Kapanmış mumlar taranıyor · 1/2',{exact:true}).waitFor();
 await resultsFilter.selectOption('all');
 await page.evaluate(()=>window.scanFixture('offline'));
 const offlineCard=page.locator('.trade-desk-card[data-kind="offline"]').filter({hasText:'BTC/USD'});
 await offlineCard.getByRole('heading',{name:'BTC/USD',exact:true}).waitFor();
 await page.getByRole('heading',{name:'ETH/USD',exact:true}).waitFor();
 await page.evaluate(()=>window.scanFixture('online'));
 const retained=page.locator('.trade-desk-card[data-kind="scenario"] > .trade-plan:not(.trade-scan-confirmation)').first();
 await retained.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).waitFor();
 const detail=retained.locator('details');
 await detail.locator('summary').click();
 const action=retained.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true});
 await action.focus();
 await page.evaluate(()=>window.scanFixture('online'));
 assert.equal(await detail.getAttribute('open'),'','Refresh must keep the details open');
 assert(await action.evaluate(el=>el===document.activeElement),'Refresh must preserve keyboard focus');
 await page.getByRole('button',{name:'Taranmayanlara devam et · 1',exact:true}).waitFor();
 await page.getByRole('button',{name:'Yeniden tara',exact:true}).click();
 await page.getByText('Kapanmış mumlar taranıyor · 1/2',{exact:true}).waitFor();
 await resultsFilter.selectOption('all');
 await page.getByRole('button',{name:'Taramayı durdur',exact:true}).click();
 await page.getByText(/Tarama durduruldu/).waitFor();
 await retained.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).waitFor();
 await page.getByRole('button',{name:'Taranmayanlara devam et · 1',exact:true}).waitFor();
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.evaluate(()=>window.scanFixture('adaptive'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await resultsFilter.selectOption('waiting');
 const adaptiveCard=page.locator('.trade-adaptive-result');
 await adaptiveCard.getByText(/teyit için mum kapanışı bekleniyor/).waitFor();
 assert(!((await adaptiveCard.textContent()).includes('TP')));
 await adaptiveCard.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).click();
 const adaptiveScope=JSON.parse(await chart.getAttribute('data-scope'));
 assert.deepEqual(adaptiveScope.slice(0,4),['BTC/USD','5','breakout','Kraken']);
 assert(adaptiveScope[4]>0&&adaptiveScope[5]>0);
 assert.equal(adaptiveScope[6],'adaptive');
 await page.clock.setFixedTime(new Date((1700002800+309*300+1)*1000));
 await page.evaluate(()=>window.scanFixture('adaptive-retested'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await resultsFilter.selectOption('waiting');
 const retestCopy=await adaptiveCard.getByText(/geri test görüldü; ayrı bir teyit kapanışı/).textContent();
 assert.match(retestCopy,/Tetik:/);
 assert.doesNotMatch(retestCopy,/(Entry|TP|SL)/);
 await adaptiveCard.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).click();
 assert.match(await page.locator('#fixture-adaptive-chart').textContent(),/ayrı bir teyit kapanışı/);
 assert.equal(JSON.parse(await chart.getAttribute('data-scope'))[4],1700002800+308*300);
 await page.clock.setFixedTime(new Date((1700002800+314*300+1)*1000));
 await page.evaluate(()=>window.scanFixture('adaptive-confirmed'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await adaptiveCard.getByText(/teyit kapanışı.+TP .+SL /).waitFor({timeout:6000});
 const shown=await adaptiveCard.locator('.trade-plan-rule').textContent();
 assert.match(shown,/teyit kapanışı.+TP .+SL /);
 await adaptiveCard.getByRole('button',{name:'Uyarlamalı senaryoyu takibe al',exact:true}).click();
 assert(await adaptiveCard.getByRole('button',{name:'Takip kaydını aç',exact:true}).isEnabled());
 await adaptiveCard.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).click();
 assert.equal(await page.locator('#fixture-adaptive-chart').textContent(),shown);
 const pinned=page.locator('.trade-follow');
 assert.equal(await pinned.locator('[data-kind=technical]').textContent(),shown);
 assert(await pinned.getByRole('button',{name:'Standart referansı geçmişte test et'}).isVisible());
 assert(!((await pinned.innerText()).includes('Tetik bölgesi')));
 const adaptiveAnchor=await chart.getAttribute('data-scope');
 await page.getByRole('button',{name:'Takiptekiler (2)',exact:true}).click();
 await page.getByRole('combobox',{name:'Takiptekileri filtrele'}).selectOption('confirmed');
 const sameWatch=page.locator('.trade-desk-watch .trade-desk-card').filter({hasText:'Uyarlamalı'});
 await sameWatch.getByText(shown,{exact:true}).waitFor({timeout:6000});
 await sameWatch.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).click();
 assert.equal(await chart.getAttribute('data-scope'),adaptiveAnchor);
 assert.equal(await pinned.locator('[data-kind=technical]').textContent(),shown);
 await page.evaluate(()=>window.scanFixture('chart-regime-changed'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await adaptiveCard.getByText(shown,{exact:true}).waitFor();
 await adaptiveCard.getByRole('button',{name:'Grafiği aç: BTC/USD',exact:true}).click();
 const afterChange=await page.locator('#fixture-adaptive-chart').textContent();
 assert.match(afterChange,/üst zaman diliminin güncel yönüne/);
 assert.doesNotMatch(afterChange,/\bTP\b|\bSL\b/);
 const backupPreview=await page.evaluate(async()=>{
   const {previewArchiveRestore,restoreArchiveEntries,loadArchive}=await import('./src/archive-store.js');
   const key='BTC/USD|5', series=[[1800000000,10,13,9,12]], revised=[[1800000000,10,12,9,11]];
   const preview=await previewArchiveRestore([{key,series}]);
   const untouched=await loadArchive(key);
   await restoreArchiveEntries([{key,series}]);
   const conflict=await previewArchiveRestore([{key,series:revised}]);
   return {preview,untouched,conflict,saved:await loadArchive(key)};
 });
 assert.equal(backupPreview.preview.added,1);
 assert.equal(backupPreview.untouched,undefined);
 assert.equal(backupPreview.conflict.conflicts,1);
 assert.equal(backupPreview.saved[0][4],12);
 const archivePeer=await context.newPage();
 try {
   await archivePeer.goto(fixtureOrigin+'/archive-restore-peer');
   const prepared=await page.evaluate(async()=>{
     const api=await import('./src/archive-store.js'),key='XAU/USD|5',rows=[
       [1800000000,10,13,9,12],[1800000300,10,13,9,12]];
     await api.restoreArchiveEntries([{key,series:[[1800000000,10,12,9,11]]}]);
     const input=[{key,series:rows}];
     window.restoreArchiveSnapshot={key,input,preview:await api.previewArchiveRestore(input)};
     return window.restoreArchiveSnapshot.preview;
   });
   await archivePeer.evaluate(async()=>{
     const {replaceArchiveIfUnchanged}=await import('./src/archive-store.js');
     await replaceArchiveIfUnchanged('XAU/USD|5',[[1800000000,10,12,9,11]],[[1800000300,10,12,9,11]]);
   });
   const checked=await page.evaluate(async()=>{
     const {key,input,preview}=window.restoreArchiveSnapshot;
     const api=await import('./src/archive-store.js');
     const current=await api.previewArchiveRestore(input);
     const trial=await api.restoreArchiveEntries(input,preview).then(()=>null,error=>error.message);
     const unchanged=await api.loadArchive(key);
     if(trial!=='archive-preview-changed')return {current,trial,unchanged};
     const retried=await api.restoreArchiveEntries(input,current);
     return {current,trial,unchanged,retried};
   });
   assert.deepEqual(checked.current,prepared,'another tab did not change the totals');
   assert.equal(checked.trial,'archive-preview-changed');
   assert.deepEqual(checked.unchanged,[[1800000300,10,12,9,11]]);
   assert.deepEqual(checked.retried,prepared);
   console.log('Archive restore rejects a stale preview even when another tab preserves the totals.');
   const watchReady=await page.evaluate(async()=>{
     const {createTradeWatchStore}=await import('./src/trade-watch.js');
     const {freezeTradePlan}=await import('./src/trade-follow.js');
     const at=1740000000,prefix='backup-watch-fixture:';
     const plan=symbol=>freezeTradePlan(symbol,'5',{source:'Kraken',closedAt:at,
       mode:'breakout',direction:1,entry:100,stop:95,target:112},12);
     const storage={getItem:key=>localStorage.getItem(prefix+key),setItem:(key,value)=>{
       if(window.watchQuotaFixture)throw new DOMException('fixture quota','QuotaExceededError');
       localStorage.setItem(prefix+key,value);
     }};
     const store=createTradeWatchStore(()=>storage);
     const saved=store.add(plan('BTC/USD'),at+10).kind;
     window.watchQuotaFixture=true;
     const session=store.add(plan('XAU/USD'),at+11).kind;
     window.backupWatchFixture=store;
     return {saved,session};
   });
   assert.deepEqual(watchReady,{saved:'saved',session:'session'});
   const peerSaved=await archivePeer.evaluate(async()=>{
     const {createTradeWatchStore}=await import('./src/trade-watch.js');
     const {freezeTradePlan}=await import('./src/trade-follow.js');
     const at=1740000000,store=createTradeWatchStore(()=>({
       getItem:key=>localStorage.getItem('backup-watch-fixture:'+key),
       setItem:(key,value)=>localStorage.setItem('backup-watch-fixture:'+key,value),
     }));
     const saved=store.add(freezeTradePlan('EUR/USD','5',{source:'Kraken',closedAt:at,
       mode:'breakout',direction:1,entry:100,stop:95,target:112},12),at+12).kind;
     return {saved,scenarios:(store.backupSnapshot?.()??store.read()).map(row=>row.plan.symbol)};
   });
   assert.deepEqual(peerSaved,{saved:'saved',scenarios:['EUR/USD','BTC/USD']});
   const watchChecked=await page.evaluate(()=>{
     const store=window.backupWatchFixture;
     let outcome;
     try {outcome=(store.backupSnapshot?.()??store.read()).map(row=>row.plan.symbol);}
     catch(error){outcome=error.message;}
     return {outcome,session:store.read().map(row=>row.plan.symbol)};
   });
   assert.deepEqual(watchChecked,{outcome:'watch-backup-session',session:['XAU/USD','BTC/USD']});
   console.log('Workspace backup refuses to replace saved watched scenarios with a session-only snapshot.');
 }finally{await archivePeer.close();}
 await page.evaluate(async()=>{
   const {chooseRestoreScope,createBackupImportGate}=await import('./src/restore-scope.js');
   const gate=createBackupImportGate();
   const buttons=[document.createElement('button'),document.createElement('button')];
   buttons.forEach(button=>gate.register(button));
   const release=gate.acquire();
   window.restoreGates=()=>({blocked:gate.acquire()===null,disabled:buttons.map(button=>button.disabled)});
   window.restoreChoosers=()=>buttons.map(button=>button.disabled);
   window.restoreFixture=chooseRestoreScope(document,[
     {key:'archives',label:'Arşivler',disabled:true},
     {key:'journal',label:'Günlük'},
     {key:'preferences',label:'Ayarlar'},
   ],(_,tr)=>tr).then(scope=>scope?[...scope]:null).finally(release);
 });
 const scopeDialog=page.getByRole('dialog',{name:'Geri yüklenecek bölümleri seç'});
 assert(await scopeDialog.getByRole('checkbox',{name:'Arşivler'}).isDisabled());
 assert.deepEqual(await page.evaluate(()=>window.restoreGates()),{blocked:true,disabled:[true,true]});
 await scopeDialog.getByRole('checkbox',{name:'Ayarlar'}).uncheck();
 await scopeDialog.getByRole('button',{name:'Seçilenleri yükle'}).click();
 assert.deepEqual(await page.evaluate(()=>window.restoreFixture),['journal']);
 assert.deepEqual(await page.evaluate(()=>window.restoreChoosers()),[false,false]);
 console.log('Backup import controls share one restore gate and recover after preview.');
 const journalContext=await page.evaluate(async()=>{
   const {makeJournalBackup,parseJournalBackup}=await import('./src/journal-backup.js');
   const {appendJournalDecisionSnapshot}=await import('./src/chart-decision-summary.js');
   const note={id:'context-note',symbol:'XAU/USD',interval:'5m',time:1800000000,source:'biquote',levels:[],side:0,
     decisionContext:{data:'closed',entry:'no',savedAt:1800000300}};
   const imported=parseJournalBackup(JSON.stringify(makeJournalBackup([note],{}))).entries[0];
   const item=document.createElement('li');
   document.body.append(item);
   appendJournalDecisionSnapshot(item,imported.decisionContext,{phrase:(_,tr)=>tr,timeLabel:at=>new Date(at*1000).toISOString()});
   const row=item.querySelector('.journal-decision-context');
   const text=row?.textContent;
   item.remove();
   return {text,levels:imported.levels};
 });
 assert.match(journalContext.text,/Not anında: Veri: Kaynak piyasayı kapalı bildiriyor · Giriş: Giriş seviyesi gösterilmiyor · .*T/);
 assert.deepEqual(journalContext.levels,[]);
 const localResearch=await page.evaluate(async()=>{
   const {runResearchReport}=await import('./src/research-report-runner.js');
   const {makePortableResearch,readPortableResearch}=await import('./src/research-portable.js');
   const candles=Array.from({length:200},(_,i)=>{const x=100+i%12;return [300*(i+1),x,x+.5,x-.5,x];});
   const settings={symbol:'BTC/USD',source:'CSV',broker:'Local',interval:5,mode:'breakout',horizon:6,
     cost:{total:2,spread:0,fee:0,slippage:0,split:false},cap:30000,cutoff:null,createdAt:'2026-12-11T00:00:00.000Z'};
   const original=await runResearchReport(candles,settings);
   const restored=await readPortableResearch(JSON.stringify(makePortableResearch(original,candles)));
   const rerun=await runResearchReport(restored.candles,{...restored.settings,createdAt:settings.createdAt});
   return original.input.sha256?.length===64&&JSON.stringify(original)===JSON.stringify(rerun);
 });
 assert.equal(localResearch,true);
 const imageFlow=await page.evaluate(async()=>{
   const {readChartAutomatically}=await import('./src/auto-chart-reading.js');
   const {readImageEvidence}=await import('./src/screenshot-match.js');
   const {runScreenshotMatch}=await import('./src/screenshot-match-runner.js');
   const {checkScreenshotFile,checkScreenshotDimensions}=await import('./src/screenshot-input.js');
   const canvas=document.createElement('canvas');canvas.width=720;canvas.height=480;
   const ctx=canvas.getContext('2d');ctx.fillStyle='#101722';ctx.fillRect(0,0,720,480);
   for(let i=0;i<34;i++){
     const x=30+i*18, y=260-i*3+(i%5)*4,up=i%3!==1;
     ctx.fillStyle=up?'#31cf88':'#ed5262';ctx.fillRect(x-1,y-10,2,47);
     ctx.fillRect(x-4,y,8,23);
   }
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
   const file=new File([blob],'synthetic-chart.png',{type:'image/png'});
   if(checkScreenshotFile(file))throw Error('file validation');
   const url=URL.createObjectURL(file),image=new Image();
   try{
     image.src=url;await image.decode();
     if(checkScreenshotDimensions(image.naturalWidth,image.naturalHeight))throw Error('image dimensions');
     const {result,palette}=await readChartAutomatically(image);
     const evidence=readImageEvidence(result.candles,y=>500-400*y);
     const candles=[...evidence.context,...evidence.anchor].map((row,i)=>[1800000000+300*i,...row]);
     const match=await runScreenshotMatch(evidence.anchor,evidence,[{label:'Fixture',sameSource:true,candles}],300);
     const sameLabel=(shiftBefore,shiftAnchor)=>({label:'Fixture',sameSource:true,
       candles:candles.map(([time,...prices],i)=>[time,...prices.map(n=>n+(i<evidence.context.length?shiftBefore:shiftAnchor))])});
     const conflict=await runScreenshotMatch(evidence.anchor,evidence,[sameLabel(0,500),sameLabel(500,0)],300);
     const noBorrow=conflict.state==='context-conflict'&&!('start' in conflict)&&!('candles' in conflict);
     const visible=result.candles.filter(Boolean);
     const prior=visible.slice(0,31).map((bar,i)=>{
       const left=.07+Math.min(i,15)*.008+Math.max(0,i-15)*.022;
       return {...bar,left,right:left+.006};
     });
     const last=prior.at(-1), tail=visible[31];
     const displaced=distance=>readImageEvidence([...prior,{...tail,left:last.left+distance,right:last.right+distance}],y=>500-400*y);
     const first=displaced(.022), second=displaced(.007);
     const before=await runScreenshotMatch(first.anchor,first,[{label:'Fixture',sameSource:true,candles}],300);
     const after=await runScreenshotMatch(second.anchor,second,[{label:'Fixture',sameSource:true,candles}],300);
     const stableAnchor=first.anchor.length===16&&JSON.stringify(first)===JSON.stringify(second)&&
       before.state==='match'&&before.start===after.start&&before.end===after.end;
     return {bodies:visible.length,palette,match:match.state,source:match.provenance,context:match.contextCheck,noBorrow,stableAnchor};
   }finally{URL.revokeObjectURL(url);}
 });
 assert(imageFlow.bodies>=24,'phone screenshot flow keeps readable candle bodies');
 assert.equal(imageFlow.palette,'standard');
 assert.equal(imageFlow.match,'match');
 assert.equal(imageFlow.source,'same-source');
 assert.equal(imageFlow.context,'consistent');
 assert.equal(imageFlow.noBorrow,true,'same broker label must not verify a different CSV anchor');
 assert.equal(imageFlow.stableAnchor,true,'right edge geometry cannot replace the matched earlier window');
 await page.evaluate(()=>window.scanFixture('wide'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await page.waitForFunction(()=>window.wideReads.length===27);
 await page.getByText(/Değerlendirilen: 27\/27/).waitFor();
 assert.equal(await resultsFilter.inputValue(),'top');
 assert.equal(await page.locator('#trade-desk article[data-kind="scenario"]').count(),10);
 assert.equal(await page.getByRole('button',{name:/Diğer piyasaları tara/}).count(),0);
 await resultsFilter.selectOption('all');
 assert.equal(await page.locator('#trade-desk article[data-kind="scenario"]').count(),20);
 await page.getByRole('button',{name:'Daha fazla göster (7/7)',exact:true}).click();
 assert.equal(await page.locator('#trade-desk article[data-kind="scenario"]').count(),27);
 assert.equal(await page.evaluate(()=>document.activeElement.tagName),'H3');
 const lastCard=page.locator('#trade-desk article[data-kind="scenario"]').last();
 const lastSymbol=await lastCard.locator('h3').textContent();
 const cardOpen=lastCard.getByRole('button',{name:/^Grafiği aç:/}).first();
 await cardOpen.click();
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 assert.equal(await resultsFilter.inputValue(),'all');
 assert.equal(await page.locator('#trade-desk article[data-kind="scenario"]').count(),27);
 assert.equal(await page.evaluate(()=>document.activeElement.textContent),lastSymbol,
   'return from chart restores the original result heading');
 await resultsFilter.selectOption('top');
 await page.getByText('Liste neye göre sıralanıyor?',{exact:true}).click();
 await page.getByText(/Bu bir başarı olasılığı değildir/).waitFor();
 await page.getByText(/Kapsam: 27\/27 kontrol edildi · 27 değerlendirildi/).waitFor();
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.evaluate(()=>window.scanFixture('rate'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await page.getByText(/Kapsam: 3\/27 kontrol edildi · 3 değerlendirildi · 24 tarama ertelendi/).waitFor();
 await page.locator('#trade-desk .trade-desk-stat[data-result-filter="data"]').click();
 assert.equal(await resultsFilter.inputValue(),'data');
 await page.getByText(/Veri kaynağı isteklere geçici sınır koydu/).waitFor();
 await page.evaluate(()=>window.scanFixture('clear-rate'));
 await page.getByRole('button',{name:'Taranmayanlara devam et · 24',exact:true}).click();
 await page.getByText(/Kapsam: 27\/27 kontrol edildi · 27 değerlendirildi/).waitFor();
 assert.equal(await page.evaluate(()=>window.wideReads.length),28);
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.evaluate(()=>window.scanFixture('diagnostics'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await page.getByText(/Kapsam: 5\/5 kontrol edildi · 1 değerlendirildi · 0 seans kapalı · 4 veri sorunu/).waitFor();
 await page.getByText(/Eksik veya kesintili mum dizisi: 2.*Güncel olmayan mum: 1.*Kaynak hatası veya erişim reddi: 1/).waitFor();
 const coverageLead=page.getByRole('heading',{name:'5 sembolden yalnızca 1 tanesi değerlendirildi',exact:true});
 await coverageLead.waitFor();
 assert(await coverageLead.evaluate(el=>Boolean(el.compareDocumentPosition(document.querySelector('#trade-scan-filter'))&Node.DOCUMENT_POSITION_FOLLOWING)));
 await page.getByText(/Değerlendirilen 1 sembolde ilk 10’a girecek güncel senaryo bulunmadı\. Kalan 4 sembol için sonuç yok\./).waitFor();
 await resultsFilter.selectOption('all');
 await page.getByText(/Değerlendirilen 1 sembolde koşulları sağlayan senaryo bulunmadı\. Kalan 4 sembol için sonuç yok\./).waitFor();
 await resultsFilter.selectOption('top');
 await page.locator('#trade-desk .trade-desk-stat[data-result-filter="data"]').click();
 const reasonFilter=page.getByRole('combobox',{name:'Veri nedeni',exact:true});
 await reasonFilter.selectOption('stale');
 const diagnosticCards=page.locator('.trade-desk-scan .trade-desk-card');
 assert.equal(await diagnosticCards.count(),1);
 await diagnosticCards.getByRole('heading',{name:'EUR/USD',exact:true}).waitFor();
 assert.match(await diagnosticCards.textContent(),/biquote.*Son mum kapanışı:.*Son kapanmış mum eski/);
 assert.doesNotMatch(await diagnosticCards.textContent(),/piyasayı kapalı/i);
 await reasonFilter.selectOption('provider');
 await diagnosticCards.getByRole('heading',{name:'XAU/USD',exact:true}).waitFor();
 assert.match(await diagnosticCards.textContent(),/biquote.*sunucu hatası/);
 await reasonFilter.selectOption('candles');
 await diagnosticCards.getByRole('heading',{name:'AAPL',exact:true}).waitFor();
 const shortCard=diagnosticCards.filter({has:page.getByRole('heading',{name:'AAPL',exact:true})});
 assert.match(await shortCard.textContent(),/Yeterli kapanmış mum yok/);
 assert.doesNotMatch(await shortCard.textContent(),/En erken tam pencere kapanışı/);
 const gapCard=diagnosticCards.filter({has:page.getByRole('heading',{name:'MSFT',exact:true})});
 assert.match(await gapCard.textContent(),/8\/24 ardışık mum.*16 kapanış daha gerekli.*En erken tam pencere kapanışı: [0-9]+.*veri gelişi garanti değil/);
 assert.equal(await gapCard.locator('[data-candle-gap]').count(),1);
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.evaluate(()=>window.scanFixture('isolation'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await page.getByText(/İstek sınırı: biquote/).waitFor();
 await page.getByText(/Kapsam: 3\/5 kontrol edildi · 3 değerlendirildi · 2 tarama ertelendi/).waitFor();
 await page.getByText('2 tarama ertelendi',{exact:true}).waitFor({timeout:1500});
 assert.equal(await page.locator('[data-metric=not-started]').count(),0);
 assert.deepEqual(await page.evaluate(()=>window.wideReads),['BTC/USD','XAU/USD','ETH/USD','SOL/USD']);
 await page.evaluate(()=>window.scanFixture('clear-rate'));
 await page.getByRole('button',{name:'Taranmayanlara devam et · 2',exact:true}).click();
 await page.getByText(/Kapsam: 5\/5 kontrol edildi · 5 değerlendirildi/).waitFor();
 assert.equal(await page.locator('[data-metric=deferred]').count(),0);
 assert.deepEqual(await page.evaluate(()=>window.wideReads.slice(4)),['XAU/USD','EUR/USD']);
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.clock.setFixedTime(new Date(1800000000*1000));
 await page.evaluate(()=>window.scanFixture('expiry-test'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await page.getByText('Kapanmış mumlar taranıyor · 1/2',{exact:true}).waitFor();
 await page.clock.setFixedTime(new Date(1800000430*1000));
 await page.evaluate(()=>window.expiryRelease());
 await page.getByText(/Yeni mumla güncellenen: 1/).waitFor();
 await page.getByText(/Kapsam: 2\/2 kontrol edildi · 2 değerlendirildi/).waitFor();
 assert.deepEqual(await page.evaluate(()=>window.wideReads),['BTC/USD','XAU/USD','BTC/USD']);
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.evaluate(()=>window.scanFixture('session-test'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await page.getByText(/Kapsam: 3\/3 kontrol edildi · 1 değerlendirildi · 1 seans kapalı · 1 veri sorunu/).waitFor();
 await page.getByText(/Güncel olmayan mum: 1.*Piyasa kapalı \(kaynak teyitli\): 1.*bu bir veri hatası değildir/).waitFor();
 await page.getByText(/Piyasa kapalı: 1 · Veri sorunu: 1/).waitFor();
 await page.locator('#trade-desk .trade-desk-stat[data-result-filter="data"]').click();
 await reasonFilter.selectOption('closed');
 assert.match(await diagnosticCards.textContent(),/XAU\/USD.*Son kotasyon:/);
 assert.doesNotMatch(await diagnosticCards.textContent(),/Son mum kapanışı:/);
 assert.deepEqual(await page.evaluate(()=>window.wideReads),['BTC/USD','EUR/USD']);
 assert.match(await diagnosticCards.textContent(),/Seans kontrolü:/);
 await page.getByText('Tarama kaydı',{exact:true}).click();
 const snapshotDownload=page.waitForEvent('download');
 await page.getByRole('button',{name:'Tarama kaydını indir (JSON)',exact:true}).click();
 const saved=await snapshotDownload;
 assert.equal(saved.suggestedFilename(),'adam-tarama-kaydi.json');
 const receipt=JSON.parse(await readFile(await saved.path(),'utf8'));
 assert.deepEqual(receipt.coverage,{total:3,checked:3,assessed:1,unavailable:2,pending:0});
 assert.equal(receipt.items.find(r=>r.symbol==='XAU/USD').state,'closed');
 assert.equal(receipt.items.find(r=>r.symbol==='EUR/USD').reason,'stale');
 assert.doesNotMatch(JSON.stringify(receipt),/"entry"|"stop"|"candles"/);
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.clock.setFixedTime(new Date(1800000550*1000));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 assert.equal(await reasonFilter.inputValue(),'closed');
 assert.match(await reasonFilter.locator('option:checked').textContent(),/\(0\)$/);
 await reasonFilter.selectOption('all');
 await page.getByText(/Son kontrolde piyasa kapalıydı. Güncel durumu doğrulamak için yenile/).waitFor();
 await page.getByText('Son kontrolde: Piyasa kapalı (kaynak teyitli) · Şimdi: Tarama yenilenmeli',{exact:true}).waitFor();
 const auditSummary=page.getByText('Tarama kaydı',{exact:true});
 if(!await auditSummary.evaluate(el=>el.parentElement.open))await auditSummary.click();
 const expiredDownload=page.waitForEvent('download');
 await page.getByRole('button',{name:'Tarama kaydını indir (JSON)',exact:true}).click();
 const expiredReceipt=JSON.parse(await readFile(await (await expiredDownload).path(),'utf8'));
 const originalMarket=receipt.items.find(r=>r.symbol==='XAU/USD');
 const expiredMarket=expiredReceipt.items.find(r=>r.symbol==='XAU/USD');
 assert.equal(expiredReceipt.schema,'adam-scan-audit-v2');
 assert.equal(expiredMarket.state,'session-expired');
 assert.deepEqual(expiredMarket.firstCheck,originalMarket.firstCheck);
 assert.equal(expiredMarket.latestRecordedCheck.state,'closed');
 assert.notEqual(expiredReceipt.exportedAt,expiredMarket.latestRecordedCheck.checkedAt);
 assert.deepEqual(await page.evaluate(()=>window.wideReads),['BTC/USD','EUR/USD']);
 await page.getByRole('button',{name:'Eskiyen sonuçları yenile (1)',exact:true}).click();
 await page.getByText('Sağlayıcı son kontrolde piyasayı kapalı bildirdi.',{exact:true}).waitFor();
 assert.deepEqual(await page.evaluate(()=>window.wideReads),['BTC/USD','EUR/USD']);
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.evaluate(()=>window.scanFixture('scenario-test'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Gün içi/}).click();
 await page.getByText(/Kapsam: 1\/1 kontrol edildi · 1 değerlendirildi/).waitFor();
 await resultsFilter.selectOption('none');
 await page.getByText(/şu an kuralları karşılayan kurulum yok/).waitFor();
 const blockedCard=page.locator('.trade-desk-card').filter({hasText:/şu an kuralları karşılayan kurulum yok/});
 await blockedCard.waitFor();
 assert.doesNotMatch(await blockedCard.textContent(),/\bTP\b|\bSL\b/);
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.clock.setFixedTime(new Date((1740000000+601)*1000));
 await page.evaluate(()=>window.scanFixture('standard-watch'));
 await page.getByRole('button',{name:/^Takiptekiler \(/}).click();
 const watchFilter=page.getByRole('combobox',{name:'Takiptekileri filtrele'});
 await watchFilter.selectOption('confirmed');
 const standardCard=page.locator('.trade-desk-card[data-watch-state="confirmed"]').filter({hasText:/Standart/});
 await standardCard.getByText(/Entry 102\.00 · TP 112\.00 · SL 95\.00/).waitFor({timeout:6000});
 await page.clock.setFixedTime(new Date((1740000000+1019)*1000));
 await page.evaluate(()=>window.scanFixture('slow-watch'));
 await page.getByRole('button',{name:'Durumları güncelle',exact:true}).click();
 await page.waitForFunction(()=>typeof window.releaseWatch==='function');
 assert(await standardCard.getByText(/Entry 102\.00 · TP 112\.00 · SL 95\.00/).isVisible(),
   'Fresh unexpired Watch levels remain visible while a new request waits');
 await page.clock.setFixedTime(new Date((1740000000+1020)*1000));
 await standardCard.waitFor({state:'hidden',timeout:3000});
 assert(await page.getByText('Kayıtlı senaryolar kontrol ediliyor…',{exact:true}).isVisible(),
   'Expiry was repainted before the in-flight request completed');
 await page.evaluate(()=>window.releaseWatch());
 await watchFilter.selectOption('review');
 const reviewCard=page.locator('.trade-desk-card[data-watch-state="review"]').filter({hasText:/Giriş süresi doldu/});
 await reviewCard.waitFor({timeout:6000});
 assert.doesNotMatch(await reviewCard.textContent(),/Entry |TP |SL /);
 await page.evaluate(()=>window.scanFixture('watch-timeout'));
 await page.getByRole('button',{name:'Durumları güncelle',exact:true}).click();
 const timeoutCard=page.locator('.trade-desk-card[data-watch-state="review"]').filter({hasText:/Fiyat kaynağı zaman aşımına uğradı/});
 await timeoutCard.waitFor({timeout:6000});
 assert.match(await timeoutCard.textContent(),/Son deneme/);
 assert.doesNotMatch(await timeoutCard.textContent(),/Entry |TP |SL /);
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.clock.setFixedTime(new Date(1800000001000));
 await page.evaluate(()=>window.scanFixture('retention-test'));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 if((await page.locator('.trade-profile-picker').getAttribute('open'))===null)await page.locator('.trade-profile-picker > summary').click();
 await page.getByRole('button',{name:/^Kısa vadeli/}).click();
 await page.getByText(/Kapsam: 2\/2 kontrol edildi · 2 değerlendirildi/).waitFor();
 await resultsFilter.selectOption('all');
 await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
 await page.clock.setFixedTime(new Date(1800000130000));
 await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
 assert.equal(await resultsFilter.inputValue(),'all','the same filter is restored');
 await page.getByText(/Kapsam: 2\/2 kontrol edildi · 1 güncel değerlendirme · 1 değerlendirme eskidi/).waitFor();
 assert.deepEqual(await page.evaluate(()=>window.wideReads),['BTC/USD','XAU/USD'],'opening the dialog makes no market requests');
 await resultsFilter.selectOption('data');
 const expired=page.locator('.trade-desk-card[data-kind="scan-expired"]');
 await expired.getByRole('heading',{name:'BTC/USD',exact:true}).waitFor();
 assert.doesNotMatch(await expired.textContent(),/Entry |TP |SL /);
 await page.evaluate(()=>window.scanFixture('retention-new-candle'));
 await page.getByRole('button',{name:'Eskiyen sonuçları yenile (1)',exact:true}).click();
 await page.getByText(/Kapsam: 2\/2 kontrol edildi · 2 değerlendirildi/).waitFor();
 assert.deepEqual(await page.evaluate(()=>window.wideReads),['BTC/USD','XAU/USD','BTC/USD'],'only the expired market is re-read');
 assert.equal(await expired.count(),0);
 assert.deepEqual(errors,[]);
 console.log('Entry rejects malformed operational payloads without a password error and recovers on retry.');
 console.log('Chromium entry fixture: '+width+'px, Turkish switch, wrong password, correct unlock, versioned assets, minimal locked terminal, touch target, no overflow, real scan and watch controls, closed retest handoff, same scan/watch handoff, exact adaptive scan/chart/pinned levels, interrupted pair retention and focus preservation.');
} finally {
 await browser?.close();
 await new Promise(resolve=>server.close(resolve));
}
