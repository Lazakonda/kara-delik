import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {prepareTerminalBoot} from '../src/release.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const fixture='<!doctype html><html><head><script type="module" src="src/observatory.js?v=100"></script></head><body><main>Grafik hazır</main></body></html>';
// Exercise the production reading dependency through its real parent, not a
// standalone import. Serve only public modules and synthetic closed candles.
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
function specifier(name){
 const spec=source.match(/from ['"](\.\/[^'"]+\.js\?v=\d+)['"]/g).map(x=>x.slice(6,-1)).find(x=>x.startsWith('./'+name+'.js?'));
 assert(spec,name);
 return JSON.stringify(spec);
}
const readerFixture=`
import {studyAnswer} from ${specifier('adam-scenario-view')};
import {createScenarioScan} from ${specifier('adam-scenario-study')};
import {finishTerminalBoot} from ${specifier('release')};
const start=1800000000;
const rows=Array.from({length:60},(_,i)=>[start+300*i,100,105,95,100]);
rows[59]=[start+300*59,100,108,99,107];
const scan=createScenarioScan(rows,{cadence:300,now:start+60*300}).advance(720).result;
window.getReading=lang=>studyAnswer(scan,{kind:'read',levels:null},{
  t:lang==='tr'?(_,tr)=>tr:en=>en,symbol:'FIX',source:'fixture',interval:5,
  focus:'read',lens:'break',price:String,time:String
});
window.mounts=(window.mounts||0)+1;
finishTerminalBoot();`;
let requests=[],mountRequests=0,releaseHeld;
let respondSlow=()=>{},onceRoot=0,onceDependency=0;
let rootRequests=0;
const server=createServer((request,response)=>{
 const url=new URL(request.url,'http://localhost');
 if(url.pathname==='/'){
  const mode=url.searchParams.get('mode');
  const warm=mode?.startsWith('nested-')?{bundle:{chartAliases:[],chartHints:['critical.js?v=234','recovered.js?v=27']}}:
    url.searchParams.has('early')?{bundle:{chartAliases:[],chartHints:[]}}:null;
  response.setHeader('Set-Cookie','fixture-mode='+mode+'; SameSite=Lax; Path=/');
  return response.setHeader('Content-Type','text/html; charset=utf-8').end(prepareTerminalBoot(fixture,{turkish:!url.searchParams.has('en'),warm,timeout:1450,slowAfter:220}));
 }
 if(url.pathname.endsWith('.css'))return response.setHeader('Content-Type','text/css').end('');
 const mode=request.headers.cookie?.match(/fixture-mode=([a-z-]+)/)?.[1];
 if(mode?.startsWith('copy-')&&/^\/src\/[a-z0-9-]+\.js$/.test(url.pathname)){
  response.setHeader('Cache-Control','no-store');
  response.setHeader('Content-Type','text/javascript');
  if(url.pathname==='/src/observatory.js'){mountRequests++;return response.end(readerFixture);}
  const body=readFileSync(new URL('..'+url.pathname,import.meta.url));
  if(url.pathname==='/src/adam-reading-copy.js'){
   requests.push(url.search);
   if(mode==='copy-late'){releaseHeld=()=>response.end(body);return;}
   if(mode==='copy-throttle')return response.writeHead(429).end();
   if(mode==='copy-missing')return response.writeHead(404).end();
   if(mode==='copy-error')return response.end('throw new TypeError("fixture-secret");');
   if(mode==='copy-fail'||mode==='copy-once'&&requests.length===1||mode==='copy-twice'&&requests.length<3)
    return response.writeHead(503).end();
  }
  return response.end(body);
 }
 if(url.pathname==='/src/recovered.js')return response.setHeader('Content-Type','text/javascript').end();
 if(mode?.startsWith('nested-')&&url.pathname==='/src/critical.js'){
  const status={'nested-limit':429,'nested-denied':403,'nested-missing':404,'nested-server':503,
    'nested-retry':503,'nested-ok':200}[mode];
  return response.writeHead(status,{'Cache-Control':'no-store','Content-Type':'text/javascript'}).end();
 }
 if(url.pathname.endsWith('dependency.js')){
  if(mode==='dependency-once'){
   if(++onceDependency===1)return response.writeHead(503,{'Cache-Control':'no-store'}).end();
   return response.setHeader('Content-Type','text/javascript').end('document.documentElement.removeAttribute("data-adam-starting");document.getElementById("adam-entry-wait").remove();');
  }
  if(mode==='dependency-runtime')return response.setHeader('Content-Type','text/javascript').end('throw new Error("test-private-value");');
  return response.writeHead(503).end();
 }
 if(url.pathname==='/src/observatory.js'){
  response.setHeader('Cache-Control','no-store');
  if(mode?.startsWith('nested-')){
   rootRequests++;
   if(mode==='nested-retry'&&rootRequests===1)return response.writeHead(503).end();
   // Give the hint a head start. Its result alone does not identify a failed import.
   return setTimeout(()=>response.setHeader('Content-Type','text/javascript').end(
    'import "./critical.js?v=234"; window.mounted=(window.mounted||0)+1; document.documentElement.removeAttribute("data-adam-starting"); document.getElementById("adam-entry-wait").remove();'),65);
  }
  if(mode?.startsWith('root-')){
   rootRequests++;
   const status={'root-limit':429,'root-denied':403,'root-missing':404,
    'root-then-limit':rootRequests===1?503:429,'root-timeout':408}[mode]??503;
   if(rootRequests>1&&['root-timeout','root-transient','root-noise','root-unknown'].includes(mode))
    return response.setHeader('Content-Type','text/javascript').end('document.documentElement.removeAttribute("data-adam-starting");document.getElementById("adam-entry-wait").remove();');
   if(status===429)response.setHeader('Retry-After','60');
   return response.writeHead(status).end();
  }
  if(mode==='files')return response.writeHead(503).end();
  response.setHeader('Content-Type','text/javascript');
  if(mode==='runtime')return response.end('throw new Error("test-private-value");');
  if(mode==='dependency-once')onceRoot++;
  if(mode.startsWith('dependency'))return response.end('import "./dependency.js";');
  if(mode==='slow'){
   respondSlow=()=>response.end('document.documentElement.removeAttribute("data-adam-starting");document.getElementById("adam-entry-wait").remove();');
   return;
  }
 }
 response.writeHead(404).end();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const url='http://127.0.0.1:'+server.address().port;
try{
 for(const width of [320,390,1440]){
  const context=await browser.newContext({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500});
  const page=await context.newPage();
  page.setDefaultTimeout(5000);
  // A runtime error cannot be repaired by retrying the module graph.
  // Connectivity changes should not turn it into a network diagnosis.
  for(const en of [false,true])for(const mode of ['runtime','dependency-runtime']){
   const scripts=[];
   const observe=req=>{if(req.resourceType()==='script')scripts.push(new URL(req.url()).pathname);};
   page.on('request',observe);
   await page.goto(url+'/?mode='+mode+(en?'&en':''),{waitUntil:'commit'});
   const status=page.locator('#adam-entry-status');
   await page.waitForSelector('#adam-entry-status[data-phase=startup]');
   const initial=await status.innerText();
   const retry=page.getByRole('button',{name:en?'Return to sign-in':'Giriş ekranına dön'});
   const check=async()=>{
    assert.equal(await status.getAttribute('data-phase'),'startup');
    const text=await status.innerText();
    assert(text.includes(en?'BOOT-02':'AÇ-02'));
    assert.doesNotMatch(text,/test-private-value|dependency\.js|observatory\.js|BOOT-04|AÇ-04|yeniden kontrol|checked again/i);
    assert(await retry.isVisible());
    assert(await retry.evaluate(el=>el===document.activeElement));
    assert.equal(await page.getByText('Grafik hazır').isVisible(),false);
    return text;
   };
   await check();
   await context.setOffline(true);
   await page.waitForFunction(old=>!navigator.onLine&&document.querySelector('#adam-entry-status').innerText!==old,initial);
   assert.match(await check(),en?/reconnect/i:/bağlantı geri gelince/i);
   await context.setOffline(false);
   await page.waitForFunction(old=>navigator.onLine&&document.querySelector('#adam-entry-status').innerText===old,initial);
   assert.match(await check(),en?/try again from sign-in/i:/giriş ekranına dönüp tekrar dene/i);
   page.off('request',observe);
   assert.deepEqual(scripts,mode==='runtime'?['/src/observatory.js']:['/src/observatory.js','/src/dependency.js']);
  }
  console.log(width+'px: TR/EN startup failures stay distinct offline and online, without replay or disclosure.');

  // The current entry URL must be the one that failed. A different version,
  // stale sample or missing Resource Timing cannot turn a 503 into a 429.
  await page.addInitScript(()=>{
   const mode=new URL(location.href).searchParams.get('mode');
   if(!['root-noise','root-unknown','nested-server','root-server'].includes(mode))return;
   const read=performance.getEntriesByType.bind(performance);
   performance.getEntriesByType=type=>{
    if(type!=='resource')return read(type);
    if(mode==='root-unknown')return [];
    const name=document.querySelector('script[src*="observatory.js"]').src;
    const sample={initiatorType:'script',responseStatus:429,name,startTime:performance.now()};
    if(mode==='nested-server'||mode==='root-server'){
     const unrelated={...sample,name:new URL('/src/hint.js?private=fixture-private',location.href).href};
     const recovered={...sample,initiatorType:'other',name:new URL('/src/recovered.js?v=27',location.href).href};
     const critical={...sample,initiatorType:'other',name:new URL('/src/critical.js?v=234',location.href).href};
     return [...read(type),{...unrelated,initiatorType:'link'},{...unrelated,startTime:-1},
      {...critical,startTime:-1},{...critical,name:critical.name+'0'},recovered,
      {...recovered,initiatorType:'script',responseStatus:200},
      {...unrelated,startTime:NaN},{...unrelated,name:new URL('/src/adam-reading-copy.js',location.href).href}];
    }
    return [{...sample,startTime:-9000},{...sample,name:name+'&wrong=fixture-private'},
     {...sample,responseStatus:'429'},{...sample,responseStatus:429.5}];
   };
  });
  for(const en of [false,true]){
   for(const [mode,code,count] of [['nested-limit',429,1],['nested-denied',403,1],['nested-missing',404,1],
     ['nested-server',503,1],['nested-retry',503,2],['root-server',503,3],['nested-ok',200,1]]){
    rootRequests=0;
    await page.goto(url+'/?mode='+mode+'&private=fixture-private'+(en?'&en':''),{waitUntil:'commit'});
    if(code===200){
     await page.getByText('Grafik hazır').waitFor();
     assert.equal(await page.evaluate(()=>window.mounted),1);
    }else{
     const status=page.locator('#adam-entry-status[data-phase=files]');
     await status.waitFor();
     const text=await status.textContent();
     const filename=mode==='root-server'?'observatory.js':'critical.js';
     assert(text.includes(en?'BOOT-01':'AÇ-01')&&text.includes(filename+' · HTTP '+code),mode+': '+text);
     assert.doesNotMatch(text,/fixture-private|hint.js|bootRetry|http:|[?]v=|Check your connection|Bağlantını kontrol/i);
     if(code===429)assert.match(text,en?/too many requests/i:/çok fazla istek/i);
     else if(code>=500)assert.match(text,en?/try again later/i:/biraz sonra tekrar dene/i);
     else assert.match(text,en?/did not provide/i:/göndermedi/i);
     assert.equal(await page.getByText('Grafik hazır').isVisible(),false);
     assert(await page.locator('#adam-entry-retry').evaluate(el=>!el.hidden&&el===document.activeElement));
     if(mode==='nested-limit'){
      await context.setOffline(true);await page.waitForSelector('#adam-entry-status[data-phase=offline-failed]');
      await context.setOffline(false);await status.waitFor();
      assert.equal(await status.textContent(),text);
     }
    }
    assert.equal(rootRequests,count,mode);
   }
   for(const [mode,expected,code] of [['root-limit',1,429],['root-denied',1,403],['root-missing',1,404],['root-then-limit',2,429]]){
    rootRequests=0;
    await page.goto(url+'/?mode='+mode+'&private=fixture-private'+(en?'&en':''),{waitUntil:'commit'});
    const status=page.locator('#adam-entry-status[data-phase=files]');
    await status.waitFor();
    assert.equal(rootRequests,expected,mode);
    const text=await status.textContent();
    assert(text.includes(en?'BOOT-01':'AÇ-01')&&text.includes('observatory.js · HTTP '+code));
    assert.doesNotMatch(text,/fixture-private|bootRetry|http:|[?]v=/);
    if(code===429)assert.match(text,en?/too many requests/i:/çok fazla istek/i);
    const back=page.getByRole('button',{name:en?'Return to sign-in':'Giriş ekranına dön'});
    assert(await back.isVisible());assert(await back.evaluate(el=>el===document.activeElement));
    assert.equal(await page.getByText('Grafik hazır').isVisible(),false);
    if(mode==='root-limit'){
     await context.setOffline(true);await page.waitForSelector('#adam-entry-status[data-phase=offline-failed]');
     await context.setOffline(false);await status.waitFor();
     assert.equal(await status.textContent(),text);assert.equal(rootRequests,expected);
    }
   }
  }
  for(const mode of ['root-transient','root-timeout','root-noise','root-unknown']){
   rootRequests=0;await page.goto(url+'/?mode='+mode,{waitUntil:'commit'});
   await page.getByText('Grafik hazır').waitFor();
   assert.equal(rootRequests,2,mode);
  }
  console.log(width+'px: TR/EN 429, 403, 404 and 503 to 429, recovery, focus, offline and current evidence passed.');
  for(const [mode,phase,code] of [['files','files','AÇ-01'],['dependency','files','AÇ-01'],['runtime','startup','AÇ-02'],['dependency-runtime','startup','AÇ-02']]){
   await page.goto(url+'/?mode='+mode,{waitUntil:'commit'});
   await page.waitForSelector('#adam-entry-status[data-phase='+phase+']');
   const status=await page.locator('#adam-entry-status').textContent();
   assert(status.includes(code)&&!status.includes('test-private-value'));
   const retry=page.getByRole('button',{name:'Giriş ekranına dön'});
   assert(await retry.isVisible());
   assert(await retry.evaluate(element=>element===document.activeElement));
   assert.equal(await page.getByText('Grafik hazır').isVisible(),false);
  }
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  // Hold the initial timeout and first retry in just this fixture. An early
  // 503 should let the parent mount without either timer having to fire.
  await page.addInitScript(()=>{
   if(new URL(location.href).searchParams.get('mode')!=='copy-once')return;
   const schedule=window.setTimeout.bind(window);
   window.setTimeout=(fn,ms,...args)=>{
    if(ms===300)return 0;
    if(ms===400){window.resumeReadingRetry=()=>fn(...args);return 0;}
    return schedule(fn,ms,...args);
   };
  });
  // Hold the root until we know whether the optional import starts independently.
  // No elapsed-time assertion: the relative request order is what matters.
  for(const policy of ['cold','warm','save','offline']){
   const contextPage=await context.newPage();
   let resume;
   const held=new Promise(r=>resume=r);
   if(policy==='save'||policy==='offline')await contextPage.addInitScript(mode=>{
    if(mode==='offline')Object.defineProperty(navigator,'onLine',{value:false});
    else Object.defineProperty(navigator,'connection',{value:{saveData:true}});
   },policy);
   requests=[];mountRequests=0;
   await contextPage.route('**/src/observatory.js?*',async route=>{await held;await route.continue();});
   try{
    await Promise.all([
     contextPage.waitForRequest('**/src/observatory.js?*',{timeout:5500}),
     contextPage.goto(url+'/?mode=copy-normal'+(policy==='cold'?'':'&early'),{waitUntil:'commit',timeout:5500})
    ]);
    await contextPage.waitForSelector('#adam-entry-status',{timeout:5000});
    if(policy==='warm')await contextPage.waitForFunction(()=>performance.getEntriesByType('resource')
     .some(r=>r.name.includes('/adam-reading-copy.js?')),null,{timeout:5000});
    assert.equal(requests.length,Number(policy==='warm'));
    assert.equal(mountRequests,0);
    resume();
    await contextPage.waitForFunction(()=>window.mounts===1&&window.getReading('en').text.includes('Prior 20'),null,{timeout:5000});
    assert.equal(requests.length,1);
    assert.equal(mountRequests,1);
   }finally{resume();await contextPage.close();}
  }
  for(const early of [false,true])for(const [mode,count] of [['normal',1],['once',2],['twice',3],['fail',3],['missing',1],['throttle',1],['late',1],['error',1]]){
   requests=[];mountRequests=0;releaseHeld=null;
   await page.goto(url+'/?mode=copy-'+mode+(early?'&early':''),{waitUntil:'commit'});
   if(mode==='once'){
    await page.waitForFunction(()=>typeof window.resumeReadingRetry==='function');
    assert.equal(await page.evaluate(()=>window.mounts),1,'chart must mount before the retry and initial timeout');
    assert.equal(await page.locator('#adam-entry-wait').count(),0);
    assert.match((await page.evaluate(()=>window.getReading('tr'))).text,/yükleniyor/);
    assert.equal(requests.length,1);
    await page.evaluate(()=>window.resumeReadingRetry());
   }
   await page.getByText('Grafik hazır').waitFor();
   if(mode==='late'){
    assert.equal(typeof releaseHeld,'function');
    assert.match((await page.evaluate(()=>window.getReading('tr'))).text,/yükleniyor/);
    releaseHeld();
   }
   if(['fail','missing','throttle','error'].includes(mode)){
    await page.waitForFunction(()=>window.getReading('tr').text.includes('yüklenemedi'));
    for(const lang of ['tr','en']){
     const answer=await page.evaluate(lang=>window.getReading(lang),lang);
     assert.match(answer.text,lang==='tr'?/yüklenemedi/:/unavailable/);
     assert.doesNotMatch(answer.text+answer.details,/fixture-secret|http:|NaN|undefined|TP |SL /);
    }
   }else{
    await page.waitForFunction(()=>window.getReading('tr').text.includes('Önceki 20 mum'));
    assert.match((await page.evaluate(()=>window.getReading('en'))).text,/Prior 20/);
   }
   assert.equal(requests.length,count,mode);
   assert.match(requests[0],/^\?v=\d+$/);
   assert.deepEqual(requests,[requests[0],requests[0]+'&copyRetry=1',requests[0]+'&copyRetry=2'].slice(0,count));
   assert.equal(await page.evaluate(()=>window.mounts),1);
   assert.equal(mountRequests,1);
   assert.equal(await page.locator('#adam-entry-wait').count(),0);
   assert.deepEqual(errors,[]);
  }
  console.log('Reading copy: warm and cold, request order, one/two 503s, permanent outage, 404/429, hanging and runtime error at '+width);
  onceRoot=onceDependency=0;
  await page.goto(url+'/?mode=dependency-once',{waitUntil:'commit'});
  await page.waitForSelector('#adam-entry-status[data-phase=files]');
  assert.match(await page.locator('#adam-entry-status').textContent(),/dependency[.]js · HTTP 503/);
  assert.equal(onceDependency,1,'the module map retains the failed nested import in this document');
  assert.equal(onceRoot,1,'confirmed nested failures must not repeat the root download in the same document');
  const reload=page.getByRole('button',{name:'Giriş ekranına dön'});
  assert(await reload.isVisible());await reload.click();
  await page.getByText('Grafik hazır').waitFor();
  assert.equal(onceRoot,2);assert.equal(onceDependency,2,'a new document retries the dependency');
  console.log('Confirmed nested startup failure offers a fresh-document retry without redundant root downloads at '+width);
  await page.goto(url+'/?mode=slow',{waitUntil:'commit'});
  await page.waitForSelector('#adam-entry-status[data-phase=slow]');
  await page.waitForSelector('#adam-entry-status[data-phase=stalled]');
  assert.match(await page.locator('#adam-entry-status').textContent(),/AÇ-03/);
  respondSlow();await page.getByText('Grafik hazır').waitFor();assert.equal(await page.locator('#adam-entry-status').count(),0);
  await page.goto(url+'/?mode=slow',{waitUntil:'commit'});
  await page.waitForSelector('#adam-entry-status[data-phase=slow]');
  await context.setOffline(true);
  await page.waitForSelector('#adam-entry-status[data-phase=offline],#adam-entry-status[data-phase=offline-failed]');
  assert.match(await page.locator('#adam-entry-status').textContent(),/AÇ-04/);
  await context.setOffline(false);
  respondSlow();await context.close();
 }
 console.log('Entry codes: actual root and nested 503, runtime throw, late recovery, and offline event at 320/390/1440.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
