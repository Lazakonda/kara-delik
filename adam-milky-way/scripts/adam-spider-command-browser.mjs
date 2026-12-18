import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
function excerpt(a,b){
 const i=source.indexOf(a),j=source.indexOf(b,i+1);
 assert(i>=0&&j>i,[a,b].join(' / '));
 return source.slice(i,j);
}
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width, initial-scale=1">
<link rel=stylesheet href="/src/observatory.css">
<div id=chart-panel><header><button id=open-chart-drawer>Grafik araçları</button><button id=trace>Örümcekle çiz</button></header><canvas id=chart tabindex=0></canvas></div>
<details class=market-question><form id=question-form><input id=question-input><button>Sor</button></form><p id=question-answer role=status></p></details>
<select id=lens><option value=60>1 sa</option></select>
<script type=module>
import {mountChartReadingDock} from '/src/chart-reading-dock.js';
import {resolveChartQuestion,marketSearchKey} from '/src/market-search.js';
import {isAdamSpiderDraw} from '/src/adam-spider-command.js';
import {adamChartStudy,adamTermExplanations,pickAdamStudyMark} from '/src/adam-chart-action.js';
import {createAdamLocalContext} from '/src/adam-local-context.js';
const adamContext=createAdamLocalContext(localStorage),replayEnd=null;
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr,chartPanel=byId('chart-panel');
const instruments=[{name:'XAU/USD',code:'XAUUSD',aliases:['altın']},{name:'EUR/USD',code:'EURUSD'}];
let chartQuestion,view='bars',state='ready',source='fixture',loadedInterval='60';
const analysis={marks:[['fvg',5,'FVG',0,3],['breaks',6,'BOS ↑',1,undefined,4]]};
const priceText=String,timeLabel=String;
byId('chart').getContext('2d').fillRect(6,5,20,30);
window.stateTo=next=>state=next;
window.finish=next=>{state=next;renderChartAnswer();};
const describeChartDecision=()=>({data:'ready',entry:'checking',text:'Teyit yok'}),chartDecisionInput=()=>({}),frozenTradePlan=null;
const chartEntryLine=()=> 'Teyit yok',quoteBasis=()=>'',adaptiveDisplayMessage=()=>'';
window.feedTo=next=>{source=next;renderChartAnswer();chartReadingDock.refresh();};
const revealed=()=>Array.from({length:10},(_,i)=>[i*3600,1,2,0,1]);
let chartOffset=0,manualPriceRange=null,hovered=null,keyboardCandle=null,selected='XAU/USD';
const currentSymbol=()=>[selected],chartWindow=()=>24;
function loadMarket(){state='loading';renderChartAnswer();}
function selectInstrument(item){selected=item.name;loadMarket();}
window.selected=()=>selected;
let bars=revealed(),tracePoints=[],currentScenarioWeave=null,showSpiderRange=false;
window.sweeps=0;
function draw(){if(showSpiderRange)tracePoints=[[1,2,3]];}
function trace(options){if(options.scenarioReplay)window.sweeps++;}
${excerpt('function runSpiderDrawing()','byId(\'image-scenario-controls\').addEventListener')}
${excerpt('function adamStudyScope(','function marketButton(')}
const chartReadingDock=mountChartReadingDock({chart:chartPanel,launcherAnchor:byId('open-chart-drawer'),
 form:byId('question-form'),answer:byId('question-answer'),phrase,memory:adamContext,onStop:()=>{chartQuestion=null;},getScreenshotScope:()=>state==='ready'?{symbol:selected,interval:loadedInterval,source,panel:'primary'}:null,getContext:()=>[selected,loadedInterval+' dk',source].join(' · ')});
${excerpt('const traceControl=byId(\'trace\');','const symbolSearch =')}
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const p=new URL(req.url,'http://local').pathname;
 if(p==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(html);
 if(p==='/src/observatory.css')return res.setHeader('content-type','text/css').end(await readFile('.'+p));
 if(!/^\/src\/(?:adam-chart-action|adam-spider-command|market-search|chart-reading-dock|adam-local-context|adam-session-history|adam-history-view|adam-chart-attachment|adam-plus-menu|adam-slash-menu|adam-slash-commands)\.js$/.test(p))return res.writeHead(404).end();
 res.setHeader('content-type','text/javascript').end(await readFile('.'+p));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [360,1440]){
  const page=await browser.newPage({viewport:{width,height:640},isMobile:width===360,hasTouch:width===360,reducedMotion:width===360?'reduce':'no-preference'});
  page.setDefaultTimeout(5000);
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.error(e.stack);});
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  assert.equal(await page.locator('#trace').isVisible(),false);
  const launcher=page.getByRole('button',{name:'ADAM',exact:true});
  await launcher.click();
  const reopen=async()=>{if(await launcher.getAttribute('aria-expanded')==='false')await launcher.click();};
  const ask=async text=>{await page.locator('#question-input').fill(text);await page.getByRole('button',{name:'Gönder',exact:true}).click();};
  await ask('Örümcekle çiz');
  assert.match(await page.locator('#question-answer').textContent(),/Örümcek aktif grafikte çizdi: XAU\/USD · 60 dk/);
  assert.equal(await page.evaluate(()=>window.sweeps),1);
  await page.evaluate(()=>window.feedTo('other'));
  assert.match(await page.locator('#question-answer').textContent(),/Grafik bağlamı değişti/);
  await reopen();await ask('EUR/USD grafiğini Örümcekle çiz');
  assert.match(await page.locator('#question-answer').textContent(),/Önce istediğin sembolü/);
  await page.evaluate(()=>window.stateTo('loading'));await ask('Örümcekle çiz');
  assert.match(await page.locator('#question-answer').textContent(),/Örümcek çizmedi/);
  await ask('Örümcekle çiz yok');assert.equal(await page.evaluate(()=>window.sweeps),1);
  await page.evaluate(()=>window.finish('ready'));
  await ask('FVG');
  assert.match(await page.locator('#question-answer').textContent(),/FVG 3 – 5/);
  assert.equal(await page.locator('#chart').evaluate(n=>n===document.activeElement),true);
  assert.equal(await launcher.getAttribute('aria-expanded'),width===360?'false':'true');
  await reopen();await ask('Bu nerede?');
  assert.match(await page.locator('#question-answer').textContent(),/FVG 3 – 5/);
  await reopen();await ask('BOS');
  assert.match(await page.locator('#question-answer').textContent(),/Yapı kırılımı 6/);
  await reopen();await ask('FVG ve kırılım nerede?');
  assert.match(await page.locator('#question-answer').textContent(),/Hangisini işaretleyeyim/);
  await ask('EURUSD işlem önerisi ver grafikte çiz');
  assert.equal(await page.evaluate(()=>window.selected()),'EUR/USD');
  const pending=page.locator('.adam-progress');
  await pending.waitFor({state:'visible'});
  assert.match(await pending.innerText(),/Düşünüyorum….*Kapanmış mumları yüklüyorum…/s);
  assert.equal(await page.locator('.adam-user-message').innerText(),'EURUSD işlem önerisi ver grafikte çiz');
  assert.equal(await pending.locator('i').first().evaluate(n=>getComputedStyle(n).animationName),width===360?'none':'adam-dot-breathe');
  assert(await page.getByRole('button',{name:'Gönder',exact:true}).isDisabled());
  await page.getByRole('button',{name:'Durdur',exact:true}).click();
  assert.match(await pending.innerText(),/Yanıt durduruldu/);
  await page.evaluate(()=>window.finish('ready'));
  assert.match(await pending.innerText(),/Yanıt durduruldu/);
  await ask('XAUUSD FVG');
  await pending.waitFor({state:'visible'});
  assert.match(await pending.innerText(),/Düşünüyorum/);
  await page.evaluate(()=>window.finish('error'));
  assert.equal(await pending.isVisible(),false);
  assert.match(await page.locator('#question-answer').textContent(),/Piyasa verisine ulaşılamadı/);
  await page.getByRole('button',{name:'Tekrar dene'}).click();
  await pending.waitFor({state:'visible'});
  await page.evaluate(()=>window.finish('ready'));
  assert.match(await page.locator('#question-answer').textContent(),/FVG 3 – 5/);
  await reopen();await ask('FVG');
  assert.equal(await page.locator('#chart').evaluate(n=>n===document.activeElement),true);
  assert.equal(await pending.isVisible(),false);
  await reopen();
  await page.locator('.adam-memory summary').click();
  const opt=page.getByRole('checkbox',{name:'Grafik konularını bu cihazda hatırla'});
  assert.equal(await opt.isChecked(),false);
  assert.equal(await page.evaluate(()=>localStorage.getItem('adam-local-context-v1')),null);
  await opt.check();
  await page.evaluate(()=>window.feedTo('biquote'));
  await ask('FVG nerede?');
  await reopen();
  const history=page.locator('.adam-history');
  await history.locator('summary').click();
  await history.getByText('Sen: Örümcekle çiz',{exact:true}).first().waitFor();
  await history.getByText('Sen: EURUSD işlem önerisi ver grafikte çiz',{exact:true}).waitFor();
  assert.equal(await history.getByText('ADAM: Yanıt durduruldu',{exact:true}).count(),1);
  const earlierGold=history.locator('li').filter({hasText:'Sen: Örümcekle çiz'}).first();
  assert.match(await earlierGold.locator('small').textContent(),/^XAU\/USD · 60 dk · fixture$/);
  const fromEuro=history.locator('li').filter({hasText:'Sen: XAUUSD FVG'}).first();
  assert.match(await fromEuro.locator('small').textContent(),/^EUR\/USD · 60 dk · other$/);
  await history.getByRole('button',{name:'Önceki mesajları temizle'}).click();
  assert.equal(await history.locator('li').count(),0);
  assert.match(await page.locator('#question-answer').textContent(),/FVG 3 – 5/);
  const stored=await page.evaluate(()=>localStorage.getItem('adam-local-context-v1'));
  assert.match(stored,/fvg/);assert.doesNotMatch(stored,/nerede|3 – 5/);
  await page.reload();
  await page.locator('body[data-ready=yes]').waitFor();
  await reopen();
  await page.evaluate(()=>window.feedTo('biquote'));
  await ask('Bu nerede?');
  assert.match(await page.locator('#question-answer').textContent(),/FVG 3 – 5/);
  await reopen();
  await page.evaluate(()=>window.feedTo('Kraken'));
  await ask('Bu nerede?');
  assert.doesNotMatch(await page.locator('#question-answer').textContent(),/FVG 3 – 5/);
  await page.locator('.adam-memory summary').click();
  await page.getByRole('button',{name:'Grafik hafızasını temizle'}).click();
  assert.equal(await page.evaluate(()=>localStorage.getItem('adam-local-context-v1')),null);
  await opt.uncheck();
  assert.equal(await page.evaluate(()=>localStorage.getItem('adam-local-context-enabled-v1')),null);
  await reopen();
  const plus=page.getByRole('button',{name:'Ekler ve araçlar'});
  const add=page.getByRole('button',{name:'Grafik ekran görüntüsü ekle'});
  await plus.focus();await plus.press('Enter');
  assert.equal(await add.evaluate(n=>n===document.activeElement),true);
  await add.press('Escape');
  assert.equal(await plus.getAttribute('aria-expanded'),'false');
  await plus.click();await add.click();
  await page.locator('.adam-attachment:not([hidden])').waitFor();
  const image=page.locator('.adam-attachment img');
  await image.evaluate(n=>n.decode());
  assert.equal(await image.evaluate(n=>n.naturalWidth),300);
  assert.match(await page.locator('.adam-attachment figcaption').innerText(),/XAU\/USD · 60 dk · Kraken/);
  assert(await page.getByRole('button',{name:'Gönder',exact:true}).isDisabled());
  await page.getByRole('button',{name:'Kaldır',exact:true}).click();
  assert.equal(await image.isVisible(),false);
  await plus.click();await add.click();
  await image.waitFor({state:'visible'});
  await page.evaluate(()=>window.feedTo('biquote'));
  assert.equal(await image.isVisible(),false);
  await plus.click();await add.click();
  await image.waitFor({state:'visible'});
  await ask('FVG nedir?');
  const sent=page.locator('.adam-sent-attachment');
  assert(await sent.isVisible());
  assert.match(await sent.locator('figcaption').innerText(),/biquote · Yalnız görsel referans/);
  assert.equal(await image.isVisible(),false);
  await ask('SMA nedir?');
  assert.equal(await sent.isVisible(),false);
  assert.equal(await page.evaluate(()=>Object.values(localStorage).some(value=>value.includes('blob:'))),false);
  await reopen();
  await page.locator('#question-input').evaluate(n=>{
    n.value='Trend';
    n.dispatchEvent(new Event('input',{bubbles:true}));
    n.form.requestSubmit();
    n.value='Trend';
    n.dispatchEvent(new Event('input',{bubbles:true}));
  });
  await page.waitForTimeout(40);
  assert.equal(await page.locator('#question-input').inputValue(),'Trend');
  const composer=page.locator('#question-input');
  const options=page.getByRole('listbox');
  await composer.fill('/FVG');
  assert.equal(await options.getByRole('option').count(),2);
  assert(await page.getByRole('button',{name:'Gönder',exact:true}).isDisabled());
  await composer.press('ArrowDown');await composer.press('Enter');
  assert.equal(await composer.inputValue(),'FVG nerede?');
  assert.doesNotMatch(await page.locator('#question-answer').textContent(),/FVG 3 – 5/);
  await composer.press('Enter');
  assert.match(await page.locator('#question-answer').textContent(),/FVG 3 – 5/);
  await reopen();
  await composer.fill('/kır');await composer.press('Escape');
  assert.equal(await options.isVisible(),false);
  assert.equal(await composer.inputValue(),'/kır');
  assert.equal(await launcher.getAttribute('aria-expanded'),'true');
  await composer.fill('/bilinmeyen');
  assert.match(await options.innerText(),/Komut bulunamadı/);
  await composer.press('Enter');
  assert.equal(await composer.inputValue(),'/bilinmeyen');
  await composer.fill('Grafik / işaret');
  assert.equal(await options.isVisible(),false);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('360/1440 browser: direct drawing, real pending bubble, reduced motion, stop/late result, retry and final chart focus.');
}finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
