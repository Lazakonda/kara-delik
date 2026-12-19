import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i,a);return source.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=message></label><button>Sor</button></form><output id=answer></output><canvas width=180 height=100></canvas>
<script type=module>
import {readAdamAnchorDrawing,proveAdamAnchorDrawing,anchorDrawingItem} from '/src/adam-anchor-drawing.js';
import {createGuidedPlayback,paintGuidedPlot,readAdamOverlayRemoval} from '/src/adam-guided-plot.js';
const phrase=(en,tr)=>tr,priceText=String,timeLabel=t=>'Mum '+t;
const form=document.querySelector('form'),answer=document.querySelector('#answer'),c=document.querySelector('canvas').getContext('2d');
const bars=[[300,50,80,20,60],[600,60,85,50,70]],revealed=()=>bars;
const source='biquote',loadedInterval='5',chartFrame={times:[300,600],min:0,max:100};
const marketDrawings={get:()=>({mode:''})},pairWorkspace={isOpen:()=>false},scenarioSpider={stop(){}};
const chartReadingDock={isOpen:()=>true,showChart(){},response(){}};
let symbol='XAU/USD',frame=null,chartQuestion={},layerMostRecent=false,chartOffset=0,feedWarning=false;
const currentSymbol=()=>[symbol],adamChainProof=()=>!feedWarning,
 guidedIdentity=()=>JSON.stringify([symbol,loadedInterval,source,'bars',null,'ready',600]);
const gui={xFor:t=>t===300?30:t===600?150:NaN,yFor:p=>100-p,left:10,right:170,top:5,bottom:96};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const guided=createGuidedPlayback({paint:draw,allowed:()=>!reduced,schedule:fn=>(frame=fn,fn),cancel:()=>{frame=null;}});
function resetGuided(){guided.stop();}
function replyAdam(text){chartQuestion={workspaceReply:text};renderChartAnswer();}
function renderChartAnswer(){if(!chartQuestion.guidedPending)answer.textContent=chartQuestion.workspaceReply??'';}
function draw(){
 c.clearRect(0,0,180,100);c.fillStyle='#fff';c.fillRect(2,2,2,2); // a manually drawn mark
 const active=guided.get();if(!active||active.identity!==guidedIdentity())return;
 const item=anchorDrawingItem(active.anchor.proof,{...gui,title:active.anchor.label});
 active.visible=paintGuidedPlot(c,{frame:active.frame,items:item?[item]:[],box:[10,5,170,96],phrase,animate:!reduced});
}
${take('function startGuided(','function runAdamSavedDrawing(')}
form.addEventListener('submit',e=>{
 e.preventDefault();
 const text=document.querySelector('#message').value,action=readAdamAnchorDrawing(text),remove=readAdamOverlayRemoval(text);
 if(action)runAdamAnchorDrawing(action);
 else if(remove){guided.clear(remove,guidedIdentity(),{animate:true});draw();}
});
window.fixture={
 tick(t){const fn=frame;frame=null;fn?.(t);},
 pixel(x,y){return Math.max(...[[-1,-1],[0,0],[1,0],[0,1]].map(([dx,dy])=>c.getImageData(x+dx,y+dy,1,1).data[3]))>0;},
 setSymbol(s){symbol=s;},running:()=>Boolean(guided.get()?.running),
 clear(){resetGuided();draw();}
};
draw();document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://fixture').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(p))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+p));}catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,reducedMotion] of [[320,'reduce'],[390,'no-preference'],[1440,'no-preference']]){
  const page=await browser.newPage({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500,reducedMotion});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor'}).click();};
  const tick=t=>page.evaluate(t=>window.fixture.tick(t),t);
  const pixel=(x,y)=>page.evaluate(([x,y])=>window.fixture.pixel(x,y),[x,y]);
  await ask('3.650 seviyesine yatay çizgi çiz');assert.match(await page.locator('#answer').textContent(),/Binlik/);
  await ask('65 seviyesine yatay çizgi çiz');
  await tick(0);await tick(855);
  if(reducedMotion==='no-preference')assert.equal(await pixel(145,35),false);
  await tick(1400);assert(await pixel(145,35));
  await ask('9000 seviyesine yatay çizgi çiz');assert.match(await page.locator('#answer').textContent(),/dışında/);
  assert(await pixel(145,35));
  await ask('çizgileri sil');await tick(1500);await tick(2300);
  assert.equal(await pixel(145,35),false);assert(await pixel(2,2));
  await ask('son kapanan muma dikey çizgi çiz');await tick(3000);await tick(4500);
  assert(await pixel(150,65));
  await ask('önceki mumun dibinden son kapanan mumun dibine trend çizgisi çiz');
  await tick(5000);await tick(6450);
  assert(await pixel(90,65));assert.match(await page.locator('#answer').textContent(),/Trend çizgisi/);
  await ask('son kapanan muma dikey çizgi çiz');
  await page.evaluate(()=>window.fixture.setSymbol('EUR/USD'));await tick(7000);await tick(8450);
  assert.equal(await pixel(150,65),false);assert(await pixel(2,2));
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM anchored horizontal, vertical and trend canvas drawing/undo passed at 320/390/1440.');
}finally{await browser.close();server.close();}
