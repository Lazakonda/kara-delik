import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
const { chromium } = await import(process.env.ADAM_PLAYWRIGHT_MODULE || 'playwright');
const source = await readFile('src/observatory.js','utf8');
const from = source.indexOf('const workspaceRoute = followWorkspaceRoute(window,');
const before = source.indexOf("addEventListener('hashchange', () => {\n  if(location.hash===tradeDeskHash)");
const start = from >= 0 ? from : before;
assert(start >= 0);
const wiring = source.slice(start, source.indexOf("document.addEventListener('click'",start));
const dialect = from >= 0 ? 'import { followWorkspaceRoute } from "/src/entry-route.js";' : '';
const fixture = `<!doctype html><meta name=viewport content="width=device-width,initial-scale=1">
<h1>Grafik</h1><dialog id="journal"><button id="journal-close">Günlüğü kapat</button></dialog>
<script type="module">
import { afterTerminalVisible, tradeDeskHash } from '/src/entry-route.js';
import { mountTradeDesk } from '/src/trade-desk.js';
${dialect}
const drawer=document.querySelector('#journal');
const closeChartDrawer=()=>drawer.close();
const openLinkedPanel=hash=>{if(hash!=='#journal')return false;drawer.showModal();return true;};
const localizeWorkspaceNav={route:hash=>document.body.dataset.section=hash};
${wiring}
const tradeDesk=mountTradeDesk(document,{
 ${from >= 0 ? 'onClose:workspaceRoute.deskClosed,' : ''}
 anchor:document.querySelector('h1'),phrase:(_en,tr)=>tr, symbols:()=>[],load:async()=>null,
 formatPrice:String,formatTime:String,openChart:()=>{},currentCost:()=>0,
});
document.querySelector('#journal-close').onclick=closeChartDrawer;
if(location.hash===tradeDeskHash) ${from >= 0 ? 'workspaceRoute.openDesk()' : 'tradeDesk.open()'};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async (req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/')return res.setHeader('Content-Type','text/html').end(fixture);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('Content-Type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 const origin='http://127.0.0.1:'+server.address().port+'/';
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(origin+'#terminal');await page.locator('body[data-ready=yes]').waitFor();
  const desk=page.locator('#trade-desk'),journal=page.locator('#journal');
  await page.evaluate(()=>location.hash='#islem-masasi');await desk.waitFor();
  await page.goBack();await desk.waitFor({state:'hidden',timeout:2000});
  await page.goForward();await desk.waitFor();
  await page.evaluate(()=>location.hash='#journal');await journal.waitFor();
  assert.equal(await page.locator('dialog[open]').count(),1);
  await page.goBack();await desk.waitFor();
  assert(!await journal.isVisible());
  await desk.getByRole('button',{name:'Grafiğe geç',exact:true}).click();
  assert.equal(new URL(page.url()).hash,'#terminal');
  await page.reload();await page.locator('body[data-ready=yes]').waitFor();assert(!await desk.isVisible());
  await page.goto(origin+'#islem-masasi');await desk.waitFor();
  await page.keyboard.press('Escape');await desk.waitFor({state:'hidden'});
  assert.equal(new URL(page.url()).hash,'#terminal');
  assert.deepEqual(errors,[]);
  console.log(width+' px: browser Back/Forward, journal handoff, ESC and reload track the visible workspace.');
  await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
