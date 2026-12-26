import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i,a);return source.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=message></label><button>Sor</button></form>
<p id=answer role=status></p><canvas width=180 height=100></canvas>
<script type=module>
import {createGuidedPlayback,paintGuidedPlot,structureExamples} from '/src/adam-guided-plot.js';
import {describeFvgEvidence} from '/src/adam-fvg-evidence.js';
import {readAdamChartClarification} from '/src/chart-object-catalog.js';
import {readFive} from '/src/adam-five.js';
import {adamChartDrawingProof} from '/src/adam-chart-reference.js';
const phrase=(en,tr)=>tr,priceText=String;
const form=document.querySelector('form'),answer=document.querySelector('#answer'),canvas=document.querySelector('canvas').getContext('2d');
const chartTabOwner=()=>currentSymbol()[0],objectTreeCurrentKey=String;
const loadedInterval=5,view='bars',state='ready',request=1,marketRevision=0,chartBroker='';
const byId=()=>({value:'5'}),pairWorkspace={isOpen:()=>false},visibleCandleEnd=()=>revealed().length-chartOffset;
const currentSymbol=()=>['XAU/USD'],name='XAU/USD',cadence=300,
 visible=[[0,2,3,1,2],[300,4,5,3,4],[600,7,8,6,7]],mark=['fvg',6,'FVG',0,3];
let chartQuestion={study:'fvg'},source='biquote',replayEnd=null,chartOffset=0,manualPriceRange=null;
let frame=null,shown=0,layerMostRecent=false,chain=null,pointerAt=null;
const fillText=canvas.fillText.bind(canvas);
canvas.fillText=(text,x,y)=>{if(text==='ADAM')pointerAt=canvas.getTransform().transformPoint({x,y}).x;fillText(text,x,y);};
let evidence=true;
const pendingText=[];
const chartWindow=()=>30, guidedIdentity=()=>JSON.stringify(['XAU/USD','5',source,'bars',replayEnd,'ready',600]);
const chartReadingDock={isOpen:()=>true,showChart(){shown++;},response:(kind,label)=>pendingText.push(kind+' '+label)};
const scenarioSpider={stop(){}},present=(s)=>answer.textContent=s,activeAdamStudyMark=()=>mark,revealed=()=>evidence?visible:visible.slice(0,2);
const guided=createGuidedPlayback({paint:draw,allowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,
 schedule:fn=>(frame=fn,fn),cancel:()=>{frame=null;}});
function resetGuided(){guided.stop();}
function draw(){
 pointerAt=null;canvas.clearRect(0,0,180,100);
 const active=guided.get();if(!active||active.identity!==guidedIdentity())return;
 active.visible=paintGuidedPlot(canvas,{frame:active.frame,items:[{x:12,end:160,y:40,base:60,title:'FVG'}],
  box:[0,0,180,100],phrase,animate:true});
}
${take('function currentAdamChartDrawingProof(','function runAdamReferencedStudyDrawing(')}
${take('function startGuided(','function runAdamWorkspace(')}
function renderChartAnswer(){
 if(chartQuestion.guidedPending)return;
 const visible=revealed(),fvg=true,gapProof=describeFvgEvidence(mark,visible,cadence);
 ${take("    if(chartQuestion.verifiedStudyOnly&&(fvg?!gapProof:!verifiedBreak)){","    const level=priceText(mark[1]);")}
 present(chartQuestion.study?'FVG':'Kapsam değişti');
}
form.addEventListener('submit',e=>{
 e.preventDefault();const input=document.querySelector('#message').value;
 const parsed=readFive(input);
 if(parsed?.steps){chain=parsed.steps;present('ADAM 5 planı');return;}
 ${take('    const clarification=readAdamChartClarification(input);','    if(clarification===\'obp\'')}
 present('Önce incelenecek bir yapı seç.');
});
window.fixture={
 tick(time){const f=frame;frame=null;f?.(time);},
 pixels(){return [30,150].map(x=>canvas.getImageData(x,55,1,1).data[3]>0);},
 pointer(){return pointerAt;},
 state(){return {pendingText,shown,chain,frames:Boolean(frame)};},
 reset(){guided.stop();draw();chartQuestion={study:'fvg'};},
 replay(){replayEnd=1;},
 noEvidence(){replayEnd=null;evidence=false;},
 verifyOnly(){chartQuestion.verifiedStudyOnly=true;},
 canvas
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,reducedMotion] of [[320,'reduce'],[390,'no-preference'],[1440,'no-preference']]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500,reducedMotion});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const ask=async input=>{await page.getByLabel('ADAM').fill(input);await page.getByRole('button',{name:'Sor'}).click();};
  await ask('grafikte çiz');
  assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[false,false]);
  await page.evaluate(()=>window.fixture.tick(0));
  if(reducedMotion==='reduce'){assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[true,true]);assert.equal(await page.evaluate(()=>window.fixture.pointer()),null);}else{
   assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[false,false]);
   await page.evaluate(()=>window.fixture.tick(580));
   const a=await page.evaluate(()=>window.fixture.pointer());assert(Number.isFinite(a));
   await page.evaluate(()=>window.fixture.tick(800));
   const b=await page.evaluate(()=>window.fixture.pointer());assert(Number.isFinite(b)&&b>a);
   assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[true,false]);
   await page.evaluate(()=>window.fixture.tick(1400));
   assert.equal(await page.evaluate(()=>window.fixture.pointer()),null);
   assert.deepEqual(await page.evaluate(()=>window.fixture.pixels()),[true,true]);
  }
  const recorded=await page.evaluate(()=>window.fixture.state());assert.match(recorded.pendingText[0],/drawing XAU\/USD · FVG/);
  assert.equal(recorded.shown,1);assert.equal(recorded.frames,false);
  await ask('Bollinger 20 kur ve işlem önerisi ver ve grafikte çiz');
  assert.deepEqual((await page.evaluate(()=>window.fixture.state())).chain.at(-1),{kind:'levels',plot:true});
  await page.evaluate(()=>{window.fixture.reset();window.fixture.replay();});
  await ask('grafikte çiz');
  assert.match(await page.locator('#answer').textContent(),/teyitli bir işaret bulunamadı/);
  assert.equal((await page.evaluate(()=>window.fixture.state())).shown,1);
  await page.evaluate(()=>{window.fixture.reset();window.fixture.noEvidence();});
  await ask('grafikte çiz');
  assert.match(await page.locator('#answer').textContent(),/teyitli bir işaret bulunamadı/);
  assert.equal((await page.evaluate(()=>window.fixture.state())).shown,1);
  await page.evaluate(()=>{window.fixture.reset();window.fixture.verifyOnly();});
  await ask('grafikte çiz');
  assert.match(await page.locator('#answer').textContent(),/İşareti teyit edemedim/);
  assert.equal((await page.evaluate(()=>window.fixture.state())).frames,false);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Forward drawing: real legacy/ADAM 5 submit routing, guided callbacks, and progressive canvas pixels at 320/390/1440.');
}finally{await browser.close();await new Promise(r=>server.close(r));}

// The release smoke runs the full FX/ICT and scoped clearing suite via
// adam-workspace-actions-browser.mjs. Do not run the exact same suite twice.
