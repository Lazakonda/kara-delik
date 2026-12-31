import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const pw=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const fixture=`<!doctype html><html lang="tr"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><link rel="stylesheet" href="/src/mission-shell.css">
<header class="site-header"><div class="top"><div class="header-actions"></div></div></header>
<main><section id="terminal"><nav class="top-nav"><a href="#terminal">Grafik</a><a href="#lab">Atölye</a><a href="#history">Arşiv</a><a href="#journal">Günlük</a><a href="#atlas">Samanyolu</a></nav><section class="quiet-scan" id="chart-panel">
<label>Grafik notu<input id="note"></label><button id="upload" type="button">Yükle</button><div id="stage" style="height:340px" tabindex="0">Fixture chart</div></section></section>
<section id="atlas"></section></main><footer style="min-height:950px">Footer fixture</footer>
<script type="module">
import {installMissionShell} from '/src/mission-shell.js';
import {simplifyWorkspaceNav} from '/src/workspace-nav.js';
import {createScanReview} from '/src/scan-review.js';
const el=id=>document.getElementById(id);
const phrase=(_,tr)=>tr;
const panel=el('chart-panel'), stage=el('stage'), upload=el('upload');
const mount=installMissionShell({header:document.querySelector('header'),terminal:el('terminal'),atlas:el('atlas'),nav:document.querySelector('nav'),chartPanel:panel,idleDelay:3000,sceneBusy:()=>!window.allowTheater});
mount.localize(phrase);
const nav=simplifyWorkspaceNav(document.querySelector("nav"),null,phrase);
addEventListener("hashchange",()=>nav.route(location.hash));
const review=createScanReview(stage,upload,action=>{if(action==='jump'){stage.focus({preventScroll:true});stage.scrollIntoView();}});
const state={visible:true,bodies:28,structure:true,axis:'auto',ticks:8,wicks:24,resolvedIdentity:true,symbol:'XAU/USD',minutes:60,match:null,geometric:{direction:'up',count:28}};
window.scanPeriod=extra=>review({...state,...extra},phrase);
window.scanPeriod({});
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/'){res.writeHead(200,{'content-type':'text/html'}).end(fixture);return;}
 if(!/^\/src\/[a-z0-9.-]+\.(?:css|js)$/.test(path)){res.writeHead(404).end();return;}
 try{res.writeHead(200,{'content-type':path.endsWith('.js')?'text/javascript':'text/css'}).end(await readFile('.'+path));}
 catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await (pw.chromium??pw.default?.chromium).launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:800},hasTouch:width<500});
  const errors=[],remote=[];page.on('pageerror',e=>errors.push(String(e)));
  page.on('request',r=>{if(!r.url().startsWith('http://127.0.0.1:'))remote.push(r.url());});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('[data-ready]').waitFor();
  assert.equal(await page.getByRole('link',{name:'Grafik',exact:true}).getAttribute('aria-current'),'location');
  const more=page.getByText('Diğer',{exact:true});
  await more.click();
  const links=page.locator('.top-nav-more-links');
  assert.equal(await links.evaluate(el=>getComputedStyle(el).position),'absolute');
  const bounds=await links.boundingBox();
  assert(bounds.x>=0 && bounds.x+bounds.width<=width+1);
  await page.keyboard.press('Escape');
  assert.equal(await links.isVisible(),false);
  const active=()=>page.evaluate(()=>document.activeElement.id||document.activeElement.getAttribute('href'));
  const moreFocused=()=>more.evaluate(node=>document.activeElement===node);
  assert(await moreFocused());
  await page.keyboard.press('Enter');
  for(const hash of ['#history','#journal','#atlas']){
    await page.keyboard.press('Tab');
    assert.equal(await active(),hash);
    assert(await links.isVisible());
  }
  await page.keyboard.press('Tab');
  assert.equal(await active(),'note');
  assert(!await links.isVisible(),'tabbing to the chart must dismiss More');
  await page.keyboard.press('Escape');
  assert.equal(await active(),'note','Escape belongs to the current field');
  await more.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Shift+Tab');
  assert.equal(await active(),'#lab');
  assert(!await links.isVisible(),'leaving backwards must also dismiss More');
  await more.focus();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  assert(await moreFocused(),'Escape within the links returns to More');
  assert(!await links.isVisible());
  assert.equal(await page.locator('#mission-about').isVisible(),false);
  assert(await page.locator('#mission-about').evaluate(el=>el.inert));
  const jump=page.getByRole('button',{name:'Görseli grafikte aç'});
  await jump.waitFor();
  assert((await jump.boundingBox()).height>=44);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.equal(await page.locator('.scan-review-identity').textContent(),'XAU/USD · 60 dk · Yaklaşık fiyatlar');
  const period=page.locator('.scan-review-identity');
  await page.evaluate(()=>window.scanPeriod({minutes:15,timeframeReading:'unsupported',unsupported:true,resolvedIdentity:false}));
  assert.equal(await period.textContent(),'XAU/USD · 15 dk (eşleştirme desteklenmiyor) · Yaklaşık fiyatlar');
  const evidenceDetails=page.locator('.scan-review-card details').first();
  await evidenceDetails.locator('summary').click();
  assert(await evidenceDetails.getByText('15 dk (eşleştirme desteklenmiyor)',{exact:true}).isVisible());
  await evidenceDetails.locator('summary').click();
  await page.evaluate(()=>window.scanPeriod({minutes:null,candidateMinutes:60,timeframeReading:'unbound',resolvedIdentity:false}));
  assert.match(await period.textContent(),/60 dk \(sembolle eşleşmedi\)/);
  await page.evaluate(()=>window.scanPeriod({minutes:null,timeframeReading:'conflict',ambiguousIdentity:true,resolvedIdentity:false}));
  assert.match(await period.textContent(),/Zaman dilimleri çelişkili/);
  await page.evaluate(()=>window.scanPeriod({minutes:60,timeframeReading:'manual',manualTime:true}));
  assert.match(await period.textContent(),/60 dk \(elle seçildi\)/);
  await page.evaluate(()=>window.scanPeriod({}));
  await jump.click();
  assert.equal(await page.evaluate(()=>document.activeElement.id),'stage');
  await page.locator('#note').focus();
  await page.evaluate(()=>window.allowTheater=true);
  const sky=page.locator('.mission-theater[open] canvas');
  await page.waitForTimeout(3200);
  assert.equal(await sky.count(),0,'idle animation must not interrupt a focused editable field');
  await jump.click();
  await page.waitForFunction(()=>document.activeElement.id==='stage');
  await page.evaluate(()=>window.scrollTo({top:700,behavior:'instant'}));
  const priorScroll=await page.evaluate(()=>window.scrollY);
  const theater=page.locator('.mission-theater[open]');
  await page.waitForTimeout(3200);
  assert.equal(await theater.count(),0,'the chart must not be replaced by an automatic scene');
  assert.equal(await page.evaluate(()=>window.scrollY),priorScroll);
  await more.click();
  await links.getByRole('link',{name:'Samanyolu'}).focus();
  await page.keyboard.press('Enter');
  await theater.waitFor({timeout:7000});
  await page.waitForFunction(()=>Array.from(document.querySelectorAll('.mission-theater[open] canvas'))
    .some(canvas=>canvas.getClientRects().length));
  const first=await theater.screenshot();
  await page.waitForTimeout(500);
  assert(!(await theater.screenshot()).equals(first),'the procedural scene renders different pixels without video');
  await page.getByRole('button',{name:'Sahneyi kapat',exact:true}).click();
  await page.waitForFunction(()=>!document.querySelector('.mission-theater canvas'));
  assert.equal(await active(),'#atlas','clicking Close restores the visible scene launcher');
  assert(await links.isVisible());
  await page.keyboard.press('Enter');
  await theater.waitFor({timeout:7000});
  await page.keyboard.press('Escape');
  await page.waitForFunction(()=>!document.querySelector('.mission-theater[open], .mission-theater canvas'));
  assert.equal(await active(),'#atlas','Escape from the scene also returns to the launcher');
  await page.keyboard.press('Escape');
  assert(await moreFocused());
  assert(!await links.isVisible());
  assert.equal(await page.locator('#chart-panel').isVisible(),true);
  assert.deepEqual(errors,[]);
  assert.deepEqual(remote,[]);
  await page.close();
  console.log(width+'px: direct image jump, 44px action, no interruption while editing, live canvas without remote assets, chart preserved.');
 }
}finally{await browser.close();server.close();}

// Also verify that opening the real tools dialog leaves the chart geometry intact.
await import('.\/chart-drawer-motion-smoke.mjs');

await import('./chart-quick-tools-smoke.mjs');

await import('./pair-workspace-browser-smoke.mjs');

await import('./reference-skin-browser-smoke.mjs');
