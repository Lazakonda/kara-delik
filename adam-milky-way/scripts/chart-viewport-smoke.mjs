// Test the production viewport helpers on real Canvas under Chromium.
// The bars are a deterministic fixture, not the protected terminal or a feed.
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const pw=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
// Run the actual terminal listeners in isolation with deterministic geometry.
const app=await readFile('src/observatory.js','utf8');
const dragStart=app.indexOf('function moveChart(offset,'),dragEnd=app.indexOf('function useChartImagePoint(',dragStart);
assert(dragStart>=0&&dragEnd>dragStart);
const titleStart=app.indexOf('  const symbol=currentSymbol()[0];',app.indexOf('function draw() {'));
const titleEnd=app.indexOf('  scenarioPaintReceipt=null;',titleStart);
assert(titleStart>=0&&titleEnd>titleStart);
const titleCode=app.slice(titleStart,titleEnd);
const zoneStart=app.indexOf('    visibleMarks.forEach(([kind, value, label, start = 0, bottomValue, end, lineColor,isTrigger,spiderRole])');
const zoneEnd=app.indexOf('    const anchor = analysis?.lab?.anchor;',zoneStart);
assert(zoneStart>=0&&zoneEnd>zoneStart);
const zonePaint=app.slice(zoneStart,zoneEnd);
const excerpt=(a,b)=>{const i=app.indexOf(a),j=app.indexOf(b,i);assert(i>=0&&j>i);return app.slice(i,j);};
const greyCore=excerpt('function historicalLiquidityMarks(', 'function greyViewportKey(');
const greySelection=excerpt('    const visibleMarks = chartOffset','    const queryMark=');

const panFixture=`<!doctype html><html class="mission-shell"><meta name=viewport content="width=device-width,initial-scale=1">
<style>body{margin:0}canvas{display:block;width:100vw;height:300px}.chart-touch-price-axis{display:none}
${(await readFile('src/mission-shell.css','utf8')).split('\n').filter(line=>line.startsWith('.mission-shell #chart.market-chart')).join('\n')}
</style><canvas id=chart class=market-chart></canvas><output></output><script type=module>
import {mountChartGestures,mountTouchPriceAxis,chartGestureZone,scaleChartPrices,chartPan} from '/gestures.js';
import {candleIndexAt,candleZoomAnchor,anchoredChartOffset,panIntent} from '/viewport.js';
import {paddedZoom,mountChartRuler} from '/inspection.js';
const chart=document.querySelector('canvas'),out=document.querySelector('output');
const bars=Array.from({length:80},(_,i)=>[(i+1)*60]),source='fixture',view='bars',replayEnd=null;
let chartDrag=null,viewportDrag=null,chartOffset=0,chartRightSlots=0,manualPriceRange=null,
 chartFrame=null,hovered=null,keyboardCandle=null,touchPriceAxis=null,pendingHoverDraw=0,orbit=0,manualChartWindow=null;
let owner=0;const studyScope=()=>view+owner;
window.swapPlotOwner=()=>{owner++;chartOffset=0;chartRightSlots=0;manualPriceRange=null;draw();};
const marketDrawings={get:()=>({mode:false})},chartOrbit={open:()=>orbit++};
const chartWindow=()=>30,maximumOffset=()=>50,candleKeyboardStatus={},analysis={},byId=()=>({});
const noop=()=>{},renderSpiderDecision=noop,renderMarketBrief=noop,renderChartScenarioPlan=noop,
 refreshFrozenTradePanel=noop,resetTrace=noop,restingQuote=noop,updateNavigation=noop,updateBrokerPriceCompare=noop,
 renderFeedControl=noop,renderPairView=noop;
chart.tabIndex=0;
chart.width=innerWidth;chart.height=300;
const probe=mountChartRuler(chart,{getFrame:getGestureFrame,scope:()=>view,getCadence:()=>60,
 getCursor:()=>null,getClose:i=>100+i/10,claim:()=>{chartDrag=null;hovered=null;},
 redraw:draw,announce:label=>chart.dataset.summary=label,t:en=>en});
window.readProbe=()=>probe.read();
function draw(){
 const count=30-chartRightSlots,first=80-chartOffset-count;
 chartFrame={left:10,right:10+count*10,plotRight:310,rightSlots:chartRightSlots,top:10,bottom:260,
 first,count,closedCount:count,times:bars.slice(first,first+count).map(b=>b[0]),
 manualScale:!!manualPriceRange,...(manualPriceRange??{min:100,max:150})};
 const ctx=chart.getContext('2d');
 ctx.clearRect(0,0,chart.width,chart.height);probe.paint(ctx);
 out.value=JSON.stringify([chartOffset,chartRightSlots,chartFrame.min,chartFrame.max,orbit]);
}
draw();
${app.slice(dragStart,dragEnd)}
</script></html>`;
const server=createServer(async(req,res)=>{
 if(req.url==='/liquidity-zones.js'){res.writeHead(200,{'content-type':'text/javascript'}).end(await readFile('src/liquidity-zones.js'));return;}
 if(req.url==='/inspection.js'){res.writeHead(200,{'content-type':'text/javascript'}).end(await readFile('src/chart-inspection.js'));return;}
 if(req.url==='/pan'){res.writeHead(200,{'content-type':'text/html'}).end(panFixture);return;}
 if(req.url==='/decision-summary.js'){res.writeHead(200,{'content-type':'text/javascript'}).end(await readFile('src/chart-decision-summary.js'));return;}
 if(req.url==='/price-origin.js'){res.writeHead(200,{'content-type':'text/javascript'}).end(await readFile('src/chart-price-origin.js'));return;}
 if(req.url==='/observatory.css'){res.writeHead(200,{'content-type':'text/css'}).end(await readFile('src/observatory.css'));return;}
 if(req.url==='/chart.css'){res.writeHead(200,{'content-type':'text/css'}).end(await readFile('src/observatory.css'));return;}
 if(req.url==='/gestures.js'){res.writeHead(200,{'content-type':'text/javascript'}).end(await readFile('src/chart-gestures.js'));return;}
 if(req.url==='/viewport.js'){res.writeHead(200,{'content-type':'text/javascript'}).end(await readFile('src/chart-viewport.js'));return;}
 res.writeHead(200,{'content-type':'text/html'}).end(`<!doctype html><meta name="viewport" content="width=device-width,initial-scale=1"><meta charset="utf-8"><link rel="stylesheet" href="/observatory.css"><style>
 body{margin:0;background:#09111c;color:#fff;font:14px system-ui}#chart.market-chart{display:block;width:100vw;height:300px}
 </style><div class="chart-context"></div><canvas id="chart" class="market-chart" aria-label="Chart" tabindex="0"></canvas><output></output><script type="module">
 import * as chartTools from '/viewport.js';
 import {liquidityZoneMarks} from '/liquidity-zones.js';
 ${excerpt('let layerReveal=null;', 'let reactionCache=null;')}
 ${greyCore}
 ${excerpt('function createCloseClock(', 'const closeClock=createCloseClock(')}
 window.clockTest=async width=>{
    const at=1800000000,host=document.createElement('div');
    host.style.cssText='position:relative;width:'+width+'px;height:270px';
    document.body.append(host);
    let moment=at*1000+1000,bar={at,owner:'one',minutes:5};
    const show=createCloseClock(host,()=>bar,()=>moment);
    const labels=[];
    function check(y=80){
      show(null);
      show({at,owner:'one',minutes:bar?.minutes??5,x:width-61,width:60,y,bottom:250,color:'#077a69',label:'Time left'});
      const b=host.firstElementChild;
      if(!b.hidden&&(b.scrollWidth>b.clientWidth||b.offsetLeft+b.offsetWidth>width||b.offsetTop<13||b.offsetTop+15>250))throw Error('clock bounds');
      labels.push(b.hidden?'hidden':b.textContent);
    }
    check();bar.minutes=240;check(240);moment=at*1000+10800000;check();moment+=1000;check();
    moment=(at+14400)*1000-1;check();moment++;check();moment=at*1000-1;check();
    moment+=2;bar.owner='other';check();bar=null;check();bar={at,owner:'one',minutes:5};
    moment=at*1000+1980;check();moment+=1000;
    await new Promise(resolve=>setTimeout(resolve,110));
    labels.push(host.firstElementChild.textContent);
    show(null);labels.push(host.firstElementChild.hidden);host.remove();
    return labels;
 };
 // Use the same price tag placement and cursor handoff as the chart. Moving
 // the pointer must not start a second timer or fetch fresh market data.
 window.clockCursorTest=()=>{
   const {distinctTagY}=chartTools,chartAppearance={priceLabel:true},bottom=270;
   const host=document.createElement('div'),at=1800000000,owner='clock-test';
   host.style.cssText='position:relative;width:100%;height:300px';
   document.body.append(host);
   let minutes=5,reads=0;
   const show=createCloseClock(host,()=>{reads++;return {at,owner,minutes};},()=>at*1000+1000);
   function move(lastY,dy,levels=[]){
     const cursor={y:lastY+dy};
     let clockLayout={at,owner,minutes,x:host.clientWidth-61,width:60,y:lastY,bottom,color:'#077a69',label:'Time left',
       levelLabels:levels.map(y=>({y}))};
     ${excerpt('      const marker=distinctTagY(cursor.y,',"        context.fillStyle='#334863';")}
     }
     show(clockLayout);
     const badge=host.firstElementChild;
     if(!badge||badge.hidden)return 'hidden';
     const top=badge.offsetTop,end=top+badge.offsetHeight;
     if(top<13||end>bottom||badge.offsetLeft+badge.offsetWidth>host.clientWidth||
        top<lastY+9&&end>lastY-9||marker!==null&&top<=marker+9&&end>=marker-9||
        levels.some(y=>top<=y+8&&end>=y-8))
       throw Error('Clock overlaps a price label or crosses an edge');
     if(badge.textContent!==(minutes===5?'04:59':'03:59:59'))throw Error('Stale clock');
     return top<lastY?'above':'below';
   }
   try{
     const positions=[];
     for(minutes of [5,240])for(const y of [75.25,140,210.75])
       for(const dy of [-19,0,5,19,28,45])positions.push(move(y,dy));
     const readCount=reads;
     const edges=[move(23,45),move(23,5),move(260,-45),move(260,-5),move(140,5),move(140,-5)];
     const levels=[];
     for(minutes of [5,240]){
       const before=reads;
       levels.push(move(140,45,[157]),move(140,45,[123]),move(140,45,[157]));
       if(reads!==before+1)throw Error('Moving to avoid a level restarted the clock');
       levels.push(move(140,45,[123,157]),move(140,-19,[157]),move(140,19,[123]),
         move(23,45,[40]),move(260,-45,[243]),move(140,45,[]));
     }
     return {positions,readCount,edges,levels};
   }finally{show(null);host.remove();}
 };
 window.greyWindow=({width,chartOffset,mirror=false,sweep=false,size=30,hidden=false,center=110})=>{
   const data=[...Array(40).fill(91),95,96,100,96,95,94,96,100.1,96,95,93,91,90,91,93,94,95,94,94,94,94,94,94,102,98,98]
     .map((h,i)=>[(i+1)*300,h-1,h,h-3,h-1]);
   if(sweep)data.at(-3).splice(1,4,99,102,97,98);
   if(mirror)for(const b of data)b.splice(1,4,200-b[1],200-b[3],200-b[2],200-b[4]);
   const c=document.createElement('canvas');c.width=width;c.height=240;
   const context=c.getContext('2d'),right=width-65,marketClip=[10,14,right,215],progress=1;
   const ending=data.length-chartOffset,firstVisible=ending-size,loadedInterval=5;
   const showLayer=k=>k==='liquidity'&&!hidden,marks=liquidityZoneMarks(data,300);
   const position=i=>16+(i+.5)*(right-16)/size,priceY=p=>center-(p-100)*40;
   const colors={liquidity:'#f2ca8e'},chartLabel=x=>x,tracePoints=[],fixed=null,tracked=null;
   ${greySelection}
   ${zonePaint}
   const pix=context.getImageData(0,0,width,c.height).data;
   let count=0,leak=0,left=width,last=-1;
   for(let i=3;i<pix.length;i+=4)if(pix[i]){
     const k=(i-3)/4,x=k%width,y=Math.floor(k/width);
     count++;left=Math.min(left,x);last=Math.max(last,x);
     if(x<10||x>=right||y<14||y>=215)leak++;
   }
   return {count,leak,left,last,labels:tracePoints.map(p=>p[4]),start:position(49-firstVisible),stop:position(63-firstVisible),right};
 };
 window.liquidityFixture=(width,progress,cutoff)=>{
   const c=document.createElement('canvas');c.width=width;c.height=240;
   const context=c.getContext('2d'),right=width-65,firstVisible=0,position=i=>10+i*(right-10)/13,priceY=p=>220-(p-90)*13;
   const colors={liquidity:'#f2ca8e'},chartLabel=x=>x,tracePoints=[],fixed=null,tracked=null;
   const prices=[95,96,100,96,95,94,96,100.1,96,95];
   const rows=prices.map((h,i)=>[(i+1)*60,h-1,h,h-3,h-1]).concat([[660,98,100,97,98],[720,99,102,97,98]]);
   const visibleMarks=liquidityZoneMarks(rows.slice(0,cutoff),60);
   ${zonePaint}
   const point=tracePoints.find(p=>p[4]==='EQH · Sweep');
   const filled=point?context.getImageData(Math.floor(position(10)),Math.floor(priceY(100)),1,1).data[3]:0;
   const before=context.getImageData(Math.floor(position(8)),Math.floor(priceY(100)),1,1).data[3];
   const after=context.getImageData(Math.floor(position(12)),Math.floor(priceY(100)),1,1).data[3];
   return {point:point??null,filled,before,after,right};
 };

 import {chartCandleBodyWidth,chartMarketTabTitle,marketCandleStyle,paintLiveCandlePreview,inspectRange,paintRuler} from '/inspection.js';
 const byId=id=>document.getElementById(id),pairWorkspace=null;
 let activeSymbol='BTC/USD',view='bars',source='Kraken',state='ready',replayEnd=null,chartOffset=0,feedWarning=false,loadedInterval=5;
 const currentSymbol=()=>[activeSymbol],currentLiveQuote=()=>null,priceText=n=>n.toLocaleString('tr-TR');
 function syncTabMarketTitle(){${titleCode}}
 window.tabFixture=(update={})=>{
  if('view' in update)view=update.view;
  if('symbol' in update)activeSymbol=update.symbol;
  if('state' in update)state=update.state;
  if('replay' in update)replayEnd=update.replay?1:null;
  if('warning' in update)feedWarning=Boolean(update.warning);
  syncTabMarketTitle();return document.title;
 };
 window.liveCandleFixture=(open,close)=>{
   const c=document.createElement('canvas');c.width=180;c.height=110;
   const ctx=c.getContext('2d'),style=marketCandleStyle('hollow',true,open,close);
   const accepted=paintLiveCandlePreview(ctx,[4,open,110,90,close],[0,0,180,110],{label:'Açık mum',price:String});
   const image=ctx.getImageData(0,0,180,110).data;
   const rgb=style.color==='#0ba994'?[11,169,148]:[243,77,93];
   let pixels=0;
   for(let i=0;i<image.length;i+=4)if(image[i]===rgb[0]&&image[i+1]===rgb[1]&&image[i+2]===rgb[2]&&image[i+3]===255)pixels++;
   return {accepted,style,pixels};
 };
 window.rulerTinyFixture=(end,trLocale,viewportWidth)=>{
   const c=document.createElement('canvas');c.width=viewportWidth;c.height=220;
   const ctx=c.getContext('2d'),labels=[];
   const fill=ctx.fillText.bind(ctx);
   ctx.fillText=(text,x,y,maxWidth)=>{labels.push({text,x,y,maxWidth});fill(text,x,y,maxWidth)};
   const geometry={left:12,right:c.width-12,top:10,bottom:210,min:49999.998,max:50000.002,count:2,closedCount:2,times:[1200,1500]};
   const selection={start:{time:1200,price:50000},end:{time:1500,price:end}};
   paintRuler(ctx,geometry,selection,inspectRange(geometry,selection,300),trLocale?(_,tr)=>tr:en=>en);
   return labels;
 };
 window.bodyFixture=step=>{
   const c=document.createElement('canvas');c.width=120;c.height=20;
   const ctx=c.getContext('2d'),w=chartCandleBodyWidth(step);
   ctx.fillRect(30-w/2,5,w,8);ctx.fillRect(30+step-w/2,5,w,8);
   return {w,center:ctx.getImageData(30,8,1,1).data[3],blank:ctx.getImageData(30+Math.round(step/2),8,1,1).data[3]};
 };
 import {mountChartGestures} from '/gestures.js';
 import {chartPriceOrigin,mountChartPriceOrigin} from '/price-origin.js';
 import {mountChartDecision} from '/decision-summary.js';
 const tr=(_,t)=>t, paint=mountChartPriceOrigin(document.querySelector('.chart-context'));
 window.switchChartSource=source=>paint(chartPriceOrigin(source,tr),tr);
 window.switchChartSource({source:'biquote',marketCode:'XCUUSD',hasClosed:true,midpoint:true});
 const summary=mountChartDecision(document.querySelector('.chart-context'));
 window.setDecision=input=>summary(input,tr);
 window.setDecision({readiness:'latest',feedKind:'ready',decision:{kind:'standard',reason:'waiting'}});
 const line=document.querySelector('canvas'),ctx=line.getContext('2d'),out=document.querySelector('output');
 const edge=Math.floor(Date.now()/300000)*300;
 const bars=Array.from({length:90},(_,i)=>[edge+(i-93+(i>=77?3:0))*300,100,115,90,100+(i%7)]);
 syncTabMarketTitle();
 let windowSize=32,offset=0,frame,breaks=[],drag=null;
 function draw(){
  line.width=line.clientWidth;line.height=300;
  const end=bars.length-offset,first=Math.max(0,end-windowSize),data=bars.slice(first,end);
  const left=16,right=line.width-59,top=14,bottom=272;
  const position=i=>left+(i+.5)*(right-left)/data.length;
  const y=v=>136-(v-100)*4;
  frame={left,right,top,bottom,first,closedCount:data.length,count:data.length};
  breaks=chartTools.chartDiscontinuities(data,5);
  chartTools.drawSegmentedClose(ctx,data,position,y,bottom,breaks);
  out.value=JSON.stringify({frame,breaks,offset});
 }
 line.addEventListener('wheel',e=>{
  if(!e.ctrlKey)return;e.preventDefault();
  const r=line.getBoundingClientRect(),a=chartTools.candleZoomAnchor(frame,e.clientX-r.left,e.clientY-r.top);
  if(!a)return;
  windowSize=18;offset=chartTools.anchoredChartOffset(a,bars.length,windowSize);draw();
 },{passive:false});
 mountChartGestures(line,{getFrame:()=>frame,getWindow:()=>windowSize,
  getAnchor:(x,y)=>chartTools.candleZoomAnchor(frame,x,y),
  onTime:(target,anchor)=>{windowSize=Math.max(8,Math.round(target));offset=chartTools.anchoredChartOffset(anchor,bars.length,windowSize)??offset;draw();},
  onPrice:()=>{},onReset:()=>{}});
 line.addEventListener('pointerdown',e=>{drag=[e.clientX,e.clientY];});
 line.addEventListener('pointermove',e=>{
  if(!drag)return;
  const intent=chartTools.panIntent(e.clientX-drag[0],e.clientY-drag[1],true);
  if(intent!=='wait')line.dataset.intent=intent;
 });
 line.addEventListener('pointerup',()=>drag=null);
 draw();
 </script>`);
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await (pw.chromium??pw.default?.chromium).launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:760},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(String(e)));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.waitForFunction(()=>document.querySelector('output').value.length>0);
  assert.deepEqual(await page.evaluate(w=>window.clockTest(w),width),
    ['04:59','03:59:59','01:00:00','59:59','00:01','hidden','hidden','hidden','hidden','04:59','04:58',true]);
  for(const size of width===390?[320,390]:[width]){
   await page.setViewportSize({width:size,height:760});
   const clock=await page.evaluate(()=>window.clockCursorTest());
   assert.deepEqual(clock.positions,Array(6).fill(['below','below','above','above','above','below']).flat());
   assert.equal(clock.readCount,2,'One initial read per interval, not one per pointer move');
   assert.deepEqual(clock.edges,['below','hidden','above','hidden','above','below']);
   assert.deepEqual(clock.levels,Array(2).fill(['above','below','above','hidden','hidden','hidden','hidden','hidden','below']).flat());
   console.log(size+'px: 36 clock moves, six edge and 18 level/cursor checks passed.');
  }
  assert.equal(await page.title(),'BTC/USD 105 · ADAM — Milky Way');
  assert.equal(await page.evaluate(()=>window.tabFixture({warning:true})),'BTC/USD · ADAM — Milky Way');
  assert.equal(await page.evaluate(()=>window.tabFixture({warning:false,symbol:'XAU/USD',state:'loading'})),'XAU/USD · ADAM — Milky Way');
  assert.equal(await page.evaluate(()=>window.tabFixture({state:'ready',replay:true})),'XAU/USD · ADAM — Milky Way');
  assert.equal(await page.evaluate(()=>window.tabFixture({view:'image'})),'ADAM — Milky Way');
  for(const slot of [8,20,36]){
   const body=await page.evaluate(x=>window.bodyFixture(x),slot);
   assert(body.w>=slot*.75&&body.w<slot);assert.equal(body.center,255);assert(body.blank<50);
  }
  for(const [end,expected] of [[50000.001,width<500?'+<%0,001':'+<0.001%'],[49999.999,width<500?'−<%0,001':'−<0.001%'],[50000,width<500?'%0':'0%']]){
   const labels=await page.evaluate(([end,isTR,viewportWidth])=>window.rulerTinyFixture(end,isTR,viewportWidth),[end,width<500,width]);
   assert.equal(labels.length,2);
   assert.equal(labels[0].text.split('  ·  ')[1],expected);
   assert(labels.every(label=>label.maxWidth>0&&label.x-label.maxWidth/2>=12&&label.x+label.maxWidth/2<=width-12),JSON.stringify({width,labels}));
  }
  const zone=await page.evaluate(w=>window.liquidityFixture(w,1,12),width);
  assert(zone.point&&zone.point[3]==='#a8afb9'&&zone.point[0]>10&&zone.point[2]<=zone.right,JSON.stringify(zone));
  assert(zone.filled>0&&zone.before===0&&zone.after===0,JSON.stringify(zone));
  const animating=await page.evaluate(w=>window.liquidityFixture(w,.5,12),width);
  assert(animating.point&&animating.filled===0);
  const unconfirmed=await page.evaluate(w=>window.liquidityFixture(w,1,9),width);
  assert.equal(unconfirmed.point,null);
  for(const w of width===390?[320,390]:[width]){
   const render=options=>page.evaluate(args=>window.greyWindow(args),{width:w,...options});
   for(const mirror of [false,true]){
    const name=mirror?'EQL':'EQH';
    for(const chartOffset of [3,5,10,16]){
     const p=await render({chartOffset,mirror});
     assert.deepEqual(p.labels,[name]);assert(p.count>0&&!p.leak,JSON.stringify(p));
     assert(p.left>=Math.floor(p.start)&&p.left<=Math.ceil(p.start),JSON.stringify(p));assert.equal(p.last,p.right-1);
    }
    for(const sweep of [false,true]){
     const p=await render({chartOffset:1,mirror,sweep});
     assert.deepEqual(p.labels,[name+(sweep?' · Sweep':' · Breakout')]);
     assert(p.count>0&&!p.leak&&p.last<p.stop,JSON.stringify(p));
    }
    for(const opt of [{chartOffset:17},{chartOffset:1,hidden:true},{chartOffset:1,center:-50}]){
     const p=await render({...opt,mirror});assert.equal(p.count,0);assert.deepEqual(p.labels,[]);
    }
    for(const center of [13,214]){
     const p=await render({chartOffset:3,size:8,center,mirror});
     assert(p.count>0&&!p.leak&&p.left===10&&p.last===p.right-1,JSON.stringify(p));
    }
   }
   console.log('Historical grey zones: cutoff, sweep, breakout, zoom and manual axis clipping passed at',w);
  }
  const up=await page.evaluate(()=>window.liveCandleFixture(96,104));
  const down=await page.evaluate(()=>window.liveCandleFixture(104,96));
  assert.deepEqual(up.style,{color:'#0ba994',hollow:false});
  assert.deepEqual(down.style,{color:'#f34d5d',hollow:false});
  assert(up.accepted&&down.accepted&&up.pixels>20&&down.pixels>20);
  console.log('Filled live candle and separate pan preview passed at',width);
  console.log('Chart tab title and proportional candle spacing passed at',width);
  const origin=page.locator('.chart-price-origin');
  const diagnosis=page.locator('.chart-decision-summary');
  assert.equal(await diagnosis.textContent(),'Veri: Güncel kapanmış mumlar · Giriş: Teyit için mum kapanışı bekleniyor');
  assert.equal(await diagnosis.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await page.evaluate(()=>window.setDecision({readiness:'stale',feedKind:'stale',issue:'timeout',freshnessWarning:true,decision:{kind:'standard',reason:'technical',levels:{entry:1,stop:0,target:2}}}));
  assert.match(await diagnosis.textContent(),/Veri: Kaynak zaman aşımına uğradı.*Giriş seviyesi gösterilmiyor/);
  assert.doesNotMatch(await diagnosis.textContent(),/TP|SL|Teknik referans/);
  await page.evaluate(()=>window.setDecision({readiness:'closed',feedKind:'closed',issue:'timeout'}));
  assert.match(await diagnosis.textContent(),/Kaynak piyasayı kapalı bildiriyor/);
  await page.evaluate(()=>window.setDecision({readiness:'latest',feedKind:'ready',now:100,validUntil:100,decision:{kind:'standard',reason:'supported',levels:{entry:1,stop:0,target:2}}}));
  assert.match(await diagnosis.textContent(),/Giriş süresi doldu/);
  await page.evaluate(()=>window.setDecision({readiness:'hidden'}));assert.equal(await diagnosis.isVisible(),false);
  assert.match(await origin.textContent(),/Kaynak: Biquote · XCUUSD.*fiyat türü teyitsiz.*alış\/satış orta fiyatı/);
  assert.equal(await origin.evaluate(el=>el.scrollWidth<=el.clientWidth+1),true);
  await page.evaluate(()=>window.switchChartSource({source:'biquote',marketCode:'COPPERUSDT',hasClosed:true}));
  assert.match(await origin.textContent(),/COPPERUSDT/);
  assert.doesNotMatch(await origin.textContent(),/XCUUSD|orta fiyatı/);
  await page.evaluate(()=>window.switchChartSource({source:'Kraken',hasClosed:true}));
  assert.match(await origin.textContent(),/Kraken spot.*gerçekleşen işlemler/);
  await page.evaluate(()=>window.switchChartSource({source:'CSV',broker:'Örnek MT5',hasClosed:true}));
  assert.match(await origin.textContent(),/Yerel CSV.*Örnek MT5.*teyitsiz/);
  await page.evaluate(()=>window.switchChartSource({source:'CSV',hasClosed:false}));
  assert.equal(await origin.isVisible(),false);
  const state=()=>page.locator('output').evaluate(el=>JSON.parse(el.value));
  const s=await state();
  assert.equal(s.breaks.length,1);
  const px=await page.locator('canvas').evaluate((canvas,f)=>{
   const left=f.left+((19-.5)/f.count)*(f.right-f.left),right=left+(f.right-f.left)/f.count,
     row=canvas.getContext('2d').getImageData(Math.round((left+right)/2),125,1,1).data;
   return row[3];
  },s.frame);
  assert.equal(px,0,'time gap has neither a false interpolated line nor a filled segment');
  const x=s.frame.left+(s.frame.right-s.frame.left)*.44;
  const candle=s.frame.first+Math.floor((x-s.frame.left)/(s.frame.right-s.frame.left)*s.frame.count);
  await page.locator('canvas').dispatchEvent('wheel',{ctrlKey:true,clientX:x,clientY:110,deltaY:-50});
  const z=await state();
  const after=z.frame.first+Math.floor((x-z.frame.left)/(z.frame.right-z.frame.left)*z.frame.count);
  assert.equal(after,candle);
  const canvas=page.locator('canvas');
  await canvas.dispatchEvent('pointerdown',{clientX:80,clientY:80,pointerType:'touch'});
  await canvas.dispatchEvent('pointermove',{clientX:84,clientY:125,pointerType:'touch'});
  assert.equal(await canvas.getAttribute('data-intent'),'scroll');
  await canvas.dispatchEvent('pointermove',{clientX:130,clientY:84,pointerType:'touch'});
  assert.equal(await canvas.getAttribute('data-intent'),'pan');
  if(width<500){
   const action=await canvas.evaluate(el=>getComputedStyle(el).touchAction.split(' '));
   assert(action.includes('pan-y'),'market chart preserves native page scrolling');
   // A pinch that starts on the market chart zooms candles, not the browser.
   const cdp=await page.context().newCDPSession(page);
   const touch=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,
      touchPoints:x===null?[]:[{id:1,x:195-x,y:135},{id:2,x:195+x,y:135}]});
   const initial=await page.evaluate(()=>visualViewport.scale);
   const initialCount=await page.evaluate(()=>JSON.parse(document.querySelector('output').value).frame.count);
   try{
    await touch('touchStart',45);
    for(const x of [63,81,98,113,129,145])await touch('touchMove',x);
   }finally{await touch('touchEnd',null);}
   await page.waitForFunction(n=>JSON.parse(document.querySelector('output').value).frame.count<n,initialCount,{timeout:5000});
   assert.equal(await page.evaluate(()=>visualViewport.scale),initial);
  }
  await page.goto('http://127.0.0.1:'+server.address().port+'/pan');
  await page.waitForFunction(()=>document.querySelector('output').value.length>0);
  const readPan=()=>page.evaluate(()=>JSON.parse(document.querySelector('output').value));
  if(width===390){
   const session=await page.context().newCDPSession(page);
   const finger=(type,x,y)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{id:1,x,y}]:[]});
   await finger('touchStart',125,130);await finger('touchMove',125,180);
   await finger('touchEnd');
   assert.deepEqual(await readPan(),[0,0,110,160,0]);
   await finger('touchStart',125,130);
   await page.waitForFunction(()=>document.querySelector('canvas').hasPointerCapture&&
     document.querySelector('canvas').getContext('2d').getImageData(125,130,1,1).data[3]>0,null,{timeout:4000});
   await finger('touchMove',205,80);await finger('touchEnd');
   assert.equal((await page.evaluate(()=>readProbe())).count,9);
   assert.deepEqual(await readPan(),[0,0,110,160,0]);
  }else{
   const drag=async(dx,dy)=>{
    await page.mouse.move(125,130);await page.mouse.down();
    await page.mouse.move(125+dx,130+dy,{steps:5});await page.mouse.up();
   };
   await drag(0,-50);assert.deepEqual(await readPan(),[0,0,90,140,0]);
   await drag(40,75);assert.deepEqual(await readPan(),[4,0,105,155,0]);
   await drag(-70,0);assert.deepEqual(await readPan(),[0,3,105,155,0]);
   await drag(30,-25);assert.deepEqual(await readPan(),[0,0,100,150,0]);
   await page.mouse.dblclick(330,135);assert.deepEqual(await readPan(),[0,0,100,150,0]);
   await page.keyboard.down('Shift');await drag(80,-50);await page.keyboard.up('Shift');
   const selected=await page.evaluate(()=>readProbe());
   assert.equal(selected.count,9);assert.equal(selected.delta,10);assert.equal(selected.seconds,540);
   assert.match(await page.locator('canvas').getAttribute('data-summary'),/9 bars/);
   assert.deepEqual(await readPan(),[0,0,100,150,0]);
   await page.keyboard.press('Escape');assert.equal(await page.evaluate(()=>readProbe()),null);
   await page.keyboard.press('Shift+ArrowLeft');assert.equal((await page.evaluate(()=>readProbe())).count,2);
   await page.keyboard.press('Shift+Home');assert.equal((await page.evaluate(()=>readProbe())).count,30);
   await page.keyboard.press('Escape');await drag(0,50);assert.deepEqual(await readPan(),[0,0,110,160,0]);
  }
  const stalePlotEvent=(type,x,y,pointerType)=>page.locator('#chart').dispatchEvent(type,{pointerId:57,isPrimary:true,pointerType,button:0,clientX:x,clientY:y});
  const kind=width===390?'touch':'mouse';
  await stalePlotEvent('pointerdown',125,130,kind);
  await page.evaluate(()=>swapPlotOwner());
  await stalePlotEvent('pointermove',185,180,kind);
  await stalePlotEvent('pointerup',185,180,kind);
  assert.deepEqual(await readPan(),[0,0,100,150,0],'old plot gesture cannot pan or scale replacement chart');
  await stalePlotEvent('pointerdown',125,130,kind);
  await page.evaluate(()=>swapPlotOwner());
  await stalePlotEvent('pointerup',125,130,kind);
  assert.deepEqual(await readPan(),[0,0,100,150,0],'old plot tap cannot open replacement orbit');
  assert.deepEqual(errors,[]);
  await page.close();console.log(width+'px: real canvas gap, anchored zoom, touch intent'+(width<500?', chart-only pinch zoom.':'.'));
 }
}finally{await browser.close();server.close();}

// Exercise the dedicated price rail against the same Chromium entry in CI.
await import("./chart-market-gestures-smoke.mjs");
