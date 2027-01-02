import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const app=await readFile('src/observatory.js','utf8');
function exact(start,end){const a=app.indexOf(start),b=app.indexOf(end,a+1);if(a<0||b<=a)throw Error(start);return app.slice(a,b);}
const html=`<!doctype html><html lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<title>ADAM FX çiz • Tarayıcı testi</title>
<style>body{font:16px system-ui;padding:16px;background:#141819;color:#f3f3f0}canvas{background:#212526;max-width:100%;border-radius:8px}input,button{padding:8px;font:inherit} label{margin-right:4px} #reply{max-width:740px}</style>
<h1>ADAM: FX çiz</h1><p>Tarayıcı testi • temsili, kapanmış mumlar • canlı site değil</p>
<div id=tabs-anchor></div><p id=csv-status></p><form><label>ADAM <input id="question-input" value="FX çiz"></label><button>Gönder</button></form>
<p><button id=short>Kısa geçmiş</button> <button id=next>Eksik veri senaryosu</button></p><p id=reply role=status>Komutu bekliyorum.</p><p id=proof></p><canvas id=chart width=710 height=360></canvas>
<script type=module>
import {readAdamVolumeProfile} from '/src/adam-volume-profile.js?v=99904';
import {readAdamLayerCommand,readLiquidityLayerCommand,readGreyZoneQuestion} from '/src/adam-layer-command.js';
${exact('function directAdamDraw(', 'function runAdamDirectDraw(')}
const volumeProfiles=new Map(); // VP renderer has its own browser fixture.

import {readAdamH4Command} from '/src/h4-breakout-gann.js';
import {heikinAshiBars} from '/src/chart-presentation.js';
import {mountChartTabs} from '/src/chart-tabs-view.js';
import {fxReport,fxSelection} from '/src/adam-fx-reading.js';
import {readAdamWatchLevelIntent} from '/src/adam-watch-level-intent.js';
import {adamChatPhrase} from '/src/adam-chat-phrases.js';
import {normalizeAdam} from '/src/adam-conversation.js';
import {fxVerifiedPriceText} from '/src/kraken-fx-price-step.js';
import {validBar as validMarketBar} from '/src/market.js';
import {readSlopedChannelDrawing,readPreviousSlopedChannelDrawing,slopedChannelPlotItems,readFxChannelDrawing,fxChannelPlotItems} from '/src/sloped-channel.js';
import {createMarketDrawingState,marketDrawingScope,paintManualMarketDrawings} from '/src/manual-market-drawings.js';
import {createGuidedPlayback,paintGuidedPlot as paintRawGuidedPlot,isAdamClearChart,isAdamAmbiguousClearChart,isAdamStructureRequest} from '/src/adam-guided-plot.js';
const english=new URLSearchParams(location.search).get('lang')==='en';
const phrase=(en,tr)=>english?en:tr,priceText=x=>Number(x).toFixed(2),timeLabel=x=>x+' UTC',byId=id=>document.getElementById(id);
const canvas=byId('chart'),context=canvas.getContext('2d'),clearGuided=document.createElement('button');
let chartQuestion=null,ready=true,layerMostRecent=false,marketRevision=0,allowMotion=false,chartFrame=null,windowLength=60;
const tracked=null;
let priceStepFixture=null;
const createKrakenFxPriceSteps=()=>({read:()=>priceStepFixture});
window.setFxMetadata=step=>{priceStepFixture=step;draw();};
let chartType='candles';
window.fxPresentation=type=>{chartType=type;draw();return [bars.at(-1)[4],heikinAshiBars(bars,loadedInterval).at(-1)[4]].map(priceText);};
window.bumpRevision=()=>marketRevision++;window.flipMotion=()=>allowMotion=!allowMotion;
window.resetZoom=()=>{windowLength=60;draw();};window.zoom=()=>{windowLength=45;draw();};
let name='TEST/USD',loadedInterval='5',chartOffset=0,manualPriceRange={min:120,max:125};
const currentSymbol=()=>[name],view='bars',state='ready';
let replayEnd=null,autoFollow=true,feedWarning=false;
let source='Tarayıcı · temsili veri';
const fixtureStart=Math.floor(Date.now()/3600000-320)*3600;
const make=(i,extra=0)=>{const p=100+i*.1;return [fixtureStart+i*300,p,Math.max(p,p+extra)+1,Math.min(p,p+extra)-1,p+extra];};
let bars=Array.from({length:253},(_,i)=>make(i,i===252?1.8:0));
const scenarioSpider={stop(){}},resetGuided=()=>guided.stop(),marketDrawings=createMarketDrawingState();
const objectTreeScope=()=>marketDrawingScope({kind:view,status:state,source,symbol:name,interval:loadedInterval});
const studyProjection=()=>null,removeScenarioLayer=()=>false,hiddenAdamRuns=new WeakSet();
const clearAnalysisMarkup=()=>false; // This FX-only fixture has no scenario annotation layer.
function replyAdam(text){chartQuestion={workspaceReply:text};renderChartAnswer();}
const adamExamples=()=>[{start:bars.length-14,at:bars.length-12,price:bars.at(-12)[4],low:bars.at(-12)[4]-.3,type:'fvg',label:'FVG',side:'up',time:bars.at(-12)[0]+300}];
window.setFxBasis=kind=>{
 replayEnd=kind==='replay'?bars.length-20:null;
 chartOffset=kind==='panned'?8:0;
 autoFollow=kind!=='paused';
 feedWarning=kind==='retained';
 source=kind==='archive'?'CSV':'Kraken';
 draw();
 return (bars[(replayEnd??bars.length)-chartOffset-1][0]+300)+' UTC';
};
window.fxGapCloses=()=>[fixtureStart+23*300,fixtureStart+25*300];
window.fxCase=(kind)=>{
 source='biquote';
 name='NASDAQ 100 CFD';loadedInterval=lens.value='5';chartOffset=0;ready=true;
 guided.stop();
 bars=Array.from({length:30},(_,i)=>make(i));
 if(kind==='gap'||kind==='forming')bars.splice(23,1);
 if(kind==='forming')bars.push([Date.now()/1000|0,100,101,99,100]);
 if(kind==='invalid')bars[29]=[bars[29][0],100,99,98,101];
 if(kind==='flat')bars=bars.map(([at])=>[at,100,100,100,100]);
 if(kind==='short')bars=bars.slice(-9);
 if(kind==='other-feed'){
   source='Kraken';name='BTC/USD';loadedInterval=lens.value='60';
   bars=Array.from({length:9},(_,i)=>[fixtureStart+i*3600,100,101,99,100]);
 }
 if(kind==='boundary')bars=bars.slice(-13);
 if(kind==='only-open')bars=[[Date.now()/1000|0,100,101,99,100]];
 if(kind==='unsupported')loadedInterval=lens.value='7';
 draw();
};
window.keepFxRows=count=>{bars=bars.slice(-count);draw();};
window.fxLayerKey=()=>[guided.get(),guided.getRetained()].find(layer=>layer?.group==='fx')?.watch?.channel?.key;
window.addFxClose=()=>bars=[...bars,make(bars.length)];
window.addManual=()=>{marketDrawings.select('horizontal');marketDrawings.point({time:bars.at(-1)[0],price:114});};
window.drawingState=()=>({primary:guided.get()?.group,retained:guided.getRetained()?.group,
 manual:marketDrawings.get().items.length,mode:marketDrawings.get().mode});
const currentChannelReadiness=()=>ready;
const motionAllowed=()=>allowMotion;
const chartBroker='',pairWorkspace=null,chartTabOwner=()=>JSON.stringify([name,loadedInterval,'fixture']),objectTreeCurrentKey=scope=>JSON.stringify([scope,document.querySelector('[data-chart-tab][aria-selected=true]')?.dataset.chartTab]);
const pendingImports={chart:null},renderDataImports=()=>{};
let csvMessage=null;
${exact('let chartCsvRead=null;', "byId('csv').addEventListener")}
const chartTabs=mountChartTabs({before:byId('tabs-anchor'),phrase,getScope:()=>({symbol:name,interval:loadedInterval,type:chartType}),
 allowed:()=>true,owner:chartTabOwner,read:()=>{throw Error('Identical tabs must not refetch');},install:()=>false,openSearch(){},onActiveChange:onChartCsvTabChange});
window.fxTabRapid=(...ids)=>{for(const id of ids)void chartTabs.select(id);};
window.sameFxTab=async()=>{const origin=chartTabs.list().find(tab=>tab.active).id;const next=await chartTabs.add(name);return [origin,next.id];};
const lens=document.createElement('input');lens.id='lens';lens.value='5';document.body.append(lens);
${exact('function adamChannelWidthSample(){','function readAdamActiveWatch(')}
let adamH4Overlay=null;
let dockOpen=true;
const chartReadingDock={isOpen:()=>dockOpen,response(){},showChart:()=>{if(matchMedia('(max-width:760px)').matches)dockOpen=false;return true;},
 recordVerified:label=>byId('proof').textContent=label,showResearchAction(){}};
${exact('function clearAdamGuided(target,finish){','function guidedIdentity(){')}
window.removeFxInCurrentTab=()=>clearAdamGuided('fx');
${exact('function askStructure(','let adamAverage=null;')}
${exact('function guidedIdentity(){','function runAdamCandleCsv(action){')}
${exact('function readAdamActiveWatch(','function showSpiderChannel(')}
// Sample the real renderer at deterministic animation times, without
// depending on a CI machine reaching a particular frame rate.
const sampleMotion=new URLSearchParams(location.search).has('motion');
if(sampleMotion)allowMotion=true;
let sampleTime=0;
window.fxFrames=[];
const guided=createGuidedPlayback({paint:draw,
 allowed:()=>sampleMotion&&motionAllowed()&&!matchMedia('(prefers-reduced-motion: reduce)').matches,
 schedule:sampleMotion?cb=>requestAnimationFrame(()=>cb(sampleTime+=900)):requestAnimationFrame,
 cancel:cancelAnimationFrame});
function paintGuidedPlot(ctx,option){
 const painted=paintRawGuidedPlot(ctx,option);
 if(painted&&option.items.some(item=>['main','sub'].includes(item.channelScope))){
   window.fixtureFxPainted=true;
   if(sampleMotion){
     const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data;
     let ink=0;
     for(let i=3;i<pixels.length;i+=4)if(pixels[i]>100)ink++;
     window.fxFrames.push({ink,done:option.frame.done,parts:[...new Set(option.items.map(x=>x.channelScope))].sort()});
   }
 }
 return painted;
}
let fxDrawCount=0;
window.fxFrame=()=>({draws:fxDrawCount,tab:window.fixturePaintedTab,fx:window.fixtureFxPainted});
function draw(){
 fxDrawCount++;
 window.fixturePaintedTab=document.querySelector('[data-chart-tab][aria-selected=true]')?.dataset.chartTab;
 window.fixtureFxPainted=false;
 context.clearRect(0,0,710,360);
 marketDrawings.setScope(objectTreeScope());
 const overlay=guided.get(),peer=guided.getRetained();
 refreshAdamFx(overlay);refreshAdamFx(peer);
 const overlays=[peer,overlay].filter(item=>item&&item.identity===guidedIdentity()&&ready&&
   (!item.watch?.channel||adamFxPannedSnapshot(item)||item.watch.channel.key===readAdamActiveWatch(item.watch.channel.request,item.watch.channel)?.key));
 const historicPrices=overlays.flatMap(item=>item.watch?.channel?.levels.map(l=>l.price)??[]);
 ${exact('    // Fit once when explicitly plotting FX.', '    const scale=manualPriceRange??')}
 const right=690,marketClip=[10,14,right,342],priceY=y=>manualPriceRange?340-(y-manualPriceRange.min)*320/(manualPriceRange.max-manualPriceRange.min):320-(y-100)*6;
 const firstVisible=Math.max(0,bars.length-chartOffset-windowLength),ending=bars.length-chartOffset;
 const closedBars=bars.slice(firstVisible,ending),position=i=>20+i*11,candleRight=right-40;
 chartFrame={first:firstVisible,closedCount:closedBars.length};
 paintManualMarketDrawings(context,{frame:{left:10,top:14,right,bottom:342},first:firstVisible,priceY,position},marketDrawings.get());
 let guidedPaint=null;
 ${exact('    for(const overlay of overlays){','    drawingTools?.paintCursor(context);')}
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
 const rawMessage=byId('question-input').value;
 const submitted=adamChatPhrase(rawMessage);
 ${exact('  const choiceTurn=chartQuestion,drawChoice=choiceTurn?.drawChoice;','  const scopedAction=')}
 ${exact('  if(chartReadingDock?.isOpen()&&isAdamClearChart(rawMessage))','  // Route exact FX')}
 if(isAdamStructureRequest(submitted)){askStructure('ict');return;}
 ${exact('  // Route exact FX questions before general chart questions', '  const tradeStudyRequest=')}
 ${exact('  const sloped=chartReadingDock?.isOpen()?readAdamWatchLevelIntent(submitted):null;', '  const exactDrawingName=')}
 present('Bu örnek yalnız FX komutunu çalıştırır.');
});
const original=bars;
window.changeView=(minutes,offset,narrow=false,symbol='TEST/USD')=>{
 name=symbol;chartOffset=offset;loadedInterval=lens.value=String(minutes);
 bars=original.map(([t,...ohlc],i)=>[fixtureStart+i*minutes*60,...ohlc]);
 manualPriceRange=narrow?{min:120,max:125}:null;
 draw();
 return {visible:guided.get()?.visible,cutoff:guided.get()?.watch?.channel.cutoff,interval:guided.get()?.watch?.channel.interval,events:guided.get()?.watch?.channel.fxEvents};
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
   assert.match(await page.locator('#reply').textContent(),/Ana kanal \(1 sa\).*Ara kanal \(5 dk\).*Çatı yeniden test edildi/s);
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
   const send=async value=>{
     await page.getByRole('textbox',{name:'ADAM'}).fill(value);
     await page.getByRole('button',{name:'Gönder'}).click();
   };
   const fxInk=()=>page.locator('canvas').evaluate(el=>{
     const p=el.getContext('2d').getImageData(0,0,el.width,el.height).data;
     let ink=0;for(let i=0;i<p.length;i+=4)if(p[i]<155&&p[i+1]>150&&p[i+2]>220&&p[i+3]>165)ink++;
     return ink>50;
   });
   await page.evaluate(()=>window.addManual());
   await send('ıct çiz');
   await page.waitForFunction(()=>document.querySelector('#proof')?.textContent.includes('doğrulandı'));
   assert.deepEqual(await page.evaluate(()=>window.drawingState()),{primary:'structure',retained:'fx',manual:1,mode:''});
   assert(await fxInk(),'FX pixels remain after the ICT draw');
   assert.match(await page.locator('#reply').textContent(),/ICT.*FVG/s);
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof')?.textContent.includes('doğrulandı'));
   assert.equal((await page.evaluate(()=>window.drawingState())).retained,'structure');
   await page.evaluate(()=>{window.changeView(5,0,false,'OTHER/USD');window.addManual();window.changeView(5,0);});
   await send('temizle grafiği');
   assert.match(await page.locator('#reply').textContent(),/çizimleri temizledim/);
   assert.deepEqual(await page.evaluate(()=>window.drawingState()),{primary:undefined,retained:undefined,manual:0,mode:''});
   assert.equal(await ink(),false);
   await page.evaluate(()=>window.changeView(5,0,false,'OTHER/USD'));
   assert.equal((await page.evaluate(()=>window.drawingState())).manual,1);
   await page.evaluate(()=>window.changeView(5,0));
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof')?.textContent.includes('doğrulandı'));

   for(const tr of [true,false]){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
     const [first,second]=await page.evaluate(()=>window.sameFxTab());
     const firstTab=page.locator('[data-chart-tab="'+first+'"]'),secondTab=page.locator('[data-chart-tab="'+second+'"]');
     const cmd=tr?'FX kontrol':'Check FX',recheck=tr?'Emin misin?':'Are you sure?';
     const repeated=tr?/FX yeniden kontrol edildi/:/FX rechecked/;
     const blocked=tr?/FX grafik sekmesi değişti/:/FX chart.*changed/;
     for(const origin of ['check','draw']){
       await firstTab.click();
       if(origin==='check')await send(cmd);
       else{
         await send(tr?'FX çiz':'Draw FX');
         await page.waitForFunction(()=>document.querySelector('#proof').textContent.length>0);
       }
       await send(recheck);assert.match(await page.locator('#reply').textContent(),repeated);
       // Re-establish each type of receipt before moving, not just the text receipt created by rechecking.
       if(origin==='check')await send(cmd);
       else{
         await send(tr?'FX çiz':'Draw FX');
         await page.waitForFunction(()=>document.querySelector('#proof').textContent.length>0);
       }
       await secondTab.click();
       assert.equal(await secondTab.getAttribute('aria-selected'),'true');
       assert.equal(await firstTab.textContent(),await secondTab.textContent());
       const before=await page.locator('canvas').evaluate(el=>el.toDataURL());
       await send(recheck);
       const reply=await page.locator('#reply').textContent();
       assert.match(reply,blocked,origin+' receipt in identical neighboring tab');
       assert.doesNotMatch(reply,repeated);
       assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),before);
       await send(cmd);await send(recheck);
       assert.match(await page.locator('#reply').textContent(),repeated);
     }
     await page.evaluate(()=>window.addFxClose());
     await send(recheck);
     assert.match(await page.locator('#reply').textContent(),tr?/Yeni kapanış/:/New close/);
     console.log('FX rechecks stay in the originating native chart tab at '+width+'px '+(tr?'TR':'EN')+'.');
   }
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview');
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof').textContent.includes('doğrulandı'));

   for(const tr of [true,false]){
     for(const [kind,label] of [
       ['replay',tr?/Mum tekrarı/:/Candle replay/],
       ['panned',tr?/Geçmişe kaydırılmış grafik/:/Panned historical chart/],
       ['archive',tr?/CSV arşivi/:/CSV archive/],
       ['paused',tr?/Grafik takibi duraklatıldı/:/Chart following paused/],
       ['retained',tr?/Son yüklenen mumlar/:/Last loaded candles/],
       ['offline',tr?/Çevrimdışı/:/Offline/]
     ]){
       await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
       const last=await page.evaluate(k=>window.setFxBasis(k),kind);
       if(kind==='offline')await page.context().setOffline(true);
       try{
         await send(tr?'FX kontrol':'Check FX');
         let answer=await page.locator('#reply').textContent();
         assert.match(answer,label,kind);
         const timestamp=(tr?'Son esas alınan kapanış: ':'Last close used: ')+last;
         assert.ok(answer.includes(timestamp),answer);
         await send(tr?'FX çiz':'Draw FX');
         await page.waitForFunction(()=>document.querySelector('#proof').textContent.length>0);
         answer=await page.locator('#reply').textContent();
         assert.match(answer,label,kind);
         assert.ok(answer.includes(timestamp),answer);
       }finally{if(kind==='offline')await page.context().setOffline(false);}
     }
     console.log('FX names the candle context and exact close used in historical or disconnected views at '+width+'px '+(tr?'TR':'EN')+'.');
   }
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview');
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof').textContent.includes('doğrulandı'));

   for(const tr of [true,false]){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
     const command=tr?'FX kontrol':'Check FX',drawCommand=tr?'FX çiz':'Draw FX';
     const label=tr?'Heikin Ashi görünümü; hesap kaynak OHLC mumlarından.':'Heikin Ashi view; calculated from source OHLC candles.';
     await send(command);
     const baseline=await page.locator('#reply').textContent();
     const [raw,transformed]=await page.evaluate(()=>window.fxPresentation('heikin'));
     assert.notEqual(raw,transformed);
     await send(command);
     let reply=await page.locator('#reply').textContent();
     assert.ok(reply.includes(label),reply);
     assert.equal(reply.replace(label+' · ',''),baseline);
     assert.ok(reply.includes((tr?'Kapanış ':'Close ')+raw));
     assert.ok(!reply.includes((tr?'Kapanış ':'Close ')+transformed));
     await send(drawCommand);
     await page.waitForFunction(()=>document.querySelector('#proof').textContent.length>0);
     reply=await page.locator('#reply').textContent();
     assert.ok(reply.includes(label),reply);
     assert(await fxInk(),'FX still draws the source levels in Heikin Ashi view');
     console.log('Heikin Ashi FX labels preserve the underlying source candle calculation at '+width+'px '+(tr?'TR':'EN')+'.');
   }
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview');
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof').textContent.includes('doğrulandı'));

   for(const tr of [true,false]){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
     const check=tr?'FX kontrol':'Check FX';
     const aggregation=tr?'Ana kanal: 5 dk mumlardan oluşturulan 1 sa mumları.':
       'Main channel: 1h candles built from 5m candles.';
     const samePeriod=tr?'Ana kanal: üst zaman dilimi yerine daha geniş 5 dk aralığı.':
       'Main channel: a wider 5m range, not a higher timeframe.';
     await send(check);
     assert.ok((await page.locator('#reply').textContent()).includes(aggregation),await page.locator('#reply').textContent());
     await send('FX ara kanalı çiz');
     await page.waitForFunction(()=>document.querySelector('#proof').textContent.length>0);
     assert.ok(!(await page.locator('#reply').textContent()).includes(aggregation));
     await page.evaluate(()=>window.keepFxRows(60));
     await send(check);
     const shortened=await page.locator('#reply').textContent();
     assert.ok(shortened.includes(samePeriod),shortened);
     assert.ok(!shortened.includes(aggregation),shortened);
     await send(tr?'FX çiz':'Draw FX');
     await page.waitForFunction(()=>document.querySelector('#proof').textContent.length>0);
     assert.ok((await page.locator('#reply').textContent()).includes(samePeriod));
     assert(await fxInk(),'Existing channel stays visible');
     console.log('FX identifies aggregated and same-timeframe main channel evidence at '+width+'px '+(tr?'TR':'EN')+'.');
   }
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview');
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof').textContent.includes('doğrulandı'));

   for(const tr of [true,false]){
     for(const [kind,expected] of [
       ['forming',tr?/6 ardışık kapanmış mum.*en az 13/:/6 consecutive closed candles.*at least 13/],
       ['flat',tr?/mum sayısı yeterli.*FX fiyat bölgesi doğrulanamadı/:/enough consecutive closed candles.*did not verify an FX price zone/],
       ['invalid',tr?/Kapanmış mum dizisini doğrulayamadım/:/could not verify the closed candle sequence/],
       ['unsupported',tr?/Bu zaman diliminde FX hesaplanmıyor/:/FX is not available on this chart interval/],
       ['only-open',tr?/doğrulanmış kapanmış mum yok/:/no verified closed candles/]
     ]){
       await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
       await page.evaluate(k=>{window.fxCase(k);window.addManual();},kind);
       const before=await page.evaluate(()=>window.drawingState());
       const pixels=await page.locator('canvas').evaluate(el=>el.toDataURL());
       await send(tr?'FX kontrol':'Check FX');
       const reply=await page.locator('#reply').textContent();
       assert.match(reply,expected,kind);
       if(kind==='forming'){
         const [from,to]=await page.evaluate(()=>window.fxGapCloses());
         assert.ok(reply.includes(from+' UTC → '+to+' UTC'),reply);
       }else assert.doesNotMatch(reply,/→/);
       assert.doesNotMatch(reply,/No drawing was added|Çizim yapmadım|FX rechecked|FX yeniden kontrol edildi/);
       assert.equal(await page.locator('#proof').textContent(),'');
       assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
       assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),pixels);
     }
     console.log('Blocked FX checks explain the verified candle or price-zone shortfall without drawing at '+width+'px '+(tr?'TR':'EN')+'.');
   }
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview');
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof').textContent.includes('doğrulandı'));

   for(const tr of [true,false]){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
     const [first,second]=await page.evaluate(()=>window.sameFxTab());
     const firstTab=page.locator('[data-chart-tab="'+first+'"]'),secondTab=page.locator('[data-chart-tab="'+second+'"]');
     for(const retained of [false,true]){
       await firstTab.click();
       await send(tr?'FX çiz':'Draw FX');
       await page.waitForFunction(()=>document.querySelector('#proof').textContent.length>0);
       if(retained){
         await send('ICT çiz');
         await page.waitForFunction(()=>document.querySelector('#proof').textContent.length>0);
         assert.equal((await page.evaluate(()=>window.drawingState())).retained,'fx');
       }
       const originKey=await page.evaluate(()=>window.fxLayerKey());
       assert.ok(originKey);
       assert(await fxInk(),'FX is visible in its original tab');
       const beforeSwitch=await page.evaluate(()=>window.fxFrame());
       await secondTab.click();
       assert.deepEqual(await page.evaluate(()=>window.fxFrame()),{draws:beforeSwitch.draws+1,tab:second,fx:false},
         'Selecting an identical tab must repaint once after the native tab DOM changes; no extra chart click');
       assert.equal(await secondTab.getAttribute('aria-selected'),'true');
       assert.equal(await secondTab.textContent(),await firstTab.textContent());
       assert.equal(await page.evaluate(()=>window.fixtureFxPainted),false,'Completed FX must not paint in an identical neighboring chart tab');
       if(!retained)assert.equal(await fxInk(),false,'The chart without another overlay has no FX pixels');
       assert.equal(await page.evaluate(()=>window.fxLayerKey()),originKey,'The neighboring tab must not recompute the FX layer');
       assert.equal(await page.evaluate(()=>window.removeFxInCurrentTab()),'absent');
       await send('Temizle grafiği');
       assert.equal(await page.evaluate(()=>window.fxLayerKey()),originKey,'Clearing the neighboring tab must keep the original FX layer');
       const beforeReturn=await page.evaluate(()=>window.fxFrame());
       await firstTab.click();
       assert.deepEqual(await page.evaluate(()=>window.fxFrame()),{draws:beforeReturn.draws+1,tab:first,fx:true},
         'Returning to the original tab must restore FX without an extra chart click');
       assert(await page.evaluate(()=>window.fixtureFxPainted),'The original FX remains visible after returning to its tab');
       assert.equal(await page.evaluate(()=>window.fxLayerKey()),originKey);
     }
     const rapid=await page.evaluate(async([first,second])=>{
       const before=window.fxFrame();
       window.fxTabRapid(second,first,second);
       await Promise.resolve();
       return {before,after:window.fxFrame()};
     },[first,second]);
     assert.deepEqual(rapid.after,{draws:rapid.before.draws+1,tab:second,fx:false});
     console.log('Identical chart-tab switches repaint FX once without an extra chart click at '+width+'px '+(tr?'TR':'EN')+'.');
     console.log('Completed FX stays on its original native chart tab at '+width+'px '+(tr?'TR':'EN')+'.');
   }
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview');
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof').textContent.includes('doğrulandı'));

   await page.evaluate(()=>window.setFxBasis('live'));
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof').textContent.includes('doğrulandı'));
   const initialFx=await page.evaluate(()=>window.fxLayerKey());
   assert(initialFx);
   await page.evaluate(()=>window.setFxMetadata({increment:.25,decimals:2,source:'Kraken',symbol:'TEST/USD'}));
   assert.equal(await page.evaluate(()=>window.fxLayerKey()),initialFx,'optional metadata does not change existing proof');
   assert(await ink(),'new metadata does not hide an existing drawing');
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#reply').textContent.includes('Kraken fiyat adımı: 0,25')&&
     document.querySelector('#proof').textContent.includes('doğrulandı'));
   const withStep=await page.evaluate(()=>window.fxLayerKey());
   assert.notEqual(withStep,initialFx,'a fresh FX drawing can use verified new metadata');
   await page.evaluate(()=>window.setFxMetadata(null));
   assert.equal(await page.evaluate(()=>window.fxLayerKey()),withStep);
   assert(await ink(),'loss of optional metadata does not hide an existing verified drawing');
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview');
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#proof').textContent.includes('doğrulandı'));

   const hour=await page.evaluate(()=>window.changeView(60,0));
   assert.equal(hour.interval,60);assert(await ink(),'new timeframe repainted');
   const pan=await page.evaluate(()=>window.changeView(60,4,true));
   assert.equal(pan.cutoff,hour.cutoff,'viewport motion leaves the verified cutoff unchanged');
   assert.deepEqual(pan.events,hour.events);
   assert(await ink(),'panning clips the existing zone rather than rebuilding it');
   const rewind=await page.evaluate(()=>window.changeView(60,0));
   assert.deepEqual(rewind.events,hour.events);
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
     const reply=await page.locator('#reply').textContent();
     assert.match(reply,has);assert.doesNotMatch(reply,lacks);
     assert.match(reply,/Grafikte tek kanal işaretlendi/);
     assert(await ink(),'selected channel reached the chart');
   }
   await page.getByRole('button',{name:'Kısa geçmiş'}).click();
   await page.getByRole('textbox',{name:'ADAM'}).fill('ADAM bana Sedat Kişial gibi çizer misin?');
   await page.getByRole('button',{name:'Gönder'}).click();
   await page.waitForFunction(()=>document.querySelector('#reply')?.textContent.includes('Grafikte tek kanal işaretlendi.'));
   assert.doesNotMatch(await page.locator('#reply').textContent(),/Ana kanal/);
   assert.match(await page.locator('#reply').textContent(),/Çatı kapanışla kırıldı/);
   assert.match(await page.locator('#proof').textContent(),/doğrulandı/);
   for(const tr of [true,false]){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
     for(const kind of ['forming','other-feed','short','invalid']){
       await page.evaluate(k=>{window.fxCase(k);window.addManual();},kind);
       const ranges=await page.evaluate(()=>window.fxGapCloses());
       const before=await page.evaluate(()=>window.drawingState());
       const pixels=await page.locator('canvas').evaluate(el=>el.toDataURL());
       await send(tr?'FX çiz':'Draw FX');
       const answer=await page.locator('#reply').textContent();
       const label=tr?'Son görülen boşluğun iki yanındaki kapanışlar: ':'Closes on either side of the last observed gap: ';
       if(kind==='forming'){
         assert.ok(answer.includes(label+ranges[0]+' UTC → '+ranges[1]+' UTC.'),answer);
         assert.match(answer,tr?/6 ardışık kapanmış mum.*en az 13/i:/6 consecutive closed candles.*at least 13/i);
       }else {
         assert.ok(!answer.includes(label),answer);
         if(kind==='other-feed'){
           assert.match(answer,tr?/60 dk: 9 ardışık kapanmış mum/:/60m: 9 consecutive closed candles/);
           assert.doesNotMatch(answer,/6 ardışık kapanmış mum|6 consecutive closed candles| UTC/);
         }
       }
       assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
       assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),pixels);
       assert.equal(await page.locator('#proof').textContent(),'');
     }
   }
   for(const tr of [true,false]){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
     for(const [kind,expected] of [['forming',tr?/7 ardışık kapanış daha/:/7 more consecutive closes/],
       ['other-feed',tr?/60 dk: 9.*4 ardışık kapanış daha/:/60m: 9.*4 more consecutive closes/],
       ['only-open',tr?/eksik sayısını hesaplayamıyorum/:/cannot calculate the shortfall/]]){
       await page.evaluate(k=>{window.fxCase(k);window.addManual();},kind);
       const state=await page.evaluate(()=>window.drawingState());
       const pixels=await page.locator('canvas').evaluate(el=>el.toDataURL());
       for(const prompt of (tr?['FX için kaç mum lazım?','FX için kaç mum daha lazım?']:
         ['How many candles do I need for FX?','How many more candles do I need for FX?'])){
         await send(prompt);
         assert.match(await page.locator('#reply').textContent(),expected,prompt);
         assert.equal(await page.locator('#proof').textContent(),'');
         assert.deepEqual(await page.evaluate(()=>window.drawingState()),state);
         assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),pixels);
       }
     }
     await page.evaluate(()=>window.fxCase('forming'));
     for(const prompt of (tr?['FX için en az kaç mum lazım?','FX için kaç mum lazım sorma','FX için kaç mum lazım ve ICT çiz']:
       ['What is the minimum number of candles for FX?','Do not tell me how many candles I need for FX','How many candles do I need for FX and draw ICT'])){
       await send(prompt);
       assert.doesNotMatch(await page.locator('#reply').textContent(),/7 ardışık kapanış daha|7 more consecutive closes/);
       assert.equal(await page.locator('#proof').textContent(),'');
     }
   }
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview');
   for(const [kind,pattern,never] of [
     ['gap',/6 ardışık kapanmış mum.*en az 13.*mum dizisi kesintili/i,/daha kısa/i],
     ['forming',/6 ardışık kapanmış mum.*en az 13.*mum dizisi kesintili/i,/7 ardışık|daha kısa/i],
     ['short',/9 ardışık kapanmış mum.*en az 13/i,/kesintili|daha kısa/i],
     ['invalid',/kapanmış mum dizisini doğrulayamadım/i,/\d+ ardışık|daha kısa/i],
     ['flat',/mum sayısı yeterli.*fiyat bölgesi doğrulanamadı/i,/en az 13|daha kısa/i],
   ]){
     await page.evaluate(k=>window.fxCase(k),kind);
     await send('FX çiz');
     const reply=await page.locator('#reply').textContent();
     assert.match(reply,pattern,kind);
     assert.doesNotMatch(reply,never,kind);
     assert.equal(await page.locator('#proof').textContent(),'');
     assert.equal(await ink(),false);
   }
   for(const [kind,pattern] of [['forming',/6 ardışık kapanmış mum.*en az 13.*kesintili/i],
     ['short',/9 ardışık kapanmış mum.*en az 13/i],['invalid',/kapanmış mum dizisini doğrulayamadım/i],
     ['flat',/30 ardışık kapanmış mum.*sayı yeterli.*kanal.*garanti/i],
     ['unsupported',/bu zaman diliminde FX hesaplanmıyor/i]]){
     await page.evaluate(k=>{window.fxCase(k);window.addManual();},kind);
     const before=await page.evaluate(()=>window.drawingState());
     await send('FX için yeterli mum var mı?');
     assert.match(await page.locator('#reply').textContent(),pattern,kind);
     assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
     assert.equal(await page.locator('#proof').textContent(),'');
   }
   for(const [kind,pattern] of [
     ['forming',/6 ardışık kapanmış mum.*en az 13.*kesintili/i],
     ['invalid',/kapanmış mum dizisini doğrulayamadım/i],
     ['flat',/30 ardışık kapanmış mum.*sayı yeterli.*kanal.*garanti/i],
     ['unsupported',/bu zaman diliminde FX hesaplanmıyor/i]
   ]){
     await page.evaluate(k=>{window.fxCase(k);window.addManual();},kind);
     const before=await page.evaluate(()=>window.drawingState());
     const pixels=await page.locator('canvas').evaluate(el=>el.toDataURL());
     await send('ICT çizdi ama FX neden çizmedi?');
     const comparison=await page.locator('#reply').textContent();
     assert.match(comparison,/ICT işaretleri.*kapanış teyitlerine.*FX kanalı.*ayrı/is);
     assert.match(comparison,pattern,kind);
     assert.doesNotMatch(comparison,/ICT çizildi|FX fiyat bölgesi doğrulanamadı|7 ardışık/i);
     assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
     assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),pixels);
     assert.equal(await page.locator('#proof').textContent(),'');
   }
   for(const [kind,pattern,lacks] of [
     ['forming',/6 ardışık kapanmış mum.*13 mumluk alt sınır.*7 ardışık kapanış daha.*kesintisi.*garanti etmez/is,/ 6 ardışık kapanış daha|35 dakika/i],
     ['short',/9 ardışık kapanmış mum.*4 ardışık kapanış daha/i,/kesintisi/i],
     ['boundary',/13 ardışık kapanmış mum.*sayısı eksiği yok.*fiyat bölgesi.*ayrıca/i,/0 ardışık kapanış daha/i],
     ['invalid',/kapanmış mum dizisini doğrulayamadım/i,/\d+ ardışık kapanış daha|sayısı eksiği yok/i],
     ['only-open',/doğrulanmış kapanmış mum yok.*hesaplayamıyorum/i,/13 ardışık kapanış daha/i],
     ['unsupported',/bu zaman diliminde FX hesaplanmıyor/i,/\d+ ardışık kapanış daha/i]
   ]){
     await page.evaluate(k=>{window.fxCase(k);window.addManual();},kind);
     const before=await page.evaluate(()=>window.drawingState());
     const pixels=await page.locator('canvas').evaluate(el=>el.toDataURL());
     await send('FX için kaç mum eksik?');
     const answer=await page.locator('#reply').textContent();
     assert.match(answer,pattern,kind);assert.doesNotMatch(answer,lacks,kind);
     assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
     assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),pixels);
     assert.equal(await page.locator('#proof').textContent(),'');
   }
   await page.evaluate(()=>{window.fxCase('gap');window.addManual();});
   await send('FX çiz');
   assert.match(await page.locator('#reply').textContent(),/6 ardışık kapanmış mum/i);
   const afterRefusal=await page.evaluate(()=>window.drawingState());
   const afterRefusalPixels=await page.locator('canvas').evaluate(el=>el.toDataURL());
   for(const bare of ['çiz','ÇİZ!','ciz?']){
     await send(bare);
     assert.match(await page.locator('#reply').textContent(),/Ne çizmemi istersin.*ICT çiz.*FX çiz.*Analiz et/is);
     assert.deepEqual(await page.evaluate(()=>window.drawingState()),afterRefusal);
     assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),afterRefusalPixels);
     assert.equal(await page.locator('#proof').textContent(),'');
   }
   for(const scoped of ['çizme','çiz ve temizle','bunu çiz']){
     await send(scoped);
     assert.doesNotMatch(await page.locator('#reply').textContent(),/Ne çizmemi istersin/);
   }
   await page.evaluate(()=>window.fxCase('gap'));
   await page.getByRole('button',{name:'Eksik veri senaryosu'}).click();
   await send('FX çiz');
   await page.waitForFunction(()=>document.querySelector('#reply')?.textContent.includes('en az 13 kapanış'));
   assert.equal(await page.locator('#proof').textContent(),'');
   assert.deepEqual(errors,[]);
   await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview?lang=en');
   for(const [kind,pattern] of [['gap',/6 consecutive closed candles verified; FX needs at least 13 closed candles.*a gap/i],
     ['forming',/6 consecutive closed candles verified/i],
     ['invalid',/could not verify the closed candle sequence/i],
     ['flat',/enough consecutive closed candles.*did not verify an FX price zone/i]]){
     await page.evaluate(k=>window.fxCase(k),kind);
     await send('Draw FX');
     assert.match(await page.locator('#reply').textContent(),pattern,kind);
     assert.doesNotMatch(await page.locator('#reply').textContent(),/shorter interval/i);
     assert.equal(await page.locator('#proof').textContent(),'');
   }
   await page.evaluate(()=>window.fxCase('gap'));
   await send('How many more closed candles does FX need?');
   assert.match(await page.locator('#reply').textContent(),/6 consecutive closed candles.*13-candle minimum.*7 more consecutive closes.*gap.*not guarantee/is);
   assert.equal(await ink(),false);
   assert.equal(await page.locator('#proof').textContent(),'');
   await page.evaluate(()=>window.changeView(5,0));
   await send('Draw FX');
   await page.waitForFunction(()=>document.querySelector('#proof')?.textContent.includes('Drawing verified on the active chart.'));
   assert(await ink());
   const before=await page.evaluate(()=>window.drawingState());
   await send('Are there enough candles for FX?');
   assert.match(await page.locator('#reply').textContent(),/253 consecutive closed candles.*enough.*does not guarantee an FX channel/i);
   assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
   assert(await ink());
   assert.equal(await page.locator('#proof').textContent(),'');
   await send('Draw.');
   assert.match(await page.locator('#reply').textContent(),/What should I draw.*Draw ICT.*Draw FX.*Analyze/is);
   assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
   assert(await ink(),'a clarification leaves existing FX pixels visible');
   assert.equal(await page.locator('#proof').textContent(),'');
   await send('Why did ICT draw but FX did not?');
   assert.match(await page.locator('#reply').textContent(),/ICT marks.*own closing confirmations.*FX channel.*separate.*253 consecutive closed candles.*does not guarantee/is);
   assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
   assert(await ink(),'comparison does not replace the active FX drawing');
   assert.equal(await page.locator('#proof').textContent(),'');
   await send('How many more closed candles does FX need?');
   assert.match(await page.locator('#reply').textContent(),/253 consecutive closed candles.*no candle-count shortfall.*verified separately/is);
   assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
   assert(await ink());
   assert.equal(await page.locator('#proof').textContent(),'');
   for(const invalid of ['Do not check whether there are enough candles for FX','Are there enough candles for FX? And draw ICT','Why did ICT draw but FX did not? Then clear chart','How many more closed candles does FX need? Then draw FX']){
     await send(invalid);
     assert.doesNotMatch(await page.locator('#reply').textContent(),/253 consecutive closed candles|no candle-count shortfall/i);
   }
   for(const tr of [true,false]){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
     const proof=tr?/doğrulandı/:/Drawing verified/;
     const fx=tr?'FX çiz':'Draw FX';
     const expected={primary:'structure',retained:'fx',manual:1,mode:''};
     for(const command of (tr?['ICT de çiz','ICT işaretlerini de ekle','ICT çizer misin?']:['Draw ICT too','Add the ICT marks too','Could you draw ICT?'])){
       await send(fx);
       await page.locator('#proof').filter({hasText:proof}).waitFor();
       if(!(await page.evaluate(()=>window.drawingState())).manual)await page.evaluate(()=>window.addManual());
       const before=await page.evaluate(()=>window.drawingState());
       const image=await page.locator('canvas').evaluate(el=>el.toDataURL());
       for(const ambiguous of (command.endsWith('?')?[]:[command+'?', '“'+command+'”'])){
         await send(ambiguous);
         assert.deepEqual(await page.evaluate(()=>window.drawingState()),before,ambiguous);
         assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),image,ambiguous);
         assert.equal(await page.locator('#proof').textContent(),'',ambiguous);
         assert.match(await page.locator('#reply').textContent(),tr?/Yeni çizim yapmadım/:/Nothing was drawn/,ambiguous);
       }
       if(command===(tr?'ICT de çiz':'Draw ICT too')){
         for(const ambiguous of (tr?['ICT çiz?', '“ICT çiz”']:['Draw ICT?', '“Draw ICT”'])){
           await send(ambiguous);
           assert.deepEqual(await page.evaluate(()=>window.drawingState()),before,ambiguous);
           assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),image,ambiguous);
           assert.equal(await page.locator('#proof').textContent(),'',ambiguous);
           assert.match(await page.locator('#reply').textContent(),tr?/Yeni çizim yapmadım/:/Nothing was drawn/,ambiguous);
         }
       }
       if(command=== (tr?'ICT işaretlerini de ekle':'Add the ICT marks too')){
         for(const blocked of (tr?['ICT işaretlerini de ekleme','ICT işaretlerini de ekle ve grafiği temizle']:
           ['Do not add the ICT marks too','Add the ICT marks too and clear the chart'])){
           await send(blocked);
           assert.deepEqual(await page.evaluate(()=>window.drawingState()),before);
           assert.equal(await page.locator('canvas').evaluate(el=>el.toDataURL()),image);
           assert.equal(await page.locator('#proof').textContent(),'');
         }
       }
       await send(command);
       await page.locator('#reply').filter({hasText:/ICT.*FVG/s}).waitFor();
       await page.locator('#proof').filter({hasText:proof}).waitFor();
       assert.deepEqual(await page.evaluate(()=>window.drawingState()),expected);
       assert(await fxInk(),'FX pixels remain visible when ICT marks are added');
       assert.notEqual(await page.locator('canvas').evaluate(el=>el.toDataURL()),image);
     }
   }
   for(const tr of [true,false]){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
     const bare=tr?'çiz':'Draw',pick=tr?'ICT olanı':'The ICT one',fx=tr?'FX çiz':'Draw FX';
     const structure=tr?'ICT çiz':'Draw ICT',proof=tr?/doğrulandı/:/Drawing verified/;
     const options=tr?/Ne çizmemi istersin/:/What should I draw/;
     const selection=/ICT.*FVG/s;
     const none=tr?/açık bir çizim seçeneği yok/i:/no pending drawing choice/;
     const drift=tr?/grafik veya mum verisi değişti/i:/chart or candle data changed/i;
     await send(fx);
     await page.locator('#proof').filter({hasText:proof}).waitFor();
     const getState=()=>page.evaluate(()=>window.drawingState());
     const fxOnly=await getState();
     await send(bare);
     assert.match(await page.locator('#reply').textContent(),options);
     await send(pick);
     await page.locator('#reply').filter({hasText:selection}).waitFor();
     await page.locator('#proof').filter({hasText:proof}).waitFor();
     assert.deepEqual(await getState(),{...fxOnly,primary:'structure',retained:'fx'});
     assert(await fxInk(),'the scoped ICT selection preserves the FX pixels');
     await send(pick);
     assert.match(await page.locator('#reply').textContent(),none);
     assert.equal(await page.locator('#proof').textContent(),'');
     await send(fx);
     await page.locator('#proof').filter({hasText:proof}).waitFor();
     const stable=await getState();
     for(const wrong of (tr?['evet','ilkini','ICT olanı değil','ICT olanı çiz ve grafiği temizle']:
       ['yes','the first one','the ICT one and draw FX'])){
       await send(bare);
       await send(wrong);
       assert.deepEqual(await getState(),stable,wrong);
       assert.equal(await page.locator('#proof').textContent(),'');
       await send(pick);
       assert.match(await page.locator('#reply').textContent(),none,wrong);
     }
     for(const edit of ['period','symbol','revision','pan','zoom','motion']){
       await page.evaluate(()=>{window.changeView(5,0);window.resetZoom();});
       await send(bare);
       await page.evaluate(k=>{
         if(k==='period')window.changeView(15,0);
         if(k==='symbol')window.changeView(5,0,false,'OTHER/USD');
         if(k==='pan')window.changeView(5,12);
         if(k==='zoom')window.zoom();
         if(k==='revision')window.bumpRevision();
         if(k==='motion')window.flipMotion();
       },edit);
       const changed=await getState();
       await send(pick);
       assert.match(await page.locator('#reply').textContent(),drift,edit);
       assert.deepEqual(await getState(),changed,edit);
       assert.equal(await page.locator('#proof').textContent(),'');
     }
     await page.evaluate(()=>{window.changeView(5,0);window.flipMotion();});
     await send(structure);
     await page.locator('#reply').filter({hasText:selection}).waitFor();
     await page.locator('#proof').filter({hasText:proof}).waitFor();

     const fxPick=tr?'FX olanı':'The FX one';
     const bothZones=tr?/İki kanal da grafikte işaretlendi/:/Both channels marked on the chart/i;
     const structureBefore=await getState();
     await send(bare);
     assert.match(await page.locator('#reply').textContent(),options);
     await send(fxPick);
     await page.locator('#reply').filter({hasText:bothZones}).waitFor();
     await page.locator('#proof').filter({hasText:proof}).waitFor();
     assert.deepEqual(await getState(),{...structureBefore,primary:'fx',retained:'structure'});
     assert(await fxInk());
     await send(fxPick);
     assert.match(await page.locator('#reply').textContent(),none);
     assert.equal(await page.locator('#proof').textContent(),'');

     const bothBefore=await getState();
     for(const wrong of (tr?['evet','ikincisini','FX olanı değil','FX olanı çiz ve temizle']:
       ['yes','second one','the FX one and draw ICT'])){
       await send(bare);await send(wrong);
       assert.deepEqual(await getState(),bothBefore,wrong);
       assert.equal(await page.locator('#proof').textContent(),'');
       await send(fxPick);
       assert.match(await page.locator('#reply').textContent(),none,wrong);
     }
     await send(bare);
     await page.evaluate(()=>window.bumpRevision());
     await send(fxPick);
     assert.match(await page.locator('#reply').textContent(),drift);
     assert.deepEqual(await getState(),bothBefore);
     assert.equal(await page.locator('#proof').textContent(),'');

     await page.evaluate(()=>window.fxCase('gap'));
     const missingBefore=await getState();
     await send(bare);await send(fxPick);
     const insufficient=tr?/6 ardışık kapanmış mum doğrulandı.*en az 13 kapanış/s:
       /6 consecutive closed candles verified; FX needs at least 13 closed candles.*a gap/s;
     const selectedRefusal=await page.locator('#reply').textContent();
     assert.match(selectedRefusal,insufficient);
     assert.deepEqual(await getState(),missingBefore);
     assert.equal(await ink(),false);
     assert.equal(await page.locator('#proof').textContent(),'');
     await send(fx);
     assert.equal(await page.locator('#reply').textContent(),selectedRefusal);
   }
   for(const tr of [true,false]){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview'+(tr?'':'?lang=en'));
     const proof=tr?/doğrulandı/:/Drawing verified/;
     const structure=tr?'ICT de çiz':'Draw ICT too',direct=tr?'FX çiz':'Draw FX';
     const commands=tr?['FX de çiz','FX kanallarını da ekle']:['Draw FX too','Add the FX channels too'];
     const getState=()=>page.evaluate(()=>window.drawingState());
     const getPixels=()=>page.locator('canvas').evaluate(el=>el.toDataURL());
     await page.evaluate(()=>window.addManual());
     for(const command of commands){
       await send(structure);
       await page.locator('#proof').filter({hasText:proof}).waitFor();
       const prior=await getState();
       assert.equal(prior.primary,'structure');
       await send(command);
       await page.locator('#proof').filter({hasText:proof}).waitFor();
       assert.deepEqual(await getState(),{...prior,primary:'fx',retained:'structure'});
       assert(await fxInk(),'added FX is visible on canvas');
     }
     await page.evaluate(()=>{window.fxCase('gap');window.addManual();});
     await send(structure);
     await page.locator('#proof').filter({hasText:proof}).waitFor();
     const prior=await getState(),before=await getPixels();
     const insufficient=tr?/6 ardışık kapanmış mum doğrulandı.*en az 13 kapanış/s:
       /6 consecutive closed candles verified; FX needs at least 13 closed candles.*a gap/s;
     for(const command of [...commands,direct]){
       await send(command);
       assert.match(await page.locator('#reply').textContent(),insufficient,command);
       assert.deepEqual(await getState(),prior);
       assert.equal(await getPixels(),before);
       assert.equal(await page.locator('#proof').textContent(),'');
     }
     for(const command of (tr?['FX de çizme','FX kanallarını da ekle ve grafiği temizle']:
       ['Do not draw FX too','Add the FX channels too and clear the chart'])){
       await send(command);
       assert.deepEqual(await getState(),prior);
       assert.equal(await getPixels(),before);
       assert.equal(await page.locator('#proof').textContent(),'');
     }
   }
   assert.deepEqual(errors,[]);
   await page.close();
 }
 for(const width of [320,390,1440]){
   const page=await browser.newPage({viewport:{width,height:800},isMobile:width<500,hasTouch:width<500,reducedMotion:'no-preference'});
   const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
   const send=async text=>{
     await page.evaluate(()=>{window.fxFrames.length=0;});
     await page.getByRole('textbox',{name:'ADAM'}).fill(text);
     await page.getByRole('button',{name:'Gönder'}).click();
   };
   const check=async (text,parts=['main','sub'],reduced=false)=>{
     await send(text);
     await page.waitForFunction(()=>document.querySelector('#proof').textContent.length>0);
     const frames=await page.evaluate(()=>window.fxFrames);
     const last=frames.at(-1);
     assert.deepEqual(last.parts,parts,text);
     assert(last.done&&last.ink>50,text);
     if(reduced)assert.equal(frames.length,1,text);
     else{
       assert(!frames[0].done&&frames[0].ink===0,text);
       assert(frames.some(f=>!f.done&&f.ink>0&&f.ink<last.ink),text);
     }
   };
   for(const lang of ['tr','en']){
     await page.goto('http://127.0.0.1:'+server.address().port+'/fx-preview?motion&lang='+lang);
     await page.waitForFunction(()=>typeof window.fxFrame==='function');
     const tr=lang==='tr',both=tr?'FX animasyonlu çiz':'animate FX';
     await check(both);const key=await page.evaluate(()=>window.fxLayerKey());
     await check(both);assert.equal(await page.evaluate(()=>window.fxLayerKey()),key);
     await check(tr?'FX kanallarını animasyonlu olarak çiz':'draw FX with animation');
     if(tr){
       await check('FX’i animasyonlu çizer misin?');
       await check('Animasyonlu FX çiz');
       await check('FX tekrar animasyonlu çiz');
     }
     await check(tr?'FX ana kanalı animasyonlu göster':'animate the main FX channel',['main']);
     await check(tr?'FX ara kanalı animasyonla çiz':'show local FX channel with animation',['sub']);
     const before=await page.evaluate(()=>window.fxLayerKey());
     for(const text of (tr?['FX animasyonlu çizme','“FX animasyonlu çiz”','FX animasyonlu çiz?','FX animasyonlu çiz ve emir aç',
       'FX animasyonlu çiz ve ICT ekle','FX ANİMASYONLU ÇİZ VE ICT EKLE','FX animasyonlu çiz ne demek?','FX animasyonlu sil']:
       ['do not animate FX','"animate FX"','animate FX?','draw FX with animation and buy','animate FX and remove ICT'])){
       await send(text);
       await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
       assert.equal(await page.evaluate(()=>window.fxLayerKey()),before,text);
       assert.equal(await page.evaluate(()=>window.fxFrames.length),0,text);
       assert.equal(await page.locator('#proof').textContent(),'',text);
     }
     await page.emulateMedia({reducedMotion:'reduce'});
     await check(both,['main','sub'],true);
     await page.evaluate(()=>window.fxCase('gap'));
     await send(both);
     await page.waitForFunction(()=>!window.fxFrame().fx&&!window.fxLayerKey());
     assert.equal(await page.locator('#proof').textContent(),'');
     assert.match(await page.locator('#reply').textContent(),/13/);
     await page.emulateMedia({reducedMotion:'no-preference'});
   }
   assert.deepEqual(errors,[]);await page.close();
 }
 console.log('TR/EN explicit FX motion, replay, scope, reduced motion, rejection and gaps passed at 320/390/1440.');
 console.log('Quoted and questioned direct ICT commands stay read-only; polite requests still draw.');
 console.log('Quoted and questioned additive ICT commands preserve FX and manual drawing pixels.');
 console.log('Natural FX candle shortfall questions use only the current verified chart, without drawing.');
 console.log('FX candle shortfall uses the verified consecutive close count and does not promise a channel.');
 console.log('ICT versus FX explains distinct evidence and same-view closed candle readiness without drawing.');
 console.log('The short FX choice preserves ICT and uses the unchanged thirteen-close guard.');
 console.log('The short ICT choice uses only its current drawing prompt and preserves existing FX.');
 console.log('Bare draw offers explicit chart choices without drawing or replaying the preceding FX request.');
 console.log('FX candle readiness answers use verified closed candles without drawing or guaranteeing a channel.');
 console.log('FX drawing refusal reports the verified closing times around the last observed gap without changing drawings.');
 console.log('FX refusal counts only verified consecutive closures and avoids unsupported shorter periods.');
 console.log('Add FX too preserves ICT and applies the unchanged consecutive-close guard.');
 console.log('Add the ICT marks too preserves the existing FX drawing and manual objects.');
 console.log('FX and ICT coexist; clear chart removes current drawings but keeps the other chart.');
 console.log('Typed FX, click, timeframe, pan, clipped scale, symbol isolation and missing-data refusal passed at 390/1440.');
}finally{await browser?.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
