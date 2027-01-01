import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'node:http';
const source=await readFile('./src/observatory.js','utf8');
const start=source.indexOf('function getGestureFrame(){');
const end=source.indexOf('function scheduleChartHover()',start);
assert(start>0&&end>start);
const embedded=source.slice(start,end);
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
const html=`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="stylesheet" href="/src/observatory.css"><style>body{margin:0;height:1600px}.chart-stage{width:min(100vw,800px);height:500px}#chart{width:min(100vw,800px);height:500px;touch-action:pan-y}</style>
<div class="chart-stage"><canvas id="chart" class="market-chart"></canvas></div>
<script type="module">
import {mountChartGestures,mountTouchPriceAxis,chartGestureZone,scaleChartPrices} from '/src/chart-gestures.js';
import {candleZoomAnchor,anchoredChartOffset} from '/src/chart-viewport.js';
import {paddedZoom} from '/src/chart-inspection.js';
const chart=document.querySelector('#chart'),bars=Array(500).fill(0),marketDrawings={get:()=>({mode:false})};
const view='bars',replayEnd=null;
let gestureScope='BTC/5';const studyScope=()=>gestureScope;
window.switchGestureScope=()=>{gestureScope='ETH/60';manualPriceRange=null;manualChartWindow=null;draw();};
let chartDrag=null,hovered=null,manualChartWindow=null,manualPriceRange=null,chartOffset=0;
const chartWindow=()=>manualChartWindow??60;
let chartFrame=null,touchPriceAxis=null;
function draw(){
 const frame={left:16,top:14,right:chart.clientWidth-63,bottom:chart.clientHeight-28,min:manualPriceRange?.min??90,max:manualPriceRange?.max??110,count:chartWindow(),closedCount:chartWindow(),first:500-chartWindow()-chartOffset};
 chartFrame=frame;touchPriceAxis?.sync();
 window.snapshot={count:frame.count,first:frame.first,min:frame.min,max:frame.max,scroll:scrollY};
}
function moveChart(offset){chartOffset=offset;draw();}
function changeZoom(){draw();}
const currentOpenCandle=()=>null;
${embedded}
draw();window.ready=true;</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/')return res.writeHead(200,{'content-type':'text/html'}).end(html);
 if(!/^\/src\/[a-z-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
 try{const data=await readFile('.'+path);res.writeHead(200,{'content-type':path.endsWith('.css')?'text/css':'text/javascript'}).end(data);}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
try{
 const url='http://127.0.0.1:'+server.address().port;
 // Keep a real two-finger browser gesture active while injecting a stray
 // contact. CDP ends all contacts together, so release just the extra by ID.
 const deviations=[];
 for(const width of [320,390,820]){
  let anchor;
  for(const end of ['normal','pointerup','pointercancel','lostpointercapture']){
   const mobile=await browser.newPage({viewport:{width,height:660},isMobile:true,hasTouch:true});
   const input=await mobile.context().newCDPSession(mobile);
   await mobile.goto(url);await mobile.waitForFunction(()=>window.ready);
   const send=(type,a,b)=>input.send('Input.dispatchTouchEvent',{type,
    touchPoints:type==='touchEnd'?[]:[{id:1,x:a,y:220},{id:2,x:b,y:220}]});
   await send('touchStart',95,165);
   await send('touchMove',80,180);
   await mobile.waitForFunction(()=>snapshot.count===42);
   if(end!=='normal')await mobile.evaluate(end=>{
    const canvas=document.querySelector('#chart');
    for(const type of ['pointerdown','pointermove',end]){
     canvas.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,button:0,
      pointerId:999,pointerType:'touch',clientX:type==='pointermove'?190:133,clientY:160}));
    }
   },end);
   await send('touchMove',30,230);
   await send('touchEnd');
   await mobile.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
   const [count,first,min,max,scroll,scale]=await mobile.evaluate(()=>
    [snapshot.count,snapshot.first,snapshot.min,snapshot.max,scrollY,visualViewport.scale]);
   if(end==='normal')anchor=first;
   if(count!==21||first!==anchor||min!==90||max!==110||scroll!==0||scale!==1)
    deviations.push({width,end,count,first,anchor,min,max,scroll,scale});
   await mobile.close();
  }
 }
 assert.deepEqual(deviations,[],'extra contacts must not interrupt the original 60 to 42 to 21 candle pinch');
 console.log('Pinch continuity and anchor at 320/390/820: baseline and three extra-contact endings passed.');
 const page=await browser.newPage({viewport:{width:1000,height:680}});
 await page.goto(url);await page.waitForFunction(()=>window.ready);
 await page.mouse.move(350,210);await page.mouse.wheel(0,-120);
 await page.waitForFunction(()=>snapshot.count<60);
 const zoomed=await page.evaluate(()=>snapshot);
 assert.equal(zoomed.scroll,0);
 await page.mouse.wheel(0,120);await page.waitForFunction(n=>snapshot.count>n,zoomed.count);
 await page.mouse.move(400,485);await page.mouse.down();await page.mouse.move(520,485,{steps:8});await page.mouse.up();
 assert((await page.evaluate(()=>snapshot.count))>60);
 await page.mouse.dblclick(515,485);await page.waitForFunction(()=>snapshot.count===60);
 await page.mouse.move(765,210);await page.mouse.down();await page.mouse.move(765,125,{steps:8});await page.mouse.up();
 assert((await page.evaluate(()=>snapshot.max-snapshot.min))<20);
 await page.mouse.dblclick(765,160);await page.waitForFunction(()=>snapshot.max-snapshot.min===20);
 await page.mouse.move(765,210);await page.mouse.down();
 await page.evaluate(()=>switchGestureScope());
 await page.mouse.move(765,125,{steps:8});await page.mouse.up();
 assert.equal(await page.evaluate(()=>snapshot.max-snapshot.min),20,'previous chart axis gesture must not scale new chart');
 await page.mouse.move(765,210);await page.mouse.down();await page.mouse.move(765,125,{steps:8});await page.mouse.up();
 assert((await page.evaluate(()=>snapshot.max-snapshot.min))<20,'new chart axis drag works');
 await page.close();
 const touch=await browser.newPage({viewport:{width:390,height:660},isMobile:true,hasTouch:true});
 const cdp=await touch.context().newCDPSession(touch);
 await touch.goto(url);await touch.waitForFunction(()=>window.ready);
 const event=(type,points)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points.map(([id,x,y])=>({id,x,y}))});
 await event('touchStart',[[1,125,220],[2,195,220]]);
 await event('touchMove',[[1,85,220],[2,245,220]]);
 await event('touchMove',[[1,65,220],[2,265,220]]);
 await event('touchEnd',[]);
 await touch.waitForFunction(()=>snapshot.count<42);
 assert.equal(await touch.evaluate(()=>visualViewport.scale),1);
 await event('touchStart',[[1,65,220],[2,265,220]]);
 await event('touchMove',[[1,125,220],[2,195,220]]);
 await event('touchEnd',[]);
 await touch.waitForFunction(()=>snapshot.count>42);
 const rail=touch.locator('.chart-touch-price-axis');
 assert.equal(await rail.evaluate(el=>getComputedStyle(el).touchAction),'none');
 assert.equal(await touch.locator('#chart').evaluate(el=>getComputedStyle(el).touchAction),'pan-y');
 const before=await touch.evaluate(()=>snapshot);
 await event('touchStart',[[1,370,235]]);
 await event('touchMove',[[1,370,195]]);
 await event('touchMove',[[1,370,135]]);
 await event('touchEnd',[]);
 await touch.waitForFunction(()=>snapshot.max-snapshot.min<16);
 const squeezed=await touch.evaluate(()=>snapshot);
 assert.equal(squeezed.count,before.count);
 assert.equal(squeezed.scroll,before.scroll);
 for(let i=0;i<2;i++){await event('touchStart',[[1,370,220]]);await event('touchEnd',[]);}
 await touch.waitForFunction(()=>snapshot.max-snapshot.min===20);
 await event('touchStart',[[1,370,235]]);
 await touch.evaluate(()=>switchGestureScope());
 await event('touchMove',[[1,370,135]]);await event('touchEnd',[]);
 assert.equal(await touch.evaluate(()=>snapshot.max-snapshot.min),20,'previous touch price drag cannot affect new chart');
 await event('touchStart',[[1,370,235]]);await event('touchMove',[[1,370,135]]);await event('touchEnd',[]);
 await touch.waitForFunction(()=>snapshot.max-snapshot.min<16);
 console.log('Mobile right price rail: one finger changes only the price scale; double tap resets.');
 console.log('Mouse wheel without Ctrl, two-finger pinch, both axis drags and axis double-click resets passed.');
 await touch.close();
}finally{await browser.close();server.close();}
