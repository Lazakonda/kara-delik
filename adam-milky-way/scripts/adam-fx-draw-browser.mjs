import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const app=await readFile('src/observatory.js','utf8');
function exact(start,end){const a=app.indexOf(start),b=app.indexOf(end,a+1);if(a<0||b<=a)throw Error(start);return app.slice(a,b);}
const html=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>ADAM FX çiz • Tarayıcı testi</title>
<style>body{font:16px system-ui;padding:16px;background:#141819;color:#f3f3f0}canvas{background:#212526;max-width:100%;border-radius:8px}input,button{padding:8px;font:inherit} label{margin-right:4px} #reply{max-width:740px}</style>
<h1>ADAM: FX çiz</h1><p>Tarayıcı testi • temsili, kapanmış mumlar • canlı site değil</p>
<form><label>ADAM <input id="question-input" value="FX çiz"></label><button>Gönder</button></form>
<p><button id=short>Kısa geçmiş</button> <button id=next>Eksik veri senaryosu</button></p><p id=reply role=status>Komutu bekliyorum.</p><p id=proof></p><canvas id=chart width=710 height=360></canvas>
<script type=module>
import {fxReport,fxSelection} from '/src/adam-fx-reading.js';
import {readAdamWatchLevelIntent} from '/src/adam-watch-level-intent.js';
import {adamChatPhrase} from '/src/adam-chat-phrases.js';
import {readSlopedChannelDrawing,readPreviousSlopedChannelDrawing,slopedChannelPlotItems,readFxChannelDrawing,fxChannelPlotItems} from '/src/sloped-channel.js';
import {createGuidedPlayback,paintGuidedPlot} from '/src/adam-guided-plot.js';
const phrase=(_en,tr)=>tr,priceText=x=>Number(x).toFixed(2),timeLabel=x=>x+' UTC',byId=id=>document.getElementById(id);
const canvas=byId('chart'),context=canvas.getContext('2d'),clearGuided=document.createElement('button');
let chartQuestion=null,ready=true,layerMostRecent=false;
let name='TEST/USD',loadedInterval='5',chartOffset=0,manualPriceRange={min:120,max:125};
const currentSymbol=()=>[name],view='bars',replayEnd=null,state='ready',source='Tarayıcı · temsili veri';
const fixtureStart=Math.floor(Date.now()/3600000-320)*3600;
const make=(i,extra=0)=>{const p=100+i*.1;return [fixtureStart+i*300,p,Math.max(p,p+extra)+1,Math.min(p,p+extra)-1,p+extra];};
let bars=Array.from({length:253},(_,i)=>make(i,i===252?1.8:0));
const scenarioSpider={stop(){}},resetGuided=()=>guided.stop(),marketDrawings={get:()=>({mode:null})};
const currentChannelReadiness=()=>ready;
const motionAllowed=()=>false;
const chartBroker='',pairWorkspace=null,chartTabOwner=()=>[name,loadedInterval,'fixture'],objectTreeCurrentKey=JSON.stringify;
const lens=document.createElement('input');lens.id='lens';lens.value='5';document.body.append(lens);
${exact('function adamChannelWidthSample(){','function readAdamActiveWatch(request){')}
let dockOpen=true;
const chartReadingDock={isOpen:()=>dockOpen,response(){},showChart:()=>{if(matchMedia('(max-width:760px)').matches)dockOpen=false;return true;},
 recordVerified:label=>byId('proof').textContent=label,showResearchAction(){}};
${exact('function guidedIdentity(){','function runAdamCandleCsv(action){')}
${exact('function readAdamActiveWatch(request){','function showSpiderChannel(')}
const guided=createGuidedPlayback({paint:draw,allowed:()=>false,schedule:requestAnimationFrame,cancel:cancelAnimationFrame});
function draw(){
 context.clearRect(0,0,710,360);
 const overlay=guided.get();
 refreshAdamFx(overlay);
 if(!overlay||overlay.identity!==guidedIdentity()||!ready||overlay.watch.channel.key!==readAdamActiveWatch(overlay.watch.channel.request)?.key)return;
 const historicPrices=overlay.watch.channel.levels.map(l=>l.price);
 ${exact('    // Fit once when explicitly plotting FX.', '    const scale=manualPriceRange??')}
 const right=690,marketClip=[10,14,right,342],priceY=y=>manualPriceRange?340-(y-manualPriceRange.min)*320/(manualPriceRange.max-manualPriceRange.min):320-(y-100)*6;
 const closedBars=bars.slice(0,bars.length-chartOffset).slice(-60),position=i=>20+i*11,examples=[];
 ${exact('    if(overlay){\n      const {frame,plan,examples,watch,anchor}=overlay;', '    drawingTools?.paintCursor(context);').replace('    if(overlay){','    let guidedPaint=null;\n    if(overlay){')}
 guidedPaint?.();
}
const present=(message,status,_action,evidence)=>{byId('reply').textContent=[message,evidence].filter(Boolean).join(' | ');};
function renderChartAnswer(){
 if(!chartQuestion)return;
 ${exact('  if(chartQuestion.watchLevel){','  if(chartQuestion.channelSummary){')}
 present(chartQuestion.workspaceReply||'İstek eşleşmedi.');
}
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();byId('proof').textContent='';
 dockOpen=true;
 const submitted=adamChatPhrase(byId('question-input').value);
 ${exact('  const sloped=chartReadingDock?.isOpen()?readAdamWatchLevelIntent(submitted):null;', '  const exactDrawingName=')}
 present('Bu örnek yalnız FX komutunu çalıştırır.');
});
const original=bars;
window.changeView=(minutes,offset,narrow=false,symbol='TEST/USD')=>{
 name=symbol;chartOffset=offset;loadedInterval=lens.value=String(minutes);
 bars=original.map(([t,...ohlc],i)=>[fixtureStart+i*minutes*60,...ohlc]);
 manualPriceRange=narrow?{min:120,max:125}:null;
 draw();
 return {visible:guided.get()?.visible,cutoff:guided.get()?.watch.channel.cutoff,interval:guided.get()?.watch.channel.interval};
};
canvas.addEventListener('click',draw);
byId('short').addEventListener('click',()=>{bars=bars.slice(-30);guided.stop();draw();byId('proof').textContent='';byId('reply').textContent='';});
byId('next').addEventListener('click',()=>{bars=bars.slice(-9);ready=false;guided.stop();draw();byId('proof').textContent='';byId('reply').textContent=ready?'Normal örnek.':'Eksik veri örneği. FX çiz ile tekrar dene.';});
</script>`;
const server=createServer(async(req,res)=>{
 const u=new URL(req.url,'http://fixture').pathname;
 if(u==='/fx-preview')return res.setHeader('Content-Type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(u))return res.writeHead(404).end();
 try{res.setHeader('Content-Type','text/javascript').end(await readFile('.'+u));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
let browser=null;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [390,1440]){
   const page=await browser.newPage({viewport:{width,height:800},isMobile:width===390,hasTouch:width===390});
   page.setDefaultTimeout(8000);
   const errors=[];page.on('pageerror',e=>errors.push(e.message));
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview');
   await page.getByRole('button',{name:'Gönder'}).click();
   await page.waitForFunction(()=>document.querySelector('#reply')?.textContent.includes('İki kanal da grafikte işaretlendi.'));
   assert.match(await page.getByRole('status').textContent(),/Ana kanal \(1 sa\).*Ara kanal \(5 dk\).*Çatı yeniden test edildi/s);
   assert.match(await page.locator('#proof').textContent(),/doğrulandı/);
   assert(await page.locator('canvas').evaluate(el=>{
     const p=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
     let ink=0;for(let i=0;i<p.length;i+=4)if(p[i]<155&&p[i+1]>150&&p[i+2]>220&&p[i+3]>165)ink++;
     return ink>50;
   }),'actual roof strokes reached canvas');
   const ink=()=>page.locator('canvas').evaluate(el=>{
     const data=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
     return data.some((value,i)=>i%4===3&&value>140);
   });
   await page.locator('canvas').click();assert(await ink(),'click retains FX');
   const hour=await page.evaluate(()=>window.changeView(60,0));
   assert.equal(hour.interval,60);assert(await ink(),'new timeframe repainted');
   const pan=await page.evaluate(()=>window.changeView(60,4,true));
   assert.equal(hour.cutoff-pan.cutoff,4*3600);assert(await ink(),'panned and manually zoomed');
   await page.evaluate(()=>window.changeView(60,0,false,'OTHER/USD'));
   assert.equal(await ink(),false,'no levels on a different symbol');
   await page.evaluate(()=>window.changeView(5,0));assert(await ink());
   for(const [request,has,lacks] of [
     ['FX ara kanalı çiz',/Ara kanal \(5 dk\)/,/Ana kanal \(/],
     ['FX ana kanalı çiz',/Ana kanal \(1 sa\)/,/Ara kanal \(/]
   ]){
     await page.getByRole('textbox',{name:'ADAM'}).fill(request);
     await page.getByRole('button',{name:'Gönder'}).click();
     await page.waitForFunction(()=>document.querySelector('#proof').textContent.includes('doğrulandı'));
     const reply=await page.getByRole('status').textContent();
     assert.match(reply,has);assert.doesNotMatch(reply,lacks);
     assert.match(reply,/Grafikte tek kanal işaretlendi/);
     assert(await ink(),'selected channel reached the chart');
   }
   await page.getByRole('button',{name:'Kısa geçmiş'}).click();
   await page.getByRole('textbox',{name:'ADAM'}).fill('ADAM bana Sedat Kişial gibi çizer misin?');
   await page.getByRole('button',{name:'Gönder'}).click();
   await page.waitForFunction(()=>document.querySelector('#reply')?.textContent.includes('Grafikte tek kanal işaretlendi.'));
   assert.doesNotMatch(await page.getByRole('status').textContent(),/Ana kanal/);
   assert.match(await page.getByRole('status').textContent(),/Çatı kapanışla kırıldı/);
   assert.match(await page.locator('#proof').textContent(),/doğrulandı/);
   await page.getByRole('button',{name:'Eksik veri senaryosu'}).click();
   await page.getByRole('button',{name:'Gönder'}).click();
   await page.waitForFunction(()=>document.querySelector('#reply')?.textContent.includes('en az 13 geçerli mum'));
   assert.equal(await page.locator('#proof').textContent(),'');
   assert.deepEqual(errors,[]);
   await page.close();
 }
 console.log('Typed FX, click, timeframe, pan, clipped scale, symbol isolation and missing-data refusal passed at 390/1440.');
}finally{await browser?.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
