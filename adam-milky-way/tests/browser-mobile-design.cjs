const {chromium}=require('playwright');const fs=require('node:fs/promises');const assert=require('node:assert/strict');const path=require('node:path');
// Requires Playwright. ADAM_BROWSER can point to a system Chromium; optionally
// set ADAM_SITE_ROOT and ADAM_SITE_BASE to test an overlay over a full checkout.
const siteRoot=path.resolve(process.env.ADAM_SITE_ROOT||path.join(__dirname,'..'));
const roots=[siteRoot];
if(process.env.ADAM_SITE_BASE)roots.push(path.resolve(process.env.ADAM_SITE_BASE));
const out=process.env.ADAM_SCREENSHOTS_DIR;

(async()=>{if(out)await fs.mkdir(out,{recursive:true});const browser=await chromium.launch({executablePath:process.env.ADAM_BROWSER||undefined,args:['--no-sandbox']});try{
for(const width of [390,1366]){
  const p=await browser.newPage({viewport:{width,height:width===390?690:820},locale:'tr-TR',isMobile:width===390,hasTouch:width===390});
  await p.route('**/*',async r=>{
    const url=new URL(r.request().url()); if(url.hostname!=='qa.local')return r.abort();
    if(url.pathname==='/fixture')return r.fulfill({contentType:'text/html',body:`<!doctype html><html class="mission-shell"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/src/mission-shell.css"><body style="background:white;margin:0"><section id="chart-panel"><header class="terminal-header" style="color:white;padding:8px">Chart</header><div id="stage" style="height:350px"><canvas id="chart" width="350" height="280"></canvas></div><p class="chart-meta" style="color:white;padding:8px">Price</p></section><script>const x=chart.getContext('2d');for(let i=1;i<30;i++){x.fillStyle=i%3===0?'#fa889e':'#55dac0';const y=160+Math.sin(i*.61)*45-i*2;x.fillRect(i*10,y,5,16);x.fillRect(i*10+2,y-8,1,29);}</script>`});
    const rel=url.pathname==='/'?'index.html':url.pathname.slice(1);
    const mime=rel.endsWith('.html')?'text/html':rel.endsWith('.css')?'text/css':rel.endsWith('.js')?'text/javascript':rel.endsWith('.webp')?'image/webp':'application/octet-stream';
    for(const dir of roots)try{return await r.fulfill({contentType:mime,body:await fs.readFile(path.join(dir,rel))})}catch{}
    return r.fulfill({status:404});
  });
  await p.goto('http://qa.local/');
  await p.waitForFunction(()=>document.querySelector('#access-galaxy').dataset.photoReady==='yes');
  await p.waitForFunction(()=>document.querySelector('.photo-sky-plate').getAnimations().some(a=>a.playState==='running'));
  const field=p.locator('#access-password');
  await field.focus(); await p.waitForFunction(()=>document.querySelector('.photo-sky-plate').getAnimations().every(a=>a.playState==='paused'));
  await p.locator('#access-reveal').focus(); await p.waitForFunction(()=>document.querySelector('.photo-sky-plate').getAnimations().every(a=>a.playState==='paused'));
  await p.locator('#access-language').focus(); await p.waitForFunction(()=>document.querySelector('.photo-sky-plate').getAnimations().some(a=>a.playState==='running'));
  await p.emulateMedia({reducedMotion:'reduce'});await p.waitForFunction(()=>document.querySelector('.photo-sky-plate').getAnimations().every(a=>a.playState!=='running'));
  assert(await p.evaluate(()=>document.documentElement.scrollWidth===innerWidth));
  if(out)await p.screenshot({path:path.join(out,'access-'+width+'.png')});
  await p.goto('http://qa.local/fixture');
  assert.match(await p.locator('#stage').evaluate(e=>getComputedStyle(e).backgroundImage),/linear-gradient/);
  if(out)await p.screenshot({path:path.join(out,'chart-'+width+'.png')});
  await p.locator('#stage').evaluate(e=>e.classList.add('capture-mode'));
  assert.equal(await p.locator('#stage').evaluate(e=>getComputedStyle(e).backgroundColor),'rgba(11, 19, 35, 0.95)');
  await p.locator('#stage').evaluate(e=>e.classList.remove('capture-mode'));
  await p.emulateMedia({forcedColors:'active'});
  assert.equal(await p.locator('#stage').evaluate(e=>getComputedStyle(e).backgroundImage),'none');
  console.log(width,'login motion suspend/resume/reduced; chart gloss, capture and forced colors PASS');await p.close();
}
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1;});
