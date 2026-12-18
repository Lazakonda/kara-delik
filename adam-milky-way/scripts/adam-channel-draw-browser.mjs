import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
function exact(start,end){const a=app.indexOf(start),b=app.indexOf(end,a+1);assert(a>=0&&b>a,start);return app.slice(a,b);}
const html=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM<input id=question></label><button>Gönder</button></form>
<p id=reply role=status></p><canvas id=chart width=312 height=266></canvas>
<script type=module>
import {readAdamWatchLevelIntent} from '/src/adam-watch-level-intent.js';
import {createGuidedPlayback,paintGuidedPlot} from '/src/adam-guided-plot.js';
const phrase=(_en,tr)=>tr,priceText=String,timeLabel=x=>x+' UTC',byId=id=>document.getElementById(id);
const canvas=byId('chart'),context=canvas.getContext('2d'),clearGuided=document.createElement('button');
let chartQuestion=null,open=true,revision=1,ready=true;
const labels=[],notes=[],symbol=()=>revision===1?'BTC/USD':'ETH/USD';
const currentSymbol=()=>[symbol()],loadedInterval='5',view='bars',replayEnd=null,state='ready',source='Kraken',bars=[[1740000000]];
const scenarioSpider={stop(){}},resetGuided=()=>guided.stop();
function draw(){
 context.clearRect(0,0,312,266);
 const overlay=guided.get();
 if(!overlay||overlay.identity!==guidedIdentity()||!ready)return;
 const right=300,marketClip=[10,14,right,245],priceY=y=>235-y;
 const motionAllowed=()=>false;
 ${exact('    if(overlay){\n      const {frame,plan,examples,watch}=overlay;', '    drawingTools?.paintCursor(context);').replace("    if(overlay){", "    let guidedPaint=null;\n    if(overlay){")}
 guidedPaint?.();
}
const guided=createGuidedPlayback({paint:draw,allowed:()=>false,schedule:requestAnimationFrame,cancel:cancelAnimationFrame});
const channelWatchView=snapshot=>snapshot;
const currentChannelReadiness=()=>ready;
const readSpiderChannel=({symbol})=>({identity:symbol,cutoff:1740000300,snapshot:{lines:[
 {role:'roof',price:140,historical:false},{role:'floor',price:90,historical:false},{role:'roof',price:51,historical:true}],state:'watch'}});
const chartReadingDock={isOpen:()=>open,response:(_,label)=>labels.push(label),showChart:()=>{open=false;},
 recordVerified:label=>notes.push(label),showResearchAction(){}};
${exact('function guidedIdentity(){','function runAdamWorkspace(action){')}
${exact('function readAdamActiveWatch(request){','function showSpiderChannel(')}
const present=text=>{byId('reply').textContent=text;};
function renderChartAnswer(){
 if(!chartQuestion)return;
 ${exact('  if(chartQuestion.watchLevel){','  if(chartQuestion.channelSummary){')}
 present(chartQuestion.workspaceReply||'İstek eşleşmedi');
}
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();open=true;
 const input=byId('question').value;
 ${exact('  const watchLevel=chartReadingDock?.isOpen()?readAdamWatchLevelIntent(input):null;', '  const attemptRequest=')}
 chartQuestion=null;guided.stop();draw();present('İstek eşleşmedi');
});
window.fixture={
 blocked:()=>{ready=false;guided.stop();draw()},switchDuring:()=>{revision++;},
 pixel:y=>[...context.getImageData(120,y,1,1).data],notes:()=>notes.slice(),labels:()=>labels.slice()
};
</script></html>`;
const server=createServer(async(req,res)=>{
 const u=new URL(req.url,'http://fixture').pathname;
 if(u==='/')return res.setHeader('Content-Type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(u))return res.writeHead(404).end();
 try{res.setHeader('Content-Type','text/javascript').end(await readFile('.'+u));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:650},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  await page.goto('http://127.0.0.1:'+server.address().port);await page.waitForFunction(()=>window.fixture);
  const ask=async input=>{await page.getByLabel('ADAM').fill(input);await page.getByRole('button',{name:'Gönder'})[width<500?'tap':'click']();};
  const reply=page.getByRole('status'),read=y=>page.evaluate(y=>fixture.pixel(y),y);
  const check=async expected=>{await page.waitForFunction(re=>new RegExp(re).test(document.querySelector('#reply').textContent),expected);assert.match(await reply.innerText(),new RegExp(expected));};
  await ask('çizgilerini çiz');
  await check('Çatı 140 · Zemin 90 · Grafikte işaretlendi');
  const roof=await read(95),floor=await read(145);assert(roof[0]>roof[2]&&floor[1]>floor[2]&&floor[3]&&roof[3]);
  assert.equal((await read(184))[3],0,'historic level must not be drawn');
  await ask('zemin neresi gafikte göster');await check('^Zemin 90 · Grafikte işaretlendi');assert.equal((await read(95))[3],0);
  await ask('tetik noktalarını göster');await check('teyitli giriş değil');
  await page.evaluate(()=>{const el=document.querySelector('#question');el.value='çizgilerini çiz';el.form.requestSubmit();fixture.switchDuring()});
  await check('Çizim bu grafik görünümünde doğrulanamadı');
  assert.equal((await read(95))[3],0);
  await page.evaluate(()=>fixture.blocked());
  await ask('çizgilerini çiz');await check('Grafiğe seviye çizilmedi');
  assert.equal((await read(95))[3],0);assert.equal((await page.evaluate(()=>fixture.notes())).length,3);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM exact Turkish channel commands, real neutral Canvas lines, plot acknowledgement, changed/missing data blocks at 320/390/1440.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
