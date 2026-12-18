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
<section id="atlas"></section></main><script type="module">
import {installMissionShell} from '/src/mission-shell.js';
import {terminalEntryRoute} from '/src/entry-route.js';
const get=s=>document.querySelector(s);
const install=installMissionShell({header:get('header'),terminal:get('#terminal'),atlas:get('#atlas'),nav:get('nav'),chartPanel:get('#chart-panel'),idleDelay:90000});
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
  for (const width of [390, 1920]) {
    const page=await browser.newPage({viewport:{width,height:800},reducedMotion:'reduce'});
    for (const hash of ['', '#terminal', '#atlas', '#mission-about']) {
      await page.goto(origin+'/'+hash);
      await page.waitForFunction(()=>window.ready);
      const scene=hash==='#atlas'||hash==='#mission-about';
      await page.waitForFunction(scene=>document.querySelector('#terminal').hidden===scene && Boolean(document.querySelector('#mission-about'))===scene,scene);
      assert.equal(await page.locator('#chart-panel').isVisible(),!scene);
      assert.equal(await page.locator('#mission-about').isVisible(),scene);
      assert.equal(await page.locator('dialog[open]').count(),0);
    }
    await page.getByRole('link',{name:'Samanyolu · Grafik'}).click();
    await page.locator('#chart-panel').waitFor();
    assert.equal(await page.locator('#mission-about').count(),0);
    await page.locator('a[href="#atlas"]').click();
    await page.locator('#mission-about').waitFor();
    assert.equal(await page.locator('#chart-panel').isVisible(),false);
    await page.goBack();
    await page.locator('#chart-panel').waitFor();
    assert.equal(await page.locator('#mission-about').count(),0);
    console.log(width+'px: chart, Atlas, and Back never overlap.');
    await page.close();
  }
} finally {
  await browser.close();
  server.close();
}
