import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const range=(a,b)=>source.slice(source.indexOf(a),source.indexOf(b,source.indexOf(a)+1));
const handlers=range("chart.addEventListener('pointerdown', (event) => {\n  if (view === 'image'","function getGestureFrame()");
assert(handlers.includes('chartOrbit?.open'));
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<link rel=stylesheet href=/src/observatory.css>
<style>canvas{width:100%;height:480px;display:block;touch-action:none}</style>
<select id=lens><option value=1>1 dk</option><option value=5 selected>5 dk</option><option value=15>15 dk</option><option value=30>30 dk</option><option value=60>1 sa</option><option value=240>4 sa</option><option value=1440>1 gün</option><option value=10080>1 hf</option></select>
<canvas id=chart tabindex=0></canvas><nav id=rail></nav>
<script type=module>
import {mountChartOrbit} from '/src/chart-orbit-menu.js';
import {freezeRegressionSelection} from '/src/chart-object-geometry.js';
import {mountMarketDrawingTools,createMarketDrawingState,paintManualMarketDrawings} from '/src/manual-market-drawings.js';
const chart=document.querySelector('canvas'), lens=document.querySelector('select');
const byId=id=>document.getElementById(id), phrase=(en,tr)=>tr;
const marketDrawings=createMarketDrawingState();marketDrawings.setScope('single');
const chartFrame={left:2,right:chart.clientWidth-35,top:2,bottom:470,min:40,max:80,times:Array.from({length:24},(_,i)=>(i+1)*300)};
let cut=false;window.toggleGap=value=>{cut=value;};
const candles=chartFrame.times.map((time,i)=>{const p=48+i*.2+(i%3)*.7;return [time,p,p+1,p-1,p+.15]});
const drawingTools=mountMarketDrawingTools({canvas:chart,rail:byId('rail'),phrase,getFrame:()=>chartFrame,state:marketDrawings,redraw:()=>{},
 channelEvidence:scope=>freezeRegressionSelection(cut?candles.filter((_,i)=>i!==8):candles,{...scope,interval:5,cutoff:8000})});
let view='bars',bars=[1],chartDrag=null,viewportDrag=null,chartOffset=0,hovered=null;
const candleIndexAt=(frame,x)=>x>=frame.left&&x<frame.right?Math.floor(x/frame.right*23):-1;
const scheduleChartHover=()=>{};
let changed=0;
lens.addEventListener('change',()=>changed++);
const chartOrbit=mountChartOrbit({canvas:chart,lens,phrase,canOpen:()=>!marketDrawings.get().mode,selectObject:id=>drawingTools.chooseMode(id),indicators:()=>{},openTools:()=>{}});
${handlers}
window.arcDraw=(priceScale,timeScale)=>{
 const item=marketDrawings.get().items.find(i=>i.kind==='fibarcs');
 const ctx=chart.getContext('2d'), found=[], previous=ctx.ellipse;
 ctx.ellipse=function(...p){found.push(p);return previous.apply(this,p);};
 try{
   paintManualMarketDrawings(ctx,{frame:chartFrame,getBarIndex:t=>chartFrame.times.indexOf(t),first:0,position:i=>15+i*timeScale,priceY:p=>900-p*priceScale},{scope:'single',items:[item]});
 }finally{ctx.ellipse=previous;}
 return {found,item};
};
window.gannDraw=(kind,ys,xs)=>{
 const item=marketDrawings.get().items.find(i=>i.kind===kind);
 const ctx=chart.getContext('2d'), found=[];
 const move=ctx.moveTo,line=ctx.lineTo;
 let start;
 ctx.moveTo=function(x,y){start=[x,y];return move.call(this,x,y);};
 ctx.lineTo=function(x,y){found.push([start,[x,y]]);return line.call(this,x,y);};
 try{
   paintManualMarketDrawings(ctx,{frame:chartFrame,getBarIndex:t=>chartFrame.times.indexOf(t),first:0,position:i=>15+i*xs,priceY:p=>900-p*ys},{scope:'single',items:[item]});
 }finally{ctx.moveTo=move;ctx.lineTo=line;}
 return {found,item};
};
window.verify=()=>({changed,...marketDrawings.get()});
</script>`;
const server=createServer(async(req,res)=>{
 try{
   const name=new URL(req.url,'http://localhost').pathname;
   if(name==='/'){res.setHeader('Content-Type','text/html');res.end(html);return;}
   if(!/^\/src\/[a-z0-9.-]+\.(js|css)$/i.test(name)){res.writeHead(404).end();return;}
   res.setHeader('Content-Type',name.endsWith('.css')?'text/css':'text/javascript');
   res.end(await readFile('.'+name));
 }catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try {
 for(const width of [320,390,1440]){
   const page=await browser.newPage({viewport:{width,height:720},hasTouch:width<500,isMobile:width<500,reducedMotion:'reduce'});
   const errors=[]; page.on('pageerror',e=>errors.push(e.message));
   page.setDefaultTimeout(4500);
   await page.goto('http://127.0.0.1:'+server.address().port);
   await page.waitForFunction(()=>Boolean(window.verify));
   const tap=(x,y)=>width<500?page.touchscreen.tap(x,y):page.mouse.click(x,y);
   const y=(await page.locator('canvas').boundingBox()).y;
   const popup=page.locator('.chart-orbit');
   await tap(24,y+18);await popup.waitFor({state:'visible'});
   assert.equal(await popup.locator('.chart-orbit-art').getAttribute('aria-hidden'),'true');
   assert.equal(await popup.locator('[aria-pressed=true]').textContent(),'5 dk');
   assert.equal(await popup.locator('[data-orbit-tool] svg').count(),3);
   assert.equal(await popup.getByRole('button',{name:'Kısayolları kapat'}).textContent(),'Yörünge');
   const geometry=await popup.locator('button').evaluateAll(nodes=>nodes.map(node=>{const b=node.getBoundingClientRect();return [b.x,b.y,b.width,b.height];}));
   assert(geometry.every(([x,y,w,h])=>x>=0&&y>=0&&x+w<=width&&y+h<=720&&w>=43&&h>=43));
   assert.equal(await popup.evaluate(node=>getComputedStyle(node).animationName),'none');
   if(process.env.ADAM_ORBIT_PREVIEW){
     await page.evaluate(()=>{
       document.documentElement.style.background='#0d1217';
       const canvas=document.getElementById('chart');
       const ctx=canvas.getContext('2d');canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;
       ctx.fillStyle='#11171a';ctx.fillRect(0,0,canvas.width,canvas.height);
       ctx.strokeStyle='#222e35';ctx.lineWidth=1;
       for(let y=35;y<canvas.height;y+=52){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(canvas.width,y);ctx.stroke();}
       for(let x=20;x<canvas.width;x+=56){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,canvas.height);ctx.stroke();}
       for(let i=0;i<Math.floor((canvas.width-30)/13);i++){
         const x=15+i*13,y=200+50*Math.sin(i*.22)+30*Math.sin(i*.9),open=y+(i%7-3)*4,close=y+(i%9-4)*3;
         ctx.strokeStyle=ctx.fillStyle=open>close?'#2eaa9b':'#d46472';ctx.beginPath();ctx.moveTo(x,Math.min(open,close)-8);ctx.lineTo(x,Math.max(open,close)+10);ctx.stroke();
         ctx.fillRect(x-3,Math.min(open,close),6,Math.max(2,Math.abs(close-open)));
       }
     });
     await page.screenshot({path:process.env.ADAM_ORBIT_PREVIEW+'-'+width+'.png'});
     await page.close();
     continue;
   }
   const box=await popup.boundingBox();assert(box.x>=0&&box.x+box.width<=width);
   await popup.locator('[data-orbit-interval="15"]').click();
   assert.equal(await page.locator('#lens').inputValue(),'15');assert.equal(await page.evaluate(()=>window.verify().changed),1);
   await page.locator("#chart").scrollIntoViewIfNeeded(); const freshY=(await page.locator("#chart").boundingBox()).y; await tap(44,freshY+78);await popup.locator('[data-orbit-objects]').click();
   assert.equal(await popup.locator('[data-chart-object]').count(),30);
   await popup.locator('[data-chart-object=triangle]').click();await popup.waitFor({state:'hidden'});
   await tap(45,freshY+110);await tap(70,freshY+130);await tap(100,freshY+100);
   assert.equal(await page.evaluate(()=>window.verify().items[0]?.kind),'triangle');
   await popup.waitFor({state:'hidden'});
   for(const [tool,anchors] of [['fibtime',[[43,100],[67,125]]],['fibfan',[[45,108],[86,128]]],['fibarcs',[[47,110],[93,133]]],['gannline',[[47,108],[93,155]]],['gannfan',[[47,108],[93,155]]],['ganngrid',[[47,108],[93,155]]],['andrews',[[47,114],[75,102],[110,146]]],['elliott5',[[43,130],[65,100],[85,120],[107,80],[129,96],[151,68]]],['elliott3',[[44,100],[68,139],[89,120],[111,153]]],['cycle',[[45,100],[73,130]]],['fibchannel',[[48,110],[80,92],[112,130]]]]){
     const base=(await page.locator('#chart').boundingBox()).y;
     await tap(45,base+80);
     await popup.locator('[data-orbit-objects]').click();
     await popup.locator('[data-chart-object='+tool+']').click();
     await popup.waitFor({state:'hidden'});
     const plot=await page.locator('#chart').boundingBox();
     await page.waitForFunction(id=>window.verify().mode===id,tool);
     for(const [x,y] of anchors){
       const px=tool.startsWith('elliott')?x*plot.width/320:x,py=plot.y+y;
       await page.waitForFunction(([x,y])=>document.elementFromPoint(x,y)?.id==='chart',[px,py]);
       await tap(px,py);
     }
     assert.equal(await page.evaluate(()=>window.verify().items.at(-1)?.kind),tool);
   }

   for(const [ys,xs] of [[10,18],[17,11]]){
     const {found,item}=await page.evaluate(([ys,xs])=>window.arcDraw(ys,xs),[ys,xs]);
     assert.equal(found.length,3,'real Canvas received three arcs');
     for(const [i,shape] of found.entries()){
       const [x,y,rx,ry,,begin]=shape, r=[.382,.5,.618][i],phi=begin+Math.PI/2;
       assert(Math.abs(x+rx*Math.cos(phi)-(15+(item.b.time/300-1)*xs+(item.a.time-item.b.time)/300*xs*r))<1e-8);
       assert(Math.abs(y+ry*Math.sin(phi)-(900-item.b.price*ys+(item.b.price-item.a.price)*ys*r))<1e-8);
     }
   }
   for(const type of ['gannline','gannfan','ganngrid'])for(const [ys,xs] of [[10,18],[17,11]]){
     const {found,item}=await page.evaluate(([type,ys,xs])=>window.gannDraw(type,ys,xs),[type,ys,xs]);
     const expected=(item.b.price-item.a.price)/(item.b.time-item.a.time)*300;
     const slopes=found.map(([[x1,y1],[x2,y2]])=>-(y2-y1)/(x2-x1)*xs/ys);
     if(type==='gannline')assert.equal(slopes.length,1);
     if(type==='gannfan')assert.equal(slopes.length,9);
     if(type==='ganngrid'){
       assert(slopes.length>1&&slopes.length<=24);
       assert(slopes.some(p=>p>0)&&slopes.some(p=>p<0));
       assert(slopes.every(p=>Math.abs(Math.abs(p)-Math.abs(expected))<1e-8));
     }
     assert(slopes.some(p=>Math.abs(p-expected)<1e-8));
   }
   await tap(46,y+92);
   await popup.locator('[data-orbit-objects]').click();
   await popup.locator('[data-chart-object=text]').click();
   const note=page.getByRole('dialog',{name:'Grafiğe not ekle'});
   await note.getByRole('textbox').fill('ICT teyit');
   await note.getByRole('button',{name:'Grafikte yerini seç'}).click();
   await note.waitFor({state:'hidden'});
   await tap(72,y+128);
   let marked=await page.evaluate(()=>window.verify().items.at(-1));
   assert.equal(marked.kind,'text');assert.equal(marked.text,'ICT teyit');
   const chartWidth=(await page.locator('#chart').boundingBox()).width;
   const channelX=(n)=>Math.round(Math.min(chartWidth-38,Math.max(20,chartWidth*n)));
   for(const tool of ['regression','stddev']){
     await tap(46,y+92);await popup.locator('[data-orbit-objects]').click();
     await popup.locator('[data-chart-object='+tool+']').click();
     await tap(channelX(.15),y+120);await tap(channelX(.55),y+143);
     const item=await page.evaluate(()=>window.verify().items.at(-1));
     assert.equal(item.kind,tool);assert(item.width>0);assert(item.b.time>item.a.time);
   }
   await page.evaluate(()=>window.toggleGap(true));
   await tap(46,y+92);await popup.locator('[data-orbit-objects]').click();
   await popup.locator('[data-chart-object=regression]').click();
   await tap(channelX(.15),y+120);await tap(channelX(.55),y+143);
   assert.equal(await page.evaluate(()=>window.verify().mode),'regression');
   assert.match(await page.locator('.plot-drawing-help').textContent(),/üç ardışık/);
   await page.locator('#chart').press('Escape');
   await page.evaluate(()=>window.toggleGap(false));
   await page.mouse.move(70,y+150);await page.mouse.down();await page.mouse.move(140,y+170);await page.mouse.up();
   assert.equal(await popup.isVisible(),false);
   await page.locator('#chart').focus();await page.keyboard.press('Shift+F10');await popup.waitFor({state:'visible'});
   await page.keyboard.press('Escape');await popup.waitFor({state:'hidden'});
   assert.deepEqual(errors,[]);
   await page.close();
 }
 console.log('Orbital shortcuts and three-point tools passed on 320/390/1440 Chromium, with touch, mouse, keyboard and drag isolation.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
