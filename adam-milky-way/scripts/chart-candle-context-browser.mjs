import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile(process.argv[2]||'src/observatory.js','utf8');
const css=await readFile('src/observatory.css','utf8');
const from=app.indexOf('const ohlcFields'),to=app.indexOf('function priceTickStep',from);
assert(from>=0&&to>from);
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  const html=`<!doctype html><meta charset="utf-8"><meta name=viewport content="width=device-width,initial-scale=1"><style>${css}</style>
  <link rel=stylesheet href="/src/mission-shell.css">
  <select id=lens hidden><option value="5">5</option></select>
  <section class=chart-meta><dl id=chart-ohlc class=chart-ohlc hidden>
  ${['open','high','low','close','change'].map(k=>'<div><dt>'+k+'</dt><dd id=candle-'+k+'></dd></div>').join('')}
  </dl></section><script type=module>
  import {mountCandleDataView,candlePriceLabels,candleChangeText} from './candle-data-view.js?v=100003';
  import {formatMarketPrice} from './quote-integrity.js';
  const byId=id=>document.getElementById(id),timeLabel=t=>t+' UTC';
  let view='image',replayEnd=null;
  const request=1,state='ready',loadedInterval=5,source='CSV',currentSymbol=()=>['SOL/USD'];
  const revealed=()=>[[300,144.001,144.004,144,144.003]];
  const priceText=(n,symbol=currentSymbol()[0])=>formatMarketPrice(n,symbol,n,language?'tr-TR':'en-US');
  let language=true;const phrase=(en,tr)=>language?tr:en;
  ${app.slice(from,to)}
  window.paint=(bar,options,tr=true)=>{language=tr;showOHLC(bar,options);};
  window.showWindow=()=>{
   view='bars';replayEnd=1;
   candleWindow=makeCandleWindow();document.body.append(candleWindow.element);candleWindow.open();
  };
  </script>`;
  await page.route('**/*',async route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/src/fixture.html')return route.fulfill({contentType:'text/html; charset=utf-8',body:html});
   if(!/^\/src\/[a-z-]+\.(js|css)$/.test(path))return route.abort();
   return route.fulfill({contentType:path.endsWith('.css')?'text/css':'text/javascript',body:await readFile('.'+path)});
  });
  await page.goto('https://chart.test/src/fixture.html');
  const paint=(bar,options,tr)=>page.evaluate(([bar,options,tr])=>window.paint(bar,options,tr),[bar,options,tr]);
  const context=page.locator('#candle-reading-context');
  await paint([1200,10,14,8,12],{});
  assert.equal(await context.locator('dt').textContent(),'Kapanmış mum');
  assert.equal(await context.locator('dd').textContent(),'1200 UTC');
  assert.equal(await page.locator('#candle-close').textContent(),'12');
  await paint([1500,11,16,9,15],{forming:true});
  assert.equal(await context.locator('dt').textContent(),'Açık mum');
  assert.equal(await context.locator('dd').textContent(),'1500 UTC');
  await paint([900,4,8,3,7],{gapBefore:true});
  assert.equal(await context.locator('dt').textContent(),'Kapanmış mum');
  assert.equal(await context.locator('dd').textContent(),'900 UTC · Öncesinde zaman boşluğu');
  await paint([900,4,8,3,7],{},false);
  assert.equal(await context.locator('dt').textContent(),'Closed candle');
  assert.equal(await context.locator('dd').textContent(),'900 UTC');
  assert.equal(await context.count(),1);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await page.evaluate(()=>window.showWindow());
  const fields=page.locator('.mw-candle-data-facts dd'),move=page.locator('#candle-change');
  for(const tr of [true,false]){
   for(const up of [true,false]){
    const bar=up?[300,144.001,144.004,144,144.003]:[300,144.003,144.004,144,144.001];
    await paint(bar,{forming:!up},tr);
    const values=bar.slice(1).map(x=>String(x).replace('.',tr?',':'.'));
    assert.deepEqual(await page.locator('#candle-open,#candle-high,#candle-low,#candle-close').allTextContents(),values);
    assert.deepEqual((await fields.allTextContents()).slice(2,6),values);
    assert.equal(await move.textContent(),(up?'+':'−')+(tr?'<%0,01':'<0.01%'));
    assert.equal(await move.getAttribute('data-direction'),up?'up':'down');
    const status=await page.locator('.mw-candle-data-status').innerText();
    assert.match(status,up?/Kapanmış mum|Closed candle/:/Açık mum|Open candle/);
    const gap=tr?'Öncesinde zaman boşluğu':'Time gap before';
    await paint(bar,{forming:!up,gapBefore:true},tr);
    assert.equal(await context.locator('dd').textContent(),'300 UTC · '+gap);
    assert.equal(await page.locator('.mw-candle-data-status').innerText(),status+' · '+gap);
    assert.deepEqual((await fields.allTextContents()).slice(2,6),values);
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    await paint(bar,{forming:!up},tr);
    assert.equal(await page.locator('.mw-candle-data-status').innerText(),status);
   }
   await paint([300,144.001,144.004,144,144.001],{},tr);
   assert.equal(await move.textContent(),tr?'%0':'0%');
   assert.equal(await move.getAttribute('data-direction'),'');
   await paint([300,1e-6,1.2e-6,8e-7,1.1e-6],{},tr);
   assert.equal(await page.locator('#candle-low').textContent(),tr?'0,0000008':'0.0000008');
   assert.equal((await fields.allTextContents())[4],tr?'0,0000008':'0.0000008');
   assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  }
  await paint(null,{});assert.equal(await context.isVisible(),false);
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+' px: OHLC names the actual candle, open/closed status and preceding time gap without overflow.');
 }
}finally{await browser.close();}

await import('./candle-table-browser.mjs');
