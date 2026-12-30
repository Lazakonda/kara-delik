import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {chartObjects,readAdamChartObject} from '../src/chart-object-catalog.js';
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
import {chartObjects,readAdamChartObject,readAdamChartObjectRemoval} from '/src/chart-object-catalog.js';
import {readWorkspaceAction} from '/src/adam-local.js';
import {correctChartText} from '/src/adam-dialogue.js';
import {createMarketDrawingState,mountMarketDrawingTools,marketDrawingScope} from '/src/manual-market-drawings.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr,canvas=document.querySelector('canvas');
const priceText=value=>value.toFixed(3);
const chartReadingDock={isOpen:()=>true},chart=canvas,chartPanel=canvas.parentElement,bars=[[2,5,6,4,5]];let view='bars',state='ready',replayEnd=null,chartBroker='',source='biquote',loadedInterval=5;
let chartQuestion,compare=false,symbol='XAU/USD',unmatched=0;
const chartType='candles',chartOffset=0,request=1;
const currentSymbol=()=>[symbol],pairWorkspace={isOpen:()=>compare};
${excerpt('function adamPriceScaleScope(', 'function adamVisibleCandleCount(')}
const frame={left:0,right:200,top:0,bottom:120,min:1,max:100,times:[1,2,3,4,5,6,7,8],scaleScope:adamPriceScaleScope()};
let chartFrame=frame;
let tab=0,shift=false,moveBeforeCheck=false;
const objectTreeCurrentKey=scope=>JSON.stringify([scope,tab]);
const marketDrawings=createMarketDrawingState();
marketDrawings.setScope(marketDrawingScope({kind:view,status:state,source,symbol,interval:loadedInterval,broker:chartBroker}));
marketDrawings.select('horizontal');marketDrawings.point({time:1,price:85});
function draw(){if(shift){tab++;shift=false;}}
const drawingTools=mountMarketDrawingTools({canvas,rail:document.querySelector('aside'),phrase,getFrame:()=>frame,state:marketDrawings,redraw:draw});
const present=(s,k)=>{const answer=byId('answer');answer.textContent=s;answer.dataset.kind=k;};
${excerpt('function adamVerifiedDrawingSelection(', 'function adamExamples(')}
function renderChartAnswer(){
 if(chartQuestion.workspaceReply){present(chartQuestion.workspaceReply,'status');return;}
 ${excerpt('  if(chartQuestion.removeDrawing){','  if(chartQuestion.chartClarification){')}
 ${excerpt('  if(chartQuestion.drawingObject){','  if(chartQuestion.smaChoice){')}
}
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();const submitted=byId('message').value;
 ${excerpt('  const drawingTool=chartReadingDock','  const direct=chartReadingDock')}
 const scopedAction=readWorkspaceAction(submitted);
 const checkedDrawingSelection=['drawing-tool-select-check','drawing-pending-undo'].includes(scopedAction?.id)?adamVerifiedDrawingSelection():null;
 if(moveBeforeCheck){tab++;moveBeforeCheck=false;}
 ${excerpt('  const direct=chartReadingDock?.isOpen()?readWorkspaceAction(correctChartText(submitted)):null;',
 '  const dialogue=chartReadingDock?.isOpen()?chartReadingDock.workspace?.interpret?.(submitted):null;')}
 const input=submitted;
 ${excerpt('    const remove=readAdamChartObjectRemoval(input);','    const clarification=readAdamChartClarification(input);')}
 unmatched++;present('Başka bir komut.','unmatched');
});
window.fixture={data:()=>marketDrawings.get(),unmatched:()=>unmatched,shiftOnDraw(){shift=true;},moveBeforeCheck(){moveBeforeCheck=true;},frame(on){chartFrame=on?frame:null;},loading(on){state=on?'loading':'ready';},hide(){marketDrawings.toggle();drawingTools.refresh();},
 mask(on){canvas.classList.toggle('drawing-cursor',on);},stale(on){symbol=on?'EUR/USD':'XAU/USD';},pair(on){compare=on;},replay(on){replayEnd=on?1:null;}};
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
  const toolQuestion='Hangi çizim aracı seçili?';
  const selectedHelp=async(pattern,prompt='Seçili çizim aracını nasıl kullanırım?')=>{
   const before=await read();await ask(prompt,'status');
   assert.match(await page.locator('#answer').textContent(),pattern);
   assert.deepEqual(await read(),before);
  };
  const status=async pattern=>{
   const before=await read();await ask(toolQuestion,'status');
   assert.match(await page.locator('#answer').textContent(),pattern);assert.deepEqual(await read(),before);
  };
  const diagnosis=async pattern=>{
   const before=await read();
   await ask('Çizim aracı neden çalışmıyor?','status');
   assert.match(await page.locator('#answer').textContent(),pattern);
   assert.deepEqual(await read(),before);
  };
  await status(/İmleç etkin/);
  await diagnosis(/Önce bir araç seç/);
  await selectedHelp(/Çizim aracı seçili değil/);
  const help=async ()=>{
   const before=await read();await ask('Çizim araçlarıyla ne yapabilirsin?','status');
   assert.match(await page.locator('#answer').textContent(),/noktaları grafikte sen koyarsın.*\n.*Trend çizgisi seç.*2 nokta.*\n.*Hangi çizim aracı seçili.*\n.*yarım kalan.*\n.*Son kapanan muma dikey çizgi çiz/);
   assert.deepEqual(await read(),before);
  };
  const catalog=async(prompt,group=null)=>{
   const tools=group?chartObjects.filter(tool=>tool.group===group):chartObjects;
   const before=await read();await ask(prompt,'status');
   const response=await page.locator('#answer').textContent();
   assert(response.includes('Elle çizim araçları: '+tools.length+'.'),response);
   for(const tool of tools)assert(response.includes(tool.tr+(group?' ('+tool.points+' nokta)':'')),tool.id);
   const example=/“([^”]+)”/.exec(response)?.[1];
   assert(tools.some(tool=>tool.id===readAdamChartObject(example)?.id),example);
   assert.deepEqual(await read(),before);
   return response;
  };
  const namedHelp=async(prompt,pattern,id=null)=>{
   const before=await read();await ask(prompt,'status');
   const response=await page.locator('#answer').textContent();
   assert.match(response,pattern);
   if(id)assert.equal(readAdamChartObject(/“([^”]+)”/.exec(response)?.[1])?.id,id,response);
   assert.deepEqual(await read(),before);
  };
  await namedHelp('Paralel kanal aracı kaç nokta istiyor?',/Paralel kanal · 3 nokta.*\n.*karşı kenar.*üçüncü.*\n.*Aracı seçmedim/,'channel');
  await namedHelp('Fibonacci uzatması nasıl çizilir?',/Fibonacci uzatması · 3 nokta.*\n.*üçüncü noktayı/,'fibextension');
  await namedHelp('How many points does the triangle tool need?',/Üçgen · 3 nokta/,'triangle');
  await namedHelp('Fibonacci nasıl çizilir?',/birden fazla araca uyabilir/);
  const compareTools=async(prompt,pattern)=>{
   const before=await read();await ask(prompt,'status');
   const response=await page.locator('#answer').textContent();
   assert.match(response,pattern);
   assert.match(response,/İki aracı da seçmedim/);
   assert.deepEqual(await read(),before);
   return response;
  };
  await compareTools('Paralel kanal ve regresyon kanalı arasındaki fark ne?',
   /Paralel kanal · 3 nokta.*üçüncü nokta.*\nRegresyon kanalı · 2 nokta.*kapanmış mumlardan/);
  await compareTools('Fibonacci düzeltmesi ile uzatması arasındaki fark ne?',
   /Fibonacci düzeltmesi · 2 nokta.*geri çekilme.*\nFibonacci uzatması · 3 nokta.*üçüncü noktadan/);
  const justCounts=await compareTools('How many points do circle and triangle need?',/Daire · 2 nokta\.\nÜçgen · 3 nokta\./);
  assert.doesNotMatch(justCounts,/Grup:/);
  const beforeCompoundCompare=await read();
  await ask('Trend çizgisi ve ışın arasındaki fark ne ve seç','unmatched');
  assert.deepEqual(await read(),beforeCompoundCompare);
  await catalog('Hangi çizim araçlarını kullanabilirim?');
  assert.doesNotMatch(await catalog('Kanal çizmek için hangi araçlar var?','Channels'),/Gann yelpazesi/);
  await catalog('Fibonacci çizim araçları neler?','Fibonacci');
  await catalog('List the Elliott drawing tools','Elliott');
  const beforeCompoundCatalog=await read();
  await ask('Kanal çizmek için hangi araçlar var ve çiz','unmatched');
  assert.deepEqual(await read(),beforeCompoundCatalog);
  const selectTrend='Trend çizgisi aracını seç ve doğrula';
  const selectRay='Işın aracını seç ve doğrula';
  const askVerify=async(prompt,pattern)=>{
   await ask(prompt,'status');
   assert.match(await page.locator('#answer').textContent(),pattern);
  };
  const baseState=await read();
  await page.evaluate(()=>window.fixture.moveBeforeCheck());
  await askVerify(selectTrend,/İlk grafiği.*doğrulayamadım.*Araç seçmedim/);
  assert.deepEqual(await read(),baseState);
  await askVerify(selectTrend,/Trend çizgisi seçildi ve doğrulandı.*2 nokta kaldı/);
  const verifiedTrend=await read();
  assert.deepEqual(verifiedTrend,{...baseState,mode:'trend'});
  await askVerify(selectTrend,/zaten seçiliydi, doğruladım/);
  assert.deepEqual(await read(),verifiedTrend);
  await page.getByLabel('Grafik',{exact:true}).click({position:{x:25,y:90}});
  const anchoredTrend=await read();
  assert.equal(anchoredTrend.anchors.length,1);
  await askVerify(selectTrend,/zaten seçiliydi, doğruladım.*1 nokta kaldı/);
  await askVerify(selectRay,/Başka bir çizim yarım.*Ona dokunmadım/);
  assert.deepEqual(await read(),anchoredTrend);
  await ask('Seçili çizim aracını iptal et','status');
  assert.deepEqual(await read(),baseState);
  await askVerify('Metin aracını seç ve doğrula',/önce bir not gerekiyor/);
  assert.deepEqual(await read(),baseState);
  await page.evaluate(()=>window.fixture.shiftOnDraw());
  await askVerify(selectRay,/Seçimi aynı grafikte doğrulayamadım.*Grafiğe nokta koymadım/);
  const afterShift=await read();
  assert.deepEqual(afterShift.items,baseState.items);
  assert.equal(afterShift.anchors.length,0);
  await ask('Seçili çizim aracını iptal et','status');
  assert.deepEqual(await read(),baseState);
  for(const blocker of ['stale','pair','replay']){
   await page.evaluate(key=>window.fixture[key](true),blocker);
   await askVerify(selectTrend,/Araç seçmedim/);
   assert.deepEqual(await read(),baseState);
   await page.evaluate(key=>window.fixture[key](false),blocker);
  }
  const undoPoint='Yarım çizimin son noktasını geri al';
  await askVerify(undoPoint,/Geri alınacak yarım çizim noktası yok.*Bitmiş çizimlere dokunmadım/);
  assert.deepEqual(await read(),baseState);
  await ask('Çizim aracı olarak Üçgen seç');
  const triangleChart=page.getByLabel('Grafik',{exact:true});
  await triangleChart.click({position:{x:25,y:90}});
  await triangleChart.click({position:{x:80,y:57}});
  const two=await read();assert.equal(two.anchors.length,2);
  const pendingPoints='Yarım çizimin noktalarını göster';
  const readPending=async(prompt,pattern)=>{
   const before=await read();await ask(prompt,'status');
   const response=await page.locator('#answer').textContent();
   assert.match(response,pattern);
   assert.deepEqual(await read(),before);
   return response;
  };
  const measureDraft='Yarım çizimin ilk ve son noktası arasındaki mesafe ne?';
  const span=await readPending(measureDraft,/ilk → son yerleştirilen nokta.*\nFiyat farkı: \+.*\nZaman farkı: 2 sn daha geç.*\n.*mum sayısı değildir/);
  assert(span.includes((two.anchors[1].price-two.anchors[0].price).toFixed(3)),span);
  const points=await readPending(pendingPoints,/Üçgen · XAU\/USD · 5 dk · Yarım çizim noktaları \(UTC\)/);
  const firstLine='1. 1970-01-01 00:00:02 · nokta fiyatı: '+two.anchors[0].price.toFixed(3)+
   ' · yüklü kapanmış mum açılışıyla eşleşiyor';
  const lastLine='2. 1970-01-01 00:00:04 · nokta fiyatı: '+two.anchors[1].price.toFixed(3)+
   ' · tek bir yüklü kapanmış mumla eşleşme doğrulanmadı';
  assert.deepEqual(points.split('\n').slice(1),[firstLine,lastLine]);
  const firstOnly=await readPending('İlk noktayı hangi muma koydum?',/kapanmış mum açılışıyla eşleşiyor/);
  assert.deepEqual(firstOnly.split('\n').slice(1),[firstLine]);
  const lastOnly=await readPending('Son noktayı hangi muma koydum?',/eşleşme doğrulanmadı/);
  assert.deepEqual(lastOnly.split('\n').slice(1),[lastLine]);
  await ask('Yarım çizimin noktalarını göster ve sil','unmatched');
  assert.deepEqual(await read(),two);
  for(const blocker of ['stale','pair','replay']){
   await page.evaluate(key=>window.fixture[key](true),blocker);
   await readPending(pendingPoints,/kullanılamıyor/);
   await askVerify(undoPoint,/Hiçbir şeyi geri almadım/);
   assert.deepEqual(await read(),two);
   await page.evaluate(key=>window.fixture[key](false),blocker);
  }
  await page.evaluate(()=>window.fixture.moveBeforeCheck());
  await askVerify(undoPoint,/Hiçbir şeyi geri almadım/);
  assert.deepEqual(await read(),two);
  await ask('Yarım çizimin son noktasını geri alma','unmatched');
  assert.deepEqual(await read(),two);
  await askVerify(undoPoint,/Yalnızca yarım çizimin son noktasını geri aldım.*Üçgen seçili kaldı.*2 nokta kaldı/);
  const one=await read();
  assert.deepEqual(one,{...two,anchors:two.anchors.slice(0,1),extra:null});
  await readPending(measureDraft,/en az iki yerleştirilmiş nokta gerekiyor/);
  await askVerify(undoPoint,/Üçgen seçili kaldı.*3 nokta kaldı/);
  const none=await read();
  await readPending(pendingPoints,/yarım çizime ait nokta yok/);
  assert.deepEqual(none,{...one,anchors:[],pending:null});
  await askVerify(undoPoint,/Geri alınacak yarım çizim noktası yok/);
  assert.deepEqual(await read(),none);
  await triangleChart.click({position:{x:80,y:57}});
  await triangleChart.click({position:{x:25,y:90}});
  await readPending(measureDraft,/Fiyat farkı: −27\.225.*\nZaman farkı: 2 sn daha erken/);
  await askVerify(undoPoint,/Üçgen seçili kaldı/);
  await triangleChart.click({position:{x:80,y:85}});
  await readPending(measureDraft,/Fiyat farkı: −.*\nZaman farkı: aynı saat/);
  await ask('Seçili çizim aracını iptal et','status');
  assert.deepEqual(await read(),baseState);
  await help();
  await page.evaluate(()=>window.fixture.loading(true));
  await diagnosis(/Grafik hâlâ yükleniyor/);
  await help();
  await page.evaluate(()=>{window.fixture.loading(false);window.fixture.frame(false);});
  await diagnosis(/alanı doğrulayamadım/);
  await page.evaluate(()=>window.fixture.frame(true));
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
   if(tool.id==='text')await status(/Metin.*\n.*0\/1 · Kalan: 1/);
   if(tool.id==='text')await selectedHelp(/Metin.*\n.*0\/1 · Kalan: 1.*\nNot hazır.*Grafiğe nokta koymadım/);
   if(tool.id==='triangle')await selectedHelp(/Üçgen.*\n.*0\/3 · Kalan: 3.*\nKalan 3 noktayı/,
    'Seçili çizim aracı kaç nokta istiyor?');
   if(tool.id==='elliott5')await selectedHelp(/İtici Elliott dalgası.*\n.*0\/6 · Kalan: 6.*\nKalan 6 noktayı/);
  }
  await ask('Trend çizgisi aracını aç');
  const canvas=page.getByLabel('Grafik',{exact:true});
  await canvas.click({position:{x:25,y:90}});
  assert.equal((await read()).anchors.length,1);
  await status(/Trend çizgisi.*\n.*1\/2 · Kalan: 1/);
  await catalog('Ölçüm araçları neler?','Measures');
  await namedHelp('Trend çizgisini nasıl kullanırım?',/Trend çizgisi · 2 nokta.*\n.*başlangıç ve bitiş/,'trend');
  await compareTools('Compare trend line with ray',/Trend çizgisi · 2 nokta.*iki noktayı.*\nIşın · 2 nokta.*yönünde uzar/);
  await namedHelp('Not aracı kaç nokta istiyor?',/Metin · 1 nokta.*\nÖnce notu yaz/,'text');
  await selectedHelp(/Trend çizgisi.*\n.*1\/2 · Kalan: 1.*\nSon noktayı.*Grafiğe nokta koymadım/,
   'Aktif çizim aracı için kaç nokta kaldı?');
  await page.evaluate(()=>window.fixture.frame(false));
  await selectedHelp(/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.frame(true));
  const pendingGuide=await read();
  await ask('Seçili çizim aracını nasıl kullanırım ve çiz','unmatched');
  assert.deepEqual(await read(),pendingGuide);
  await help();
  await diagnosis(/Trend çizgisi için 1 nokta daha gerekiyor.*\n.*Önceki denemede ne olduğunu doğrulayamıyorum/);
  await page.evaluate(()=>window.fixture.mask(false));
  await status(/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.mask(true));
  await ask('Trend çizgisi çiz');
  assert.equal((await read()).anchors.length,1);
  assert.match(await page.locator('#answer').textContent(),/1 nokta/);
  await canvas.click({position:{x:135,y:30}});
  assert.equal((await read()).items.length,2);
  for(const blocker of ['stale','pair','replay']){
   await page.evaluate(key=>window.fixture[key](true),blocker);
   await status(/kullanılamıyor/);
   await diagnosis(({stale:/alanı doğrulayamadım/,pair:/Karşılaştırma görünümü açık/,replay:/Mum tekrarı açık/})[blocker]);
   await selectedHelp(/kullanılamıyor/);
   await ask('Üçgen çiz','blocked');
   assert.equal((await read()).items.length,2);
   await page.evaluate(key=>window.fixture[key](false),blocker);
  }
  await status(/İmleç etkin/);
  const cancel='Seçili çizim aracını iptal et';
  const expectCancel=async pattern=>{
   const before=await read();await ask(cancel,'status');assert.match(await page.locator('#answer').textContent(),pattern);
   assert.deepEqual(await read(),before);
  };
  await expectCancel(/İmleç etkin/);
  await ask('Trend çizgisi aracını aç');
  await canvas.click({position:{x:25,y:90}});
  assert.equal((await read()).anchors.length,1);
  for(const blocker of ['stale','pair','replay']){
   await page.evaluate(key=>window.fixture[key](true),blocker);
   await expectCancel(/kullanılamıyor/);
   await page.evaluate(key=>window.fixture[key](false),blocker);
  }
  await page.evaluate(()=>window.fixture.hide());
  const pending=await read();
  await ask('Çizim aracını iptal etme','unmatched');
  assert.deepEqual(await read(),pending);
  await ask(cancel,'status');
  assert.match(await page.locator('#answer').textContent(),/iptal ettim.*Tamamlanmış çizimlere dokunmadım/);
  const cancelled=await read();
  assert.deepEqual(cancelled.items,pending.items);
  assert.equal(cancelled.hidden,pending.hidden);
  assert.equal(cancelled.mode,'');
  assert.deepEqual(cancelled.anchors,[]);
  await ask('Trend çizgisi aracını aç');
  await page.evaluate(()=>window.fixture.shiftOnDraw());
  await ask(cancel,'status');
  assert.match(await page.locator('#answer').textContent(),/Aynı grafikte.*doğrulayamadım/);
  assert.deepEqual((await read()).items,pending.items);
  await ask('Fibonacci aç','unmatched');
  await ask('Gann fanı aç','unmatched');
  await ask('çizgileri sil','unmatched');
  assert.equal((await read()).items.length,2);
  const marks=await read();
  for(const blocker of ['stale','pair','replay','loading']){
   await page.evaluate(key=>window.fixture[key](true),blocker);
   await ask('Yatay çizgi kaldır','notice');
   assert.match(await page.locator('#answer').textContent(),/ait olduğu grafiği aç/);
   assert.deepEqual(await read(),marks);
   await page.evaluate(key=>window.fixture[key](false),blocker);
  }
  await ask('Yatay çizgi kaldır');
  assert.match(await page.locator('#answer').textContent(),/son çizimi kaldırıldı/);
  assert.deepEqual((await read()).items,marks.items.filter(item=>item.kind!=='horizontal'));
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('390/1440 px real ADAM submit and drawing rail integration: all 30 modes, real canvas anchor placement, same tool continuation, unsafe scope rejected.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
