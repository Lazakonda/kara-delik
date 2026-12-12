import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const css=await readFile(new URL('../src/observatory.css',import.meta.url),'utf8');
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:750},isMobile:width<500,hasTouch:width<500});
  await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style><article id="chart-panel">
  <button id="open-chart-drawer">Grafik araçları</button>
  <div id="chart-navigation" class="chart-navigation">
    <button id="chart-older">Daha eski</button><button id="chart-newer" disabled>Yeni mumlar</button>
    <button id="chart-edge" disabled>Son mum</button>
    <label>Yakınlık <select><option>90 mum</option></select></label>
    <time id="chart-period">12 Ara 2026 · 20:00 UTC</time>
  </div><button id="market-brief-open" data-redundant-launcher>Grafik araçları</button></article>`);
  assert.equal(await page.getByRole('button',{name:'Grafik araçları',exact:true}).count(),1);
  assert(await page.locator('#chart-older').isVisible());
  assert.equal(await page.locator('#chart-newer').isVisible(),width>=560);
  assert.equal(await page.locator('#chart-edge').isVisible(),width>=560);
  await page.evaluate(()=>{for(const id of ['chart-newer','chart-edge'])document.getElementById(id).disabled=false;});
  assert(await page.locator('#chart-newer').isVisible()&&await page.locator('#chart-edge').isVisible());
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  console.log(width+' px: single chart tools launcher and history controls return automatically.');
  await page.close();
 }
}finally{await browser.close();}
