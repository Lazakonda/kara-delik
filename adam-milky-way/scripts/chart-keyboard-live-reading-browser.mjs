import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const js=await readFile(process.argv[2]||'src/observatory.js','utf8');
const viewport=await readFile('src/chart-viewport.js','utf8');
const slice=(source,a,b)=>{
 const start=source.indexOf(a),end=source.indexOf(b,start+1);
 assert(start>=0&&end>start);return source.slice(start,end);
};
const handler=slice(js,"chart.addEventListener('keydown'", "chart.addEventListener('blur'");
const effectiveSelection=slice(js,'    const keyboardIndex=document.activeElement','    let cursor=hovered;');
const choose=slice(viewport,'export function keyboardCandleChoice','// The revealed series').replace('export ','');
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:720}});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setContent(`<!doctype html><meta name=viewport content="width=device-width,initial-scale=1">
  <canvas id=chart tabindex=0></canvas><output id=quote>resting</output><output id=reading aria-live=polite></output><script>
  const byId=id=>document.getElementById(id),chart=byId('chart'),candleKeyboardStatus=byId('reading'),view='bars';
  let keyboardCandle=null,hovered=null;
  let bars=[[10,1,3,0,2],[20,2,4,1,3]],closedBars=bars;
  const chartFrame={first:0,count:2,closedCount:2};
  const restingQuote=()=> 'resting',phrase=(_,tr)=>tr,timeLabel=String,priceText=String;
  function draw(){
    ${effectiveSelection}
    chart.dataset.readout=String(keyboardIndex>=0?closedBars[keyboardIndex][0]:'latest');
    if(keyboardIndex>=0)byId('quote').textContent='selected';
  }
  window.refresh=next=>{closedBars=bars=next;draw();};
  ${choose}
  ${handler}
  let escaped=0;document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented)escaped++;});
  window.escapes=()=>escaped;
  </script>`);
  const chart=page.locator('#chart');
  await chart.focus();await page.keyboard.press('Home');
  const reading=page.locator('#reading');
  assert.match(await reading.textContent(),/Kapanmış mum · 10/);
  await page.evaluate(()=>window.refresh([[10,1,5,0,4],[20,2,4,1,3]]));
  assert.match(await reading.textContent(),/Kapanış 4/,'when the provider corrects a selected candle, the accessible reading must match');
  await page.evaluate(()=>window.refresh([[20,2,4,1,3],[30,3,5,2,4]]));
  assert.equal(await chart.getAttribute('data-readout'),'latest');
  assert.equal(await reading.textContent(),'','offscreen candle is no longer being read');
  await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>escapes()),1,'stale selection must not consume Escape');
  await page.keyboard.press('End');assert.match(await reading.textContent(),/Kapanmış mum · 30/);
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+' px: Keyboard reading follows provider corrections and releases Escape when its candle leaves the plot.');
 }
}finally{await browser.close();}
