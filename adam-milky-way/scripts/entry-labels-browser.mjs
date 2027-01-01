import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Local launcher only. Route every request, including the badge; never
// read a terminal payload, use a real credential, or send data off-page.
export async function checkEntryLabels(browser){
 const assets=new Map();
 for(const file of ['index.html','src/access.css','src/experience-tokens.css','src/access.js','src/access-eye.js','src/motion-preference.js','src/release.js'])
  assets.set(file,await readFile(file));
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
   if(scheme==='http'){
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
 console.log('Entry labels: 320/390/1440 TR/EN, stable typing, localized unsupported state, preview, form exit, window blur, mask and retry passed.');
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
   for(const name of ['access','release','motion-preference','access-eye']){
    const start=loads;
    failed='src/'+name+'.js';hits=0;
    await page.goto(origin+'/');
    assert.equal(hits,1);
    if(name!=='access-eye'){
     await checkFailure(lang==='tr');
     if(name==='access'){
      await language.click();await checkFailure(lang!=='tr');
      await language.click();await checkFailure(lang==='tr');
     }
     assert.equal(loads,start+1);assert.equal(hits,1);
     failed='';
     await Promise.all([page.waitForEvent('load'),width<500?button.tap():button.click()]);
     assert.equal(loads,start+2);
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
 console.log('18 sign-in script outages and deliberate reloads; six optional-eye failures leave sign-in usable, no payload requests.');
}
