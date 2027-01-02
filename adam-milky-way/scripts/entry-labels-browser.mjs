import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Check the initial view before an action can scroll a clipped control into view.
async function checkFirstView(page,width,lang){
 const widths=width===320?[320,360]:width===390?[390,480]:[768,844,859,860,1440];
 for(const w of widths)for(const height of [534,535,568,570,600,636,640,720,760]){
  await page.setViewportSize({width:w,height});
  const result=await page.evaluate(()=>{
   const box=id=>document.getElementById('access-'+id).getBoundingClientRect();
   const visible=['password','submit','preview'].every(id=>{
    const r=box(id);
    return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom+5<=innerHeight&&r.height>=44;
   });
   return {visible,eye:box('eye').height,scroll:scrollY};
  });
  const label=lang+' '+w+'x'+height;
  assert.equal(result.scroll,0,label+' initial scroll');
  assert(result.visible,label+' entry controls and focus outlines must fit');
  if(w>=860||height>=535)assert(result.eye>=120,label+' preserve artwork');
 }
 await page.setViewportSize({width,height:760});
}

// Local launcher only. Route every request, including the badge; never
// read a terminal payload, use a real credential, or send data off-page.
export async function checkEntryLabels(browser){
 const assets=new Map();
 for(const file of ['index.html','src/access.css','src/experience-tokens.css','src/access.js','src/access-eye.js','src/motion-preference.js','src/release.js'])
  assets.set(file,await readFile(file));
 await checkParallelEntry(browser,assets);
 await checkLauncherFailure(browser,assets);
 for(const width of [320,390,1440])for(const lang of ['tr','en'])for(const scheme of ['https','http']){
  const origin=scheme+'://entry-local-fixture.invalid';
  const page=await browser.newPage({locale:lang==='tr'?'tr-TR':'en-US',viewport:{width,height:760},
    isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
  const errors=[],attempts=[];
  page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  try{
   await page.route('**/*',route=>{
    const request=route.request(),u=new URL(request.url()),file=u.pathname.slice(1)||'index.html';
    if(u.origin!==origin)return route.fulfill({status:204});
    if(file.endsWith('.enc.json')){
     attempts.push([request.method(),request.postData()]);
     return route.fulfill({status:503,body:'Synthetic outage'});
    }
    if(!assets.has(file))return route.fulfill({status:404});
    return route.fulfill({contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html; charset=utf-8',
      body:assets.get(file)});
   });
   await page.goto(origin+'/');
   const input=page.locator('#access-password'),submit=page.locator('#access-submit'),reveal=page.locator('#access-reveal');
   const status=page.locator('#access-status'),preview=page.locator('#access-preview'),language=page.locator('#access-language');
   const tr=lang==='tr';
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.equal(await preview.getAttribute('href'),tr?'preview.html#turkce':'preview.html');
   if(scheme==='https'){
    await checkFirstView(page,width,lang);
    assert.deepEqual(attempts,[],'layout changes must not fetch the workspace');
   }
   const connection=async online=>{
    await page.context().setOffline(!online);
    await page.waitForFunction(expected=>navigator.onLine===expected,online);
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));
   };
   if(scheme==='http'){
    await connection(false);await connection(true);
    assert.equal(await status.getAttribute('data-state'),'unsupported');
    assert(await input.isDisabled()&&await reveal.isDisabled()&&await submit.isDisabled());
    await input.dispatchEvent('input');
    assert.equal(await status.getAttribute('data-state'),'unsupported');
    assert.match(await status.innerText(),tr?/Bu sayfayı/:/Open this page/);
    assert.doesNotMatch(await page.locator('.access-intro').innerText(),/Enter your password|parolanı gir/i);
    await language.click();
    assert.match(await status.innerText(),tr?/Open this page/:/Bu sayfayı/);
    assert.equal(await preview.getAttribute('href'),tr?'preview.html':'preview.html#turkce');
    assert(await preview.isVisible());assert.equal(attempts.length,0);
   }else{
    assert(await input.isEnabled()&&await reveal.isEnabled()&&await submit.isEnabled());
    await connection(false);
    await input.fill('fixture-only');await input.press('Enter');
    await page.locator('#access-status[data-state=offline]').waitFor();
    const retryCopy=turkish=>turkish?/Tarayıcın tekrar çevrimiçi/:/Your browser is back online/;
    for(let cycle=0;cycle<2;cycle++){
     const focused=await page.evaluate(()=>document.activeElement.id);
     await connection(true);
     assert.equal(await status.getAttribute('data-state'),'reconnected');
     assert.match(await status.innerText(),retryCopy(tr));
     assert.equal(await page.evaluate(()=>document.activeElement.id),focused);
     assert.equal(await input.inputValue(),'fixture-only');
     assert.equal(await input.getAttribute('type'),'password');
     assert(await submit.isEnabled());
     if(!cycle){
      await language.click();assert.match(await status.innerText(),retryCopy(!tr));
      await language.click();assert.match(await status.innerText(),retryCopy(tr));
      await connection(false);
      assert.equal(await status.getAttribute('data-state'),'offline');
     }
    }
    assert.equal(attempts.length,0,'network recovery never submits or refetches');
    await input.clear();
    assert.equal(await status.textContent(),'');
    await input.focus();
    await page.evaluate(()=>{
     const edits=[0,0];
     const observer=new MutationObserver(rows=>rows.forEach(r=>edits[r.type==='childList'?0:1]++));
     for(const n of document.querySelectorAll('[data-tr],#access-language,#access-reveal'))
      observer.observe(n,{childList:true,attributes:true});
     window.stopEntryCount=()=>{observer.disconnect();return edits;};
    });
    const warm=page.waitForResponse(r=>r.url().endsWith('.enc.json'));
    await input.pressSequentially('fixture-only');
    assert.equal((await warm).status(),503);
    assert.deepEqual(await page.evaluate(()=>window.stopEntryCount()),[0,0],'typing rewrote static labels');
    assert.deepEqual(attempts,[['GET',null]]);
    await input.evaluate(n=>n.setSelectionRange(2,6));
    await reveal.click();
    assert.deepEqual(await input.evaluate(n=>[n.type,n.selectionStart,n.selectionEnd,document.activeElement===n]),['text',2,6,true]);
    await input.press('Escape');assert.equal(await input.getAttribute('type'),'password');
    const assertMasked=async()=>{
     assert.equal(await input.getAttribute('type'),'password');
     assert.equal(await input.inputValue(),'fixture-only');
     assert.equal(await reveal.getAttribute('aria-label'),tr?'Parolayı göster':'Show password');
    };
    const activate=locator=>width<500?locator.tap():locator.click();
    await activate(reveal);
    await page.keyboard.press('Tab');
    assert.equal(await input.getAttribute('type'),'text','the reveal control belongs to the form');
    await page.keyboard.press('Tab');
    assert.equal(await input.getAttribute('type'),'text','the submit control belongs to the form');
    await page.keyboard.press('Tab');
    await assertMasked();
    assert.equal(await page.evaluate(()=>document.activeElement.id),'access-preview');
    await input.focus();
    await input.evaluate(n=>n.setSelectionRange(2,6));
    await activate(reveal);
    assert.equal(await input.getAttribute('type'),'text');
    await page.evaluate(()=>window.dispatchEvent(new FocusEvent('blur')));
    await assertMasked();
    assert.deepEqual(await input.evaluate(n=>[n.selectionStart,n.selectionEnd]),[2,6]);
    await activate(reveal);
    assert.equal(await input.getAttribute('type'),'text');
    await activate(reveal);
    await assertMasked();
    await activate(reveal);
    assert.equal(await input.getAttribute('type'),'text');
    await activate(page.locator('#access-title'));
    await assertMasked();
    assert.deepEqual(attempts,[['GET',null]],'focus changes must not retry or submit');
    await input.press('Enter');
    await page.locator('#access-status[data-state=unavailable]').waitFor();
    await connection(false);await connection(true);
    assert.equal(await status.getAttribute('data-state'),'unavailable');
    assert.deepEqual(attempts,[['GET',null],['GET',null]]);
    await language.click();
    assert.match(await status.innerText(),tr?/could not load/:/yüklenemedi/);
    await input.fill('another-fixture');
    assert.equal(await status.getAttribute('data-state'),'');
    assert.equal(await status.textContent(),'');assert.equal(attempts.length,2);
   }
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 console.log('Entry labels: 320/390/1440 TR/EN, manual retry after reconnect, stable typing, localized unsupported state, preview, form exit, window blur, mask and retry passed.');
}

// Hold the parent files. A second-round dependency cannot be discovered
// through their contents, so this verifies overlap without a speed threshold.
const lockedFiles=['index.html','src/access-eye.js','src/access.css','src/access.js','src/release.js'];
async function checkParallelEntry(browser,assets){
 const origin='https://entry-local-fixture.invalid';
 const release=assets.get('src/access.js').toString().match(/'\.\/(release\.js\?v=\d+)'/)[1];
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const page=await browser.newPage({locale:lang==='tr'?'tr-TR':'en-US',viewport:{width,height:760},
   isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  let resume;
  const hold=new Promise(resolve=>{resume=resolve;}),seen=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.route('**/*',async route=>{
    const req=route.request(),url=new URL(req.url()),file=url.pathname.slice(1)||'index.html';
    if(url.origin!==origin)return route.fulfill({status:204});
    seen.push(file);
    if(req.method()!=='GET'||req.postData()!==null||!lockedFiles.includes(file))return route.abort();
    if(file==='src/access.js'||file==='src/access.css')await hold;
    return route.fulfill({headers:{'Cache-Control':'no-store'},body:assets.get(file),
     contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html; charset=utf-8'});
   });
   const parallel=['access.js','access.css',release].map(name=>page.waitForRequest(req=>{
    const url=new URL(req.url());
    return url.origin===origin&&(name===release?url.pathname+url.search:url.pathname)==='/src/'+name;
   }));
   await Promise.all([page.goto(origin+'/',{waitUntil:'commit'}),...parallel]);
   resume();
   await page.waitForLoadState();
   assert.deepEqual(seen.sort(),lockedFiles,'one fetch per public asset with no chart or unused motion files');
   assert(await page.locator('#access-submit').isEnabled());
   assert.equal(await page.locator('html').getAttribute('lang'),lang);
   assert.deepEqual(errors,[]);
  }finally{resume();await page.close();}
 }
 console.log('Sign-in: release requested before CSS and script responses, five local requests, 320/390/1440 TR/EN.');
}

// Fail each static sign-in dependency in isolation. The decorative eye is
// independent. Refresh is always deliberate and must not submit credentials.
async function checkLauncherFailure(browser,assets){
 const origin='https://entry-local-fixture.invalid';
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const page=await browser.newPage({locale:lang==='tr'?'tr-TR':'en-US',viewport:{width,height:760},
    isMobile:width<500,hasTouch:width<500,reducedMotion:'reduce'});
  page.setDefaultTimeout(6000);
  let failed='',loads=0,hits=0;
  const requests=[];
  const unexpected=[],errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  try{
   await page.route('**/*',route=>{
    const request=route.request(),url=new URL(request.url()),file=url.pathname.slice(1)||'index.html';
    if(url.origin!==origin)return route.fulfill({status:204});
    if(request.method()!=='GET'||!assets.has(file)||request.postData()!==null){
     unexpected.push([request.method(),file]);return route.abort();
    }
    if(file==='index.html')loads++;
    requests.push(file);
    if(file===failed){hits++;return route.fulfill({status:503,body:'',contentType:'text/javascript'});}
    return route.fulfill({contentType:file.endsWith('.js')?'text/javascript':file.endsWith('.css')?'text/css':'text/html; charset=utf-8',
      body:assets.get(file)});
   });
   const input=page.locator('#access-password'),button=page.locator('#access-submit'),reveal=page.locator('#access-reveal');
   const status=page.locator('#access-status'),preview=page.locator('#access-preview'),language=page.locator('#access-language');
   const checkFailure=async tr=>{
    assert.equal(await page.locator('html').getAttribute('lang'),tr?'tr':'en');
    assert(await status.isVisible());
    assert.equal(await status.getAttribute('role'),'status');
    assert.match(await status.innerText(),tr?/Giriş ekranı yüklenemedi/:/Sign-in could not load/);
    assert(await input.isDisabled()&&await reveal.isDisabled());
    assert.equal(await button.getAttribute('type'),'button');
    assert(await button.isEnabled()&&await button.isVisible());
    assert.equal(await button.innerText(),tr?'Sayfayı yenile':'Reload page');
    assert.equal(await preview.getAttribute('href'),tr?'preview.html#turkce':'preview.html');
    assert(await preview.isVisible());
    assert(!await page.locator('.access-intro').isVisible());
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   };
   for(const name of ['access','release','motion-preference','access-eye','access.css']){
    const start=loads;
    failed='src/'+name+(name.endsWith('.css')?'':'.js');hits=0;requests.length=0;
    await page.goto(origin+'/');
    assert.equal(hits,name==='motion-preference'?0:1);
    assert.deepEqual(requests.sort(),lockedFiles,'outages must not add downloads');
    if(name==='access'||name==='release'){
     await checkFailure(lang==='tr');
     if(name==='access'){
      await language.click();await checkFailure(lang!=='tr');
      await language.click();await checkFailure(lang==='tr');
     }
     assert.equal(loads,start+1);assert.equal(hits,1);
     failed='';requests.length=0;
     await Promise.all([page.waitForEvent('load'),width<500?button.tap():button.click()]);
     assert.equal(loads,start+2);
     assert.deepEqual(requests.sort(),lockedFiles);
    }
    assert.equal(await status.innerText(),'');
    assert.equal(await button.getAttribute('type'),'submit');
    assert(await input.isEnabled()&&await reveal.isEnabled()&&await button.isEnabled());
    assert.equal(await input.inputValue(),'');
    assert.deepEqual(unexpected,[]);
   }
   assert.deepEqual(errors,[]);
  }finally{await page.close();}
 }
 console.log('12 sign-in outages with deliberate reloads. Absent galaxy needs no motion fetch. CSS and eye failures leave sign-in enabled; no payload requests.');
}
