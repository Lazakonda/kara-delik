import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const source=await readFile('src/observatory.js','utf8');
const take=(a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const html=`<!doctype html><meta name=viewport content="width=device-width, initial-scale=1">
<form><label>ADAM <input id=question-input></label><button>Gönder</button></form>
<input id=market-search><select id=lens><option value=15 selected>15 dk</option><option value=240>4 saat</option><option value=1440>1 gün</option></select><p id=answer role=status></p>
<script type=module>
import {readAdamSymbolSwitch,adamSymbolSwitchReceipt,readAdamMetalCatalog} from '/src/adam-symbol-intent.js';
import {readAdamMarketCompare} from '/src/adam-market-compare.js';
import {readAdamExplicitChartPeriod} from '/src/adam-explicit-chart-period.js';
import {resolveChartQuestion} from '/src/market-search.js';
import {forexSymbols,metalSymbols,energySymbols,symbolCode,copperReference} from '/src/instruments.js';
import {adamChatPhrase,isAdamQuotedMessage,isAdamEditQuestion} from '/src/adam-chat-phrases.js';
import {isAdamAmbiguousClearChart} from '/src/adam-guided-plot.js';
import {correctChartText} from '/src/adam-dialogue.js';
import {createMarketDrawingState} from '/src/manual-market-drawings.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr;
${take('const markets = [','const layerNames =')}
${take('const majorCurrencies =','const knownWorkspaceSymbol')}
const initial=instrumentsByName.get('XAU/USD');
const enabled=new Set(['sessions','sma20']),chartType='line';let loadedInterval='15';
const isChartMarketPeriod=x=>['15','240','1440'].includes(x);
let groupIndex=initial.group,symbolIndex=initial.symbol,chartQuestion=null,view='bars',replayEnd=null,state='ready',source='biquote',bars=[[1]],loads=0,chartShown=0;
const drawing=createMarketDrawingState();drawing.setScope('XAU/USD');drawing.select('horizontal');drawing.point({time:300,price:7});
const currentSymbol=()=>markets[groupIndex].symbols[symbolIndex],refreshLabels=()=>{};
function loadMarket(){loads++;loadedInterval=byId('lens').value;state='loading';bars=[];renderChartAnswer();}
const chartReadingDock={isOpen:()=>true};let feedIssue=null,paired=false;
const pairWorkspace={isOpen:()=>paired};
const replyAdam=text=>{chartQuestion={workspaceReply:text};renderChartAnswer();};
const present=(text,kind)=>{byId('answer').textContent=text;if(kind==='ready')chartShown++;};
function renderChartAnswer(){
 ${take('  if(chartQuestion.symbolSwitch){','  if(chartQuestion.workspaceReply)')}
 if(chartQuestion.choices){present(chartQuestion.choices.join(' · '));return;}
 present(chartQuestion.workspaceReply||'Sembol bulunamadı');
}
${take('function selectInstrument(instrument) {','function adamStudyScope(){')}
${take('const adamChartSymbolShortcuts=','function getAdamDraftIntent(input){')}
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();
 ${take("  const rawMessage=byId('question-input').value;",'  const choiceTurn=chartQuestion,drawChoice=')}
 const input=chartReadingDock.commandText?correctChartText(submitted):submitted;
 ${take('  const metalCatalog=','  if(chartReadingDock?.isOpen()&&isAdamAlertRemoval(submitted)){')}
 ${take('    const period=readAdamPeriodSwitch(input,{allowTransition:true});','    const overlayRemoval=')}
 present('Başka araç');
});
window.usePhrases=()=>{chartReadingDock.commandText=adamChatPhrase;};
window.finish=(ok)=>{state=ok?'ready':'error';bars=ok?[[2]]:[];renderChartAnswer();};
window.removeCatalog=(name)=>instrumentsByName.delete(name);
window.restoreCatalog=(name)=>instrumentsByName.set(name,instruments.find(row=>row.name===name));
window.scope=()=>({symbol:currentSymbol()[0],interval:loadedInterval,type:chartType,enabled:[...enabled],manual:drawing.get().items.length,loads,chartShown});
window.replay=()=>{replayEnd=5;};
window.setPair=value=>{paired=value;};
window.selector=value=>{byId('lens').value=value;};
window.blockDaily=()=>{byId('lens').querySelector('[value="1440"]').disabled=true;};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:680},hasTouch:width<500,isMobile:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor();
  const answer=page.locator('#answer');
  const ask=async (value,expected)=>{
   await page.locator('#question-input').fill(value);await page.getByRole('button',{name:'Gönder'}).click();
   assert.match(await answer.textContent(),expected,value);
  };
  const catalogScope=await page.evaluate(()=>window.scope());
  await ask('Altının hangi para birimlerinde grafiği var?',/XAU\/USD · XAU\/EUR · XAU\/GBP · XAU\/AUD/);
  assert.match(await answer.textContent(),/Veri durumunu kontrol etmedim/);
  await ask('Gümüşün hangi pariteleri var?',/XAG\/USD · XAG\/EUR · XAG\/GBP · XAG\/AUD · XAG\/JPY/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),catalogScope);
  await ask('List gold pairs',/XAU\/GBP/);
  await ask('Altın paritelerini listele ve emir aç',/Başka araç/);
  await page.evaluate(()=>window.removeCatalog('XAU/AUD'));
  await ask('Altın paritelerini listele',/XAU\/USD · XAU\/EUR · XAU\/GBP\./);
  await page.evaluate(()=>window.restoreCatalog('XAU/AUD'));
  assert.deepEqual(await page.evaluate(()=>window.scope()),catalogScope);
  await ask('bakır grafiğini aç',/COPPERUSDT · XCU\/USD/);
  assert.equal((await page.evaluate(()=>window.scope())).loads,0);
  await ask('EURUSD’ye geç',/yükleniyor/);
  assert.equal((await page.evaluate(()=>window.scope())).chartShown,0);
  await page.evaluate(()=>window.finish(true));
  assert.match(await answer.textContent(),/açıldı: EUR\/USD/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),{symbol:'EUR/USD',interval:'15',type:'line',enabled:['sessions','sma20'],manual:1,loads:1,chartShown:1});
  await ask('grafikte BTC aç',/yükleniyor/);
  await page.evaluate(()=>window.finish(false));
  assert.match(await answer.textContent(),/BTC\/USD seçildi ama mumları yüklenemedi/);
  assert.equal((await page.evaluate(()=>window.scope())).chartShown,1);
  await ask('BTC’yi 4 saatlik aç',/yükleniyor/);
  await page.evaluate(()=>window.finish(true));
  assert.equal((await page.evaluate(()=>window.scope())).interval,'240');
  assert.match(await answer.textContent(),/BTC\/USD/);
  await ask('Günlük grafiğe geç',/yükleniyor/);
  await page.evaluate(()=>window.finish(true));
  assert.match(await answer.textContent(),/açıldı: BTC\/USD/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),{symbol:'BTC/USD',interval:'1440',type:'line',
    enabled:['sessions','sma20'],manual:1,loads:4,chartShown:3});
  await ask('4 saatlik grafiğe geç',/yükleniyor/);
  await page.evaluate(()=>window.finish(true));
  await ask('4 saatlik grafiğe geç',/Zaten açık: BTC\/USD/);
  const beforeBlocked=await page.evaluate(()=>window.scope());
  await page.evaluate(()=>window.blockDaily());
  await ask('Günlük grafiğe geç',/seçeneklerinde yok/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),beforeBlocked);
  await ask('3 saatlik grafiğe geç',/seçeneklerinde yok/);
  await ask('Günlük grafiğe geçme',/Başka araç/);
  await ask('15 dakikadan 4 saate geç',/240 dk.*başlangıç.*15 dk.*değiştirmedim/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),beforeBlocked);
  await page.evaluate(()=>window.setPair(true));
  await ask('4 saatten 15 dakikaya geç',/Başlangıç zaman dilimini doğrulayamadım/);
  await page.evaluate(()=>{window.setPair(false);window.selector('15');});
  await ask('4 saatten 15 dakikaya geç',/Başlangıç zaman dilimini doğrulayamadım/);
  assert.equal(await page.locator('#lens').inputValue(),'15');
  assert.deepEqual(await page.evaluate(()=>window.scope()),beforeBlocked);
  await page.evaluate(()=>window.selector('240'));
  await ask('4 saatten 15 dakikaya geç',/yükleniyor/);
  await page.evaluate(()=>window.finish(true));
  assert.deepEqual(await page.evaluate(()=>window.scope()),{...beforeBlocked,interval:'15',loads:6,chartShown:beforeBlocked.chartShown+1});
  const beforeGold=await page.evaluate(()=>window.scope());
  await ask('Altının euro grafiğini aç',/XAU\/EUR.*yükleniyor|yükleniyor/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),{...beforeGold,symbol:'XAU/EUR',loads:beforeGold.loads+1});
  await page.evaluate(()=>window.finish(true));
  assert.match(await answer.textContent(),/açıldı: XAU\/EUR/);
  await ask('Euro cinsinden altın grafiğine geç',/Zaten açık: XAU\/EUR/);
  const one=await page.evaluate(()=>window.scope());
  await ask('Altının euro grafiğini açma',/Başka araç/);
  await ask('Altının yen grafiğine geç',/bulunamadı/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),one);
  await ask('Altının dolar grafiğini aç',/yükleniyor/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),{...one,symbol:'XAU/USD',loads:one.loads+1});
  await page.evaluate(()=>window.finish(true));
  assert.match(await answer.textContent(),/açıldı: XAU\/USD/);
  const beforeSilver=await page.evaluate(()=>window.scope());
  await ask('Gümüş grafiğini aç',/XAG\/USD · XAG\/EUR/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),beforeSilver);
  await ask('Gümüşün euro grafiğini aç',/yükleniyor/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),{...beforeSilver,symbol:'XAG/EUR',loads:beforeSilver.loads+1});
  await page.evaluate(()=>window.finish(true));
  assert.match(await answer.textContent(),/açıldı: XAG\/EUR/);
  await ask('Euro cinsinden gümüş grafiğine geç',/Zaten açık: XAG\/EUR/);
  const silver=await page.evaluate(()=>window.scope());
  await ask('Gümüşün euro grafiğini açma',/Başka araç/);
  await ask('Gümüşün frank grafiğine geç',/bulunamadı/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),silver);
  await ask('Dolar cinsinden gümüş grafiğine geç',/yükleniyor/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),{...silver,symbol:'XAG/USD',loads:silver.loads+1});
  await page.evaluate(()=>window.finish(true));
  assert.match(await answer.textContent(),/açıldı: XAG\/USD/);
  for(const [input,name] of [
   ['Altının sterlin grafiğini aç','XAU/GBP'],['Avustralya doları cinsinden altın grafiğine geç','XAU/AUD'],
   ['Gümüşün sterlin grafiğini aç','XAG/GBP'],['AUD cinsinden gümüş grafiğine geç','XAG/AUD'],
   ['Japon yeni cinsinden gümüş grafiğine geç','XAG/JPY']
  ]){
   const before=await page.evaluate(()=>window.scope());
   await ask(input,/yükleniyor/);
   assert.deepEqual(await page.evaluate(()=>window.scope()),{...before,symbol:name,loads:before.loads+1});
   await page.evaluate(()=>window.finish(true));
   assert((await answer.textContent()).includes('açıldı: '+name));
  }
  await page.evaluate(()=>window.usePhrases());
  for(const [input,name] of [
   ['NAS100 4 saat aç','NASDAQ 100 CFD'],['US500 aç','S&P 500 CFD'],
   ['open US Tech 100 chart','NASDAQ 100 CFD'],['Microsoft aç','MSFT'],
   ['US100’ü göster','NASDAQ 100 CFD'],['Bitcoin aç','BTC/USD'],['open Ethereum chart','ETH/USD'],['XBT/USD aç','BTC/USD'],
   ['Solana grafiğine geç','SOL/USD'],['Nasdaq 100 4 saat aç','NASDAQ 100 CFD'],
   ['S&P 500 aç','S&P 500 CFD'],['Apple aç','AAPL'],['Microsoft aç','MSFT'],['NVIDIA aç','NVDA'],
   ["Bitcoin'i aç",'BTC/USD'],['Ethereum’u göster','ETH/USD'],["Solana'yı aç",'SOL/USD'],
   ["BTC'yi aç",'BTC/USD'],["XAU/USD'yi aç",'XAU/USD'],["EURUSD'yi göster",'EUR/USD'],
   ["NASDAQ 100'ü aç",'NASDAQ 100 CFD'],["S&P 500'ü aç",'S&P 500 CFD'],
   ["USTEC'i aç",'NASDAQ 100 CFD'],["Microsoft'u aç",'MSFT']
  ]){
   const before=await page.evaluate(()=>window.scope());
   await ask(input,/yükleniyor/);
   assert.deepEqual(await page.evaluate(()=>window.scope()),{...before,symbol:name,loads:before.loads+1,
    interval:input.includes('4 saat')?'240':before.interval},input);
   await page.evaluate(()=>window.finish(true));
   assert((await answer.textContent()).includes('açıldı: '+name),input);
  }
  const beforeReplay=await page.evaluate(()=>window.scope());
  await ask("Bakır'ı göster",/COPPERUSDT · XCU\/USD/);
  assert.deepEqual(await page.evaluate(()=>window.scope()),beforeReplay);
  for(const input of ['US100/USD aç','NAS100/EUR analiz et','CME:US100 aç','Kraken US100 göster','US100 NQH2027 aç',
   'US100 ve BTC aç','US Tech 100 ve US500 aç','NAS 100 veya ETH aç','US100 yerine XAU/USD aç']){
   await ask(input,/Tek bir piyasa belirt/);
   assert.deepEqual(await page.evaluate(()=>window.scope()),beforeReplay,input);
  }
  for(const input of ['NAS100 açma','US100 4 saat aç?','“US100 aç”','NAS100 emir aç',
   'NQH2027 aç','NDX aç',"Bitcoin'i aç?",'“Solana’yı aç”',"BTC'yi açma","BTC'yi ve ETH'yi aç",
   "BTC/USDT'yi aç","NQ'yu aç","MNQ'yu aç","BTC'yi emir aç","BTC'yi sat","SOL;u göster",
   'Bitcoin aç?','Nasdaq 100 15 dk aç？','Open Microsoft?','“Solana aç”',
   'Bitcoin açma','Nasdaq 100 ve Ethereum aç','BTC/USDT aç','NQ aç','MNQ aç','sol kenarı göster']){
   await ask(input,/soru işareti|örnek olarak|Başka araç|bulunamadı/);
   assert.deepEqual(await page.evaluate(()=>window.scope()),beforeReplay,input);
  }
  await page.evaluate(()=>window.replay());
  await ask("Bitcoin'i aç",/mum tekrarından çık/);
  await ask('Bitcoin aç',/mum tekrarından çık/);
  await ask('15 dakikadan 4 saate geç',/mum tekrarından çık/);
  await ask('EURUSD’ye geç',/mum tekrarından çık/);
  assert.equal((await page.evaluate(()=>window.scope())).loads,beforeReplay.loads);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM real symbol submit/selector/response at 320/390/1440, controlled candle result, preserved settings and manual objects.');
}finally{await browser.close();await new Promise(r=>server.close(r));}
