import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>Mesaj <input></label><button>Gönder</button></form><output></output><p id=detail></p>
<script type=module>
import {interpretDialogue} from '/src/adam-dialogue.js';
import {readFive} from '/src/adam-five.js';
import {isAdamAnchorFailureQuestion,isAdamAnchorVisibilityQuestion,isAdamAnchorDetailQuestion,isAdamDrawingKeepAmbiguous,readAdamOwnAnchorVisibilityEdit} from '/src/adam-anchor-drawing.js';
import {readWorkspaceAction} from '/src/adam-local.js';
import {readAdamMetalCatalog} from '/src/adam-symbol-intent.js';
import {metalSymbols} from '/src/instruments.js';
import {isAdamChartIdentityQuestion,isAdamLiveQuoteQuestion} from '/src/adam-chart-data-question.js';
import {readAdamDrawingOwnership} from '/src/adam-saved-drawing-intent.js';
import {readAdamDataTimingQuestion} from '/src/adam-chart-data-question.js';
import {readAdamCloseCorrection,isAdamCandleStateQuestion,isAdamCandleComparisonQuery,readAdamCandleComparisonChoice,readAdamClosedCandleIntent,isAdamScopedCandleField} from '/src/adam-closed-candle-reading.js';
import {readAdamBreakConfirmation} from '/src/adam-break-selection.js';
import {readAdamReadOnlyStudy} from '/src/adam-chart-action.js';
import {readAdamLayerStatus,readAdamLayerCheckSequence,isAdamLayerStatusFollowup,isAdamCustomSetupQuestion} from '/src/adam-layer-command.js';
import {refersToAdamChartTopic} from '/src/adam-chart-reference.js';
import {normalizeAdam,hasSplitAdamNegation,readAdamCommandExplanation,readAdamRemovalQualifier} from '/src/adam-conversation.js';
const phrase=(_,tr)=>tr;
let target,chartQuestion,layerMostRecent,lastAdamEdit,snap;
const applied=[];
const guidedIdentity=()=>'active-chart',currentSymbol=()=>['BTC/USD'],loadedInterval=5,source='Kraken';
const guided={get:()=>target.drawing?{identity:guidedIdentity(),owner:chartQuestion}:null};
const layerSnapshot=()=>snap,indicatorEditState=()=>({undo:true});
const readAdamPeriodSwitch=()=>null,readAdamMarketSwitch=()=>null;
const readMarketTask=()=>null,resolveChartQuestion=()=>null,instruments=[];
const instrumentsByName=new Map(metalSymbols.map(([name])=>[name,{name}]));
${take('function adamMetalCatalogAnswer(base){','function adamSymbolSwitchContext(){')}

function replyAdam(text,details=''){
 document.querySelector('output').textContent=text;
 document.getElementById('detail').textContent=details;
}
function runAdamReadOnlyStudy(){replyAdam('Salt okunur grafik sorusu');}
function applyAdamRequest(request){applied.push(request);replyAdam('Eylem uygulandı');}
${take('function readAdamDialogue(raw){','function currentAdamChartIdentity(')}
${take('function runAdamDialogue(dialogue){','function liveAdamScenarioProof(')}
function set(next){
 target=next;
 snap={key:'current',ids:target.last?['fvg']:[],preset:'',custom:target.custom?{type:'EMA',periods:[9,21]}:null};
 chartQuestion={studyOverlay:target.drawing?'ict':null,...(target.comparison?{candleComparisonChoice:'scoped'}:{})};
 if(target.plan)Object.assign(chartQuestion,{intent:'levels',name:'BTC/USD',interval:'5',pinnedSource:'Kraken'});
 if(target.canUndo)chartQuestion.batchSignature=JSON.stringify(snap);
 layerMostRecent=Boolean(target.last);
 lastAdamEdit=target.last?{snapshot:JSON.stringify(snap),action:{kind:'toggle',id:'fvg',enabled:true}}:null;
}
${take('function explicitAdamChartDrawing(input){','function isAdamChartPlot(')}
const chartReadingDock={isOpen:()=>true};
${take('function isAdamBareDraw(input){','function adamFxDrawingBlock(')}
function preflight(input){
 ${take('  if(isAdamFxCandleReadiness(input))return {needsChart:false,explicitMarket:null};','  if(readIndicatorDialogue(input,Boolean(chartQuestion?.indicatorDialogue))')}
 ${take('  const notAChartAction={needsChart:false,explicitMarket:null};','  if(readAdamImageMarketAction(input)')}
 return {needsChart:true};
}
const getAdamDraftIntent=preflight,getAdamPlanEvidence=()=>null;
const {getDraftIntent}= {
 ${take('  getDraftIntent:input=>','  getPlanScope:')}
};
document.querySelector('form').onsubmit=e=>{
 e.preventDefault();
 const submitted=document.querySelector('input').value;
 document.body.dataset.needsChart=String((isAdamBareDraw(submitted)||readAdamDrawChoice(submitted)||isAdamFxVsIctQuestion(submitted)||isAdamFxCandleShortfall(submitted)||isAdamFxCandleReadiness(submitted)||readAdamCloseCorrection(submitted)||readAdamDrawingOwnership(submitted,normalizeAdam)||isAdamCandleStateQuestion(submitted)||readAdamDataTimingQuestion(submitted)||chartQuestion?.candleComparisonChoice&&readAdamCandleComparisonChoice(submitted)||isAdamCandleComparisonQuery(submitted)||readAdamBreakConfirmation(submitted)||readAdamReadOnlyStudy(submitted)||readAdamRemovalQualifier(submitted)?getDraftIntent(submitted):preflight(submitted)).needsChart);
 ${take('  const explanation=chartReadingDock?.isOpen()?readAdamCommandExplanation(submitted):null;','  if(chartReadingDock?.isOpen()&&isAdamAlertRemoval(submitted)){')}
 const result=readAdamDialogue(submitted);
 if(result.issue||result.action||result.steps)runAdamDialogue(result);
 else replyAdam('Başka komut');
};
window.fixture={set,actions:()=>applied.slice()};
set({});document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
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
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const input=page.getByLabel('Mesaj'),answer=page.locator('output'),detail=page.locator('#detail');
  const ask=async text=>{await input.fill(text);await input.press('Enter');};
  await ask('Gümüşün hangi pariteleri var?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  assert.match(await answer.textContent(),/XAG\/USD.*XAG\/JPY/);
  assert.deepEqual(await page.evaluate(()=>window.fixture.actions()),[]);
  await ask('Şu an fiyat kaç?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Hangi paritedeyiz?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Özel göstergenin periyotları ne?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('FVG aç, sonra FVG açık mı?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Peki şimdi açık mı?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('çiz');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  for(const pick of ['ICT olanı','The ICT one','ICT olanı çiz ve temizle','FX olanı','The FX one','FX olanı çiz ve temizle']){
    await ask(pick);
    assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  }
  await ask('ICT çizdi ama FX neden çizmedi?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('FX için kaç mum eksik?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('FX için yeterli mum var mı?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Çizmeden son FVG nerede?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  assert.match(await answer.textContent(),/Salt okunur/);
  await ask('Kırılım teyitli mi, yoksa sadece fitil mi?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Saatini değil, son mumun kapanış fiyatını söyle');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Fiyatı değil, son mumun kapanış saatini söyle');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  assert.deepEqual(await page.evaluate(()=>window.fixture.actions()),[]);
  await ask('Son kapanan mumun hacmi kaç?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Son kapanan mum önceki mumdan büyük mü?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await page.evaluate(()=>window.fixture.set({comparison:true}));
  await ask('Gövde');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Veri kaç dakika gecikiyor?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Bu mum kapandı mı?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Çizgiyi sakla');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Çizdiğin çizginin fiyatı kaç?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Kendi çizgini tekrar göster');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Çizdin mi?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Neden grafikte çizmedin?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Hangi grafik türündeyiz?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Bu sembol izleme listemde mi?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Hangi çizim aracı seçili?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Seçili çizim aracını iptal et');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Çizim aracı neden çalışmıyor?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Çizim araçlarıyla ne yapabilirsin?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Hangi grafik ayarları varsayılandan farklı?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Izgara rengi ne?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Yan yana hangi grafikler açık?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Eş grafik neden boş?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Eş grafikte kaç mum eşleşti?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Eş grafiği kapat');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Eş grafiğin veri kaynağı ne?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Yan yana grafikler birlikte mi kayıyor?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Görünüm ayarlarını sıfırlarsam ne değişir?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Görünüm tercihlerini sıfırlamayı onayla');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Heikin Ashi aç, sonra grafik türünü doğrula');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Grafik niye yüklenmedi?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Grafikte kaç mum görünüyor?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Fiyat ölçeği otomatik mi?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Fiyat ölçeğini sıfırla, sonra fiyat ölçeği otomatik mi?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Mum tekrarı açık mı?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Mum tekrarını duraklat, sonra mum tekrarı duraklatıldı mı?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Grafiğin saat dilimi ne?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  await ask('Benim çizimlerim hangileri?');
  assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
  for(const [state,prompt,choices] of [
    [{drawing:true,custom:true},'Onu kaldır',/ADAM çizimi.*özel gösterge/],
    [{last:true,custom:true,canUndo:true},'Bunu sil',/son gösterge değişikliği.*özel gösterge/],
    [{plan:true,drawing:true},'Bunu grafikten kaldır',/işlem senaryosu.*ADAM çizimi/]
  ]){
    await page.evaluate(next=>window.fixture.set(next),state);await ask(prompt);
    assert.match(await answer.textContent(),/Hangisini kaldırayım\? Hiçbir şeyi değiştirmedim/);
    assert.match(await detail.textContent(),choices);
    assert.deepEqual(await page.evaluate(()=>window.fixture.actions()),[]);
  }
  await page.evaluate(()=>window.fixture.set({drawing:true,custom:true,last:true,canUndo:true}));
  for(const prompt of ['Çizdiklerini sil me','EMA 9 çiz me','Alarmı iptal et me','do n t clear your drawings','EMA 9 kur, sonra çizgileri sil me']){
    await ask(prompt);
    assert.match(await answer.textContent(),/işlem yapmama isteği.*Hiçbir şeyi değiştirmedim/);
    assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
    assert.deepEqual(await page.evaluate(()=>window.fixture.actions()),[]);
  }
  for(const [prompt,answerText] of [
    ['Çizdiklerini sil eğer yeni FVG yoksa',/Koşula bağlı.*Hiçbir şeyi kaldırmadım/],
    ['Çizdiklerini sil sadece ben tekrar söylersem',/Koşula bağlı.*Hiçbir şeyi kaldırmadım/],
    ['Eğer FVG oluşursa çizgileri sil',/Koşula bağlı.*Hiçbir şeyi kaldırmadım/],
    ['Çizgileri sil, yok vazgeçtim',/vazgeçtin.*Hiçbir şeyi kaldırmadım/],
    ['Remove your marks, never mind',/vazgeçtin.*Hiçbir şeyi kaldırmadım/],
  ]){
    await ask(prompt);
    assert.match(await answer.textContent(),answerText);
    assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
    assert.deepEqual(await page.evaluate(()=>window.fixture.actions()),[]);
  }
  for(const prompt of ['“çizdiklerini sil” ne demek?', '“çizgileri kaldır” nasıl çalışır?', 'What does “clear your drawings” do?']){
    await ask(prompt);
    assert.match(await answer.textContent(),/yalnızca ADAM’ın işaretlerini kaldırır.*Kendi çizimlerin kalır.*hiçbir şeyi kaldırmadım/);
    assert.equal(await page.locator('body').getAttribute('data-needs-chart'),'false');
    assert.deepEqual(await page.evaluate(()=>window.fixture.actions()),[]);
  }
  await ask('“Bu alarmı kaldır” komutu ne yapar?');
  assert.match(await answer.textContent(),/komut hakkında bir soru.*Hiçbir şeyi değiştirmedim/);
  assert.deepEqual(await page.evaluate(()=>window.fixture.actions()),[]);
  await page.evaluate(()=>window.fixture.set({custom:true}));await ask('Onu kaldırma');
  assert.deepEqual(await page.evaluate(()=>window.fixture.actions()),[]);
  await ask('Onu kaldır');
  assert.deepEqual(await page.evaluate(()=>window.fixture.actions()),[{kind:'clearCustom',type:'EMA'}]);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM asks when a removal reference is ambiguous, even before fallback undo; unique and negated requests retain behavior, including disjoint negative suffixes and discussion of commands before data preflight.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
