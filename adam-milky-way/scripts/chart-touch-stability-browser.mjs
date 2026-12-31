import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {slice,touchHandlers,touchStyle} from './chart-touch-fixture.mjs';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile(process.argv[2]||'src/observatory.js','utf8');
const handlers=await touchHandlers(app);
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,667,844,1440]){
  const page=await browser.newPage({viewport:{width,height:680},hasTouch:true,isMobile:true});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setContent(`<!DOCTYPE html><meta name=viewport content="width=device-width,initial-scale=1">
   <style>body{margin:0}canvas{display:block;width:100vw;height:220px;touch-action:pan-y pinch-zoom}${touchStyle}</style>
   <canvas id=chart></canvas><output id=quote></output><script>
   const byId=id=>document.getElementById(id),chart=byId('chart'),view='bars';
   let bars=[],openBar,visibleBars,chartFrame,chartOffset=0,chartDrag,viewportDrag,hovered,pendingHoverDraw=0,keyboardCandle=null;
   const moveChart=()=>{};
   ${handlers}
   const restingQuote=()=>'resting';
   const position=i=>chartFrame.left+(i+.5)*(chartFrame.right-chartFrame.left)/chartFrame.count,priceY=()=>100;
   function draw(){
    touchPriceAxis.sync();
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
   // Keep a finger down while the data or plot geometry changes.
   const cdp=await page.context().newCDPSession(page);
   const down=x=>cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{id:1,x,y:100}]});
   const up=async()=>{
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   };
   await feed([60,120,180,240],true);
   await down(x(2));await feed([120,180,240,300],true,undefined,true);await up();
   assert.equal(await read(),'180','a tick during a touch cannot select the next candle');
   await down(x(3));await feed([180,240,300,360],true,undefined,true);await up();
   assert.equal(await read(),'300','a forming candle closed before lift stays selected');
   await down(x(2));await feed([180,240,300,360],true,16+(width-76)*.8);await up();
   assert.equal(await read(),'300','resize during contact never changes the candle');
   const opens=await page.evaluate(()=>window.opens);
   await down(x(0));await feed([240,300,360,420],true);await up();
   assert.equal(await read(),'latest','an expired tap cannot choose a replacement');
   assert.equal(await page.evaluate(()=>window.opens),opens,'no shortcuts on the replacement candle');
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
