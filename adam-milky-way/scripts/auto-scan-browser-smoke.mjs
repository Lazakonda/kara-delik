import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile,mkdir} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const root=resolve(process.env.ADAM_AUTO_BASE??new URL('..',import.meta.url).pathname);
const fixture=`<!doctype html><html lang="tr" class="mission-shell"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/mission-shell.css"><link rel="stylesheet" href="/src/observatory.css"><title>ADAM • Senaryo Tara</title>
<style>body{background:#0a1220;color:#edf6ff;font-family:system-ui;margin:14px}#chart-view{box-sizing:border-box;width:100%;max-width:700px;border:1px solid #405470;border-radius:14px;padding:16px;background:#102234}#chart-view h2{margin:0}#chart-action{min-height:44px}</style>
<main><h1>ADAM Piyasa Gözlemevi</h1><section id="chart-view"><h2>BTC/USD · 5 dk</h2><p>Grafik görünür</p><button type="button" id="chart-action">Grafiği incele</button></section></main>
<script type="module">
import {mountTradeDesk} from './src/trade-desk.js';
const base=1800000000*1000;
const requests=[];let complete;
const onlyClosed=location.search.startsWith('?seans');
const limitMode=location.search.includes('limit');
const staleMode=location.search.includes('stale');
const deniedNoSession=location.search.includes('denied-no-session');
const gapKraken=location.search.includes('kraken-gap-recovery');
const staleKraken=location.search.includes('kraken-stale-recovery');
const staleThenOutage=location.search.includes('stale-reopen-outage');
const gapHeld=location.search.includes('biquote-held-gap');
const assessedHeld=location.search.includes('biquote-held-assessed');
const heldWindow=gapHeld||assessedHeld;
const gapMode=location.search.includes('overdue-gap');
const shortMode=location.search.includes('short-window');
const initialEmpty=location.search.includes('initial-empty');
const initialServer=location.search.includes('initial-server');
const initialTransient=location.search.includes('initial-transient');
const bootstrapBlocked=location.search.includes('bootstrap-block');
const completedSeedLimit=location.search.includes('completed-first-limit');
const resumedSeedTransient=completedSeedLimit&&location.search.endsWith('-recovery');
const repeatedSeedLimit=completedSeedLimit&&location.search.includes('repeat');
const completedCatalog=['XAU/USD','BTC/USD',...Array.from({length:165},(_,i)=>'TEST'+i+'/USD')];
const interruptedSeedLimit=location.search.includes('interrupted-seed-limit');
const manualDuringLimit=location.search.includes('manual-profile');
const longLimit=location.search.includes('long-cooldown');
const sharedCandleLimit=location.search.includes('shared-candle-limit');
const finishBlocked=location.search.includes('finish-block');
const finishCandleLimit=location.search.includes('finish-candle-limit');
const lateCadence=location.search.includes('late-cadence');
const interruptedProbe=location.search.includes('interrupted-probe');
const suppressedTransient=location.search.includes('suppressed-transient');
const reopenOld=location.search.includes('reopen-old');
const reopenRegressive=location.search.includes('reopen-old-older-closure');
window.streamRestored=false;
window.sessionReads=0;
let displayed=0;
window.requests=requests;
window.unlock=()=>complete();
window.clockOrigin=base;
window.inspected=()=>displayed;
window.backgroundHidden=false;
Object.defineProperty(document,'hidden',{get:()=>window.backgroundHidden,configurable:true});
document.querySelector('#chart-action').onclick=()=>{displayed++;};
const desk=mountTradeDesk(document,{anchor:document.querySelector('h1'),phrase:(_en,tr)=>tr,automatic:true,autoStartupDelay:25,
  symbols:()=>heldWindow?['XAU/USD','EUR/USD']:deniedNoSession?['XAU/USD']:suppressedTransient?['XAU/USD','EUR/USD']:(staleKraken||gapKraken)?['BTC/USD']:finishCandleLimit?['B-ONE','B-TWO','B-THREE','K-PEER','K-LAST']:completedSeedLimit?(resumedSeedTransient?completedCatalog.slice(0,4):completedCatalog):interruptedSeedLimit?['XAU/USD','BTC/USD','EUR/USD']:sharedCandleLimit?['XAU/USD','EUR/USD','BTC/USD']:bootstrapBlocked?['XAU/USD','EUR/USD']:onlyClosed?['XAU/USD']:['BTC/USD','ETH/USD','XAU/USD'],
  sourceFor:s=>heldWindow?'biquote':finishCandleLimit?(s.startsWith('B')?'biquote':'Kraken'):completedSeedLimit?(s==='BTC/USD'?'Kraken':'biquote'):s==='XAU/USD'||suppressedTransient||bootstrapBlocked||(sharedCandleLimit||interruptedSeedLimit)&&s==='EUR/USD'?'biquote':'Kraken',
  sessionLookup:(_scope,signal)=>async name=>{
    if(resumedSeedTransient&&name==='TEST0/USD'){
      window.resumedChecks=(window.resumedChecks??0)+1;
      const at=Date.now();
      return window.resumedChecks===1?null:{kind:'closed',checkedAt:at,quoteAt:at-3600000};
    }
    if(deniedNoSession)return null;
    if(name!=='XAU/USD')return null;
    window.sessionReads++;
    const stamp=Date.now();
    if(heldWindow){
      if(window.sessionReads===2)await new Promise(resolve=>setTimeout(resolve,750));
      return window.sessionReads>=3?(assessedHeld?{kind:'open',checkedAt:stamp,quoteAt:stamp}:
        {kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000}):null;
    }
    if(suppressedTransient){
      if(window.sessionReads>1)return {kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000};
      if(location.search.includes('slow-session'))await new Promise(resolve=>setTimeout(resolve,750));
      return null;
    }
    if(shortMode||lateCadence||sharedCandleLimit||interruptedSeedLimit||completedSeedLimit)return null;
    if(finishBlocked){
      if(window.sessionReads===1)return null;
      if(window.sessionReads===2){await new Promise(resolve=>setTimeout(resolve,8000));throw Error('HTTP 429');}
      return {kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000};
    }
    if(interruptedProbe){
      if(window.sessionReads<=2)return null;
      if(window.sessionReads===3)return new Promise((_,reject)=>{
        signal.addEventListener('abort',()=>{window.probeAborted=true;reject(signal.reason);},{once:true});
      });
      return {kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000};
    }
    if(initialTransient){
      return window.sessionReads<=2?null:{kind:'open',checkedAt:stamp,quoteAt:stamp};
    }
    if(initialServer){
      if(window.sessionReads===1)return null;
      return location.search.endsWith('closed')?{kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000}:
        {kind:'open',checkedAt:stamp,quoteAt:stamp};
    }
    if(initialEmpty||bootstrapBlocked)return stamp-base<1000000?null:{kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000};
    if(gapMode)return stamp-base<1212000?null:{kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000};
    if(reopenRegressive){
      if(window.sessionReads===1)return {kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000};
      if(window.sessionReads===2){window.reopenQuote=stamp;return {kind:'open',checkedAt:stamp,quoteAt:stamp};}
      if(!window.acceptReopenClosure)return {kind:'closed',checkedAt:stamp,quoteAt:window.reopenQuote-1000};
      return {kind:'closed',checkedAt:stamp,quoteAt:window.reopenQuote};
    }
    if(location.search.includes('stale-open-note')){
      if(window.sessionReads===1)return null;
      if(window.sessionReads===2){window.lastOpenQuote=stamp;return {kind:'open',checkedAt:stamp,quoteAt:stamp};}
      return {kind:'closed',checkedAt:stamp,quoteAt:window.lastOpenQuote-(window.sessionReads===3?1000:0)};
    }
    if(staleMode&&stamp-base<1000000)return null;
    if(location.search.includes('stale-closed'))return {kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000};
    return onlyClosed&&stamp-base>=1000000?{kind:'open',checkedAt:stamp,quoteAt:stamp}:
      {kind:'closed',checkedAt:stamp,quoteAt:stamp-3600000};
  },
  load:async (symbol,interval,signal)=>{
    if(deniedNoSession){requests.push(symbol);throw Error('HTTP 403');}
    requests.push(symbol);
    if(heldWindow){
      if(symbol==='EUR/USD'&&requests.filter(s=>s===symbol).length>1)
        throw Object.assign(Error('HTTP 429'),{retryAfterAt:base+1400000});
      const t=assessedHeld?Math.floor(Date.now()/300000)*300:base/1000;
      const series=Array.from({length:32},(_,i)=>[t-(32-i)*300,100,101,99,100]);
      if(gapHeld&&symbol==='XAU/USD')series.splice(-24,1);
      return {source:'biquote',series};
    }
    if(suppressedTransient){
      if(symbol==='XAU/USD')throw new TypeError('Fixture connection failed');
      if(location.search.endsWith('-late'))await new Promise(resolve=>setTimeout(resolve,800));
      throw Object.assign(Error('HTTP 429'),{retryAfterAt:base+1600000});
    }
    if(gapKraken){
      if(requests.length===2&&location.search.endsWith('-denied'))throw Error('HTTP 403');
      if(requests.length===2&&location.search.endsWith('-limited'))throw Error('HTTP 429');
      if(requests.length===2&&location.search.endsWith('-wrong-source'))throw Error('Market response identity mismatch');
      const t=requests.length<3?base/1000:Math.floor(Date.now()/300000)*300;
      const series=Array.from({length:32},(_,i)=>[t-(32-i)*300,100,101,99,100]);
      if(requests.length<3)series.splice(-24,1);
      return {source:'Kraken',series};
    }
    if(staleKraken){
      if(requests.length===2&&location.search.endsWith('-denied'))throw Error('HTTP 403');
      const t=Math.floor(Date.now()/300000)*300-(requests.length<3?7200:0);
      return {source:'Kraken',series:Array.from({length:32},(_,i)=>[t-(32-i)*300,100,101,99,100])};
    }
    if(manualDuringLimit)(window.manualIntervalReads??=[]).push([symbol,interval]);
    if(finishCandleLimit){
      if(symbol==='K-LAST')await new Promise(resolve=>setTimeout(resolve,8500));
      if(symbol==='B-ONE'&&requests.filter(x=>x===symbol).length>1)
        throw Object.assign(Error('HTTP 429'),{retryAfterAt:base+2000000});
      const t=symbol==='K-LAST'||requests.filter(x=>x===symbol).length>1?base/1000:base/1000-300;
      return {source:symbol.startsWith('B')?'biquote':'Kraken',
        series:Array.from({length:32},(_,i)=>[t-(32-i)*300,100,101,99,100])};
    }
    if(completedSeedLimit){
      if(resumedSeedTransient&&symbol==='TEST0/USD')throw new DOMException('Fixture timeout','TimeoutError');
      if(symbol==='XAU/USD'||(repeatedSeedLimit&&symbol==='TEST0/USD'))throw Error('HTTP 429');
      const t=Math.floor(Date.now()/300000)*300;
      return {source:symbol==='BTC/USD'?'Kraken':'biquote',series:Array.from({length:32},(_,i)=>[t-(32-i)*300,100,101,99,100])};
    }
    if(interruptedSeedLimit){
      if(symbol==='XAU/USD')throw Error('HTTP 429');
      if(symbol==='BTC/USD'&&requests.filter(x=>x==='BTC/USD').length===1)
        await new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}));
      const t=Math.floor(Date.now()/300000)*300;
      return {source:symbol==='BTC/USD'?'Kraken':'biquote',series:Array.from({length:32},(_,i)=>[t-(32-i)*300,100,101,99,100])};
    }
    if(sharedCandleLimit){
      if(symbol==='XAU/USD'&&Date.now()-base>=312000)
        throw Object.assign(Error('HTTP 429'),longLimit?{retryAfterAt:base+1812000}:{});
      const step=manualDuringLimit?Number(interval)*60000:300000,offset=symbol==='XAU/USD'?0:60000;
      const close=Math.floor((Date.now()-base-offset)/step)*step+base+offset;
      return {source:symbol==='BTC/USD'?'Kraken':'biquote',
        series:Array.from({length:32},(_,i)=>[close/1000-(32-i)*step/1000,100,101,99,100])};
    }
    if(staleThenOutage&&requests.length===2)throw Error('HTTP 503');
    if(initialTransient&&requests.length<=3){
      if(location.search.endsWith('timeout'))throw new DOMException('Fixture','TimeoutError');
      throw new TypeError('Fixture connection failed');
    }
    if(initialServer&&requests.length===1)throw Error('HTTP 503');
    if(initialEmpty)throw Error('No closed candles');
    if(bootstrapBlocked&&symbol==='EUR/USD')throw Error('HTTP 429');
    if(reopenOld&&!window.streamRestored){
      if(location.search.endsWith('reopen-old-server'))throw Error('HTTP 503');
      if(location.search.endsWith('reopen-old-denied'))throw Error('HTTP 403');
      if(location.search.endsWith('reopen-old-mismatch'))throw Error('Market response identity mismatch');
      if(location.search.endsWith('reopen-old-conflict'))throw Error('Conflicting closed candles');
      if(location.search.endsWith('reopen-old-empty'))throw Error('No closed candles');
      if(location.search.endsWith('reopen-old-timeout'))throw new DOMException('Waited too long','TimeoutError');
    }
    if(gapMode&&location.search.endsWith('-server')&&requests.length===2)throw Error('HTTP 503');
    if(gapMode&&location.search.includes('network')&&requests.length===2)throw new TypeError('Network dropped on gap retry');
    if(limitMode&&(requests.length===1||location.search.includes('always')))throw Error('HTTP 429 from provider');
    if(symbol==='BTC/USD'&&requests.length===1)await new Promise((resolve,reject)=>{
      complete=resolve;signal.addEventListener('abort',()=>reject(signal.reason),{once:true});
    });
    const baseClosed= symbol==='ETH/USD' ? base/1000+90 : base/1000;
    const t=lateCadence&&requests.length>=4?base/1000+600:reopenOld&&!window.streamRestored?base/1000-7200:gapMode?base/1000:(staleMode&&requests.length===1||bootstrapBlocked||finishBlocked||interruptedProbe)?base/1000-7200:onlyClosed?Math.floor(Date.now()/300000)*300:Date.now()-base>=312000&&symbol==='BTC/USD'?base/1000+300:baseClosed;
    const series=Array.from({length:32},(_,i)=>[t-(32-i)*300,100,101,99,100]);
    if(gapMode)series.splice(-24,1);
    if(staleMode&&requests.length===1&&onlyClosed&&(['?seans-stale','?seans-stale-closed'].includes(location.search)||staleThenOutage))series.splice(-12,1);
    if(shortMode&&requests.length===1)series.splice(0,9);
    return {source:onlyClosed?'biquote':'Kraken',series};
  },openChart:()=>{},formatTime:x=>String(x),formatPrice:n=>String(n)});
desk.beginAutoScan();
document.body.dataset.ready='yes';
</script></html>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://test').pathname;
  if(path==='/'){res.writeHead(200,{'Content-Type':'text/html'}).end(fixture);return;}
  if(!path.startsWith('/src/')){res.writeHead(404).end();return;}
  const file=resolve(root,path.slice(1));
  if(!file.startsWith(resolve(root,'src')+sep)){res.writeHead(404).end();return;}
  try{res.writeHead(200,{'Content-Type':file.endsWith('.css')?'text/css':'text/javascript'}).end(await readFile(file));}
  catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const url='http://127.0.0.1:'+server.address().port;
const captures=process.env.ADAM_AUTO_CAPTURES;
if(captures)await mkdir(captures,{recursive:true});
try{
  for(const [width,height] of [[320,330],[390,760],[667,375],[1440,900]]){
    const page=await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<=667,reducedMotion:'reduce'});
    page.setDefaultTimeout(5000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    const baseline=new Date(1800000000*1000+100000);
    await page.clock.install({time:new Date(+baseline-1000)});
    await page.clock.pauseAt(baseline);
    await page.goto(url);
    await page.locator('body[data-ready=yes]').waitFor();
    await page.clock.runFor(2650);
    await page.waitForFunction(()=>window.requests.length===2);
    assert.equal(await page.locator('dialog[open]').count(),0,'automatic start must not open modal');
    await page.locator('#chart-action').click();
    assert.equal(await page.evaluate(()=>window.inspected()),1,'the chart remains interactive during scan');
    await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
    await page.getByRole('heading',{name:'Senaryo tara',exact:true}).waitFor();
    const activeDesk=page.locator('#trade-desk');
    const auto=activeDesk.locator('.trade-auto-strip');
    const targets=activeDesk.locator('.trade-desk-chrome button');
    assert.equal(await auto.count(),1,'auto control must be inside the active modal');
    assert.equal(await page.locator('.trade-auto-strip').count(),1,'one shared control across graph and desk');
    assert.equal(await page.locator('#trade-desk').evaluate(d=>d.scrollWidth<=d.clientWidth+1),true);
    await activeDesk.evaluate(d=>{d.scrollTop=450;});
    for(const button of await targets.all()){
      const reachable=await button.evaluate(n=>{const r=n.getBoundingClientRect();return r.height>=44&&r.top>=0&&r.bottom<=innerHeight&&n.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));});
      assert(reachable,'sticky controls remain reachable at '+width+'x'+height);
    }
    await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
    assert.equal(await page.locator('dialog[open]').count(),0);
    await page.evaluate(()=>window.unlock());
    await page.clock.runFor(700);
    await page.locator('.trade-auto-strip[data-state=ready]').waitFor();
    assert.deepEqual(await page.evaluate(()=>window.requests),['BTC/USD','ETH/USD']);
    const fits=await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
    assert(fits,'the compact chart bar must fit');
    if(captures)await page.screenshot({path:resolve(captures,'grafik-'+width+'.png')});
    await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
    assert.deepEqual(await page.locator('.trade-desk-stat strong').allTextContents(),['0','0','1']);
    const coverage=activeDesk.locator('.trade-coverage-quick');
    assert.equal(await coverage.locator('[data-metric=closed]').textContent(),'1 seans kapalı');
    assert.equal(await coverage.locator('[data-metric=issues]').textContent(),'0 veri sorunu');
    assert(await coverage.evaluate(el=>el.scrollWidth<=el.clientWidth+1));

    assert.equal(await page.locator('.trade-desk-overview').evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
    if(captures)await page.screenshot({path:resolve(captures,'senaryo-tara-'+width+'.png')});
    await page.locator('#trade-desk .trade-watch-tab').click();
    assert.match(await auto.textContent(),/Takiptekiler açık/);
    assert.equal(await auto.isVisible(),false);
    await activeDesk.getByText(/Takip listesi boş/).waitFor();
    assert.equal(await activeDesk.getByRole('combobox',{name:'Takiptekileri filtrele'}).isVisible(),false);
    assert.equal(await activeDesk.getByRole('button',{name:'Durumları güncelle'}).isVisible(),false);
    const watchBg=await activeDesk.evaluate(el=>getComputedStyle(el).backgroundColor);
    const tones=watchBg.match(/\d+/g)?.map(Number)??[];
    assert.equal(tones.length,3);
    assert(Math.max(...tones)-Math.min(...tones)<=6,'Tracking surfaces should read as neutral charcoal');
    await page.locator('#trade-desk .trade-desk-tabs').getByRole('button',{name:'Sonuçlar',exact:true}).click();
    const dataButton=page.locator('.trade-desk-stat[data-result-filter=data]');
    await dataButton.click();
    assert.equal(await dataButton.getAttribute('aria-pressed'),'true');
    assert.equal(await page.locator('#trade-scan-filter').inputValue(),'data');
    await dataButton.click();
    assert.equal(await page.locator('#trade-scan-filter').inputValue(),'top');
    await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
    await page.clock.fastForward(201000); // chart has not reached the next checks
    assert.deepEqual(await page.evaluate(()=>window.requests),['BTC/USD','ETH/USD']);
    await page.clock.fastForward(21000); // only BTC is due, ETH has a later candle phase
    await page.waitForFunction(()=>window.requests.length===3);
    assert.deepEqual(await page.evaluate(()=>window.requests),['BTC/USD','ETH/USD','BTC/USD']);
    await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
    await activeDesk.getByRole('button',{name:'Otomatik taramayı duraklat',exact:true}).click();
    await page.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
    assert.equal(await page.locator('main .trade-auto-strip').getAttribute('data-state'),'paused');
    await page.clock.fastForward(600000);
    assert.equal(await page.evaluate(()=>window.requests.length),3);
    await page.reload();
    await page.locator('body[data-ready=yes]').waitFor();
    assert.equal(await page.locator('.trade-auto-strip').getAttribute('data-state'),'paused','pause survives reload');
    await page.clock.fastForward(60000);
    assert.equal(await page.evaluate(()=>window.requests.length),0);
    assert.deepEqual(errors,[]);
    console.log(width+' px: automatic boot without dialog, live chart interaction, continued scan after results close, unchanged results skipped, next close only, pause persisted, overview width.');
    await page.close();
  }
  const short=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const shortBase=new Date(1800000000*1000+100000);
  await short.clock.install({time:new Date(+shortBase-1000)});
  await short.clock.pauseAt(shortBase);
  await short.goto(url+'/?seans-short-window');
  await short.locator('body[data-ready=yes]').waitFor();
  await short.clock.runFor(2800);
  await short.locator('.trade-auto-strip[data-state=ready]').waitFor();
  await short.getByRole('button',{name:'İşlem masası',exact:true}).click();
  await short.locator('button[data-result-filter=data]').click();
  await short.locator('[data-kind=insufficient]').getByText(/23\/24 ardışık mum/).waitFor();
  await short.getByText('Tarama kaydı',{exact:true}).click();
  const auditDownload=short.waitForEvent('download');
  await short.getByRole('button',{name:'Tarama kaydını indir (JSON)'}).click();
  const auditFile=await auditDownload;
  assert.equal(auditFile.suggestedFilename(),'adam-tarama-kaydi.json');
  const audit=JSON.parse(await readFile(await auditFile.path(),'utf8'));
  assert.equal(audit.items[0].closedWindow.consecutiveCount,23);
  assert.equal(audit.items[0].closedWindow.requiredCount,24);
  assert(!Object.hasOwn(audit.items[0],'candles'),'no candle prices in scan audit');

  await short.clock.fastForward(195000);
  assert.deepEqual(await short.evaluate(()=>window.requests),['XAU/USD']);
  await short.clock.fastForward(30000);
  await short.clock.runFor(1600);
  assert.deepEqual(await short.evaluate(()=>window.requests),['XAU/USD','XAU/USD']);
  assert.equal(await short.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),'1 değerlendirildi');
  await short.getByRole('button',{name:'Otomatik taramayı duraklat',exact:true}).click();
  await short.clock.fastForward(480000);
  const expiredCoverage=short.locator('.trade-coverage-quick');
  assert.equal(await expiredCoverage.locator('[data-metric=assessed]').textContent(),'0 güncel değerlendirme');
  assert.equal(await expiredCoverage.locator('[data-metric=expired-assessments]').textContent(),'1 değerlendirme eskidi');
  assert.equal(await expiredCoverage.locator('[data-metric=issues]').textContent(),'0 veri sorunu');
  assert.deepEqual(await short.evaluate(()=>window.requests),['XAU/USD','XAU/USD'],'expiration needs no extra network request');
  await short.close();
  console.log('390 px: a 23-bar result stays unassessed and is automatically reevaluated at the next close.');
  const empty=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const emptyBase=new Date(1800000000*1000+100000);
  await empty.clock.install({time:new Date(+emptyBase-1000)});await empty.clock.pauseAt(emptyBase);
  await empty.goto(url+'/?seans-initial-empty');
  await empty.locator('body[data-ready=yes]').waitFor();
  await empty.clock.runFor(2800);
  await empty.getByRole('button',{name:'İşlem masası',exact:true}).click();
  const emptyCoverage=empty.locator('.trade-coverage-quick');
  assert.equal(await emptyCoverage.locator('[data-metric=issues]').textContent(),'1 veri sorunu');
  await empty.clock.fastForward(890000);
  assert.equal(await empty.evaluate(()=>window.sessionReads),1,'no early session probe');
  await empty.clock.fastForward(40000);await empty.clock.runFor(1600);
  assert.equal(await empty.evaluate(()=>window.sessionReads),2,'initial empty Biquote series must recover through one paced session probe');
  assert.equal(await emptyCoverage.locator('[data-metric=closed]').textContent(),'1 seans kapalı');
  assert.deepEqual(await empty.evaluate(()=>window.requests),['XAU/USD'],'no further candle requests for verified closure');
  await empty.close();
  console.log('390 px: initial empty Biquote history is rechecked once via paced session status without redownloading candles.');
  for(const status of ['open','closed']){
    const firstServer=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
    const time=new Date(1800000000*1000+100000);
    await firstServer.clock.install({time:new Date(+time-1000)});await firstServer.clock.pauseAt(time);
    await firstServer.goto(url+'/?seans-initial-server-'+status);
    await firstServer.locator('body[data-ready=yes]').waitFor();
    await firstServer.clock.runFor(2800);
    await firstServer.getByRole('button',{name:'İşlem masası',exact:true}).click();
    const metrics=firstServer.locator('.trade-coverage-quick');
    assert.equal(await metrics.locator('[data-metric=issues]').textContent(),'1 veri sorunu');
    assert.equal(await metrics.locator('[data-metric=assessed]').textContent(),'0 değerlendirildi');
    await firstServer.clock.fastForward(880000);await firstServer.clock.runFor(1000);
    assert.equal(await firstServer.evaluate(()=>window.sessionReads),1,'do not probe early after initial 503');
    await firstServer.clock.fastForward(25000);await firstServer.clock.runFor(2000);
    assert.equal(await firstServer.evaluate(()=>window.sessionReads),2,'recover an initial 503 with one status probe after the normal wait');
    assert.deepEqual(await firstServer.evaluate(()=>window.requests),['XAU/USD']);
    if(status==='open'){
      assert.equal(await metrics.locator('[data-metric=awaiting-close]').textContent(),'1 seans açıldı, mum kapanışı bekliyor');
      await firstServer.clock.fastForward(230000);await firstServer.clock.runFor(2000);
      assert.deepEqual(await firstServer.evaluate(()=>window.requests),['XAU/USD','XAU/USD']);
      assert.equal(await metrics.locator('[data-metric=assessed]').textContent(),'1 değerlendirildi');
    }else{
      assert.equal(await metrics.locator('[data-metric=closed]').textContent(),'1 seans kapalı');
      await firstServer.clock.fastForward(230000);await firstServer.clock.runFor(2000);
      assert.deepEqual(await firstServer.evaluate(()=>window.requests),['XAU/USD'],'closed status must not download more candles');
    }
    await firstServer.close();
  }
  console.log('390 px: an initial 503 recovers via paced status-only checks; only an open session proceeds to a candle after close.');
  for(const failure of ['timeout','network']){
    const recovering=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
    const fixtureTime=new Date(1800000000*1000+100000);
    await recovering.clock.install({time:new Date(+fixtureTime-1000)});await recovering.clock.pauseAt(fixtureTime);
    await recovering.goto(url+'/?seans-initial-transient-'+failure);
    await recovering.locator('body[data-ready=yes]').waitFor();
    await recovering.clock.runFor(2800);
    await recovering.getByRole('button',{name:'İşlem masası',exact:true}).click();
    assert.deepEqual(await recovering.evaluate(()=>[window.requests.length,window.sessionReads]),[2,1]);
    await recovering.clock.fastForward(65000);await recovering.clock.runFor(2000);
    assert.deepEqual(await recovering.evaluate(()=>[window.requests.length,window.sessionReads]),[3,2]);
    const coverage=recovering.locator('.trade-coverage-quick');
    assert.equal(await coverage.locator('[data-metric=assessed]').textContent(),'0 değerlendirildi');
    await recovering.clock.fastForward(885000);await recovering.clock.runFor(2000);
    assert.deepEqual(await recovering.evaluate(()=>[window.requests.length,window.sessionReads]),[3,2],
      'exhausted transient recovery must not probe early or redownload OHLC');
    await recovering.clock.fastForward(31000);await recovering.clock.runFor(2000);
    assert.deepEqual(await recovering.evaluate(()=>[window.requests.length,window.sessionReads]),[3,3],
      'a Biquote market that exhausted retry must continue with a paced status-only verification');
    assert.equal(await coverage.locator('[data-metric=awaiting-close]').textContent(),'1 seans açıldı, mum kapanışı bekliyor');
    await recovering.clock.fastForward(213000);await recovering.clock.runFor(2000);
    assert.deepEqual(await recovering.evaluate(()=>[window.requests.length,window.sessionReads]),[4,4]);
    assert.equal(await coverage.locator('[data-metric=assessed]').textContent(),'1 değerlendirildi');
    await recovering.close();
  }
  console.log('390 px: Biquote initial timeout and network retry exhaustion hand off to paced status and resume once real candles close.');
  const blocked=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const blockedBase=new Date(1800000000*1000+100000);
  await blocked.clock.install({time:new Date(+blockedBase-1000)});await blocked.clock.pauseAt(blockedBase);
  await blocked.goto(url+'/?seans-bootstrap-block');
  await blocked.locator('body[data-ready=yes]').waitFor();
  await blocked.clock.runFor(2800);
  await blocked.getByRole('button',{name:'İşlem masası',exact:true}).click();
  assert.equal(await blocked.evaluate(()=>window.sessionReads),1);
  await blocked.clock.fastForward(875000);
  assert.equal(await blocked.evaluate(()=>window.sessionReads),1,'no request during provider cooldown');
  await blocked.clock.fastForward(55000);await blocked.clock.runFor(1600);
  assert.equal(await blocked.evaluate(()=>window.sessionReads),2,'a different stale lane must get its paced status check after the initial limit');
  const blockedCoverage=blocked.locator('.trade-coverage-quick');
  assert.equal(await blockedCoverage.locator('[data-metric=closed]').textContent(),'1 seans kapalı');
  assert.equal(await blockedCoverage.locator('[data-metric=assessed]').textContent(),'0 değerlendirildi');
  assert.deepEqual(await blocked.evaluate(()=>window.requests),['XAU/USD','EUR/USD'],'no candle retry to the provider-limited lane');
  await blocked.close();
  console.log('390 px: initial 429 pauses session checks without disabling verification indefinitely.');
  const finalLimit=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const finalBase=new Date(1800000000*1000+100000);
  await finalLimit.clock.install({time:new Date(+finalBase-1000)});await finalLimit.clock.pauseAt(finalBase);
  await finalLimit.goto(url+'/?seans-finish-block');
  await finalLimit.locator('body[data-ready=yes]').waitFor();
  await finalLimit.clock.runFor(9000);
  assert.equal(await finalLimit.evaluate(()=>window.sessionReads),2,'initial and end-of-scan session checks');
  await finalLimit.clock.fastForward(895000);
  assert.equal(await finalLimit.evaluate(()=>window.sessionReads),2,'retry clock starts at the end-of-scan 429, not at the original candle read');
  await finalLimit.clock.fastForward(25000);await finalLimit.clock.runFor(1600);
  assert.equal(await finalLimit.evaluate(()=>window.sessionReads),3,'status probing resumes after cooldown');
  await finalLimit.getByRole('button',{name:'İşlem masası',exact:true}).click();
  assert.equal(await finalLimit.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'1 seans kapalı');
  assert.deepEqual(await finalLimit.evaluate(()=>window.requests),['XAU/USD'],'no new candle reads after the limit');
  await finalLimit.clock.runFor(125000);
  const sessionStats=finalLimit.locator('.trade-coverage-quick');
  assert.equal(await sessionStats.locator('[data-metric=expired-sessions]').textContent(),'1 seans yeniden doğrulanacak');
  assert.equal(await sessionStats.locator('[data-metric=issues]').textContent(),'0 veri sorunu');
  assert.equal(await sessionStats.locator('[data-metric=closed]').textContent(),'0 seans kapalı');
  assert.equal(await finalLimit.evaluate(()=>window.sessionReads),3,'an expired label must not fetch early');
  await finalLimit.close();
  console.log('390 px: a late status 429 starts its full cooldown at the response time.');
  const interruptedProbe=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const probeBase=new Date(1800000000*1000+100000);
  await interruptedProbe.clock.install({time:new Date(+probeBase-1000)});await interruptedProbe.clock.pauseAt(probeBase);
  await interruptedProbe.goto(url+'/?seans-interrupted-probe');
  await interruptedProbe.locator('body[data-ready=yes]').waitFor();
  await interruptedProbe.clock.runFor(2800);
  // First request is the candle preflight, second is the scan-finish reconciliation.
  assert.equal(await interruptedProbe.evaluate(()=>window.sessionReads),2);
  await interruptedProbe.clock.fastForward(899000);await interruptedProbe.clock.runFor(1500);
  assert.equal(await interruptedProbe.evaluate(()=>window.sessionReads),3);
  await interruptedProbe.evaluate(()=>{window.backgroundHidden=true;document.dispatchEvent(new Event('visibilitychange'));});
  await interruptedProbe.clock.runFor(80);
  assert.equal(await interruptedProbe.evaluate(()=>window.probeAborted),true);
  await interruptedProbe.evaluate(()=>{window.backgroundHidden=false;document.dispatchEvent(new Event('visibilitychange'));});
  await interruptedProbe.clock.runFor(50000);
  assert.equal(await interruptedProbe.evaluate(()=>window.sessionReads),3,'minimum group spacing still applies');
  await interruptedProbe.clock.runFor(15000);
  assert.equal(await interruptedProbe.evaluate(()=>window.sessionReads),4,'an interrupted probe should resume after group spacing, not after 15 minutes');
  await interruptedProbe.getByRole('button',{name:'İşlem masası',exact:true}).click();
  assert.equal(await interruptedProbe.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'1 seans kapalı');
  assert.deepEqual(await interruptedProbe.evaluate(()=>window.requests),['XAU/USD']);
  await interruptedProbe.close();
  for(const denied of [false,true]){
    const spot=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
    const spotBase=new Date(1800000000*1000+100000);
    await spot.clock.install({time:new Date(+spotBase-1000)});await spot.clock.pauseAt(spotBase);
    await spot.goto(url+'/?kraken-stale-recovery'+(denied?'-denied':''));
    await spot.locator('body[data-ready=yes]').waitFor();
    await spot.clock.runFor(2500);
    assert.deepEqual(await spot.evaluate(()=>window.requests),['BTC/USD']);
    await spot.clock.fastForward(885000);await spot.clock.runFor(1000);
    assert.equal(await spot.evaluate(()=>window.requests.length),1,'no polling the old Kraken window before recovery time');
    await spot.clock.fastForward(20000);await spot.clock.runFor(1500);
    assert.equal(await spot.evaluate(()=>window.requests.length),2,'stale Kraken needs one paced data recovery attempt');
    await spot.clock.fastForward(850000);await spot.clock.runFor(1500);
    assert.equal(await spot.evaluate(()=>window.requests.length),2);
    await spot.clock.fastForward(65000);await spot.clock.runFor(1500);
    assert.equal(await spot.evaluate(()=>window.requests.length),denied?2:3);
    await spot.getByRole('button',{name:'İşlem masası',exact:true}).click();
    assert.equal(await spot.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),denied?'0 değerlendirildi':'1 değerlendirildi');
    assert.equal(await spot.evaluate(()=>window.sessionReads),0,'Kraken does not use the Biquote status route');
    await spot.close();
  }
  for(const formerlyAssessed of [false,true]){
    const page=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
    const origin=new Date(1800000000*1000+100000);
    await page.clock.install({time:new Date(+origin-1000)});await page.clock.pauseAt(origin);
    await page.goto(url+(formerlyAssessed?'/?biquote-held-assessed':'/?biquote-held-gap'));
    await page.locator('body[data-ready=yes]').waitFor();
    await page.clock.runFor(2500);
    assert.deepEqual(await page.evaluate(()=>window.requests),['XAU/USD','EUR/USD']);
    await page.clock.fastForward(222000);await page.clock.runFor(2500);
    assert.deepEqual(await page.evaluate(()=>window.requests),['XAU/USD','EUR/USD','EUR/USD'],
      'peer 429 prevents the slow gap-recovery candle read');
    assert.equal(await page.evaluate(()=>window.sessionReads),2);
    await page.clock.fastForward(1030000);await page.clock.runFor(2000);
    assert.equal(await page.evaluate(()=>window.sessionReads),2,'no status request inside the hold');
    await page.clock.fastForward(65000);await page.clock.runFor(3000);
    assert.equal(await page.evaluate(()=>window.sessionReads),3,'skipped verified window gets a paced status check after cooldown');
    assert.deepEqual(await page.evaluate(()=>window.requests),['XAU/USD','EUR/USD','EUR/USD'],
      'neither the skipped closed market nor the refused peer downloads more candles');
    await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
    assert.equal(await page.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),'0 değerlendirildi');
    if(formerlyAssessed){
      await page.clock.fastForward(45000);await page.clock.runFor(2000);
      assert.equal(await page.evaluate(()=>window.requests.length),3,'an open session still waits for a new candle close');
      await page.clock.fastForward(65000);await page.clock.runFor(2500);
      assert.deepEqual(await page.evaluate(()=>window.requests),['XAU/USD','EUR/USD','EUR/USD','XAU/USD']);
      assert.equal(await page.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),'1 değerlendirildi');
      console.log('390px: a skipped previously assessed market resumes after a verified open and a new close; the refused peer is not retried.');
    }else{
      assert.equal(await page.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'1 seans kapalı');
      console.log('390px: preserve a deferred Biquote gap through cooldown; closure requires status, not another candle download.');
    }
    await page.close();
  }
  for(const blocked of ['', 'denied','limited','wrong-source']){
    const spot=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
    const spotBase=new Date(1800000000*1000+100000);
    await spot.clock.install({time:new Date(+spotBase-1000)});await spot.clock.pauseAt(spotBase);
    await spot.goto(url+'/?kraken-gap-recovery'+(blocked?'-'+blocked:''));
    await spot.locator('body[data-ready=yes]').waitFor();
    await spot.clock.runFor(2500);
    assert.deepEqual(await spot.evaluate(()=>window.requests),['BTC/USD']);
    await spot.clock.fastForward(222000);await spot.clock.runFor(1000);
    assert.equal(await spot.evaluate(()=>window.requests.length),2,'first try waits for the projected missing close');
    await spot.clock.fastForward(870000);await spot.clock.runFor(1500);
    assert.equal(await spot.evaluate(()=>window.requests.length),2,'never poll the same Kraken gap every candle');
    await spot.clock.fastForward(40000);await spot.clock.runFor(1500);
    assert.equal(await spot.evaluate(()=>window.requests.length),blocked?2:3,'unchanged Kraken window recovers at the paced deadline unless the provider limited, refused or returned the wrong source');
    await spot.getByRole('button',{name:'İşlem masası',exact:true}).click();
    assert.equal(await spot.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),blocked?'0 değerlendirildi':'1 değerlendirildi');
    assert.equal(await spot.evaluate(()=>window.sessionReads),0,'Kraken does not use the Biquote status route');
    await spot.close();
  }
  {
    const page=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
    const start=new Date(1800000000*1000+100000);
    await page.clock.install({time:new Date(+start-1000)});await page.clock.pauseAt(start);
    await page.goto(url+'/?suppressed-transient-slow-session');
    await page.locator('body[data-ready=yes]').waitFor();
    await page.clock.runFor(2500);
    assert.deepEqual(await page.evaluate(()=>window.requests),['EUR/USD'],'do not start first OHLC after the sibling limit if preflight replies late');
    assert.equal(await page.evaluate(()=>window.sessionReads),1);
    await page.clock.fastForward(1475000);await page.clock.runFor(1500);
    assert.equal(await page.evaluate(()=>window.sessionReads),1,'wait until the provider allows a new preflight');
    await page.clock.fastForward(28000);await page.clock.runFor(2200);
    assert.equal(await page.evaluate(()=>window.sessionReads),2,'untouched candles resume through session verification');
    assert.deepEqual(await page.evaluate(()=>window.requests),['EUR/USD'],'verified closure does not download candles');
    await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
    assert.equal(await page.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'1 seans kapalı');
    await page.close();
  }
  for(const late of [false,true]){
    const suppressed=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
    const suppressedBase=new Date(1800000000*1000+100000);
    await suppressed.clock.install({time:new Date(+suppressedBase-1000)});await suppressed.clock.pauseAt(suppressedBase);
    await suppressed.goto(url+'/?suppressed-transient'+(late?'-late':''));
    await suppressed.locator('body[data-ready=yes]').waitFor();
    await suppressed.clock.runFor(2500);
    const initial=await suppressed.evaluate(()=>window.requests);
    const expected=late?['EUR/USD','XAU/USD','XAU/USD']:['EUR/USD','XAU/USD'];
    assert.deepEqual(initial.sort(),expected,'do not start a short OHLC retry after a sibling has already returned 429');
    assert.equal(await suppressed.evaluate(()=>window.sessionReads),1);
    await suppressed.clock.fastForward(1475000);await suppressed.clock.runFor(1500);
    assert.equal(await suppressed.evaluate(()=>window.sessionReads),1,'displaced retry must respect Retry-After');
    await suppressed.clock.fastForward(25000);await suppressed.clock.runFor(1800);
    assert.equal(await suppressed.evaluate(()=>window.sessionReads),2,'a skipped transport retry should resume via a status-only check');
    assert.equal(await suppressed.evaluate(()=>window.requests.length),expected.length,'no extra candle read during or after a closed-session recovery');
    await suppressed.getByRole('button',{name:'İşlem masası',exact:true}).click();
    assert.equal(await suppressed.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'1 seans kapalı');
    await suppressed.close();
  }
  const stagger=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const staggerBase=new Date(1800000000*1000+100000);
  await stagger.clock.install({time:new Date(+staggerBase-1000)});await stagger.clock.pauseAt(staggerBase);
  await stagger.goto(url+'/?seans-late-cadence');
  await stagger.locator('body[data-ready=yes]').waitFor();
  await stagger.clock.runFor(2800);
  assert.equal(await stagger.evaluate(()=>window.requests.length),1);
  await stagger.clock.fastForward(260000);await stagger.clock.runFor(1000);
  assert.equal(await stagger.evaluate(()=>window.requests.length),2,'late refresh verifies the newly closed window');
  await stagger.clock.fastForward(240000);
  assert.equal(await stagger.evaluate(()=>window.requests.length),2,'do not request the next candle before its close');
  await stagger.clock.fastForward(17000);await stagger.clock.runFor(1000);
  assert.equal(await stagger.evaluate(()=>window.requests.length),3,'a successful late refresh must not shift the next candle to a later phase');
  await stagger.clock.fastForward(300000);await stagger.clock.runFor(1000);
  assert.equal(await stagger.evaluate(()=>window.requests.length),4);
  await stagger.clock.fastForward(40000);await stagger.clock.runFor(1000);
  assert.equal(await stagger.evaluate(()=>window.requests.length),4,'an unchanged window keeps the per-symbol retry guard');
  await stagger.close();
  console.log('390 px: a verified newer close clears only the obsolete attempt delay; unchanged windows do not trigger duplicate reads.');
  const resumed=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  resumed.setDefaultTimeout(5000);
  const resumedBase=new Date(1800000000*1000+100000);
  await resumed.clock.install({time:new Date(+resumedBase-1000)});await resumed.clock.pauseAt(resumedBase);
  await resumed.goto(url+'/?interrupted-seed-limit');
  await resumed.locator('body[data-ready=yes]').waitFor();
  await resumed.clock.runFor(1500);
  assert.deepEqual((await resumed.evaluate(()=>window.requests)).sort(),['BTC/USD','XAU/USD']);
  await resumed.evaluate(()=>{window.backgroundHidden=true;document.dispatchEvent(new Event('visibilitychange'));});
  await resumed.clock.runFor(100);
  await resumed.evaluate(()=>{window.backgroundHidden=false;document.dispatchEvent(new Event('visibilitychange'));});
  await resumed.clock.runFor(2000);
  assert.deepEqual((await resumed.evaluate(()=>window.requests)).sort(),['BTC/USD','BTC/USD','XAU/USD'],
    'resume of the initial scan must preserve Biquote cooldown but allow Kraken');
  await resumed.clock.fastForward(880000);await resumed.clock.runFor(1000);
  assert.equal(await resumed.evaluate(()=>window.requests.includes('EUR/USD')),false);
  await resumed.clock.fastForward(25000);await resumed.clock.runFor(1500);
  assert.equal(await resumed.evaluate(()=>window.requests.filter(x=>x==='EUR/USD').length),1,'unstarted Biquote lane should resume after cooldown');
  assert.equal(await resumed.evaluate(()=>window.requests.filter(x=>x==='XAU/USD').length),1,'the known rate-limited lane stays excluded');
  await resumed.getByRole('button',{name:'İşlem masası',exact:true}).click();
  assert.equal(await resumed.locator('.trade-coverage-quick [data-metric=checked]').textContent(),'Kapsam: 2/3 kontrol edildi');
  assert.equal(await resumed.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),'2 değerlendirildi');
  await resumed.close();
  console.log('390 px: interrupted initial scan preserves provider cooldown, resumes Kraken, then recovers the unstarted Biquote lane.');

  for(const repeat of [false,true]){
    const page=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
    const base=new Date(1800000000*1000+100000);
    await page.clock.install({time:new Date(+base-1000)});await page.clock.pauseAt(base);
    await page.goto(url+'/?completed-first-limit'+(repeat?'-repeat':''));
    await page.locator('body[data-ready=yes]').waitFor();
    await page.clock.runFor(2500);
    await page.getByRole('button',{name:'İşlem masası',exact:true}).click();
    const checked=page.locator('.trade-coverage-quick [data-metric=checked]');
    const assessed=page.locator('.trade-coverage-quick [data-metric=assessed]');
    assert.equal(await checked.textContent(),'Kapsam: 1/167 kontrol edildi');
    await page.getByText('Tarama kaydı',{exact:true}).click();
    const download=page.waitForEvent('download');
    await page.getByRole('button',{name:'Tarama kaydını indir (JSON)'}).click();
    const record=JSON.parse(await readFile(await (await download).path(),'utf8'));
    assert.equal(record.coverageBySource.Kraken.assessed,1);
    assert.equal(record.coverageBySource.Kraken.total,1);
    assert.equal(record.coverageBySource.biquote.total,166);
    assert.equal(record.coverageBySource.biquote.pending,166);
    assert.equal(record.coverageBySource.biquote.issues,0);
    assert.deepEqual(record.notStartedSymbols,[]);
    assert.deepEqual((await page.evaluate(()=>window.requests)).sort(),['BTC/USD','XAU/USD']);
    await page.clock.fastForward(884000);await page.clock.runFor(1000);
    assert.equal(await page.evaluate(()=>window.requests.some(x=>x.startsWith('TEST'))),false);
    await page.clock.fastForward(23000);await page.clock.runFor(5500);
    const first=await page.evaluate(()=>window.requests.filter(x=>x.startsWith('TEST')));
    assert.deepEqual(first,Array.from({length:repeat?2:8},(_,i)=>'TEST'+i+'/USD'),
      'a completed bootstrap must recover previously unstarted Biquote lanes in a bounded batch');
    assert.equal(await checked.textContent(),repeat?'Kapsam: 2/167 kontrol edildi':'Kapsam: 9/167 kontrol edildi');
    assert.equal(await assessed.textContent(),repeat?'2 değerlendirildi':'9 değerlendirildi');
    if(repeat){
      await page.clock.fastForward(920000);await page.clock.runFor(5500);
      assert.equal(await page.evaluate(()=>window.requests.some(x=>/^TEST(?![01]\/)/.test(x))),false,
        'a second provider limit stops further automatic reads from the unchecked backlog');
    }else{
      await page.clock.runFor(21000);
      assert.equal(await page.evaluate(()=>new Set(window.requests.filter(x=>x.startsWith('TEST'))).size),16);
    }
    assert.equal(await page.evaluate(()=>window.requests.filter(x=>x==='XAU/USD').length),1);
    await page.close();
  }
  console.log('390 px: a completed 167-market scan resumes untouched Biquote markets after cooldown, caps each batch and stops after a repeat 429.');

  const catalogTimeout=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const catalogBase=new Date(1800000000*1000+100000);
  await catalogTimeout.clock.install({time:new Date(+catalogBase-1000)});await catalogTimeout.clock.pauseAt(catalogBase);
  await catalogTimeout.goto(url+'/?completed-first-limit-recovery');
  await catalogTimeout.locator('body[data-ready=yes]').waitFor();
  await catalogTimeout.clock.runFor(2500);
  assert.equal(await catalogTimeout.evaluate(()=>window.requests.includes('TEST0/USD')),false);
  await catalogTimeout.clock.fastForward(907000);await catalogTimeout.clock.runFor(5500);
  assert.equal(await catalogTimeout.evaluate(()=>window.resumedChecks),1);
  assert.equal(await catalogTimeout.evaluate(()=>window.requests.filter(name=>name==='TEST0/USD').length),1);
  await catalogTimeout.clock.fastForward(875000);await catalogTimeout.clock.runFor(1600);
  assert.equal(await catalogTimeout.evaluate(()=>window.resumedChecks),1,'no status retry before the next normal interval');
  await catalogTimeout.clock.fastForward(35000);await catalogTimeout.clock.runFor(1600);
  assert.equal(await catalogTimeout.evaluate(()=>window.resumedChecks),2,'a new timeout after the catalog hold still receives a paced status retry');
  assert.equal(await catalogTimeout.evaluate(()=>window.requests.filter(name=>name==='TEST0/USD').length),1);
  assert.equal(await catalogTimeout.evaluate(()=>window.requests.filter(name=>name==='XAU/USD').length),1);
  await catalogTimeout.getByRole('button',{name:'İşlem masası',exact:true}).click();
  assert.equal(await catalogTimeout.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'1 seans kapalı');
  await catalogTimeout.close();

  const finish=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const finishBase=new Date(1800000000*1000+114000);
  await finish.clock.install({time:new Date(+finishBase-1000)});await finish.clock.pauseAt(finishBase);
  await finish.goto(url+'/?finish-candle-limit');
  await finish.locator('body[data-ready=yes]').waitFor();
  await finish.clock.runFor(12000);
  await finish.getByRole('button',{name:'İşlem masası',exact:true}).click();
  assert.equal(await finish.locator('.trade-coverage-quick [data-metric=checked]').textContent(),'Kapsam: 5/5 kontrol edildi');
  assert.equal(await finish.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),'3 güncel değerlendirme');
  const finishReads=await finish.evaluate(()=>window.requests);
  assert.deepEqual(finishReads.slice(5),['B-ONE','B-TWO','K-PEER']);
  await finish.getByText('Tarama kaydı',{exact:true}).click();
  const receiptFile=finish.waitForEvent('download');
  await finish.getByRole('button',{name:'Tarama kaydını indir (JSON)',exact:true}).click();
  const finishAudit=JSON.parse(await readFile(await (await receiptFile).path(),'utf8'));
  assert.deepEqual(finishAudit.activeProviderCooldown,{source:'biquote',notBefore:new Date(1800000000*1000+2000000).toISOString()},
    'a late optional refresh rate limit must leave its effective provider-wide wait in the audit');
  assert.equal(finishAudit.coverageDetail.expiredAssessments,2);
  assert.equal(finishAudit.coverageDetail.deferred,0);
  assert.equal(finishAudit.items.find(x=>x.symbol==='B-THREE').finishRefreshIssue,'limit-deferred');
  assert.equal(finishAudit.items.find(x=>x.symbol==='B-THREE').closedWindow.consecutiveCount,24);
  await finish.clock.fastForward(1200000);await finish.clock.runFor(2000);
  assert.equal(await finish.evaluate(()=>window.requests.filter(s=>s==='B-THREE').length),1,
    'optional refresh deferral must not bypass the provider cooldown');
  await finish.close();
  console.log('390 px: late provider limit retains checked but expired windows without inflating coverage or retrying early.');

  const shared=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  shared.setDefaultTimeout(5000);
  const sharedBase=new Date(1800000000*1000+100000);
  await shared.clock.install({time:new Date(+sharedBase-1000)});await shared.clock.pauseAt(sharedBase);
  await shared.goto(url+'/?shared-candle-limit');
  await shared.locator('body[data-ready=yes]').waitFor();
  await shared.clock.runFor(2800);
  assert.deepEqual(await shared.evaluate(()=>window.requests),['XAU/USD','EUR/USD','BTC/USD']);
  await shared.clock.fastForward(214000);await shared.clock.runFor(1500);
  assert.deepEqual(await shared.evaluate(()=>window.requests),['XAU/USD','EUR/USD','BTC/USD','XAU/USD']);
  await shared.clock.fastForward(65000);await shared.clock.runFor(1500);
  assert.deepEqual(await shared.evaluate(()=>window.requests),['XAU/USD','EUR/USD','BTC/USD','XAU/USD','BTC/USD'],
    'distinct Biquote lane must wait after a 429, while Kraken still scans');
  await shared.clock.fastForward(810000);await shared.clock.runFor(1300);
  assert.equal(await shared.evaluate(()=>window.requests.filter(x=>x==='EUR/USD').length),1,'no candle request during provider cooling period');
  await shared.clock.fastForward(50000);await shared.clock.runFor(1300);
  assert.equal(await shared.evaluate(()=>window.requests.filter(x=>x==='EUR/USD').length),2,'retained healthy lane resumes after cooldown');
  assert.equal(await shared.evaluate(()=>window.requests.filter(x=>x==='XAU/USD').length),2,'rate-limited lane is not resurrected by the cooldown');
  await shared.close();
  console.log('390 px: Biquote 429 is respected across separate automatic candle batches; Kraken still updates.');

  const longWait=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const longBase=new Date(1800000000*1000+100000);
  await longWait.clock.install({time:new Date(+longBase-1000)});await longWait.clock.pauseAt(longBase);
  await longWait.goto(url+'/?shared-candle-limit-long-cooldown');
  await longWait.locator('body[data-ready=yes]').waitFor();
  await longWait.clock.runFor(2800);
  await longWait.clock.fastForward(214000);await longWait.clock.runFor(1500);
  await longWait.clock.fastForward(65000);await longWait.clock.runFor(1500);
  assert.equal(await longWait.evaluate(()=>window.requests.filter(x=>x==='XAU/USD').length),2);
  assert.equal(await longWait.evaluate(()=>window.requests.filter(x=>x==='BTC/USD').length),2);
  await longWait.clock.fastForward(850000);await longWait.clock.runFor(1200);
  assert.equal(await longWait.evaluate(()=>window.requests.filter(x=>x==='EUR/USD').length),1,
    'a longer provider deadline must override the default 15-minute minimum');
  await longWait.clock.fastForward(590000);await longWait.clock.runFor(1500);
  assert.equal(await longWait.evaluate(()=>window.requests.filter(x=>x==='EUR/USD').length),2,
    'the independent Biquote lane resumes after the advertised deadline');
  await longWait.close();
  console.log('390 px: Biquote Retry-After extends the default deadline without interrupting Kraken.');

  const manual=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  manual.setDefaultTimeout(5000);
  const manualBase=new Date(1800000000*1000+100000);
  await manual.clock.install({time:new Date(+manualBase-1000)});await manual.clock.pauseAt(manualBase);
  await manual.goto(url+'/?shared-candle-limit-manual-profile');
  await manual.locator('body[data-ready=yes]').waitFor();
  await manual.clock.runFor(2800);
  await manual.clock.fastForward(214000);await manual.clock.runFor(1500);
  assert.equal(await manual.evaluate(()=>window.requests.filter(x=>x==='XAU/USD').length),2);
  await manual.getByRole('button',{name:'İşlem masası',exact:true}).click();
  await manual.locator('.trade-profile-picker summary').click();
  await manual.getByRole('button',{name:/Gün içi · Day Trade/}).click();
  await manual.clock.runFor(2000);
  assert.deepEqual(await manual.evaluate(()=>window.manualIntervalReads.filter(([,n])=>n==='60')),[['BTC/USD','60']],
    'changing the timeframe must not bypass the Biquote cooldown');
  assert.equal(await manual.locator('.trade-coverage-quick [data-metric=deferred]').textContent(),'2 tarama ertelendi');
  await manual.getByText(/Biquote bekleme süresini doldurana kadar/).waitFor();
  await manual.clock.fastForward(910000);await manual.clock.runFor(1500);
  assert.deepEqual(await manual.evaluate(()=>window.manualIntervalReads.filter(([,n])=>n==='60')),[['BTC/USD','60'],['EUR/USD','60']],
     'the previously rejected lane remains deferred, while the requested new EUR timeframe is scanned once after cooldown');
  assert.equal(await manual.locator('.trade-coverage-quick [data-metric=checked]').textContent(),'Kapsam: 2/3 kontrol edildi');
  await manual.close();
  console.log('390 px: manually changing the timeframe does not bypass Biquote cooldown, and the eligible lane resumes later.');

  const observed=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const observedBase=new Date(1800000000*1000+100000);
  await observed.clock.install({time:new Date(+observedBase-1000)});await observed.clock.pauseAt(observedBase);
  await observed.goto(url+'/?seans-stale-open-note');
  await observed.locator('body[data-ready=yes]').waitFor();
  await observed.clock.runFor(2800);
  await observed.getByRole('button',{name:'İşlem masası',exact:true}).click();
  await observed.locator('button[data-result-filter=data]').click();
  await observed.locator('[data-kind=stale]').getByText(/Sağlayıcı piyasayı şu saatte açık bildirdi.*kapanmış mumlar yine de güncel değildi/).waitFor();
  assert.equal(await observed.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),'0 değerlendirildi');
  assert.deepEqual(await observed.evaluate(()=>window.requests),['XAU/USD']);
  await observed.clock.fastForward(903000);await observed.clock.runFor(1600);
  assert.equal(await observed.evaluate(()=>window.sessionReads),3);
  assert.equal(await observed.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'0 seans kapalı',
    'the automatic probe must not report closure after an older quote');
  assert.equal(await observed.locator('.trade-coverage-quick [data-metric=issues]').textContent(),'1 veri sorunu');
  await observed.clock.fastForward(903000);await observed.clock.runFor(1600);
  assert.equal(await observed.evaluate(()=>window.sessionReads),4);
  assert.equal(await observed.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'1 seans kapalı',
    'a later valid closure can use the last open quote');
  assert.deepEqual(await observed.evaluate(()=>window.requests),['XAU/USD'],'no extra OHLC for either status');
  await observed.close();
  console.log('390 px: older conflicting quotes do not hide stale candles; a validated closure still takes effect.');
  for(const mode of ['seans-overdue-gap','seans-overdue-gap-network','seans-overdue-gap-server']){
  const gapPage=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const gapBase=new Date(1800000000*1000+100000);
  await gapPage.clock.install({time:new Date(+gapBase-1000)});
  await gapPage.clock.pauseAt(gapBase);
  await gapPage.goto(url+'/?'+mode);
  await gapPage.locator('body[data-ready=yes]').waitFor();
  await gapPage.clock.runFor(2800);
  await gapPage.locator('.trade-auto-strip[data-state=ready]').waitFor();
  assert.deepEqual(await gapPage.evaluate(()=>window.requests),['XAU/USD']);
  await gapPage.clock.fastForward(224000);
  await gapPage.clock.runFor(1200);
  assert.deepEqual(await gapPage.evaluate(()=>window.requests),['XAU/USD','XAU/USD'],'exactly one OHLC retry, including on a transient failure');
  await gapPage.clock.fastForward(910000);
  await gapPage.clock.runFor(1500);
  await gapPage.getByRole('button',{name:'İşlem masası',exact:true}).click();
  assert.equal(await gapPage.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'1 seans kapalı');
  assert.equal(await gapPage.evaluate(()=>window.sessionReads),3,'one lightweight status probe after exhausted gap retry');
  assert.deepEqual(await gapPage.evaluate(()=>window.requests),['XAU/USD','XAU/USD'],'no extra OHLC on confirmed closure');
  await gapPage.close();
  console.log('390 px: '+mode+' gets a bounded status-only probe; verified closure does not fetch more candles.');
  }
  for(const [mode,diagnosis] of [['seans-reopen-old','Son kapanmış mum eski'],
    ['seans-reopen-old-empty','Kaynak kullanılabilir kapanmış mum göndermedi'],['seans-reopen-old-timeout','Veri kaynağı kapanmış mumları zamanında göndermedi'],
    ['seans-reopen-old-server','geçici bir sunucu hatası']]){
  const old=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  old.setDefaultTimeout(5000);
  const oldBase=new Date(1800000000*1000+100000);
  await old.clock.install({time:new Date(+oldBase-1000)});
  await old.clock.pauseAt(oldBase);
  await old.goto(url+'/?'+mode);
  await old.locator('body[data-ready=yes]').waitFor();
  await old.clock.runFor(2800);
  await old.clock.fastForward(903000);
  await old.clock.runFor(250);
  assert.deepEqual(await old.evaluate(()=>window.requests),[],'reopen waits for a closed candle');
  await old.clock.fastForward(244000);
  await old.clock.runFor(1600);
  assert.deepEqual(await old.evaluate(()=>window.requests),['XAU/USD'],'one candle request after reopening');
  await old.getByRole('button',{name:'İşlem masası',exact:true}).click();
  await old.locator('button[data-result-filter=data]').click();
  await old.locator('article[data-kind]').getByText(diagnosis,{exact:false}).waitFor();
  const reads=await old.evaluate(()=>window.sessionReads);
  await old.clock.fastForward(340000);
  await old.clock.runFor(1600);
  assert.deepEqual(await old.evaluate(()=>window.requests),['XAU/USD'],'do not keep downloading the same stale history every close');
  assert.equal(await old.evaluate(()=>window.sessionReads),reads,'respect the status cooldown too');
  await old.clock.fastForward(570000);
  await old.clock.runFor(1600);
  assert.equal(await old.evaluate(()=>window.sessionReads),reads+1,'a lightweight probe eventually returns');
  assert.deepEqual(await old.evaluate(()=>window.requests),['XAU/USD'],'do not fetch new history before the next close');
  await old.evaluate(()=>window.streamRestored=true);
  await old.clock.fastForward(270000);
  await old.clock.runFor(1600);
  assert.deepEqual(await old.evaluate(()=>window.requests),['XAU/USD','XAU/USD'],'healthy provider data can be scanned again');
  assert.equal(await old.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),'1 değerlendirildi');
  await old.close();
  console.log('390 px: '+mode+' waits for status cooldown, then reassesses once real closed candles return.');
  }
  const regressive=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const regressiveBase=new Date(1800000000*1000+100000);
  await regressive.clock.install({time:new Date(+regressiveBase-1000)});await regressive.clock.pauseAt(regressiveBase);
  await regressive.goto(url+'/?seans-reopen-old-older-closure');
  await regressive.locator('body[data-ready=yes]').waitFor();
  await regressive.clock.runFor(2800);
  await regressive.clock.fastForward(903000);await regressive.clock.runFor(250);
  assert.deepEqual(await regressive.evaluate(()=>window.requests),[]);
  await regressive.getByRole('button',{name:'İşlem masası',exact:true}).click();
  const sessionReadiness=regressive.locator('.trade-coverage-quick');
  assert.equal(await sessionReadiness.locator('[data-metric=awaiting-close]').textContent(),'1 seans açıldı, mum kapanışı bekliyor');
  await regressive.clock.runFor(125000);
  assert.equal(await sessionReadiness.locator('[data-metric=expired-sessions]').textContent(),'1 seans yeniden doğrulanacak');
  assert.equal(await sessionReadiness.locator('[data-metric=awaiting-close]').count(),0);
  assert.deepEqual(await regressive.evaluate(()=>window.requests),[],'expiry itself does not start a candle request');
  await regressive.clock.fastForward(119000);await regressive.clock.runFor(1600);
  const reopeningCoverage=regressive.locator('.trade-coverage-quick');
  assert.equal(await reopeningCoverage.locator('[data-metric=closed]').textContent(),'0 seans kapalı',
    'a preflight close with a quote older than the confirmed reopening must not close the symbol');
  assert.deepEqual(await regressive.evaluate(()=>window.requests),['XAU/USD']);
  await regressive.clock.fastForward(913000);await regressive.clock.runFor(1600);
  assert.equal(await reopeningCoverage.locator('[data-metric=closed]').textContent(),'0 seans kapalı',
    'the next status-only probe must remember the last verified opening too');
  assert.deepEqual(await regressive.evaluate(()=>window.requests),['XAU/USD']);
  await regressive.evaluate(()=>window.acceptReopenClosure=true);
  await regressive.clock.fastForward(905000);await regressive.clock.runFor(1600);
  assert.equal(await reopeningCoverage.locator('[data-metric=closed]').textContent(),'1 seans kapalı',
    'a later closure with the same last quote is legitimate');
  await regressive.close();
  for(const [mode,diagnosis] of [['denied','isteğine izin vermedi'],
    ['mismatch','zaman dilimiyle uyuşmadı'],['conflict','çelişen fiyatlar gönderdi']]){
    const blocked=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
    blocked.setDefaultTimeout(5000);
    const baseline=new Date(1800000000*1000+100000);
    await blocked.clock.install({time:new Date(+baseline-1000)});await blocked.clock.pauseAt(baseline);
    await blocked.goto(url+'/?seans-reopen-old-'+mode);
    await blocked.locator('body[data-ready=yes]').waitFor();
    await blocked.clock.runFor(2800);
    await blocked.clock.fastForward(903000);await blocked.clock.runFor(250);
    await blocked.clock.fastForward(244000);await blocked.clock.runFor(1600);
    assert.deepEqual(await blocked.evaluate(()=>window.requests),['XAU/USD']);
    await blocked.getByRole('button',{name:'İşlem masası',exact:true}).click();
    await blocked.locator('button[data-result-filter=data]').click();
    await blocked.locator('article[data-kind]').getByText(diagnosis,{exact:false}).waitFor();
    const reads=await blocked.evaluate(()=>window.sessionReads);
    await blocked.clock.fastForward(340000);await blocked.clock.runFor(1600);
    assert.deepEqual(await blocked.evaluate(()=>window.requests),['XAU/USD'],'hard failure must not retry on the next close');
    await blocked.clock.fastForward(600000);await blocked.clock.runFor(1600);
    assert.deepEqual(await blocked.evaluate(()=>window.requests),['XAU/USD']);
    assert.equal(await blocked.evaluate(()=>window.sessionReads),reads,'hard failure must not start background status polling');
    assert.equal(await blocked.locator('.trade-coverage-quick [data-metric=assessed]').textContent(),'0 değerlendirildi');
    await blocked.close();
  }
  console.log('390 px: provider denial and misidentified or conflicting candles stop automatic retries without hiding the cause.');
  const history=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const historyBase=new Date(1800000000*1000+100000);
  await history.clock.install({time:new Date(+historyBase-1000)});await history.clock.pauseAt(historyBase);
  await history.goto(url+'/?seans-stale-reopen-outage');
  await history.locator('body[data-ready=yes]').waitFor();
  await history.clock.runFor(2800);
  await history.getByRole('button',{name:'İşlem masası',exact:true}).click();
  await history.evaluate(()=>{
    const original=URL.createObjectURL.bind(URL);
    URL.createObjectURL=blob=>{window.lastScanExport=blob.text().then(JSON.parse);return original(blob);};
  });
  await history.getByText('Tarama kaydı',{exact:true}).click();
  async function exportHistory(){
    await history.getByRole('button',{name:'Tarama kaydını indir (JSON)',exact:true}).click();
    return history.evaluate(()=>window.lastScanExport);
  }
  const staleReceipt=await exportHistory();
  assert.equal(staleReceipt.items[0].closedWindow.consecutiveCount,11);
  await history.clock.fastForward(903000);await history.clock.runFor(1500);
  const openReceipt=await exportHistory();
  assert.equal(openReceipt.items[0].state,'reopened-awaiting');
  const prior=openReceipt.items[0].previousCandleObservation;
  assert.equal(prior.closedWindow.consecutiveCount,11);
  await history.clock.fastForward(244000);await history.clock.runFor(1800);
  const failedReceipt=await exportHistory();
  assert.equal(failedReceipt.items[0].state,'unavailable');
  assert.equal(failedReceipt.items[0].issue,'server');
  assert.equal(failedReceipt.items[0].lastCandleClose,null);
  assert.equal(failedReceipt.items[0].closedWindow,undefined);
  assert.deepEqual(failedReceipt.items[0].previousCandleObservation,prior,
    'a failed first read after reopening must retain the earlier candle evidence');
  assert.equal(failedReceipt.coverage.assessed,0);
  await history.clock.fastForward(903000);await history.clock.runFor(1800);
  const secondOpen=await exportHistory();
  assert.equal(secondOpen.items[0].state,'reopened-awaiting');
  assert.deepEqual(secondOpen.items[0].previousCandleObservation,prior);
  assert.deepEqual(await history.evaluate(()=>window.requests),['XAU/USD','XAU/USD']);
  await history.clock.fastForward(330000);await history.clock.runFor(1800);
  const freshReceipt=await exportHistory();
  assert.equal(freshReceipt.coverage.assessed,1);
  assert.equal(freshReceipt.items[0].closedWindow.consecutiveCount,24);
  assert.equal(freshReceipt.items[0].previousCandleObservation,undefined);
  await history.close();
  console.log('390 px: a failed post-reopening candle request keeps dated historical continuity evidence without claiming a fresh read.');
  const denied=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const deniedAt=new Date(1800000000*1000+100000);
  await denied.clock.install({time:new Date(+deniedAt-1000)});
  await denied.clock.pauseAt(deniedAt);
  await denied.goto(url+'/?denied-no-session');
  await denied.locator('body[data-ready=yes]').waitFor();
  await denied.clock.runFor(2800);
  const deniedStrip=denied.locator('.trade-auto-strip[data-state=ready]');
  await deniedStrip.waitFor();
  assert.deepEqual(await denied.evaluate(()=>window.requests),['XAU/USD']);
  assert.match(await deniedStrip.textContent(),/Güncel veri doğrulanamadı/);
  await denied.clock.fastForward(1200000);
  await denied.clock.runFor(250);
  assert.deepEqual(await denied.evaluate(()=>window.requests),['XAU/USD'],'do not retry a forbidden source');
  await denied.close();
  console.log('390 px: access-denied data without session evidence is not labeled as no open market.');
  for(const mode of ['seans','seans-limit','seans-limit-always','seans-stale','seans-stale-closed']){
  const session=await browser.newPage({viewport:{width:390,height:760},isMobile:true,hasTouch:true});
  const baseline=new Date(1800000000*1000+100000);
  await session.clock.install({time:new Date(+baseline-1000)});
  await session.clock.pauseAt(baseline);
  await session.goto(url+'/?'+mode);
  await session.locator('body[data-ready=yes]').waitFor();
  await session.clock.runFor(2800);
  await session.locator('.trade-auto-strip[data-state=ready]').waitFor();
  const wasStale=mode.includes('stale');
  const initialRequests=wasStale?['XAU/USD']:[];
  assert.equal(await session.evaluate(()=>window.sessionReads),wasStale?2:1);
  assert.deepEqual(await session.evaluate(()=>window.requests),initialRequests,'closed market downloads no candles; stale needs one initial read');
  await session.clock.fastForward(903000);
  await session.clock.runFor(250);
  assert.equal(await session.evaluate(()=>window.sessionReads),wasStale?3:2);
  assert.deepEqual(await session.evaluate(()=>window.requests),initialRequests,'status recheck does not download OHLC');
  if(mode==='seans-stale-closed'){
    await session.getByRole('button',{name:'İşlem masası',exact:true}).click();
    assert.equal(await session.locator('.trade-coverage-quick [data-metric=closed]').textContent(),'1 seans kapalı');
    assert.deepEqual(await session.evaluate(()=>window.requests),initialRequests);
    await session.getByText('Tarama kaydı',{exact:true}).click();
    const download=session.waitForEvent('download');
    await session.getByRole('button',{name:'Tarama kaydını indir (JSON)',exact:true}).click();
    const receipt=JSON.parse(await readFile(await (await download).path(),'utf8'));
    assert.equal(receipt.coverage.assessed,0);
    assert.equal(receipt.items[0].state,'closed');
    assert.equal(receipt.items[0].lastCandleClose,null);
    assert.equal(receipt.items[0].closedWindow,undefined);
    assert.deepEqual(receipt.items[0].previousCandleObservation?.closedWindow,
      {closedCount:24,consecutiveCount:11,requiredCount:24,breaks:1,missing:1,interruption:'gap',missingCloseTimes:['2027-01-15T05:05:00.000Z']});
    await session.close();continue;
  }
  await session.getByRole('button',{name:'İşlem masası',exact:true}).click();
  await session.locator('button[data-result-filter=data]').click();
  await session.locator('[data-kind=reopened-awaiting]').getByText(/Piyasa açıldı; yeni mum kapanışı/).waitFor();
  assert.equal(await session.getByRole('button',{name:/Yalnızca okunamayanları yeniden tara/}).count(),0,
    'a confirmed market reopening must not expose a premature OHLC retry');
  assert.deepEqual(await session.evaluate(()=>window.requests),initialRequests);

  const waitingMetric=session.locator('.trade-coverage-quick [data-metric=awaiting-close]');
  assert.equal(await waitingMetric.textContent({timeout:1500}),'1 seans açıldı, mum kapanışı bekliyor');
  assert.equal(await session.locator('.trade-coverage-quick [data-metric=issues]').textContent(),'0 veri sorunu');
  assert.equal(await waitingMetric.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true,'waiting reason must fit at mobile width');
  await session.evaluate(()=>{
    const original=URL.createObjectURL.bind(URL);
    URL.createObjectURL=(blob)=>{window.exportedScan=blob.text().then(JSON.parse);return original(blob);};
  });
  await session.getByText('Tarama kaydı',{exact:true}).click();
  const [download]=await Promise.all([
    session.waitForEvent('download'),
    session.getByRole('button',{name:'Tarama kaydını indir (JSON)',exact:true}).click(),
  ]);
  assert.equal(download.suggestedFilename(),'adam-tarama-kaydi.json');
  const receipt=await session.evaluate(()=>window.exportedScan);
  assert.deepEqual(receipt.coverageDetail,{closed:0,awaitingClose:1,dataIssues:0,deferred:0,notStarted:0});
  assert.equal(receipt.reasons['session-open'],1);
  assert.equal(receipt.coverage.assessed,0);
  assert.equal(receipt.items[0].lastCandleClose,null);
  assert.equal(receipt.items[0].closedWindow,undefined);
  if(wasStale){
    const evidence=receipt.items[0].previousCandleObservation;
    assert.equal(evidence?.lastCandleClose,new Date(1800000000*1000-7200000).toISOString());
    assert.equal(evidence?.closedWindow.consecutiveCount,11);
    assert.equal(evidence?.closedWindow.closedCount,24);
    assert.equal(evidence?.closedWindow.earliestCompleteClose,undefined);
    assert.doesNotMatch(JSON.stringify(evidence),/"candles"|"entry"|"target"|"stop"/);
  }else assert.equal(receipt.items[0].previousCandleObservation,undefined);

  await session.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
  await session.clock.fastForward(244000);
  await session.clock.runFor(800);
  assert.deepEqual(await session.evaluate(()=>window.requests),[...initialRequests,'XAU/USD']);
  assert(!await session.locator('dialog[open]').count());
  console.log('390 px: closed provider session rechecked without OHLC, verified reopen waits, first newly closed candle scanned once.');
  if(mode.includes('limit')){
    assert.match(await session.locator('.trade-auto-strip').textContent(),/sağlayıcı sınırı sonrası yeniden deneme bekleniyor/);
    await session.clock.fastForward(880000);
    await session.clock.runFor(2500);
    assert.equal(await session.evaluate(()=>window.requests.length),1,'provider throttle retains a long cooldown');
    await session.clock.fastForward(30000);
    await session.clock.runFor(2500);
    assert.equal(await session.evaluate(()=>window.requests.length),2,'verified reopening gets one bounded retry');
    if(mode.includes('always')){
      await session.clock.fastForward(1000000);
      await session.clock.runFor(2500);
      assert.equal(await session.evaluate(()=>window.requests.length),2,'persisting provider limit must not cause periodic retries');
      assert.match(await session.locator('.trade-auto-strip').textContent(),/bazı piyasalar hâlâ kontrol edilmedi/);
    }
    console.log(mode+': cooldown and bounded retry verified.');
  }
  await session.close();
  }
}finally{await browser.close();await new Promise(r=>server.close(r));}
