import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const base=new URL('https://startup-fixture.invalid/kara-delik/adam-milky-way/');
const probe='synthetic-startup-marker';
const badge='https://www.product-tower.com/api/badge/milky-way-adam/featured?theme=light&lang=tr';
const sealedPath='src/terminal.v31.enc.json';
const sealedUrl=new URL(sealedPath,base).href;
const mime={html:'text/html',js:'text/javascript',css:'text/css',json:'application/json',webp:'image/webp'};
try{
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<500,isMobile:width<500});
    const external=[],sameOrigin=[],errors=[],sealed=[];
    let hold;
    page.on('pageerror',e=>errors.push(e.message));
    await page.route('**/*',async route=>{
      const req=route.request(),url=new URL(req.url());
      if(url.origin!==base.origin||!url.pathname.startsWith(base.pathname)){
        const headers=await req.allHeaders();
        external.push({url:url.href,kind:req.resourceType(),referer:headers.referer??null});
        // No third-party server receives the fixture, including the public badge host.
        return route.fulfill({status:204});
      }
      const path=url.pathname.slice(base.pathname.length)||'index.html';
      sameOrigin.push(path);
      // Never read the live payload, even if the launcher changes its URL.
      if(path.endsWith('.enc.json')){
        sealed.push([req.method(),req.url(),req.postData()]);
        if(hold)await hold;
        return route.fulfill({status:503,body:'Synthetic outage'});
      }
      if(!/^(?:index[.]html|(?:src|media)\/[a-z0-9./-]+)$/i.test(path)||path.split('/').includes('..'))
        return route.fulfill({status:404});
      const type=mime[path.split('.').at(-1)]??'application/octet-stream';
      try{return await route.fulfill({status:200,contentType:type,body:await readFile(path)});}
      catch{return route.fulfill({status:404});}
    });
    await page.goto(new URL('?privacy='+probe+'#terminal',base).href,{waitUntil:'load'});
    await page.locator('#access-password').waitFor();
    assert.deepEqual(external,[{url:badge,kind:'image',referer:null}]);
    assert(!sameOrigin.some(path=>path.endsWith('.enc.json')),'idle entry must not prefetch the sealed workspace');
    const verdict=await page.evaluate(async()=>{
      const {createPersonalClient}=await import('./src/personal-workspace.js');
      const make=response=>createPersonalClient('https://relay-fixture.invalid','x'.repeat(32),async()=>response);
      const normal=await make(Response.json({revision:1,items:[],note:'çağrı'})).watch();
      let cancelled=false;
      const stream=new ReadableStream({
        start(c){c.enqueue(new Uint8Array(1_500_001));},
        cancel(){cancelled=true;},
      });
      let refused=false;
      try{await make(new Response(stream)).watch();}catch(e){refused=e.message==='service';}
      return {normal:normal.note,refused,cancelled};
    });
    assert.deepEqual(verdict,{normal:'çağrı',refused:true,cancelled:true});
    const input=page.locator('#access-password'),submit=page.locator('#access-submit');
    const status=()=>page.locator('#access-status').getAttribute('data-state');
    const unavailable=()=>page.locator('#access-status[data-state="unavailable"]').waitFor({state:'attached'});
    const afterPaint=()=>page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))));
    const checkRequests=count=>assert.deepEqual(sealed,Array.from({length:count},()=>['GET',sealedUrl,null]));
    await input.dispatchEvent('input');
    await page.context().setOffline(true);
    await page.waitForFunction(()=>!navigator.onLine);
    await input.fill('offline');
    await input.clear();
    await afterPaint();
    checkRequests(0);
    await page.context().setOffline(false);
    await page.waitForFunction(()=>navigator.onLine);

    // The first speculative fetch fails *before* the remaining input events.
    const first=page.waitForResponse(sealedUrl);
    await input.fill('f');
    assert.equal((await first).status(),503);
    await afterPaint();
    await input.pressSequentially('ixture-only');
    await input.clear();
    await input.fill('fixture-only');
    await afterPaint();
    checkRequests(1);
    assert.equal(await status(),'');
    await input.press('Enter');
    await unavailable();
    checkRequests(2);
    assert.equal(await input.getAttribute('aria-invalid'),null);
    await submit.click();
    await unavailable();
    checkRequests(3);
    assert.equal(await input.getAttribute('aria-invalid'),null);
    assert(await submit.isEnabled());

    // A submit during warmup joins that request instead of racing a second GET.
    await page.reload({waitUntil:'load'});
    let release;
    hold=new Promise(resolve=>{release=resolve;});
    try{
      const started=page.waitForRequest(sealedUrl);
      await input.fill('fixture-only');
      await started;
      await input.press('Enter');
      assert.equal(await status(),'loading');
      assert(await submit.isDisabled());
    }finally{release();}
    await unavailable();
    checkRequests(4);
    assert.equal(await input.getAttribute('aria-invalid'),null);
    assert.deepEqual(external,Array.from({length:2},()=>({url:badge,kind:'image',referer:null})));
    assert.deepEqual(errors,[]);
    console.log(width+'px: one speculative GET across a 503 and edits, explicit retries and in-flight reuse verified.');
    console.log('Idle sign-in only requests the no-referrer badge, and private workspace streams stop at the byte limit at '+width+'px.');
    await page.close();
  }
}finally{await browser.close();}
