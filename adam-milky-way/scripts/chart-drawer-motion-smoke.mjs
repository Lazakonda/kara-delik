import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const css=await readFile(process.env.ADAM_DRAWER_CSS||'src/observatory.css','utf8');
const js=await readFile('src/observatory.js','utf8');
const starts=js.indexOf('function openChartDrawer('), ends=js.indexOf("byId('open-chart-drawer').addEventListener",starts);
assert(starts>0&&ends>starts);
const wiring=js.slice(starts,ends);
const startPair=js.indexOf('function mountPairChartLauncher(');
const pairMount=process.env.ADAM_PAIR_BASELINE==='1'?'':js.slice(startPair,js.indexOf('chartQuickTools=mountChartQuickTools(',startPair));
assert(startPair>ends);
const html=`<!doctype html><html lang="tr" class="mission-shell"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>
<main id="terminal"><div id="chart-panel"><div class="chart-actions-main"><button id="open-chart-drawer">Grafik Araçları</button></div><div id="stage" data-market="XAU/USD" data-interval="60" data-source="Biquote" style="height:250px"><canvas id="chart"></canvas></div></div><footer style="height:220vh"></footer></main>
<dialog id="chart-drawer" aria-labelledby="chart-drawer-title"><div class="drawer-header"><h2 id="chart-drawer-title">Grafik Araçları</h2><button id="drawer-close">Kapat</button></div><div class="drawer-nav"><button id="tab">Grafik ayarları</button></div><div class="drawer-body" id="content">Kanal Geçişleri</div></dialog>
<script>
const byId=id=>document.getElementById(id),drawer=byId('chart-drawer'),drawerNav=drawer.querySelector('.drawer-nav'),drawerButtons=[byId('tab')], primaryDrawerIds=new Set();
let activeDrawer='analysis-panel';const pairWorkspace=null, refreshChartQuickTools=()=>{}, render=()=>{}, stopReplay=()=>{},activateDrawerPanel=id=>{activeDrawer=id;byId('chart-drawer-title').textContent=id==='pair-compare'?'Eş Grafik':'Grafik Araçları';byId('content').innerHTML=id==='pair-compare'?'<div class="pair-grid"><section>Ana grafik</section><section>Eşleştirilen grafik</section></div>':'Kanal Geçişleri'},localizeWorkspaceNav={route:()=>{}},cancelJournalArchiveRequest=()=>{};
${wiring}
byId('open-chart-drawer').onclick=()=>openChartDrawer('analysis-panel');
${pairMount}
const pairLaunch=byId('open-pair-chart');if(pairLaunch)pairLaunch.textContent=pairLaunch.dataset.tr;
byId('drawer-close').onclick=closeChartDrawer;
const stage=byId('stage'),chart=byId('chart'),ctx=chart.getContext('2d');
ctx.fillStyle='#123';ctx.fillRect(1,1,32,32);
window.snapshot=()=>{const r=stage.getBoundingClientRect();return {stage:[r.x,r.y,r.width,r.height],pixel:[...ctx.getImageData(2,2,1,1).data],inline:stage.style.cssText,market:stage.dataset.market,interval:stage.dataset.interval,source:stage.dataset.source,scroll:window.scrollY}};
</script></html>`;
const server=createServer((_,res)=>res.writeHead(200,{'content-type':'text/html; charset=utf-8'}).end(html));
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox','--disable-features=OverlayScrollbar']});
try{
 for(const width of [320,390,820,1440]){
  const page=await browser.newPage({viewport:{width,height:720},hasTouch:width<500,reducedMotion:'no-preference'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(4500);await page.goto('http://127.0.0.1:'+server.address().port);
  const chart=()=>page.evaluate(()=>snapshot());
  const button=page.getByRole('button',{name:'Grafik Araçları'});
  const drawer=page.locator('#chart-drawer');
  const prior=await chart();
  await button.focus();await page.keyboard.press('Enter');await drawer.waitFor();
  assert.equal(await drawer.evaluate(e=>getComputedStyle(e).animationName),'mw-tools-enter');
  assert.equal(await drawer.evaluate(e=>getComputedStyle(e).animationDuration),'0.175s');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'chart-drawer-title');
  assert.deepEqual(await chart(),prior,'panel must not move or redraw chart');
  await page.keyboard.press('Escape');assert.equal(await drawer.isVisible(),false);
  assert.equal(await page.evaluate(()=>document.activeElement.id),'open-chart-drawer');
  await page.emulateMedia({reducedMotion:'reduce'});
  await button.click();assert.equal(await drawer.evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.deepEqual(await chart(),prior);
  await page.getByRole('button',{name:'Kapat'}).click();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>document.documentElement.classList.add('motion-paused'));
  await button.click();assert.equal(await drawer.evaluate(e=>getComputedStyle(e).animationName),'none');
  assert.deepEqual(await chart(),prior);
  await page.keyboard.press('Escape');
  assert.deepEqual(errors,[]);
  const pair=page.getByRole('button',{name:'Eş Grafik',exact:true});
  assert.equal(await pair.count(),1,'Eş Grafik entry must be in chart toolbar');
  assert.equal(await pair.getAttribute('aria-haspopup'),'dialog');
  const pairPrior=await chart();
  await pair.focus();await page.keyboard.press('Enter');
  assert.equal(await drawer.getAttribute('data-active-panel'),'pair-compare');
  assert.equal(await page.evaluate(()=>document.activeElement.id),'chart-drawer-title');
  assert.deepEqual(await chart(),pairPrior,'comparison cannot mutate the main chart');
  const [left,right]=await Promise.all(await page.locator('.pair-grid section').all().then(x=>x.map(e=>e.boundingBox())));
  if(width<=620)assert.ok(right.y>=left.y+left.height,'small display stacks charts');
  else assert.ok(right.x>=left.x+left.width,'wide display shows charts side by side');
  if(width>=1024)assert.ok((await drawer.boundingBox()).width>900,'desktop comparison is wider than other tools');
  await page.keyboard.press('Escape');
  assert.equal(await drawer.isVisible(),false);
  assert.ok(await pair.evaluate(e=>e===document.activeElement),'focus returns to comparison launcher');
  await button.click();
  assert.equal(await drawer.getAttribute('data-active-panel'),'analysis-panel');
  if(width>=1024)assert.ok((await drawer.boundingBox()).width<900,'other tool widths stay unchanged');
  await page.keyboard.press('Escape');
  assert.deepEqual(await chart(),pairPrior);
  assert.deepEqual(errors,[]);
  console.log(width+'px: direct Eş Grafik, keyboard focus, same primary chart and responsive pair layout.');
  await page.close();
  console.log(width+'px: 175ms, native focus/Escape, stable chart, and both motion-off modes.');
 }
}finally{await browser.close();await new Promise(resolve=>server.close(resolve));}
