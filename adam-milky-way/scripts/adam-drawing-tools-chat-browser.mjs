import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chartObjects} from '../src/chart-object-catalog.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const src=await readFile('src/observatory.js','utf8');
function excerpt(a,b){
 const i=src.indexOf(a),j=src.indexOf(b,i+1);assert(i>=0&&j>i);return src.slice(i,j);
}
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=message></label><button>Sor</button></form>
<p id=answer role=status></p><canvas width=200 height=120 tabindex=0 aria-label=Grafik></canvas><aside></aside>
<select id=lens><option value=5>5 dk</option><option value=60>1 sa</option></select>
<script type=module>
import {readAdamChartObject} from '/src/chart-object-catalog.js';
import {createMarketDrawingState,mountMarketDrawingTools,marketDrawingScope} from '/src/manual-market-drawings.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr,canvas=document.querySelector('canvas');
const chartReadingDock={isOpen:()=>true};let view='bars',state='ready',replayEnd=null,chartBroker='',source='biquote',loadedInterval=5;
let chartQuestion,compare=false,symbol='XAU/USD',unmatched=0;
const currentSymbol=()=>[symbol],pairWorkspace={isOpen:()=>compare};
const frame={left:0,right:200,top:0,bottom:120,min:1,max:100,times:[1,2,3,4,5,6,7,8]};
const marketDrawings=createMarketDrawingState();
marketDrawings.setScope(marketDrawingScope({kind:view,status:state,source,symbol,interval:loadedInterval,broker:chartBroker}));
marketDrawings.select('horizontal');marketDrawings.point({time:1,price:85});
const drawingTools=mountMarketDrawingTools({canvas,rail:document.querySelector('aside'),phrase,getFrame:()=>frame,state:marketDrawings,redraw(){}});
const present=(s,k)=>{const answer=byId('answer');answer.textContent=s;answer.dataset.kind=k;};
function renderChartAnswer(){
 ${excerpt('  if(chartQuestion.drawingObject){','  if(chartQuestion.smaChoice){')}
}
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();const submitted=byId('message').value;
 ${excerpt('  const drawingTool=chartReadingDock','  const direct=chartReadingDock')}
 unmatched++;present('Başka bir komut.','unmatched');
});
window.fixture={data:()=>marketDrawings.get(),unmatched:()=>unmatched,
 stale(on){symbol=on?'EUR/USD':'XAU/USD';},pair(on){compare=on;},replay(on){replayEnd=on?1:null;}};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const ask=async (q,kind='ready')=>{
   await page.getByLabel('ADAM').fill(q);await page.getByRole('button',{name:'Sor',exact:true}).click();
   assert.equal(await page.locator('#answer').getAttribute('data-kind'),kind,q);
  };
  const read=()=>page.evaluate(()=>window.fixture.data());
  for(const tool of chartObjects){
   await ask('Çizim aracı olarak '+tool.tr+' seç');
   if(tool.id==='text'){
    const dialog=page.getByRole('dialog');
    await dialog.locator('input').fill('Kendi notum');
    await dialog.getByRole('button',{name:'Grafikte yerini seç'}).click();
   }
   const current=await read();
   assert.equal(current.mode,tool.id,tool.id);
   assert.deepEqual(current.anchors,[]);
   assert.equal(current.items.length,1);
  }
  await ask('Trend çizgisi aracını aç');
  const canvas=page.getByLabel('Grafik',{exact:true});
  await canvas.click({position:{x:25,y:90}});
  assert.equal((await read()).anchors.length,1);
  await ask('Trend çizgisi çiz');
  assert.equal((await read()).anchors.length,1);
  assert.match(await page.locator('#answer').textContent(),/1 nokta/);
  await canvas.click({position:{x:135,y:30}});
  assert.equal((await read()).items.length,2);
  for(const blocker of ['stale','pair','replay']){
   await page.evaluate(key=>window.fixture[key](true),blocker);
   await ask('Üçgen çiz','blocked');
   assert.equal((await read()).items.length,2);
   await page.evaluate(key=>window.fixture[key](false),blocker);
  }
  await ask('Fibonacci aç','unmatched');
  await ask('Gann fanı aç','unmatched');
  await ask('çizgileri sil','unmatched');
  assert.equal((await read()).items.length,2);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('390/1440 px real ADAM submit and drawing rail integration: all 30 modes, real canvas anchor placement, same tool continuation, unsafe scope rejected.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
