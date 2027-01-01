// Local fixture exercises the real chart shell; no password or live prices.
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const pw=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const browser=await (pw.chromium??pw.default?.chromium).launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const fixture=`<!doctype html><html lang="tr"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/mission-shell.css"><style>
*{box-sizing:border-box}body{margin:0;background:#0c1220;color:white}main{min-height:1750px}#chart-panel{margin-top:430px}
</style><body><header class="site-header"><div class="top"></div></header>
<main><section id="terminal"><nav><a href="#atlas" id="scene-link">Samanyolu sahnesini aç</a></nav><section id="chart-panel"><button id="chart-before">Grafik kontrolü</button></section></section>
<section id="atlas"></section></main><script type="module">
import {installMissionShell} from '/src/mission-shell.js';
import {terminalEntryRoute} from '/src/entry-route.js';
const get=s=>document.querySelector(s);
window.sceneTransitions=[];
const install=installMissionShell({onTheater:value=>window.sceneTransitions.push(value),header:get('header'),terminal:get('#terminal'),atlas:get('#atlas'),nav:get('nav'),chartPanel:get('#chart-panel'),idleDelay:1500});
install.localize((_,tr)=>tr);
if(terminalEntryRoute(location.hash).atlas)install.openAtlas({focus:true});
window.ready=true;
</script></body></html>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://local').pathname;
  if(path==='/'){res.writeHead(200,{'content-type':'text/html'}).end(fixture);return;}
  if(!/^\/src\/[a-z-]+\.(?:css|js)$/.test(path)){res.writeHead(404).end();return;}
  try{res.writeHead(200,{'content-type':path.endsWith('.js')?'text/javascript':'text/css'}).end(await readFile('.'+path));}
  catch{res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try {
  const origin='http://127.0.0.1:'+server.address().port;
  for(const hash of ['#atlas','#mission-about']){
    const direct=await browser.newPage({viewport:{width:390,height:760},reducedMotion:'reduce'});
    await direct.goto(origin+'/'+hash);await direct.waitForFunction(()=>window.ready);
    assert.equal(await direct.evaluate(()=>location.hash),'#terminal');
    assert.equal(await direct.locator('#mission-about').isVisible(),false);
    assert(await direct.locator('#mission-about').evaluate(el=>el.inert));
    assert.equal(await direct.locator('dialog[open]').count(),0);
    await direct.close();
  }
  console.log('Old Samanyolu bookmarks return to the chart without opening a modal.');
  const preview=await browser.newPage({viewport:{width:390,height:760},reducedMotion:'reduce',isMobile:true,hasTouch:true});
  await preview.goto(origin+'/#atlas');await preview.waitForFunction(()=>window.ready);
  const launch=preview.locator('#scene-link');
  await launch.click();
  const manual=preview.getByRole('dialog',{name:'Bekleme sahnesi · Samanyolu'});
  await manual.waitFor();
  assert.equal(await manual.locator('.mission-theater-canvas').count(),1);
  await manual.getByRole('button',{name:'Sahneyi kapat'}).click();
  await manual.waitFor({state:'hidden'});
  await preview.waitForFunction(()=>document.activeElement?.id==='scene-link');
  await preview.waitForTimeout(1600);
  assert.equal(await preview.locator('dialog[open]').count(),0);
  await preview.close();
  console.log('Manual Sky Atlas preview works and returns focus to the launcher, without reopening automatically.');
  // close() clears .open synchronously but delivers the close event later.
  // The previous event must not dispose a scene opened in the same task.
  for(const width of [320,390,1440]){
    const page=await browser.newPage({viewport:{width,height:760},reducedMotion:'reduce',hasTouch:width<600});
    await page.goto(origin+'/');await page.waitForFunction(()=>window.ready);
    const state=await page.evaluate(async()=>{
      const link=document.querySelector('#scene-link'),dlg=document.querySelector('.mission-theater');
      const open=()=>{link.focus({preventScroll:true});link.click();};
      const close=()=>new Promise(resolve=>{
        dlg.addEventListener('close',()=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())),{once:true});
        dlg.querySelector('.mission-scene-close').click();
      });
      const snapshot=()=>[dlg.open,dlg.querySelectorAll('.mission-theater-canvas').length,
        document.documentElement.classList.contains('mission-theater-open'),
        document.activeElement.id||document.activeElement.className];
      window.scrollTo(0,340);
      open();
      const canvas=dlg.querySelector('.mission-theater-canvas');
      const closed=close();
      open();
      await closed;
      const reopened=snapshot(),retained=canvas?.isConnected;
      await close();
      return {reopened,retained,end:snapshot(),scroll:window.scrollY,transitions:window.sceneTransitions};
    });
    assert.deepEqual(state,{reopened:[true,1,true,'mission-scene-close'],retained:true,
      end:[false,0,false,'scene-link'],scroll:340,transitions:[true,false]},width+'px keeps one reopened scene and restores focus after final close');
    await page.close();
  }
  console.log('Same-task scene reopen preserves the renderer and final focus at 320, 390 and 1440px.');
  const dynamic=await browser.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce',deviceScaleFactor:2});
  await dynamic.addInitScript(()=>{
    const data=new EventTarget();data.saveData=false;data.effectiveType='4g';
    Object.defineProperty(navigator,'connection',{value:data});
    window.saveMode=value=>{data.saveData=value;data.dispatchEvent(new Event('change'));};
    let hidden=false;
    Object.defineProperty(document,'hidden',{get:()=>hidden});
    window.hideSceneTab=value=>{hidden=value;document.dispatchEvent(new Event('visibilitychange'));};

  });
  await dynamic.goto(origin+'/#atlas');await dynamic.waitForFunction(()=>window.ready);
  await dynamic.locator('#scene-link').click();
  const surface=dynamic.locator('.mission-theater-canvas');
  await surface.evaluate(node=>node.dataset.first='yes');
  await dynamic.evaluate(()=>saveMode(true));await dynamic.waitForFunction(()=>{
    const all=document.querySelectorAll('.mission-theater-canvas');
    return all.length===1&&!all[0].dataset.first&&all[0].width*all[0].height<=722000;
  });
  const controller=await surface.elementHandle();
  await dynamic.setViewportSize({width:1380,height:900});
  assert(await controller.evaluate(node=>node.isConnected),'resize within same budget keeps the canvas and animation');
  await dynamic.evaluate(()=>{hideSceneTab(true);saveMode(false);});
  assert(await controller.evaluate(node=>node.isConnected),'hidden tab must not mount a different renderer');
  await dynamic.evaluate(()=>hideSceneTab(false));
  await dynamic.waitForFunction(node=>!node.isConnected,controller);
  assert.equal(await surface.count(),1,'visible tab applies the pending tier once');
  const current=await surface.elementHandle();
  await dynamic.evaluate(()=>{saveMode(true);saveMode(false);});
  await dynamic.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  assert(await current.evaluate(node=>node.isConnected),'changes in one frame reconcile to the last budget');
  await dynamic.getByRole('button',{name:'Sahneyi kapat'}).click();
  await surface.waitFor({state:'detached'});
  await dynamic.evaluate(()=>{saveMode(false);return new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));});
  assert.equal(await surface.count(),0,'closed theater cannot remount on connection changes');
  await dynamic.close();
  console.log('Open Samanyolu applies a changed data saver budget once, retains the same tier, and does not remount after close.');
  // The chart stays active through idle and legacy hash changes. Only a manual click opens the theater.
  for(const hash of ['', '#terminal']){
    const chart=await browser.newPage({viewport:{width:390,height:760},reducedMotion:'reduce'});
    await chart.goto(origin+'/'+hash);
    await chart.waitForFunction(()=>window.ready);
    const about=chart.locator('#mission-about');
    assert.equal(await about.count(),1);
    assert.equal(await about.isVisible(),false,'scene controls stay out of the default chart');
    await chart.locator('#chart-before').focus();
    await chart.waitForTimeout(2100); // Longer than the 1500ms fixture idle delay.
    assert.equal(await chart.locator('dialog[open]').count(),0,'idle chart must not launch the scene');
    assert.equal(await chart.locator('.mission-theater canvas').count(),0);
    await chart.goto(origin+'/#atlas');
    await chart.waitForFunction(()=>location.hash==='#terminal');
    assert.equal(await about.isVisible(),false);
    assert(await about.evaluate(el=>el.inert));
    assert.equal(await chart.locator('dialog[open]').count(),0);
    await chart.close();
  }
  console.log('Chart stays clear on entry, while idle and after legacy scene bookmarks.');
  const examples=[
    {label:'touch landscape',viewport:{width:844,height:390},deviceScaleFactor:3,hasTouch:true,maxDpr:1.5,maxPixels:1100000},
    {label:'phone',viewport:{width:390,height:760},deviceScaleFactor:3,hasTouch:true,maxDpr:1.5,maxPixels:1100000},
    {label:'data saver',viewport:{width:1440,height:900},deviceScaleFactor:2,saveData:true,maxDpr:1,maxPixels:720000},
    {label:'reduced motion',viewport:{width:390,height:760},reducedMotion:'reduce',maxDpr:1.5,maxPixels:1100000},
    {label:'forced colors',viewport:{width:390,height:760},forcedColors:'active'},
  ];
  for(const {label,saveData,maxDpr,maxPixels,...options} of examples){
    const context=await browser.newContext(options);
    if(saveData)await context.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}));
    if(label==='phone')await context.addInitScript(()=>{
      window.atlasUploads=0;
      const put=CanvasRenderingContext2D.prototype.putImageData;
      CanvasRenderingContext2D.prototype.putImageData=function(image,...rest){
        if(image.width===image.height&&[416,448].includes(image.width))window.atlasUploads++;
        return put.call(this,image,...rest);
      };
    });
    const page=await context.newPage(),errors=[],remote=[];
    page.on('pageerror',e=>errors.push(String(e)));
    page.on('request',r=>{if(!r.url().startsWith(origin+'/'))remote.push(r.url());});
    await page.goto(origin+'/#atlas');await page.waitForFunction(()=>window.ready);
    await page.waitForFunction(()=>location.hash==='#terminal');
    assert.equal(await page.locator('#mission-about').isVisible(),false);
    assert.equal(await page.locator('dialog[open]').count(),0);
    await page.locator('#chart-before').focus();
    await page.evaluate(()=>window.scrollTo(0,340));
    await page.waitForFunction(()=>window.scrollY===340);
    const dlg=page.getByRole('dialog',{name:'Bekleme sahnesi · Samanyolu'});
    await page.locator('#scene-link').dispatchEvent('click',{button:0});
    await dlg.waitFor({timeout:7000});
    const close=dlg.getByRole('button');
    const box=await close.boundingBox();
    assert(box.width>=44&&box.height>=44&&box.y>=0&&box.y+box.height<=options.viewport.height+1,label+' keeps the return reachable');
    if(options.forcedColors){
      assert.equal(await dlg.locator('canvas').count(),0,'forced colors must not create a hidden renderer');
      assert(await dlg.evaluate(el=>getComputedStyle(el).backgroundColor!=='rgba(0, 0, 0, 0)'));
      await page.emulateMedia({forcedColors:'none'});
      await dlg.locator('canvas').first().waitFor();
      await page.emulateMedia({forcedColors:'active'});
      await dlg.locator('canvas').first().waitFor({state:'detached'});
      await page.keyboard.press('Escape');
    }else{
      await page.waitForFunction(()=>[...document.querySelectorAll('.mission-theater canvas')]
        .some(c=>c.width>300&&c.height>150));
      const size=await dlg.locator('canvas').evaluateAll(els=>els.map(c=>[c.width,c.height]).sort((a,b)=>a[0]*a[1]-b[0]*b[1]).at(-1));
      assert(size[0]<=options.viewport.width*maxDpr+1,label+' DPR cap');
      assert(size[0]*size[1]<=maxPixels+2000,label+' render pixel ceiling');
      const a=await dlg.screenshot();
      await page.waitForTimeout(260);
      const b=await dlg.screenshot();
      if(options.reducedMotion)assert(a.equals(b),'reduced motion does not repaint new frames');
      else assert(!a.equals(b),label+' continues animating');
      await page.mouse.click(24,35);
    }
    await dlg.waitFor({state:'hidden'});
    await page.waitForFunction(()=>window.scrollY===340&&document.activeElement.id==='chart-before');
    assert.equal(await page.locator('.mission-theater canvas').count(),0,label+' renderer is disposed on return');
    if(label==='phone'){
      const first=await page.evaluate(()=>window.atlasUploads);
      assert.equal(first,1,'first explicit opening creates one mobile disk atlas');
      await page.locator('#scene-link').dispatchEvent('click',{button:0});
      await dlg.waitFor({timeout:7000});
      await page.waitForFunction(()=>[...document.querySelectorAll('.mission-theater canvas')].some(c=>c.width>300&&c.height>150));
      assert.equal(await page.evaluate(()=>window.atlasUploads),first,'reopening the renderer reuses the prepared disk atlas');
      await page.keyboard.press('Escape');
      await dlg.waitFor({state:'hidden'});
      await page.waitForFunction(()=>window.scrollY===340&&document.activeElement.id==='chart-before');
    }
    assert.deepEqual(errors,[]);
    assert.deepEqual(remote,[],label+' idle scene has no third-party downloads');
    await context.close();
    console.log(label+': idle renderer budget, return focus and scroll passed');
  }
}finally{await browser.close();server.close();}
