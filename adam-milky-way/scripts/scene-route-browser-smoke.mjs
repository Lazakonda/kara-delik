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
<main><section id="terminal"><nav><a href="#atlas">Samanyolu</a></nav><section id="chart-panel"><button id="chart-before">Grafik kontrolü</button></section></section>
<section id="atlas"><button id="scene-motion">Motion</button></section></main><script type="module">
import {installMissionShell} from '/src/mission-shell.js';
import {terminalEntryRoute} from '/src/entry-route.js';
const get=s=>document.querySelector(s);
const install=installMissionShell({header:get('header'),terminal:get('#terminal'),atlas:get('#atlas'),nav:get('nav'),chartPanel:get('#chart-panel'),motionControl:get('#scene-motion'),idleDelay:90000});
install.localize((_,tr)=>tr);
if(terminalEntryRoute(location.hash).atlas)install.openAtlas({focus:true});
// Mirrors the original terminal's unconditional post-mount control lookup.
get('#scene-motion').setAttribute('aria-pressed','false');
window.ready=true;
</script></body></html>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://local').pathname;
  if(path==='/'||path==='/index.html'){res.writeHead(200,{'content-type':'text/html'}).end(fixture);return;}
  if(!/^\/src\/[a-z-]+\.(?:css|js)$/.test(path)){res.writeHead(404).end();return;}
  try{res.writeHead(200,{'content-type':path.endsWith('.js')?'text/javascript':'text/css'}).end(await readFile('.'+path));}
  catch{res.end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try {
  const origin='http://127.0.0.1:'+server.address().port;
  for (const width of [390, 1920]) {
    const page=await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
    for (const route of ['/', '/index.html', '/#terminal', '/index.html#atlas', '/index.html#mission-about']) {
      await page.goto(origin+route);
      await page.waitForFunction(()=>window.ready);
      await page.locator('#chart-panel').waitFor();
      assert.equal(await page.locator('#terminal[hidden]').count(),0);
      assert.equal(await page.locator('#mission-about').isVisible(),false);
      assert.equal(await page.locator('#mission-about[hidden][inert] #scene-motion').count(),1);
      assert.equal(await page.locator('dialog[open]').count(),0);
      if(route.includes('#atlas')||route.includes('#mission-about'))assert.equal(new URL(page.url()).hash,'#terminal');
    }
    await page.locator('a[href="#atlas"]').click();
    await page.locator('dialog[open]').waitFor();
    assert.equal(await page.locator('#terminal[hidden]').count(),0);
    // Wait for the actual close event, not just synchronous removal of [open].
    await page.locator('dialog[open]').evaluate(node=>{
      window.sceneClosed=false;
      node.addEventListener('close',()=>{window.sceneClosed=true;},{once:true});
    });
    await page.keyboard.press('Escape');
    await page.locator('dialog[open]').waitFor({state:'hidden'});
    await page.waitForFunction(()=>window.sceneClosed,null,{timeout:3000});
    assert.equal(await page.locator('.mission-theater-canvas').count(),0);
    assert.equal(await page.locator('#chart-panel').isVisible(),true);
    assert.equal(await page.locator('#mission-about').isVisible(),false);
      assert.equal(await page.locator('#mission-about[hidden][inert] #scene-motion').count(),1);
    console.log(width+'px: base URL, index.html, old scene bookmarks, and closing a manual scene preserve the chart.');
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
