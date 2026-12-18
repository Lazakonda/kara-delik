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
  await page.setContent(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1"><style>${css}</style>
  <section class=chart-meta><dl id=chart-ohlc class=chart-ohlc hidden>
  ${['open','high','low','close','change'].map(k=>'<div><dt>'+k+'</dt><dd id=candle-'+k+'></dd></div>').join('')}
  </dl></section><script>
  const byId=id=>document.getElementById(id),priceText=String,timeLabel=t=>t+' UTC';
  // The inline OHLC fixture has no eligible market scope or open Data Window.
  const view='image',replayEnd=null;
  let language=true;const phrase=(en,tr)=>language?tr:en;
  ${app.slice(from,to)}
  window.paint=(bar,options,tr=true)=>{language=tr;showOHLC(bar,options);};
  </script>`);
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
  await paint(null,{});assert.equal(await context.isVisible(),false);
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+' px: OHLC names the actual candle, open/closed status and preceding time gap without overflow.');
 }
}finally{await browser.close();}
