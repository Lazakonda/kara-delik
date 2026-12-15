import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile(process.argv[2]||'src/observatory.js','utf8');
const viewport=await readFile('src/chart-viewport.js','utf8');
const slice=(source,a,b)=>{
 const start=source.indexOf(a),end=source.indexOf(b,start+1);
 assert(start>=0&&end>start);return source.slice(start,end);
};
const handlers=slice(app,"chart.addEventListener('pointerdown'", "chart.addEventListener('wheel'");
const hoverUpdate=slice(app,'function scheduleChartHover()', "chart.addEventListener('pointermove'");
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,667]){
  const page=await browser.newPage({viewport:{width,height:680},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setContent(`<!doctype html><meta name=viewport content="width=device-width, initial-scale=1">
  <style>body{margin:0}canvas{display:block;width:100vw;height:220px;touch-action:pan-y pinch-zoom}</style>
  <canvas id=chart></canvas><output id=quote>resting</output><script>
  const byId=id=>document.getElementById(id),chart=byId('chart'),view='bars',bars=[[1]],chartOffset=0;
  let chartDrag,viewportDrag,hovered,pendingHoverDraw=0;
  const chartFrame={left:16,right:innerWidth-60,top:14,bottom:192,count:20,closedCount:19,times:Array.from({length:20},(_,i)=>i*60)};
  ${slice(viewport,'export function candleIndexAt','export function candleZoomAnchor').replace('export ','')}
  const restingQuote=()=>hovered?'selected':'resting',draw=()=>{chart.dataset.readout=restingQuote();};
  ${hoverUpdate}
  ${handlers}
  </script>`);
  const tap=async(x,y)=>{await page.touchscreen.tap(x,y);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
  const read=()=>page.locator('#quote').textContent();
  await tap(110,120);assert.equal(await read(),'selected');
  await tap(width-24,120);assert.equal(await read(),'resting','tap on price axis clears previous touch selection');
  await tap(110,120);assert.equal(await read(),'selected');
  await tap(110,209);assert.equal(await read(),'resting','tap on time axis clears previous touch selection');
  await tap(110,120);
  await page.locator('#chart').dispatchEvent('pointercancel',{pointerType:'touch',pointerId:99,isPrimary:true});
  assert.equal(await read(),'selected','a cancelled gesture is not interpreted as a tap');
  assert.deepEqual(errors,[]);
  await page.close();console.log(width+' px: touch selects inside the plot and clears on either axis.');
 }
}finally{await browser.close();}
