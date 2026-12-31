import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const js=await readFile(process.argv[2]||'src/observatory.js','utf8');
const viewport=await readFile('src/chart-viewport.js','utf8');
const slice=(source,a,b)=>{
 const start=source.indexOf(a),end=source.indexOf(b,start+1);
 assert(start>=0&&end>start);return source.slice(start,end);
};
const labels=slice(await readFile('src/candle-data-view.js','utf8'),'export function candlePriceLabels','export function candleChangeText').replace('export ','');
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
  const bars=[[10,1,3,0,2],[20,2,4,1,3],[30,3,5,2,4]],chartFrame={first:0,count:3,closedCount:2};
  const restingQuote=()=> 'resting',phrase=(_,tr)=>tr,timeLabel=String,priceText=String,closedBars=bars.slice(0,2);
  function draw(){
    const gapBeforeIndex=()=>false;
    ${effectiveSelection}
    chart.dataset.readout=String(keyboardCandle);
    if(keyboardIndex>=0)byId('quote').textContent='selected';
  }
  ${labels}
  ${choose}
  ${handler}
  let escaped=0;document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!event.defaultPrevented)escaped++;});
  window.escapes=()=>escaped;
  </script>`);
  const chart=page.locator('#chart');
  await chart.focus();await page.keyboard.press('End');
  assert.match(await page.locator('#reading').textContent(),/Kapanmış mum · 20/);
  assert.equal(await page.locator('#quote').textContent(),'selected');
  await page.keyboard.press('Escape');
  assert.equal(await page.locator('#reading').textContent(),'','Escape dismisses selected candle');
  assert.equal(await chart.getAttribute('data-readout'),'null');
  assert.equal(await page.locator('#quote').textContent(),'resting');
  assert(await chart.evaluate(el=>document.activeElement===el));
  assert.equal(await page.evaluate(()=>escapes()),0,'only a consumed Escape is prevented');
  await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>escapes()),1);
  await page.keyboard.press('Home');assert.match(await page.locator('#reading').textContent(),/Kapanmış mum · 10/);
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+' px: Escape clears keyboard candle readout, preserves focus and leaves unused Escape alone.');
 }
}finally{await browser.close();}
