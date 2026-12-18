import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const html=`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<link rel="stylesheet" href="/src/observatory.css"><div id="chart-types"><button data-chart-type="candles">Mum</button></div>
<button id="symbol" class="market-symbol-button"></button>
<script type="module">
 import {mountChartPresentations} from '/src/chart-presentation.js';
 import {symbolBadge} from '/src/symbol-badges.js';
 const chart=document.querySelector('#chart-types'),symbol=document.querySelector('#symbol');
 const localize=mountChartPresentations(chart,value=>{window.selected=value;});
 localize((_,tr)=>tr);
 symbol.append(symbolBadge(document,'EUR/USD'),document.createTextNode('EUR/USD'));
 for(const node of chart.querySelectorAll('[data-tr]'))node.textContent=node.dataset.tr;
 window.ready=true;
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/')return res.writeHead(200,{'content-type':'text/html'}).end(html);
 if(!/^\/src\/[a-z-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
 try{const data=await readFile('.'+path);res.writeHead(200,{'content-type':path.endsWith('.css')?'text/css':'text/javascript'}).end(data);}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:720}});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.waitForFunction(()=>window.ready);
  const menu=page.getByRole('combobox',{name:'Grafik türü'});
  assert.equal(await menu.isVisible(),true);
  assert.deepEqual(await menu.locator('option').allTextContents(),['Mum','Çizgi','Alan','İşaretli çizgi','Basamaklı çizgi','OHLC çubuk','Boş mum','Heikin Ashi','Baz çizgisi','Fiyat sütunları']);
  for(const type of ['area','ohlc','hollow','heikin','line','markers','stepped','baseline','columns','candles']){
   await menu.selectOption(type);
   assert.equal(await page.evaluate(()=>window.selected),type);
   assert.equal(await page.locator('[data-chart-type="'+type+'"]').getAttribute('aria-pressed'),'true');
  }
  const sym=page.getByRole('button',{name:'EUR/USD',exact:true});
  assert.equal(await sym.isVisible(),true);
  assert.equal(await sym.locator('svg.market-symbol-chip[focusable=false]').count(),2);
  assert.equal(await sym.locator('.market-symbol-badge').getAttribute('aria-hidden'),'true');
  assert.deepEqual(await sym.locator('.market-symbol-chip circle:first-child').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('fill'))),['#2150a9','#f3e9e7']);
  console.log(width+'px: readable ten-type menu and accessible symbol icons.');
  await page.close();
 }
}finally{await browser.close();server.close();}
