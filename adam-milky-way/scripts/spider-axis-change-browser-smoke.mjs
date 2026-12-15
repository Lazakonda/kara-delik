import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
const axis=src.slice(src.indexOf('function renderAxisStatus()'),src.indexOf('let analysis = null;'));
const markup=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<label>Fiyat ekseni<select id=image-axis-side><option value=auto>Otomatik</option><option value=left>Sol</option><option value=right>Sağ</option></select></label>
<button id=read-axis>Ölçeği tekrar oku</button><p id=axis-status></p><p id=screenshot-traces></p>`;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:740},isMobile:width<500,hasTouch:width<500});
  await page.setContent(markup);
  await page.evaluate(code=>{
    const byId=id=>document.getElementById(id),phrase=(_en,tr)=>tr;
    const view='image',capture={naturalWidth:1200},uploadState='',imageUrl='valid-image';
    const imageAxisTimeoutMs=30000,imageCandles=[],imageEvidence=[],instruments=[];
    let imageAxisRequest=null,automaticAxis=null,axisState='',axisReason=null,screenshotMarket=null;
    let clears=0;
    const clearImageMatch=()=>clears++;
    const draw=()=>{},renderImageScenarios=()=>{},renderMacroSymbol=()=>{},renderSpiderDecision=()=>{},renderImageMatch=()=>{};
    const ocrCancellation=signal=>({signal,timedOut:false,dispose:()=>{}});
    const readImageIdentity=heading=>heading;
    const requests=[];
    const detectImageAxis=(_image,side,_dep,signal)=>new Promise(resolve=>requests.push({side,signal,resolve}));
    const bind={};
    eval(code+';Object.assign(bind,{readScreenshotAxis});');
    const field=byId('image-axis-side');
    field.addEventListener('change',bind.readScreenshotAxis);
    byId('read-axis').addEventListener('click',bind.readScreenshotAxis);
    window.read=bind.readScreenshotAxis;
    window.axisTestStatus=()=>({axisState,automaticAxis,axisReason,screenshotMarket,clears,requests:requests.map(({side,signal})=>[side,signal.aborted])});
    window.answer=(index,side)=>{
      requests[index].resolve({axis:{side,count:index+3},heading:'accepted-'+side,axisReason:''});
    };
    bind.readScreenshotAxis();
  },axis);
  const field=page.locator('#image-axis-side');
  assert(await field.isEnabled(),'axis selector must let the user replace an in-flight read');
  assert(await page.locator('#read-axis').isDisabled(),'same-side retry is not needed while the read is active');
  await field.focus();
  await field.selectOption('left');
  assert(await field.evaluate(el=>el===document.activeElement));
  await page.evaluate(()=>{void window.read();});
  assert.deepEqual((await page.evaluate(()=>window.axisTestStatus())).requests,[['auto',true],['left',false]]);
  await field.selectOption('right');
  await page.evaluate(()=>window.answer(1,'left'));
  let state=await page.evaluate(()=>window.axisTestStatus());
  assert.equal(state.axisState,'reading');
  assert.equal(state.automaticAxis,null);
  await page.evaluate(()=>window.answer(2,'right'));
  await page.waitForFunction(()=>window.axisTestStatus().axisState==='ready');
  await page.evaluate(()=>window.answer(0,'left'));
  state=await page.evaluate(()=>window.axisTestStatus());
  assert.deepEqual(state.requests,[['auto',true],['left',true],['right',false]]);
  assert.equal(state.automaticAxis.side,'right');
  assert.equal(state.automaticAxis.preference,'right');
  assert.equal(state.screenshotMarket,'accepted-right');
  assert.equal(state.clears,4);
  assert.match(await page.locator('#axis-status').textContent(),/sağ eksen/);
  assert(await page.locator('#read-axis').isEnabled());
  await page.close();
  console.log(width+' px: changing the axis supersedes the previous read; late results and duplicate same-axis requests are ignored.');
 }
}finally{await browser.close();}
