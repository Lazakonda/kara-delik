import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const html=`<!doctype html><meta name=viewport content="width=device-width, initial-scale=1">
<form><label>ADAM <input id=message></label><button>Gönder</button></form><p id=answer role=status></p><canvas id=canvas width=180 height=100></canvas>
<script type=module>
import {createGuidedPlayback,paintGuidedPlot,readAdamOverlayRemoval} from '/src/adam-guided-plot.js';
import {readAdamLayerCommand} from '/src/adam-layer-command.js';
import {normalizeAdam} from '/src/adam-conversation.js';
import {readAdamDrawingOwnership,adamDrawingOwnershipRows} from '/src/adam-saved-drawing-intent.js';
import {chartObjects} from '/src/chart-object-catalog.js';
import {createScopedLayerMask} from '/src/chart-object-tree.js';
import {createMarketDrawingState,marketDrawingScope} from '/src/manual-market-drawings.js';
const phrase=(en,tr)=>tr, el=id=>document.getElementById(id);
let symbol='XAU/USD',chartQuestion=null,draws=0,shown=0,frameCallback=null;
const canvas=el('canvas').getContext('2d'),hiddenAdamRuns=new WeakSet();
const chartReadingDock={isOpen:()=>true,showChart(){shown++;}};
const removeScenarioLayer=()=>false,clearGuided={hidden:false},guided=createGuidedPlayback({paint,allowed:()=>!matchMedia('(prefers-reduced-motion: reduce)').matches,
 schedule:cb=>(frameCallback=cb,cb),cancel:()=>{frameCallback=null;}});
let adamH4Overlay=null;
${take('function clearAdamGuided(','function guidedIdentity()')}
function paint(){
 canvas.clearRect(0,0,180,100);
 const active=guided.get();if(!active||active.identity!==guidedIdentity())return;
 active.visible=paintGuidedPlot(canvas,{frame:active.frame,items:[{x:12,end:160,y:40,base:60,title:'FVG'}],
   box:[0,0,180,100],phrase,animate:false});
}
const loadedInterval='5',source='biquote',view='bars',replayEnd=null,currentSymbol=()=>[symbol];
const guidedIdentity=()=>JSON.stringify([symbol,loadedInterval,source,view,replayEnd,'ready',300]);
const state='ready',bars=[[300,1,2,0,1]],chartBroker='',byId=()=>({value:loadedInterval});
let request=1,paired=false,objectTreeAdamRun=null,objectTreeAdamPeer=null,objectTreeAdamSerial=0,spotlight='';
const pairWorkspace={isOpen:()=>paired},chartPanel=document.body;
const layerNames={fvg:['FVG','FVG']},enabled=new Set(['fvg']),objectTreeLayers=createScopedLayerMask(),adamRunKeys=new WeakMap();
const manual=createMarketDrawingState(),marketDrawings=manual;
manual.setScope(marketDrawingScope({kind:view,status:state,source,symbol,interval:loadedInterval,broker:chartBroker}));manual.select('horizontal');manual.point({time:300,price:7});
window.seed=(kind)=>guided.start({identity:guidedIdentity(),count:1,finish(){},examples:kind==='ict'?[{label:'FVG'}]:null,plan:kind==='plan'?{ok:true}:null});
window.tick=t=>{const cb=frameCallback;frameCallback=null;cb?.(t);};
window.paintSeed=()=>{window.tick(0);window.tick(1400);};
window.inventorySeed=()=>{window.seed('ict');objectTreeAdamRun=guided.get();window.paintSeed();};
window.setPaired=v=>paired=v;
window.pixels=()=>[canvas.getImageData(30,55,1,1).data[3],canvas.getImageData(150,55,1,1).data[3]];
window.shown=()=>shown;
window.change=s=>{symbol=s;};
window.state=()=>({overlay:Boolean(guided.get()),manual:manual.get().items.length,draws});
function draw(){draws++;paint();}
${take('function objectTreeScope(){','function applyObjectTreeVisibility(')}
function renderChartAnswer(){
 const present=text=>{el('answer').textContent=text;};
 ${take('  if(chartQuestion.drawingOwnershipAnswer){','  if(chartQuestion.workspaceReply){')}
 el('answer').textContent=chartQuestion.workspaceReply;
}
window.redrawAnswer=renderChartAnswer;
document.querySelector('form').addEventListener('submit',e=>{
 e.preventDefault();const input=el('message').value,submitted=input;
 const preferOverlay=readAdamOverlayRemoval(input);
 ${take('  const drawingOwner=chartReadingDock?.isOpen()?','  const customPeriods=chartReadingDock?.isOpen()?')}
 ${take('    const overlayRemoval=','    const remove=readAdamChartObjectRemoval')}
 const layer=readAdamLayerCommand(input);if(layer){el('answer').textContent=layer.id+' '+layer.enabled;return;}
 const fromAdam=true,instrument=null,intent='summary',key=input.toLowerCase(),tokens=input.split(' ');
 ${take("  if(fromAdam&&intent==='summary'&&!instrument&&","  const plot=intent==='levels'")}
 el('answer').textContent='Son fiyat bandı';
});
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,reducedMotion] of [[320,'reduce'],[390,'no-preference'],[1440,'no-preference']]){
  const page=await browser.newPage({viewport:{width,height:700},hasTouch:width<500,isMobile:width<500,reducedMotion});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));page.setDefaultTimeout(5000);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const ask=async (value,result)=>{
   await page.locator('#message').fill(value);await page.getByRole('button',{name:'Gönder'}).click();
   assert.match(await page.locator('#answer').textContent(),result,value);
  };
  await page.evaluate(()=>window.seed('ict'));
  await ask('geri sil grafikteki nesneleri',/Henüz hiçbir çizimi silmedim/);
  await page.evaluate(()=>window.change('BTC/USD'));
  await ask('grafikte çizimi sil',/kaldırabileceğim bir ADAM çizimi yok/);
  assert.equal(await page.evaluate(()=>window.state().overlay),true);
  await page.evaluate(()=>window.change('XAU/USD'));
  await ask('grafikten ıct sil',/ICT\/SMC işaretlerimi kaldırdım/);
  assert.deepEqual(await page.evaluate(()=>window.state()),{overlay:false,manual:1,draws:1});
  await page.evaluate(()=>window.seed('plan'));
  await ask('ıctyi sil',/ADAM ICT\/SMC çizimi yok/);
  assert.equal(await page.evaluate(()=>window.state().overlay),true);
  await ask('grafikten çizimleri sil',/son ADAM çizimini kaldırdım/);
  assert.equal(await page.evaluate(()=>window.state().overlay),false);
  await page.evaluate(()=>{window.seed('ict');window.paintSeed();});
  assert.deepEqual((await page.evaluate(()=>window.pixels())).map(Boolean),[true,true]);
  if(reducedMotion==='reduce'){
   await ask('çizgileri sil',/son ADAM çizimini kaldırdım/);
   assert.equal(await page.evaluate(()=>window.shown()),0);
  }else{
   await ask('geri kaldır',/Çizimimi geri alıyorum/);
   assert.equal(await page.evaluate(()=>window.shown()),1);
   await page.evaluate(()=>{window.tick(1500);window.tick(1650);});
   assert.deepEqual((await page.evaluate(()=>window.pixels())).map(Boolean),[true,false]);
   await page.evaluate(()=>window.tick(2000));
   assert.match(await page.locator('#answer').textContent(),/son ADAM çizimini kaldırdım/);
  }
  assert.equal(await page.evaluate(()=>window.state().overlay),false);
  assert.equal(await page.evaluate(()=>window.state().manual),1);
  assert.deepEqual(await page.evaluate(()=>window.pixels()),[0,0]);
  await ask('kanal geçişlerini çiz grafikte',/channelWatch true/);
  await ask('geri falan bir şey',/Bu isteği anlayamadım/);
  await page.evaluate(()=>window.inventorySeed());
  const before=await page.evaluate(()=>window.state());
  await ask('ADAM bu grafiğe ne çizdi?',/Tamamlanmış ADAM çizimleri \(1\): ADAM yapı çizimi/);
  await ask('Benim çizimlerim hangileri?',/Senin çizimlerin \(1\): Yatay çizgi/);
  assert.doesNotMatch(await page.locator('#answer').textContent(),/ADAM yapı çizimi|Gösterge katmanları/);
  await ask('Bu grafikte hangi çizimler var?',/Senin çizimlerin.*ADAM yapı çizimi.*Gösterge katmanları, çizim değil/s);
  assert.deepEqual(await page.evaluate(()=>window.state()),before);
  await page.evaluate(()=>{window.change('BTC/USD');window.redrawAnswer();});
  assert.match(await page.locator('#answer').textContent(),/Grafik veya çizim listesi değişti/);
  await ask('Bu grafikte hangi çizimler var?',/Senin çizimlerin: 0.*Tamamlanmış ADAM çizimleri: 0/s);
  await page.evaluate(()=>window.setPaired(true));
  await ask('Benim çizimlerim hangileri?',/kime ait olduğunu doğrulayamıyorum/);
  assert.deepEqual(await page.evaluate(()=>window.state()),before);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('ADAM real drawing handlers at 320/390/1440: natural requests, chart scope, manual drawing untouched, no bulk deletion.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
