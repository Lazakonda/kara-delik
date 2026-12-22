import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
function source(a,b){const start=app.indexOf(a),end=app.indexOf(b,start+a.length);assert(start>=0&&end>start,a);return app.slice(start,end);}
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>body{background:#141719;color:white;margin:0}canvas{display:block}output{white-space:pre-line}</style>
<form id=question-form><input aria-label="ADAM"><button>Send</button></form>
<canvas id=chart height=348></canvas><output></output><pre id=trace></pre>
<button id=pan-history>Pan into history</button><button id=clear-history-pan>Back to live</button><button id=revise-history>Revise a visible candle</button><button id=clip>Clip canvas</button><button id=forget>Unrelated chat</button><button id=stop>Stop</button><button id=next>Another close</button><button id=other>Another chart</button>
<button id=outcome>Load outcome fixture</button><button id=ambiguous>Load ambiguity fixture</button><button id=observation>Load observation fixture</button><button id=retest>Load retest fixture</button><button id=data-gap>Load data fixture</button><button id=readiness>Load review fixture</button><dialog id=pair-compare></dialog><select id=lens><option>5</option><option>60</option></select>
<script type=module>
import {readScenarioRequest} from '/src/adam-scenario-request.js';
import {auditCopy,auditEvidenceCopy,auditWindowCopy,auditTriggerCopy,auditExitCopy,auditRetestCopy,auditDataCopy,recheckReadinessCopy} from '/src/adam-context-copy.js';
import {auditPrior,inspectPriorWindow,inspectRecheckReadiness} from '/src/adam-scenario-context.js';
import {createScenarioScan,measureVisibleHistoricalReading} from '/src/adam-scenario-study.js';
import {scenarioSelection,scenarioFrame,paintScenario,studyAnswer,studyReviewAnswer,studyWaitingReason,studyEvidenceAnswer,studyInvalidation,studyFilteredOptions,studyScoredAlternatives,studySourceAnswer,studyClosedAgeAnswer,studyFreshnessAnswer,studyRiskDistanceAnswer,studyLevelBasisAnswer,studyTriggerDistanceAnswer,studyTriggerQualityAnswer,studyRecapAnswer} from '/src/adam-scenario-view.js';
import {readAdamSymbolSwitch} from '/src/adam-symbol-intent.js';
const phrase=(_,tr)=>tr,byId=id=>document.getElementById(id);
let tab='BTC/USD',source='Kraken',loadedInterval='5',marketRevision=1,autoFollow=true,chartOffset=0,chartQuestion=null;
const chartType='candles',chartBroker='',tracked=null,feedWarning=false,liveState={},pairWorkspace=null,view='bars',state='ready',replayEnd=null;
const output=document.querySelector('output'),trace=byId('trace'),chart=byId('chart'),clearGuided={};
const instruments=['BTC/USD','XAU/USD'].map(name=>({name,code:name.replace('/','')}));
const instrumentsByName=new Map(instruments.map(i=>[i.name,i]));
const resolveChartQuestion=name=>{const choices=instruments.filter(i=>i.code===name.replace('/','').toUpperCase());return {instrument:choices[0],choices};};
const currentSymbol=()=>[tab],chartTabOwner=()=>tab+'|'+loadedInterval,chartTabTarget=s=>({symbol:[s.symbol,s.symbol==='BTC/USD']});
const motionAllowed=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const priceText=n=>n.toFixed(3),timeLabel=String,canvas=chart.getContext('2d');
const historicalSettings=()=>({total:0,horizon:12});
const currentChartLevelMode=()=>'standard',canUseChartTabs=()=>true,visibleBiquoteMarketStatus=s=>s.marketStatus??null;
const chartDecisionInput=()=>({}),describeChartDecision=()=>({data:'ready',entry:'no-match'});
const liveCandidateContext=()=>({kind:'ready'}),isExtraChartPeriod=()=>false;
const currentChartTabScope=()=>({symbol:tab,type:chartType,interval:loadedInterval});
const adamStudyScope=()=>({symbol:tab,source,interval:loadedInterval});
const adamDialogueOwner=chartTabOwner;
// Market time is pinned; animation frames and browser timers stay real.
let marketNow=Date.UTC(2026,11,21,16);
Date.now=()=>marketNow;
function makeBars(n,period=loadedInterval){
 const step=Number(period)*60,now=Math.floor(Date.now()/1000/step)*step;
 return Array.from({length:n},(_,i)=>{const o=4000+Math.sin(i*.37)*13+i*.4,c=4000+Math.sin((i+1)*.37)*13+(i+1)*.4;
 return [now-(n-i)*step,o,Math.max(o,c)+2,Math.min(o,c)-2,c];});
}
let bars=makeBars(280);
const readChartTab=async s=>({kind:'ready',bars:makeBars(280,s.interval)});
const installChartTab=(p,s)=>{tab=s.symbol;loadedInterval=s.interval;source='biquote';bars=p.bars;marketRevision++;return true;};
const chartReadingDock={isOpen:()=>true,recordVerified:s=>trace.textContent+=s+'\\n',showChart:()=>true,
 response:(k,s)=>{if(s)trace.textContent+=s+'\\n';}};
const replyAdam=(s,details='',historyReading=null)=>{chartQuestion={workspaceReply:s,workspaceDetails:details,historyReading};output.textContent=s;chart.dataset.hovered=String(hovered);chart.dataset.keyboard=String(keyboardCandle);};
function renderChartAnswer(){
 const q=chartQuestion;
 if(q?.comparisonStudy)output.textContent=currentStudyAnswer(q.comparisonStudy).text;
 else if(q?.workspaceReply)output.textContent=q.workspaceReply;
}
let phases=new Set(),testBottom=325,draws=0,chartFrame=null,manualPriceRange=null,hovered=null,keyboardCandle=null;
const chartWindow=()=>Number(byId('pan-history').dataset.capacity??50),adamPriceScaleScope=()=>chartTabOwner()+'|'+source;
const render=()=>draw();
function draw(){
 scenarioPaintReceipt=null;chart.dataset.draws=String(++draws);
 const end=bars.length-chartOffset,first=Math.max(0,end-chartWindow()),closedBars=bars.slice(first,end);
 const projection=studyProjection(),bottom=testBottom;
 chartFrame={first,closedCount:closedBars.length,count:closedBars.length,times:closedBars.map(b=>b[0]),scaleScope:adamPriceScaleScope(),manualScale:false};
 chart.dataset.offset=String(chartOffset);chart.dataset.firstClose=String((closedBars[0]?.[0]??0)+Number(loadedInterval)*60);
 chart.dataset.lastClose=String((closedBars.at(-1)?.[0]??0)+Number(loadedInterval)*60);
 chart.dataset.latestClose=String((bars.at(-1)?.[0]??0)+Number(loadedInterval)*60);
 chart.width=innerWidth-2;
 const context=canvas,marketClip=[8,12,chart.width-14,bottom];
 const position=i=>12+(chart.width-30)*(i+.5)/50,priceY=p=>160-(p-bars.at(-1)[4])*4;
 let comparisonPaint=null;
 if(projection){
  phases.add(projection.frame.phase);
  chart.dataset.phases=Array.from(phases).join(',');
  ${source('      comparisonPaint=()=>{','    }\n    const high = Math.max(tick')}
 }
 comparisonPaint?.();chart.dataset.visible=String(!!projection?.visible);
}
${source('const adamChartSymbolShortcuts=', 'function adamMetalCatalogAnswer(')}
${source('async function preflightAdamChart(', 'function readAdamDialogue(')}
${source('function adamVerifiedClosedChartWindow(', 'function adamRelativePanScope(')}
${source('let adamScenarioLayer=null;', 'function liveAdamScenarioProof(')}
byId('question-form').onsubmit=e=>{
 e.preventDefault();const rawMessage=document.querySelector('input').value;output.textContent='';
 ${source('  const tradeStudyRequest=', '  const indicatorTalk=')}
 replyAdam('No match');
};
byId('outcome').onclick=()=>{
 loadedInterval='5';
 const anchor=marketNow/1000-900;
 bars=[[anchor,98,100,97,99],[anchor+300,99,104,98,101],
   [anchor+600,101,109,94,100],[anchor+900,100,112,98,110]];
 if(byId('outcome').dataset.target==='true')bars[2]=[anchor+600,101,112,96,108];
 lastCompletedAdamStudy={symbol:tab,provider:source,broker:chartBroker,period:'5',closeTime:anchor,
  scan:{at:anchor+300,horizon:6,window:[bars[0]]},selection:{kind:'conditional',levels:{entry:100,stop:95,target:110,direction:1}}};
 chartQuestion=null;
};
byId('ambiguous').onclick=()=>{
 byId('outcome').onclick();
 const time=bars[2][0];
 bars[2]=[time,101,111,94,105];
 if(byId('ambiguous').dataset.before==='true')bars[1]=[bars[1][0],99,105,94,104];
};
byId('observation').onclick=()=>{
 byId('outcome').onclick();
 const ending=byId('observation').dataset.ending==='true';
 const n=ending?6:2;
 const anchor=marketNow/1000-(n+1)*300;
 bars=[[anchor,98,100,97,99],...Array.from({length:n},(_,i)=>[anchor+(i+1)*300,98,99,97,98]),
  [marketNow/1000,98,115,90,110]];
 lastCompletedAdamStudy={...lastCompletedAdamStudy,closeTime:anchor,scan:{at:anchor+300,horizon:6,window:[bars[0]]}};
};
byId('retest').onclick=()=>{
 byId('outcome').onclick();
 const anchor=lastCompletedAdamStudy.closeTime;
 const pending=byId('retest').dataset.pending==='true';
 bars[1]=[anchor+300,101,103,99,100];
 bars[2]=pending?[anchor+600,100,101,96,99]:[anchor+600,100,105,98,103];
 lastCompletedAdamStudy.selection.levels.mode='pullback';
};
byId('data-gap').onclick=()=>{
 byId('outcome').onclick();
 const mode=byId('data-gap').dataset.mode;
 if(mode==='missing')bars.splice(1,1);
 if(mode==='changed')bars[0]=[bars[0][0],98,101,97,99];
 if(mode==='no-anchor')bars.shift();
 if(mode==='source-missing'||mode==='source-changed'){
   const a=bars[0][0];
   const lead=[a-900,98,100,97,99],before=[a-600,98,100,97,99],middle=[a-300,98,100,97,99];
   lastCompletedAdamStudy.scan.window=[before,middle,bars[0]];
   if(mode==='source-missing')bars=[lead,before,...bars];
   else bars=[before,[a-300,98,101,97,99],...bars];
 }

};
byId('readiness').onclick=()=>{
 const mode=byId('readiness').dataset.mode;
 source='biquote';
 byId('outcome').onclick();
 const a=marketNow/1000-300;
 const here=[a,98,100,97,99];
 bars=[here];
 lastCompletedAdamStudy={...lastCompletedAdamStudy,closeTime:a,scan:{at:a+300,horizon:6,window:[here]}};
 liveState.marketStatus={kind:mode==='closed'?'closed':'open'};
 autoFollow=mode!=='paused';
 if(mode==='forming')bars.push([a+300,100,101,98,99]);
 if(mode==='new'){bars.push([a+300,100,101,98,99]);marketNow+=300000;}
};
byId('pan-history').onclick=()=>{chartOffset=33;hovered=18;keyboardCandle=22;draw();
 chart.dataset.hovered=String(hovered);chart.dataset.keyboard=String(keyboardCandle);
};
byId('clear-history-pan').onclick=()=>{chartOffset=0;draw();};
byId('revise-history').onclick=()=>{const i=bars.length-chartOffset-3;
 bars=bars.map((row,n)=>n===i?[row[0],row[1],row[2]+.125,row[3],row[4]]:row);draw();
};
byId('clip').onclick=()=>{testBottom=testBottom===325?80:325;draw();};
byId('forget').onclick=()=>replyAdam('Başka yanıt');
byId('stop').onclick=()=>{chartQuestion?.dialogueJob?.abort();chartQuestion=null;draw();output.textContent='Cancelled';};
byId('next').onclick=()=>{marketNow+=300000;bars=makeBars(300);marketRevision++;draw();renderChartAnswer();};
chart.onclick=()=>{chartOffset=1;draw();chart.dataset.reference=String(Boolean(studyProjection()?.reference));chartOffset=0;loadedInterval='60';marketRevision++;draw();chart.dataset.hour=String(Boolean(studyProjection()?.reference));renderChartAnswer();};
byId('other').onclick=()=>{tab='BTC/USD';source='Kraken';marketRevision++;draw();renderChartAnswer();};
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('Content-Type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('Content-Type','text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:800},isMobile:width===390,hasTouch:width===390,
   reducedMotion:width===390?'reduce':'no-preference'});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
  page.on('console',e=>{if(e.type()==='error')console.log(e.text());});
  await page.goto('http://127.0.0.1:'+server.address().port);
  const send=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByLabel('ADAM').press('Enter');};
  const canvas=page.locator('canvas'),answer=page.locator('output');
  const wait=async pattern=>answer.filter({hasText:pattern}).waitFor({state:'visible',timeout:14000});
  assert.deepEqual(errors,[]);
  await send('Grafiği oku');await wait(/Kapanmış mumlar/);
  assert.match(await answer.innerText(),/RSI14/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  await send('Emin misin?');await wait(/Yeniden kontrol ettim.*Aynı kapanış/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  await page.locator('#pan-history').click();
  const firstHistoricalClose=await canvas.getAttribute('data-first-close'),lastHistoricalClose=await canvas.getAttribute('data-last-close');
  const latestClose=await canvas.getAttribute('data-latest-close');
  const pastDraws=await canvas.getAttribute('data-draws');
  assert.notEqual(lastHistoricalClose,latestClose);
  await send('Grafiği oku');
  await wait(/Kapanmış mumlar|Geçmiş pencere/);
  assert.equal(await canvas.getAttribute('data-offset'),'33','A chart read must not jump to the latest candle');
  assert.match(await answer.innerText(),new RegExp(firstHistoricalClose+'.*'+lastHistoricalClose));
  assert.doesNotMatch(await answer.innerText(),new RegExp(latestClose+'|TP |SL |Giriş koşulu'));
  assert.equal(await canvas.getAttribute('data-draws'),pastDraws);
  assert.equal(await canvas.getAttribute('data-hovered'),'18');
  assert.equal(await canvas.getAttribute('data-keyboard'),'22');
  await send('Emin misin?');await wait(/Aynı geçmiş pencereyi yeniden kontrol ettim/);
  await send('Grafiği animasyonlu oku');await wait(/animasyon yerine metinle anlattım/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  assert.equal(await canvas.getAttribute('data-draws'),pastDraws);
  await page.locator('#pan-history').evaluate(el=>el.dataset.capacity='20');
  await page.locator('#pan-history').click();
  await send('Grafiği oku');await wait(/24 kesintisiz kapanmış mum gerekiyor/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  await page.locator('#pan-history').evaluate(el=>delete el.dataset.capacity);
  await page.locator('#clear-history-pan').click();
  if(width===1440){
    await send('işlem önerisi ver');await page.locator('canvas[data-visible="true"]').waitFor({timeout:4000});
    await page.locator('#stop').click();assert.equal(await canvas.getAttribute('data-visible'),'false');
  }
  await send('xausd işlem öbnerisi ver');await wait(/XAU\/USD.*5 dk/);
  assert.equal(await canvas.getAttribute('data-visible'),'true');
  assert.match(await answer.innerText(),/2056 kontrol/);
  const phases=await canvas.getAttribute('data-phases');
  if(width===390)assert.equal(phases,'done');else for(const s of ['candles','context','range','rule','levels','done'])assert(phases.includes(s));
  await page.locator('#pan-history').click();
  const historicalClose=await canvas.getAttribute('data-last-close');
  const historyDraws=await canvas.getAttribute('data-draws');
  const historyTrace=await page.locator('#trace').textContent();
  await send('Grafiği oku');await wait(/Geçmiş pencere/);
  await send('Emin misin?');
  assert.equal(await canvas.getAttribute('data-offset'),'33','A historical recheck must not jump to the live chart');
  await wait(/Aynı geçmiş pencereyi yeniden kontrol ettim/);
  assert.match(await answer.innerText(),new RegExp(historicalClose));
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  assert.equal(await canvas.getAttribute('data-draws'),historyDraws);
  assert.equal(await page.locator('#trace').textContent(),historyTrace);
  await send('Bu plan hangi kapanışa dayanıyor?');
  await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.doesNotMatch(await answer.innerText(),/Aynı geçmiş pencereyi yeniden kontrol ettim/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  await send('Grafiği oku');await wait(/Geçmiş pencere/);
  await page.locator('#pan-history').click(); // harmless redraw
  await send('Bir daha baştan bakar mısın?');await wait(/Aynı geçmiş pencereyi yeniden kontrol ettim/);
  await page.locator('#revise-history').click();
  await send('Emin misin?');await wait(/Aynı geçmiş pencereyi doğrulayamadım/);
  assert.match(await answer.innerText(),/Grafiği oku/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  await send('Grafiği oku');await wait(/Geçmiş pencere/);
  await page.locator('#pan-history').evaluate(el=>el.dataset.capacity='40');
  await page.locator('#pan-history').click();
  await send('Emin misin?');await wait(/Aynı geçmiş pencereyi doğrulayamadım/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  await page.locator('#pan-history').evaluate(el=>delete el.dataset.capacity);
  await page.locator('#clear-history-pan').click();
  await send('Emin misin?');await wait(/Aynı geçmiş pencereyi doğrulayamadım/);
  assert.equal(await page.locator('#trace').textContent(),historyTrace);
  const visibleBefore=await canvas.getAttribute('data-visible');
  const beforeTour=await canvas.getAttribute('data-draws');
  await send('Grafiği adım adım oku');await wait(/Kapanmış mumlar/);
  assert.equal(await canvas.getAttribute('data-visible'),visibleBefore);
  if(width===390)assert.equal(await canvas.getAttribute('data-draws'),beforeTour);
  else assert(Number(await canvas.getAttribute('data-draws'))>Number(beforeTour));
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  await send('Kırılım mı fitil mi?');await wait(/Önceki 20 mum ·/);
  await send('Son mumu yorumla');await wait(/gövde/);
  await send('Zaman dilimleri uyuşuyor mu?');await wait(/Net hareket/);
  assert.equal(await canvas.getAttribute('data-visible'),visibleBefore);
  await page.emulateMedia({reducedMotion:'reduce'});
  await send('Son kontrolde ne değişti?');await wait(/tamamlanmış bir kontrol kaydı yok/);
  await send('Bir daha baştan bakar mısın?');await wait(/Yeniden kontrol ettim.*Aynı kapanış/);
  assert.match(await answer.innerText(),/yeni mum kapanmadı/);
  assert.match(await answer.innerText(),/2056 kontrol/);
  const priorDrawing=await canvas.getAttribute('data-visible');
  const priorTrace=await page.locator('#trace').textContent();
  const receiptDrawCount=await canvas.getAttribute('data-draws');
  await send('Öncekiyle şimdiki plan arasında ne değişti?');
  await wait(/kayıtlı sonuç; yeniden çalıştırmadım[\s\S]*Aynı kapanış/);
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote/);
  assert.match(await answer.innerText(),/yeni mum kapanmadı/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),receiptDrawCount);
  await send('Stopa değdi mi?');
  await wait(/sonucu izlenebilecek koşullu taslak yok|sonraki kapanmış mum henüz yok|Önceki taslak/);
  assert.doesNotMatch(await answer.innerText(),/2056 kontrol|Giriş koşulu/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-visible'),priorDrawing);
  await send('Karar verirken kaç mum inceledin?');
  await wait(/280 kapanmış mum.*257 adet 24 mumluk pencere.*2056 kural kontrolü/);
  assert.match(await answer.innerText(),/2026-12-21 16:00 UTC/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-visible'),priorDrawing);
  const lastDrawCount=await canvas.getAttribute('data-draws');
  await send('Bu plan neden güncel değil?');await wait(/Geçmiş referans olarak etiketlemeyi gerektiren fark bulamadım/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);

  await send('Bu plandan sonra kaç mum kapandı?');
  await wait(/Plandan sonraki yüklü doğrulanmış mum kapanışı: 0[\s\S]*Oluşan mum hariç/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);

  await send('Bu planın kaynak grafiği ne?');
  await wait(/Planın kaynağı: XAU\/USD · 5 dk · biquote[\s\S]*2026-12-21 16:00 UTC[\s\S]*Görüntülenen zaman dilimi: 5 dk[\s\S]*Yeni analiz yapmadım/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);

  await send('Bu planın risk ödül oranı ne?');
  await wait(/Brüt ödül\/risk:|doğrulanmış giriş, stop ve hedef mesafeleri yok/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Tetiğe kaç kaldı?');
  await wait(/Tetiğe kalan fiyat mesafesi:|Kapanış tam tetik eşiğinde|Kapanış tetik eşiğini şu fiyat mesafesiyle aşmış|bekleyen koşullu tetik yok/);
  assert.doesNotMatch(await answer.innerText(),/doğrulayamadım/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Tetik payı kaç?');await wait(/Fitil tek başına teyit sayılmaz|bekleyen koşullu tetik yok/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Stopu neye göre koydun?');await wait(/Stop gerekçesi:|doğrulanmış plan seviyesi yok/);
  assert.doesNotMatch(await answer.innerText(),/Hedef gerekçesi:/);
  await send('Hedefi neye göre belirledin?');await wait(/Hedef gerekçesi:|doğrulanmış plan seviyesi yok/);
  assert.doesNotMatch(await answer.innerText(),/Stop gerekçesi:/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Bu plan hangi koşulda bozulur?');
  await wait(/Teyitten önce fiyat stop seviyesine ulaşırsa|gösterilecek geçersizlik seviyesi yok/);
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Elediğin seçenekler hangileri?');
  await wait(/Son karşılaştırmada filtreden elenenler: [1-8]/);
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Seçilmemiş ama filtreden geçen senaryolar hangileri?');
  await wait(/puan alıp seçilmeyenler|tarama birinci seçmedi|başka puanlı senaryo yok/);
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Bu plan grafiğe çizildi mi?');await wait(/Çizim bu grafikte görünüyor/);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await page.locator('#clip').click();
  await send('Bu plan niye çizilmedi?');await wait(/görünür bir çizimi doğrulayamadım/);
  await page.locator('#clip').click();
  await send('Giriş için ne eksik?');
  await wait(/Son incelediğim kapanıştaki karar/);
  assert.doesNotMatch(await answer.innerText(),/2056 kontrol|TP |SL |Giriş koşulu/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-visible'),priorDrawing);
  await send('Neden bu yön?');await wait(/Ters yönde|Ters senaryo/);
  await send('Bu plan FX’e uyuyor mu?');await wait(/FX · Ana/);
  await send('Sadece XAUUSD grafiğini oku, işlem önerme.');await wait(/Kapanmış mumlar/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  await send('Emin misin?');await wait(/Yeniden kontrol ettim/);
  await canvas.click();
  assert.equal(await canvas.getAttribute('data-reference'),'true');
  assert.equal(await canvas.getAttribute('data-hour'),'true');
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote[\s\S]*Önceki plan/);
  const sourceTrace=await page.locator('#trace').textContent(),sourceDraws=await canvas.getAttribute('data-draws');
  await send('Bu plan hangi zaman diliminde hazırlanmıştı?');
  await wait(/Planın kaynağı: XAU\/USD · 5 dk · biquote[\s\S]*Görüntülenen zaman dilimi: 60 dk[\s\S]*geçmiş referanstır, yeni sinyal değildir[\s\S]*Yeni analiz yapmadım/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu plan kaç mum önce hazırlanmıştı?');await wait(/kaynak zaman dilimine dön: 5 dk/);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu plan neden geçmiş referans oldu?');
  await wait(/Görüntülenen zaman dilimi farklı: 5 dk → 60 dk[\s\S]*Grafik kapsamı kayıtlı plandan farklı[\s\S]*giriş teyidi veya yeni analiz değildir/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu planda stop mesafesi kaç?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu planın stop ve hedef seviyelerini neden seçtin?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu planın tetiğine kaç ATR kaldı?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Tetik için mum gövdesi ne kadar olmalı?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu plan eski çizim mi?');await wait(/geçmiş referans olarak görünüyor/);
  await send('Son kontrolün sonucunu söyle');await wait(/önceki grafik veya veri durumuna ait/);
  await send('Bu plan hangi koşulda bozulur?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('Son planda hangi alternatifleri eledin?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('Hangi seçenekler elenmedi ama seçilmedi?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('Neden bekle dedin?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('Bu plan hangi kapanışa dayanıyor?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('pozisyonu baştan sona kontrol et');await wait(/Yeniden kontrol ettim.*Aynı kapanış/);
  await send('grafikte göster');await wait(/2056 kontrol/);
  await page.locator('#next').click();await wait(/2216 kontrol/);
  await page.locator('#other').click();assert.equal(await canvas.getAttribute('data-visible'),'false');
  await send('grafiğe yansıt');await wait(/Grafik veya veri değişti/);
  await send('Son kontrolde ne değişti?');await wait(/tamamlanmış bir kontrol kaydı yok/);
  await send('Bu karar hangi grafiğe ait?');await wait(/Bu grafikte kontrol edilecek bir plan yok/);
  await send('Son planı kısaca özetle');await wait(/Bu grafikte özetlenecek tamamlanmış bir plan yok/);
  await send('BTC işlem önerisi ver çizme');await wait(/BTC\/USD.*5 dk/);
  await send('Bu taslak ekranda mı?');await wait(/yalnız metin olarak verildi/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#forget').click();
  await send('Emin misin?');await wait(/Yeniden kontrol ettim.*Aynı kapanış/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await canvas.click();assert.equal(await canvas.getAttribute('data-hour'),'false');
  await page.locator('#outcome').click();
  await send('Son planı kısaca özetle');
  await wait(/Kayıtlı plan özeti: BTC\/USD · 5 dk · Kraken[\s\S]*Koşullu taslak[\s\S]*Giriş: 100\.000 · Stop: 95\.000 · Hedef: 110\.000/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await send('Bu plandan sonra kaç mum kapandı?');await wait(/Plandan sonraki yüklü doğrulanmış mum kapanışı: 2[\s\S]*Oluşan mum hariç/);
  await send('Stopa değdi mi?');await wait(/tetikten sonra SL görüldü/);
  await send('Bu planın geri testi hangi mumda oldu?');await wait(/ayrı bir geri test koşulu kayıtlı değil/);
  await send('Stopa hangi mumda değdi?');await wait(/Teyitten sonra stop teması · mum kapanış saati: \d+[\s\S]*Mumun en düşüğü: 94\.000 · Planlanan stop: 95\.000/);
  await send('Hedefe ne zaman temas etti?');await wait(/Taslak hedef değil, stop teması kaydetti/);
  assert.doesNotMatch(await answer.innerText(),/Planlanan hedef/);
  await send('Bu planı hangi mum tetikledi?');await wait(/Tetik mumunun kapanış saati: \d+[\s\S]*Gözlenen tetik kapanışı: 101\.000 · Planlanan giriş: 100\.000/);
  assert.doesNotMatch(await answer.innerText(),/TP görüldü|Giriş koşulu/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#outcome').evaluate(el=>el.dataset.target='true');
  await page.locator('#outcome').click();
  await send('Hedefe ne zaman temas etti?');await wait(/Teyitten sonra hedef teması[\s\S]*Mumun en yükseği: 112\.000 · Planlanan hedef: 110\.000/);
  await page.locator('#outcome').evaluate(el=>el.dataset.target='false');
  await page.locator('#ambiguous').click();
  await send('Çıkış hangi mumda görüldü?');await wait(/sıralama belirsiz, sonuç sayılmadı/);
  assert.doesNotMatch(await answer.innerText(),/Planlanan hedef|Planlanan stop/);
  await send('Planın sonucu neden belirsiz?');
  await wait(/sıralama belirsiz[\s\S]*aynı mum hem stopa hem hedefe temas etti/i);
  await send('Aynı mumda hedef ve stop görüldü mü?');await wait(/aynı mum hem stopa hem hedefe temas etti/i);
  await send('Tetik ve stop aynı mumda mı?');await wait(/Kayıt, sorduğun çakışmayı göstermiyor/);
  await send('Planın tetik kapanışı kaçtı?');await wait(/Gözlenen tetik kapanışı: 101\.000[\s\S]*Sonraki çıkışın sonucu belirsiz/);
  await page.locator('#ambiguous').evaluate(el=>el.dataset.before='true');
  await page.locator('#ambiguous').click();
  await send('Tetik hangi mumda teyit edildi?');await wait(/Tetik adayı mum belirsiz olduğu için teyit sayılmadı/);
  assert.doesNotMatch(await answer.innerText(),/Planlanan giriş|Gözlenen tetik kapanışı/);
  await page.locator('#ambiguous').evaluate(el=>el.dataset.before='false');
  await page.locator('#ambiguous').click();
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  assert.doesNotMatch(await answer.innerText(),/kontrol gerçekleştirdi|Giriş koşulu/);
  await send('Bu taslağın izleme süresi ne zaman doluyor?');await wait(/Doğrulanmış mum: 2\/6[\s\S]*mum sınırı dolmadan sona erdi/);
  await page.locator('#observation').click();
  await send('Planı kaç mum daha izliyorsun?');await wait(/Doğrulanmış mum: 2\/6[\s\S]*kalan mum: 4/);
  assert.doesNotMatch(await answer.innerText(),/süresi doldu|tetik kapanışı var|çıkış görüldü/);
  await page.locator('#observation').evaluate(el=>el.dataset.ending='true');
  await page.locator('#observation').click();
  await send('Bu planın izleme süresi doldu mu?');await wait(/Doğrulanmış mum: 6\/6[\s\S]*kapanışlarıyla doldu/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#retest').click();
  await send('Bu planın geri testi hangi mumda oldu?');
  await wait(/Geri test mumunun kapanışı: \d+[\s\S]*giriş eşiğine temas etti: 100\.000[\s\S]*Ayrı teyit mumu daha sonra kapandı/);
  await page.locator('#retest').evaluate(el=>el.dataset.pending='true');
  await page.locator('#retest').click();
  await send('Teyitten önce geri test var mıydı?');await wait(/Bu temas tek başına girişi teyit etmedi/);
  assert.doesNotMatch(await answer.innerText(),/Ayrı teyit mumu daha sonra kapandı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#data-gap').click();
  await send('Bu planın kaynak mumları değişti mi?');await wait(/Kaynak pencere kayıtlı mumlarla eşleşiyor/);
  await page.locator('#data-gap').evaluate(el=>el.dataset.mode='missing');
  await page.locator('#data-gap').click();
  await send('Planın sonucunu kontrol ederken hangi mum eksik?');await wait(/eksik ilk mum kapanışı: \d+[\s\S]*Sonraki yüklü kapanış: \d+/);
  await page.locator('#data-gap').evaluate(el=>el.dataset.mode='changed');
  await page.locator('#data-gap').click();
  await send('Bu planın kaynak mumları değişti mi?');await wait(/kaynak mumun yüklü değerleri kayıttan farklı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#data-gap').evaluate(el=>el.dataset.mode='source-missing');
  await page.locator('#data-gap').click();
  await send('Stopa değdi mi?');await wait(/eşleştirilemedi[\s\S]*değiştiği doğrulanmadı[\s\S]*Sonuç doğrulanamadı/);
  await send('Bu planın kaynak mumları değişti mi?');await wait(/eşleştirilemedi[\s\S]*değiştiği doğrulanmadı/);
  await page.locator('#data-gap').evaluate(el=>el.dataset.mode='source-changed');
  await page.locator('#data-gap').click();
  await send('Stopa değdi mi?');await wait(/yüklü değerleri kayıttan farklı[\s\S]*Sonuç doğrulanamadı/);
  await send('Bu planın kaynak mumları değişti mi?');await wait(/yüklü değerleri kayıttan farklı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await canvas.click();
  await send('Bu taslağın sonuç verisinde boşluk nerede?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Bu taslakta retest kaydı var mı?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Planı kaç mum daha izliyorsun?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Bu planı hangi mum tetikledi?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Çıkış hangi mumda görüldü?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Planı baştan sona hatırlat');await wait(/Grafiğin zaman dilimi farklı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await send('Planın sonucu neden belirsiz?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Önceki plan hedefe geldi mi?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await page.locator('#readiness').click();
  await send('Bu planı ne zaman tekrar kontrol etmek mantıklı?');await wait(/hâlâ planın dayandığı mum[\s\S]*beklenen sonraki kapanış: \d+/);
  await page.locator('#readiness').evaluate(el=>el.dataset.mode='forming');
  await page.locator('#readiness').click();
  await send('Planı tekrar kontrol etmek için yeni mum bekleyeyim mi?');await wait(/Yeni mum henüz oluşuyor/);
  assert.doesNotMatch(await answer.innerText(),/sonraki kapanış:|Daha yeni doğrulanmış/);
  await page.locator('#readiness').evaluate(el=>el.dataset.mode='new');
  await page.locator('#readiness').click();
  await send('Bu planı tekrar kontrol etmek için hangi kapanışı beklemeliyim?');await wait(/Daha yeni doğrulanmış kapanış yüklü: \d+/);
  await page.locator('#readiness').evaluate(el=>el.dataset.mode='closed');
  await page.locator('#readiness').click();
  await send('Bu planı ne zaman tekrar kontrol etmek mantıklı?');await wait(/piyasanın kapalı olduğunu bildiriyor/);
  await page.locator('#readiness').evaluate(el=>el.dataset.mode='paused');
  await page.locator('#readiness').click();
  await send('Bu planı ne zaman tekrar kontrol etmek mantıklı?');await wait(/Otomatik yenileme duraklatıldı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await canvas.click();
  await send('Bu planı ne zaman tekrar kontrol etmek mantıklı?');await wait(/kaynak zaman dilimine dön: 5 dk/);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Visible historical chart read preserves the viewport.');
 console.log('Scoped historical chart recheck passed.');
 console.log('Scoped plan recheck readiness passed.');
 console.log('Scoped source continuity wording passed.');
 console.log('Scoped plan outcome data diagnosis passed.');
 console.log('Scoped plan retest receipt passed.');
 console.log('Scoped plan recap passed.');
 console.log('Scoped plan exit receipt passed.');
 console.log('Scoped plan trigger receipt passed.');
 console.log('Scoped plan observation window passed.');
 console.log('Scoped plan outcome ambiguity passed.');
 console.log('Scoped plan trigger quality passed.');
 console.log('Scoped plan trigger distance passed.');
 console.log('Scoped plan level basis passed.');
 console.log('Scoped plan risk distances passed.');
 console.log('Scoped plan freshness reasons passed.');
 console.log('Scoped plan closed candle age passed.');
 console.log('Scoped plan source provenance passed.');
 console.log('ADAM: 390 and 1440 px, typed XAU, cursor, stop, replot, new close, stale scope, text-only, previous outcome and open-candle exclusion, read-only wait explanation, decision evidence, plot receipt, clipped canvas, stale guard and scoped review receipt read-only invalidation scoped filtered options and scored alternatives passed.');
}finally{await browser?.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
