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
 for(const width of [320,390,1440]){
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
  ${slice(viewport,'const clamp=','export function chartDiscontinuities')}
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
  for(const [key,expected] of [['ArrowRight','20'],['ArrowRight','20'],['ArrowLeft','10']]){
    await page.keyboard.press(key);
    assert.equal(await chart.getAttribute('data-readout'),expected,'only closed candles are selectable');
  }
  const ignored=await chart.evaluate(el=>{
    const snapshot=()=>[el.dataset.readout,document.querySelector('#reading').textContent,
      document.querySelector('#quote').textContent,document.activeElement===el];
    const cases=[];
    for(const [mode,init] of Object.entries({composing:{isComposing:true},legacy:{keyCode:229},consumed:{}})){
      for(const key of ['Home','End','ArrowLeft','ArrowRight','Escape']){
        const fromStart=key==='End'||key==='ArrowRight';
        el.dispatchEvent(new KeyboardEvent('keydown',{key:fromStart?'Home':'End',cancelable:true}));
        const before=snapshot();
        const event=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,...init});
        if(mode==='consumed')event.preventDefault();
        el.dispatchEvent(event);
        cases.push({mode,key,start:fromStart?'10':'20',before,after:snapshot(),prevented:event.defaultPrevented});
      }
    }
    return cases;
  });
  for(const {mode,key,start,before,after,prevented} of ignored){
    assert.equal(before[0],start);
    assert.deepEqual(before.slice(2),['selected',true]);
    assert.deepEqual(after,before,mode+' '+key+' must not change the selection or reading');
    assert.equal(prevented,mode==='consumed',mode+' '+key+' must remain with its owner');
  }
  assert.deepEqual(errors,[]);await page.close();
  console.log(width+' px: closed-candle arrows and Escape passed; '+ignored.length+' IME or consumed key events left selection and focus intact.');
 }
}finally{await browser.close();}
