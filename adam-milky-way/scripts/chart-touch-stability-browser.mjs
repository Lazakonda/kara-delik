import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile(process.argv[2]||'src/observatory.js','utf8');
const viewport=await readFile('src/chart-viewport.js','utf8');
const slice=(source,a,b)=>{const start=source.indexOf(a),end=source.indexOf(b,start+1);assert(start>=0&&end>start);return source.slice(start,end);};
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,667]){
  const page=await browser.newPage({viewport:{width,height:680},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setContent(`<!DOCTYPE html><meta name=viewport content="width=device-width,initial-scale=1">
   <style>body{margin:0}canvas{display:block;width:100vw;height:220px;touch-action:pan-y pinch-zoom}</style>
   <canvas id=chart></canvas><output id=quote></output><script>
   const byId=id=>document.getElementById(id),chart=byId('chart'),view='bars';
   let bars,openBar,visibleBars,chartFrame,chartOffset=0,chartDrag,viewportDrag,hovered,pendingHoverDraw=0,keyboardCandle=null;
   ${slice(viewport,'export function candleIndexAt','export function candleZoomAnchor').replace('export ','')}
   ${slice(app,"chart.addEventListener('pointerdown'", "chart.addEventListener('wheel'")}
   ${slice(app,'function scheduleChartHover()', "chart.addEventListener('pointermove'")}
   const restingQuote=()=>'resting';
   const position=i=>chartFrame.left+(i+.5)*(chartFrame.right-chartFrame.left)/chartFrame.count,priceY=()=>100;
   function draw(){
    const closedBars=bars,bottom=chartFrame.bottom;
    ${slice(app,'    let displayedCandle=last', '    if (activeIndex>=0').replace('let displayedCandle=last','let displayedCandle=visibleBars.at(-1)')}
    chart.dataset.readout=visibleBars[activeIndex]?.[0]??'latest';
    chart.dataset.x=cursor?.x??'';
   }
   function refreshSelection(){
    ${slice(app,'// Capture accepted revisions in the active source and instrument scope.',"    resetTrace();").split('\n').slice(2).join('\n')}
   }
   window.fixture=(times,forming=false,right=innerWidth-60,refresh=false)=>{
    visibleBars=times.map(t=>[t,1,2,0.5,1]);openBar=forming?visibleBars.at(-1):null;
    bars=forming?visibleBars.slice(0,-1):visibleBars;
    chartFrame={left:16,right,top:14,bottom:192,count:visibleBars.length,closedCount:bars.length,times};
    if(refresh)refreshSelection();
    draw();
   };
   </script>`);
   const feed=(times,forming=false,right,refresh=false)=>page.evaluate(([t,f,r,u])=>window.fixture(t,f,r,u),[times,forming,right,refresh]);
   const tap=async(x,y)=>{await page.touchscreen.tap(x,y);await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));};
   const read=()=>page.locator('#chart').getAttribute('data-readout');
   const x=i=>16+(i+.5)*(width-76)/4;
   await feed([60,120,180,240],true);
   await tap(x(2),100);assert.equal(await read(),'180');
   await feed([120,180,240,300],true);assert.equal(await read(),'180','new candle changes positions, not touch selection');
   await feed([120,180,240,300],true,width-100);assert.equal(await read(),'180','selection survives narrower plot');
   await feed([240,300,360,420],true);assert.equal(await read(),'latest','selection clears once no longer visible');
   await tap(x(3),100);assert.equal(await read(),'420');
   await feed([300,360,420,480],true,undefined,true);assert.equal(await read(),'420','forming candle stays selected after closing');
   await tap(width-24,100);assert.equal(await read(),'latest','price axis still clears selection');
   await feed([420,480,540,600],true);assert.equal(await read(),'latest');
   assert.deepEqual(errors,[]);await page.close();
   console.log(width+' px: touch follows the candle timestamp as the chart rolls, resizes, or closes that candle.');
 }
}finally{await browser.close();}
