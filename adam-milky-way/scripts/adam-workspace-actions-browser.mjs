import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const script=await readFile('src/observatory.js','utf8');
const take=(start,end)=>{
 const a=script.indexOf(start),b=script.indexOf(end,a);
 assert(a>=0&&b>a,start);return script.slice(a,b);
};
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=question-input></label><button>Sor</button></form>
<output id=answer></output>
<div class=chart-reading-layout><section id=terminal>
 <button id=reader>Chat</button><span id=chart-types></span><canvas id=chart></canvas>
 <div id=watchlist></div><button id=pin-symbol>İzle</button>
 <details id=replay><summary>Tekrar</summary><select id=replay-speed><option value=3600000>Normal</option></select>
 <button id=replay-play>Oynat</button></details>
</section></div><dialog id=drawer></dialog>
<script type=module>
import {readWorkspaceAction,tools as adamTools} from '/src/adam-local.js';
import {interpretDialogue,correctChartText} from '/src/adam-dialogue.js';
import {evaluateConditionalBreak} from '/src/adam-conditional-break.js';
import {mountWorkbench} from '/src/workbench-shell.js';
import {mountSavedDrawingsPanel} from '/src/saved-drawings-panel.js';
import {readAdamSavedDrawingIntent} from '/src/adam-saved-drawing-intent.js';
import {normalizeAdam} from '/src/adam-conversation.js';
import {mountChartPresentations} from '/src/chart-presentation.js';
import {createAppearancePrefs} from '/src/chart-appearance-prefs.js';
import {practiceStart} from '/src/research-practice.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr,chartPanel=byId('terminal'),drawer=byId('drawer'),chart=byId('chart');
const chartReadingDock={showChart:()=>true,isOpen:()=>true};
const workbench=mountWorkbench({chart:chartPanel,drawer,replay:byId('replay'),reader:byId('reader'),symbolList:byId('watchlist'),symbolPin:byId('pin-symbol'),phrase,openDrawer(){},closeDrawer(){},
 calendar:()=>panel('Etkinlikler'),dataWindow:()=>panel('OHLCV'),objectTree:()=>panel('Manuel çizimler'),chartSettings:()=>panel('Izgara')});
function panel(text){const element=document.createElement('section');element.textContent=text;return {element,open(){},refresh(){},close(){}};}
let view='bars',state='ready',source='biquote',chartType='candles',watchlist=[],replayEnd=null,replayTimer=null,chartOffset=0,hovered=null;
const anchor=Math.floor(Date.now()/1000/300)*300;
let bars=Array.from({length:42},(_,i)=>[anchor-(42-i)*300,9,10,7,9]);
let symbol='XAU/USD',loadedInterval='5',items=[],replayActive=false;
const currentSymbol=()=>[symbol],watchKey='watchFixture',marketDrawings={get:()=>({mode:false,scope:objectTreeScope()})},pairWorkspace={isOpen:()=>false};
const objectTreeScope=()=>state==='ready'&&replayEnd===null&&!replayActive?JSON.stringify([source,symbol,loadedInterval,'',null]):'';
const savedDrawings=mountSavedDrawingsPanel({doc:document,phrase,storage:localStorage,returnToChart(){},
 getChart:()=>objectTreeScope()?{scope:objectTreeScope(),items,times:bars.map(row=>row[0]),label:symbol}:null,
 apply:(scope,result)=>{if(scope!==objectTreeScope())return false;items=result;return true;}});
const replyAdam=text=>answer.textContent=text;
${take('function runAdamSavedDrawing(','function runAdamWorkspace(')}
byId('pin-symbol').addEventListener('click',()=>{watchlist=watchlist.length?[]:['XAU/USD'];localStorage.setItem(watchKey,JSON.stringify(watchlist));});
const appearancePrefs=createAppearancePrefs(localStorage,'fixtureAppearance');
const changeChartAppearance=(key,value)=>key==='resetAppearance'?appearancePrefs.reset():appearancePrefs.set(key,value);
const paperCursorHigh=new WeakMap();let paperReplayComplete;
const renderPaperReplay=()=>{},resetTrace=()=>{},render=()=>{};
const revealed=()=>bars.slice(0,replayEnd??bars.length);
mountChartPresentations(byId('chart-types'),value=>{chartType=value;chart.dataset.type=value;});
${take('function runAdamWorkspace(','function adamExamples(')}
${take('function renderReplayButton()','byId(\'replay-position\').addEventListener')}
byId('replay').addEventListener('toggle',event=>{if(!event.target.open)stopReplay();});
const answer=byId('answer');
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();
 const input=byId('question-input').value;
 const saved=readAdamSavedDrawingIntent(input,normalizeAdam);
 if(saved){runAdamSavedDrawing(saved);return;}
 const parsed=readWorkspaceAction(correctChartText(input));
 if(parsed){answer.textContent=runAdamWorkspace(parsed);return;}
 const step=interpretDialogue(input).steps?.[0];
 if(step?.kind!=='conditionalBreak'){answer.textContent='Belirsiz';return;}
 const end=bars.length-1,mark=['breaks',10,'BOS ↑',end-2,null,end];
 const result=evaluateConditionalBreak(mark,bars,300,Date.now()/1000);
 if(result.kind==='confirmed')chart.dataset.marker='break';
 answer.textContent=result.kind;
});
window.fixture={seed(){items=[{kind:'horizontal',price:10},{kind:'trend',a:{time:bars[0][0],price:8},b:{time:bars[1][0],price:9}}];},
 wipe(){items=[{kind:'horizontal',price:11}];},objects:()=>items,changeSymbol:value=>{symbol=value;},
 replayActive(value){replayActive=value;},prefs:()=>appearancePrefs.read(),cursor:()=>replayEnd,scope:()=>watchlist,
 breakClose(value){bars.at(-1)[2]=12;bars.at(-1)[4]=value;},
 setLoading(){state='loading';}};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(fixture);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor',exact:true}).click();};
  const answer=()=>page.locator('#answer').textContent();
  await ask('basamaklı çizgiye geç');
  assert.equal(await page.locator('canvas').getAttribute('data-type'),'stepped');
  await ask('ızgarayı kapat');let prefs=await page.evaluate(()=>window.fixture.prefs());
  assert(!prefs.horizontalGrid&&!prefs.verticalGrid);
  await ask('ızgarayı açma');assert.deepEqual(await page.evaluate(()=>window.fixture.prefs()),prefs);
  await ask('Eksen yazı boyutunu 13 yap');
  assert.equal(await page.evaluate(()=>window.fixture.prefs().axisLabelSize),13);
  await ask('Eksen yazı boyutunu 16 yap');
  assert.equal(await page.evaluate(()=>window.fixture.prefs().axisLabelSize),13);
  await ask('Izgara rengini #31343A yap');
  await ask('Eksen yazı rengini #d2d6db ayarla');
  await ask('Eksen arka planı #17191b olsun');
  let colors=await page.evaluate(()=>window.fixture.prefs());
  assert.equal(colors.gridColor,'#31343a');
  assert.equal(colors.axisText,'#d2d6db');
  assert.equal(colors.axisBackground,'#17191b');
  await ask('Eksen arka planı #ffffff yapma');
  assert.deepEqual(await page.evaluate(()=>window.fixture.prefs()),colors);
  await ask('Görünüm tercihlerini sıfırlamayı onayla');
  assert.match(await answer(),/önizlemesi yok/);
  assert.deepEqual(await page.evaluate(()=>window.fixture.prefs()),colors);
  await ask('Görünüm tercihlerini sıfırla');
  assert.match(await answer(),/Henüz değişiklik yapmadım/);
  assert.deepEqual(await page.evaluate(()=>window.fixture.prefs()),colors);
  await page.evaluate(()=>window.fixture.changeSymbol('EUR/USD'));
  await ask('Görünüm tercihlerini sıfırlamayı onayla');
  assert.match(await answer(),/önizlemesi yok/);
  await page.evaluate(()=>window.fixture.changeSymbol('XAU/USD'));
  await ask('Görünüm tercihlerini sıfırla');
  await ask('Görünüm tercihlerini sıfırlamayı onayla');
  assert.match(await answer(),/tercihlerini sıfırladım/);
  assert.equal((await page.evaluate(()=>window.fixture.prefs())).gridColor,'#24262a');

  await ask('bu sembolü izleme listesine ekle');assert.deepEqual(await page.evaluate(()=>window.fixture.scope()),['XAU/USD']);
  await ask('bu sembolü izleme listesine ekle');assert.match(await answer(),/Zaten/);
  await ask('nesne ağacını aç');await page.getByRole('dialog',{name:'Nesne ağacı'}).waitFor();
  await page.getByRole('button',{name:'Kapat',exact:true}).click();
  await ask('takvimi aç');await page.getByRole('dialog',{name:'Ekonomik takvim'}).waitFor();
  await page.getByRole('button',{name:'Kapat',exact:true}).click();
  await ask('mum tekrarını başlat');const cursor=await page.evaluate(()=>window.fixture.cursor());assert(Number.isInteger(cursor));
  await ask('mum tekrarında bir mum ileri git');assert.equal(await page.evaluate(()=>window.fixture.cursor()),cursor+1);
  await ask('canlıya dön');assert.equal(await page.evaluate(()=>window.fixture.cursor()),null);
  await page.evaluate(()=>window.fixture.breakClose(9));await ask('kırdıysa çiz, kırmadıysa neden beklediğini söyle');
  assert.equal(await answer(),'not-confirmed');assert.equal(await page.locator('canvas').getAttribute('data-marker'),null);
  await page.evaluate(()=>window.fixture.breakClose(11));await ask('kırdıysa çiz, kırmadıysa neden beklediğini söyle');
  assert.equal(await answer(),'confirmed');assert.equal(await page.locator('canvas').getAttribute('data-marker'),'break');
  await page.evaluate(()=>window.fixture.seed());
  await ask('çizimlerimi “ICT çizgi” adıyla kaydet');assert.match(await answer(),/kaydettim/);
  await ask('çizimlerimi “ICT çizgi” adıyla kaydet');assert.match(await answer(),/Üzerine yazmadım/);
  await page.evaluate(()=>window.fixture.wipe());
  await ask('kayıtlı çizimleri listele');assert.match(await answer(),/ICT çizgi \(2\)/);
  await page.evaluate(()=>window.fixture.changeSymbol('EUR/USD'));
  await ask('kayıtlı çizim “ICT çizgi” yükle');assert.match(await answer(),/kayıt yok/);
  assert.equal((await page.evaluate(()=>window.fixture.objects())).length,1);
  await page.evaluate(()=>{window.fixture.changeSymbol('XAU/USD');window.fixture.replayActive(true);});
  await ask('kayıtlı çizim “ICT çizgi” yükle');assert.match(await answer(),/zaman dilimini aç/);
  await page.evaluate(()=>window.fixture.replayActive(false));
  await ask('kayıtlı çizim “ICT çizgi” yükle');assert.match(await answer(),/2 çizimi/);
  assert.deepEqual((await page.evaluate(()=>window.fixture.objects())).map(o=>o.kind),['horizontal','horizontal','trend']);
  await ask('kayıtlı çizim “ICT çizgi” yükle');assert.match(await answer(),/zaten/);
  await page.evaluate(()=>window.fixture.setLoading());await ask('fiyat sütunlarına geç');
  assert.equal(await page.locator('canvas').getAttribute('data-type'),'stepped');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM workspace browser controls passed at 320, 390 and 1440 CSS px.');
}finally{await browser.close();server.close();}

// Keep catalog parity in the existing browser release checks.
await import("./adam-catalog-controls-browser.mjs");
await import("./adam-drawing-tools-chat-browser.mjs");

await import("./adam-favorite-chat-browser.mjs");

await import("./adam-preset-chat-browser.mjs");
