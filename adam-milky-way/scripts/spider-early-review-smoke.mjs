import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const take=(start,end)=>app.slice(app.indexOf(start),app.indexOf(end,app.indexOf(start)));
const steps=take('function renderImageNextStep()', 'function renderImageScenarios()')+take('function showImageScenarioOnChart()', 'function runScanReviewAction(');
const fixture=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>button{min-height:44px}#stage{height:130px}canvas{max-width:100%}</style><section id=stage><canvas id=chart width=240 height=110></canvas></section>
<div style="height:1000px"></div>
<button id=launch>Örümcek</button><dialog id=drawer>
<h2>Örümcek okuması</h2><p id=image-scale-summary></p><button id=image-next-step></button><button id=focus hidden aria-pressed=false></button>
</dialog>
<script>
const byId=id=>document.getElementById(id),phrase=(_en,tr)=>tr, reduced={matches:true};
const chart=byId('chart'),stage=byId('stage'),drawer=byId('drawer'),button=byId('image-next-step');
const closeChartDrawer=()=>drawer.close(),openChartDrawer=()=>drawer.showModal(),chooseScreenshotLayer=mode=>{stage.dataset.mode=mode;};
let view='image',axisState='reading',scanPending=false,uploadState='',imageUrl='image-1',imageScenarios={},imageMarks=[{}],priceAnchors=[];
let automaticAxis=null;
const effectivePriceScale=()=>automaticAxis;
${steps}
byId('launch').onclick=()=>{renderImageNextStep();drawer.showModal();};
button.onclick=()=>{ if(button.dataset.action==='review')showImageScenarioOnChart(); };
window.measure=()=>({axisState,scale:automaticAxis,mode:stage.dataset.mode,focus:document.activeElement.id});
window.setReadState=(state,hasScale,busy)=>{axisState=state;automaticAxis=hasScale?{count:4}:null;scanPending=busy;renderImageNextStep();};
</script></html>`;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,height] of [[320,330],[390,760],[1440,900]]){
  const page=await browser.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500});
  await page.setContent(fixture);
  await page.getByRole('button',{name:'Örümcek',exact:true}).click();
  const action=page.locator('#image-next-step');
  assert(await action.isEnabled(),'price recognition must not block visual review');
  assert.equal(await action.textContent(),'Görsel senaryoyu incele');
  assert.equal(await action.getAttribute('aria-describedby'),'image-scale-summary');
  assert.equal(await page.locator('#image-scale-summary').textContent(),'Ölçek okunuyor');
  await action.click();
  await page.waitForFunction(()=>document.activeElement.id==='chart');
  assert.deepEqual(await page.evaluate(()=>window.measure()),{axisState:'reading',scale:null,mode:'estimated',focus:'chart'});
  const size=await page.locator('#stage').boundingBox();assert(size.y>=0&&size.y+size.height<=height+1);
  await page.getByRole('button',{name:'Örümcek',exact:true}).click();
  await page.evaluate(()=>window.setReadState('ready',true,false));
  assert.equal(await action.textContent(),'Senaryoları gör');
  await page.evaluate(()=>window.setReadState('reading',false,true));
  assert(await action.isDisabled(),'visual reading itself is still protected from stale actions');
  await page.close();
  console.log(width+' px: visible scenario can open without price OCR; stays unfabricated and focuses the same image chart.');
 }
}finally{await browser.close();}
