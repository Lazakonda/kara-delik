import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
const mount=src.slice(src.indexOf('chartQuickTools=mountChartQuickTools('),src.indexOf("chartReadingDock=mountChartReadingDock("));
const css=await readFile('src/observatory.css','utf8');
const html=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>${css}</style>
<button id=launcher>Grafik araçları</button>
<canvas id=market-chart data-scope="XAU/USD|5|Biquote" data-zoom="17"></canvas>
<section id=chart-context><details class=price-alert><summary>Alarm formu</summary>
<form><input aria-label=Fiyat><button>Alarmı kur</button></form></details></section>
<dialog id=chart-drawer aria-labelledby=chart-drawer-title>
<header class=drawer-header><h2 id=chart-drawer-title tabindex=-1>Grafik araçları</h2></header>
<div id=drawer-body class=drawer-body>
<section data-drawer-panel=analysis-panel><details open><summary>Piyasa</summary><p>Grafiği oku</p></details></section>
<section data-drawer-panel=chart-settings hidden><details><summary>Ayarlar</summary>
<div id=layers><button data-layer=channelWatch aria-pressed=false>Kanal geçişleri</button></div></details></section>
<section data-drawer-panel=validation hidden>Atölye içeriği</section>
</div></dialog>
<script type=module>
import {mountChartQuickTools} from '/src/chart-quick-tools.js';
const byId=id=>document.getElementById(id), drawer=byId('chart-drawer');
const drawerSections=[...drawer.querySelectorAll('[data-drawer-panel]')];
let chartQuickTools, activeDrawer, en=false;
const priceAlarmPanel={element:document.querySelector('.price-alert')};
const phrase=(english,turkish)=>en?english:turkish;
const closeChartDrawer=()=>drawer.close();
const openChartDrawer=id=>{
 activeDrawer=id;
 drawerSections.forEach(e=>e.hidden=e.dataset.drawerPanel!==id);
 if(!drawer.open)drawer.showModal();
 chartQuickTools?.refresh();
};
byId('launcher').onclick=()=>openChartDrawer('analysis-panel');
window.localized=()=>{en=true;chartQuickTools?.refresh();};
window.setAlarmAvailable=available=>{document.querySelector('.price-alert').hidden=!available;chartQuickTools?.refresh();};
window.submissions=0;window.toggles=0;
document.querySelector('form').addEventListener('submit',e=>{e.preventDefault();window.submissions++;});
document.querySelector('[data-layer]').addEventListener('click',()=>window.toggles++);
${process.env.ADAM_QUICK_BASELINE==='1'?'':mount}
document.body.dataset.ready='true';
</script></html>`;
const server=createServer(async(req,res)=>{
 const url=new URL(req.url,'http://local');
 if(url.pathname==='/')return res.writeHead(200,{'content-type':'text/html'}).end(html);
 if(url.pathname==='/src/chart-quick-tools.js')return res.writeHead(200,{'content-type':'text/javascript'}).end(await readFile('.'+url.pathname));
 res.writeHead(404).end();
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 for(const width of [320,390,820,1440]){
  const page=await browser.newPage({viewport:{width,height:640},hasTouch:width<500,reducedMotion:'reduce'});
  page.setDefaultTimeout(2000);const errors=[];page.on('pageerror',err=>errors.push(err.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=true]').waitFor().catch(error=>{throw Error(errors.join('; ')||error.message);});
  const launcher=page.getByRole('button',{name:'Grafik araçları',exact:true});const launch=()=>launcher.click();
  const chart=()=>page.locator('#market-chart').evaluate(e=>[e.dataset.scope,e.dataset.zoom,e.width,e.height]);
  const expected=await chart();
  await launch();
  const shortcut=page.getByRole('group',{name:'Kısa yollar'});
  assert.equal(await shortcut.count(),1,'Missing chart shortcuts');
  for(const button of await shortcut.getByRole('button').all())assert.ok((await button.boundingBox()).height>=44);
  assert.ok(await shortcut.evaluate(e=>e.scrollWidth<=e.clientWidth),'shortcut rows overflow');
  assert.equal(await page.locator('[data-drawer-panel=analysis-panel]').evaluate(e=>e.firstElementChild.tagName),'DETAILS');
  await page.getByRole('button',{name:'Kanal ayarı'}).focus();await page.keyboard.press('Enter');
  const channel=page.getByRole('button',{name:'Kanal geçişleri'});
  assert.equal(await channel.evaluate(e=>e===document.activeElement),true);
  assert.equal(await channel.getAttribute('aria-pressed'),'false');
  assert.equal(await page.evaluate(()=>window.toggles),0);
  await page.keyboard.press('Escape');await launch();
  await page.evaluate(()=>window.setAlarmAvailable(false));
  assert.equal(await page.getByRole('button',{name:'Fiyat alarmı'}).isDisabled(),true);
  assert.ok(await page.getByText('Bu grafikte alarm paneli kullanılamıyor.').isVisible());
  await page.evaluate(()=>window.setAlarmAvailable(true));
  await page.getByRole('button',{name:'Fiyat alarmı'}).click();
  assert.equal(await page.locator('#chart-drawer').isVisible(),false);
  assert.equal(await page.evaluate(()=>document.activeElement.textContent),'Alarm formu');
  assert.ok(await page.getByRole('textbox',{name:'Fiyat'}).isVisible());
  assert.equal(await page.evaluate(()=>window.submissions),0);
  await launch();await page.getByRole('button',{name:'Atölye',exact:true}).click();
  assert.ok(await page.getByText('Atölye içeriği').isVisible());
  assert.equal(await page.evaluate(()=>document.activeElement.id),'chart-drawer-title');
  await page.keyboard.press('Escape');await launch();await page.evaluate(()=>window.localized());
  assert.ok(await page.getByRole('group',{name:'Shortcuts'}).isVisible());
  assert.deepEqual(await chart(),expected);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Chart shortcuts preserve context and action state at 320, 390, 820, 1440.');
}finally{if(browser)await browser.close();server.close();}
