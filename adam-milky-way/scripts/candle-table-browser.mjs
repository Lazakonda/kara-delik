import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const start=app.indexOf('const ohlcFields'),end=app.indexOf('function priceTickStep',start);
const badgeStart=app.indexOf('  const [marketName]=currentSymbol();',app.indexOf('function refreshWorkspaceChrome()'));
const badgeEnd=app.indexOf('  symbolTitle.textContent=',badgeStart);
assert(start>=0&&end>start&&badgeStart>=0&&badgeEnd>badgeStart);
const fixture=`<!doctype html><html class="mission-shell mw-focus"><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<section id=terminal><div class=chart-reading-layout><article id=chart-panel>
<div id=stage><canvas id=chart tabindex=0></canvas></div></article></div></section>
<dialog id=chart-drawer></dialog><button id=reader aria-expanded=false>ADAM</button>
<select id=lens><option value=5>5m</option><option value=60>1h</option></select>
<button id=workspace-symbol-launch></button><dl id=chart-ohlc>
${['open','high','low','close','change'].map(k=>'<dd id=candle-'+k+'></dd>').join('')}</dl>
<script type=module>
import {mountWorkbench} from '/src/workbench-shell.js';
import {symbolBadge} from '/src/symbol-badges.js';
import {forexSymbols,metalSymbols,energySymbols,symbolCode} from '/src/instruments.js';
import {chartDataWindow} from '/src/chart-data-window.js';
import {candleVolume} from '/src/adam-volume-profile.js';
import {derivedCandleVolume} from '/src/adam-volume-profile-derived.js';
import {candlePriceLabels,candleChangeText} from '/src/candle-data-view.js';
const byId=id=>document.getElementById(id),symbolLaunch=byId('workspace-symbol-launch');
const language=location.search==='?tr',phrase=(en,tr)=>language?tr:en;
const priceText=String,timeLabel=stamp=>stamp+' UTC',bar=[300,12,13,10,11],revealed=()=>[bar];
let symbol=forexSymbols[0],source='biquote',view='bars',request=1,replayEnd=null,state='ready',loadedInterval=5;
const currentSymbol=()=>symbol;
function refreshSymbol(){${app.slice(badgeStart,badgeEnd)}}
${app.slice(start,end)}
mountWorkbench({chart:byId('chart-panel'),drawer:byId('chart-drawer'),reader:byId('reader'),
 phrase,openDrawer:()=>{},closeDrawer:()=>{},canCaptureCandle});
window.probe=()=>{
 const panel=document.querySelector('.workbench-candles'),[save,clear]=panel.querySelectorAll('button');
 const captions=()=>Array.from(panel.querySelectorAll('caption'),c=>c.textContent);
 const bad=[],markets=[...forexSymbols,...metalSymbols,...energySymbols,['NASDAQ 100 CFD'],['BTC/USD']];
 for(symbol of markets){
  request++;refreshSymbol();showOHLC(bar);save.click();
  const actual=panel.querySelector('caption')?.textContent.split(' · ')[0];
  if(actual!==symbol[0])bad.push([symbol[0],actual]);
 }
 const latest=captions();save.click();const dedup=JSON.stringify(captions())===JSON.stringify(latest);
 clear.click();
 // Saving equal prices and times from two feeds must keep both readings.
 function saveSeries(market,providers){
  symbol=market;
  const saves=providers.map(provider=>{
   source=provider;request++;refreshSymbol();
   showOHLC([300,2061.12,2061.77,2060.95,2061.25]);save.click();
   return captions();
  });
  const cells=Array.from(panel.querySelectorAll('table'),t=>Array.from(t.querySelectorAll('td'),td=>td.textContent));
  clear.click();
  return {saves,cells};
 }
 const gold=saveSeries(metalSymbols.find(x=>x[0]==='XAU/USD'),['biquote','CSV','CSV','biquote']);
 const btc=saveSeries(['BTC/USD'],['Kraken','CSV','Kraken']);
 const stale=[];
 function refuse(test){
  save.click();if(captions().length||!clear.disabled)stale.push(test);clear.click();
 }
 symbol=forexSymbols.find(x=>x[0]==='AUD/CZK');refreshSymbol();
 source='external';showOHLC(bar);refuse('unknown source');
 source='biquote';showOHLC(bar);
 symbolLaunch.lastChild.textContent='ETH/USD';refuse('stale badge');
 symbolLaunch.lastChild.textContent='AUD/CZK';
 symbol=['BTC/USD'];refreshSymbol();refuse('market');
 symbol=['AUD/CZK'];refreshSymbol();
 byId('lens').value='60';refuse('interval');byId('lens').value='5';
 source='CSV';refuse('provider');source='biquote';
 replayEnd=1;refuse('replay');replayEnd=null;
 state='loading';refuse('loading');state='ready';
 request++;refuse('request');
 showOHLC([300,12,11,10,13]);refuse('bad OHLC');
 showOHLC([Math.floor(Date.now()/1000)+3600,12,13,10,11]);refuse('future');
 showOHLC(null);refuse('hidden');
 showOHLC(bar,{forming:true,gapBefore:true});
 delete symbolLaunch.dataset.badgeSymbol;
 symbolLaunch.textContent=' AUD/CZK ';save.click();
 const fallback=captions();
 clear.click();
 return {count:markets.length,bad,kept:latest.length,dedup,gold,btc,stale,fallback,cleared:!captions().length&&clear.disabled};
};
</script>`;
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const tr=lang==='tr',phone=width<500;
  const page=await browser.newPage({viewport:{width,height:740},isMobile:phone,hasTouch:phone});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(8000);
  await page.route('**/*',async route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/')return route.fulfill({contentType:'text/html; charset=utf-8',body:fixture});
   if(!/^\/src\/[a-z0-9.-]+\.(js|css)$/.test(path))return route.abort();
   return route.fulfill({contentType:path.endsWith('.css')?'text/css':'text/javascript',body:await readFile('.'+path)});
  });
  await page.goto('https://chart.test/?'+lang);await page.waitForFunction(()=>window.probe);
  if(phone)await page.getByRole('button',{name:tr?'Araçlar':'Tools',exact:true}).tap();
  await page.getByRole('button',{name:tr?'Tablolar':'Tables',exact:true})[phone?'tap':'click']();
  const result=await page.evaluate(()=>window.probe());
  assert.deepEqual(errors,[]);
  assert(result.count>=161);assert.deepEqual(result.bad,[]);assert.deepEqual(result.stale,[]);
  assert.equal(result.kept,50);assert(result.dedup&&result.cleared);
  for(const [sample,symbol,provider] of [[result.gold,'XAU/USD','biquote'],[result.btc,'BTC/USD','Kraken']]){
   const prefix=symbol+' · 5m · '+(tr?'Kapanmış mum':'Closed candle')+' · 300 UTC · ';
   const a=prefix+provider,b=prefix+'CSV';
   const repeated=sample===result.gold;
   assert.deepEqual(sample.saves.map(x=>x.length),repeated?[1,2,2,2]:[1,2,2]);
   assert.deepEqual(sample.saves,repeated?[[a],[b,a],[b,a],[a,b]]:[[a],[b,a],[a,b]]);
   assert.deepEqual(sample.cells,Array(2).fill(['2061.12','2061.77','2060.95','2061.25']));
  }
  assert.deepEqual(result.fallback,['AUD/CZK · 5m · '+(tr?'Açık mum · 300 UTC · Öncesinde zaman boşluğu':'Open candle · 300 UTC · Time gap before')+' · biquote']);
  await page.close();
 }
 console.log('Tables: all FX, metals, energy and sample index/crypto labels, biquote/Kraken vs CSV, stale scope, plain text, 50-row cap, deduplication and clear in TR/EN at 320/390/1440.');
}finally{await browser.close();}
