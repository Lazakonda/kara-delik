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
import {formatMarketPrice} from '/src/quote-integrity.js';
import {symbolBadge} from '/src/symbol-badges.js';
import {forexSymbols,metalSymbols,energySymbols,symbolCode} from '/src/instruments.js';
import {chartDataWindow} from '/src/chart-data-window.js';
import {candleVolume} from '/src/adam-volume-profile.js';
import {derivedCandleVolume} from '/src/adam-volume-profile-derived.js';
import {candlePriceLabels,candleChangeText} from '/src/candle-data-view.js';
const byId=id=>document.getElementById(id),symbolLaunch=byId('workspace-symbol-launch');
let language=location.search==='?tr',phrase=(en,tr)=>language?tr:en;
let priceText=String,timeLabel=stamp=>stamp+' UTC',bar=[300,12,13,10,11],revealed=()=>[bar];
let symbol=forexSymbols[0],source='biquote',view='bars',request=1,replayEnd=null,state='ready',loadedInterval=5;
const currentSymbol=()=>symbol;
function refreshSymbol(){${app.slice(badgeStart,badgeEnd)}}
${app.slice(start,end)}
const bench=mountWorkbench({chart:byId('chart-panel'),drawer:byId('chart-drawer'),reader:byId('reader'),
 phrase,openDrawer:()=>{},closeDrawer:()=>{},canCaptureCandle,formatCapturedCandle});
// A market refresh must not tear down a price while it is selected for copying.
window.selectionProbe=()=>{
 const panel=document.querySelector('.workbench-candles'),[save,clear]=panel.querySelectorAll('button');
 const count=()=>panel.querySelectorAll('table').length;
 const market=symbol,provider=source;
 symbol=['BTC/USD'];source='Kraken';request++;refreshSymbol();
 for(let i=1;i<=50;i++){showOHLC([i*300,12,13,10,11]);save.click();}
 const selected=panel.querySelector('td'),range=document.createRange(),selection=getSelection();
 range.selectNodeContents(selected);selection.removeAllRanges();selection.addRange(range);
 const before=selection.toString(),old=[...panel.querySelectorAll('table')];
 const changes=new MutationObserver(()=>{});
 changes.observe(panel,{childList:true,subtree:true});
 changes.observe(document.querySelector('#workbench-instrument-panel [role=status]'),{childList:true});
 symbol=['ETH/USD'];request++;refreshSymbol();
 for(let i=0;i<10;i++)bench.refresh();
 const writes=changes.takeRecords().length;
 changes.disconnect();
 const after=selection.toString(),kept=old.filter(node=>node.isConnected).length;
 const stable=panel.querySelector('caption').textContent.startsWith('BTC/USD · ');
 selection.removeAllRanges();
 // Invalidate at the cap, even when length cannot change. Reopen without losing rows.
 showOHLC([15300,20,21,18,19]);save.click();bench.refresh();
 bench.dismissInstrument();bench.showInstrument('tables');
 const updated=panel.querySelector('td').textContent,total=count();
 const latest=panel.querySelector('caption').textContent.startsWith('ETH/USD · ');
 clear.click();bench.refresh();
 symbol=market;source=provider;request++;refreshSymbol();
 return {before,after,kept,writes,updated,total,stable,latest,cleared:!count()&&clear.disabled};
};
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
// Use the real chart formatters for a language switch without a page reload.
window.localeProbe=()=>{
 const real=(()=>{
  ${app.slice(app.indexOf('function priceText(value,'),app.indexOf('const axisTime ='))}
  return {priceText,timeLabel};
 })();
 priceText=real.priceText;timeLabel=real.timeLabel;
 const panel=document.querySelector('.workbench-candles'),[save,clear]=panel.querySelectorAll('button');
 const read=()=>Array.from(panel.querySelectorAll('table'),t=>({
  caption:t.caption.textContent,heading:t.querySelector('th').textContent,
  fields:Array.from(t.querySelectorAll('td'),td=>td.textContent)
 }));
 const lens=byId('lens'),setLabels=()=>{lens.options[0].textContent=phrase('5m','5 dk');lens.options[1].textContent=phrase('1h','1 sa');};
 const original=[1798735500,1.023,1.024,1.021,1.022];
 symbol=['EUR/USD'];source='biquote';request++;refreshSymbol();setLabels();
 showOHLC(original);save.click();
 const initial=read();
 bench.dismissInstrument();language=!language;setLabels();
 // A table must not borrow the current market, period or last prices.
 symbol=['BTC/USD'];source='Kraken';request++;lens.value='60';loadedInterval=60;
 refreshSymbol();showOHLC([300,40200,40300,40100,40250]);
 bench.refresh();bench.showInstrument('tables');
 const translated=read();
 symbol=['EUR/USD'];source='biquote';request++;lens.value='5';loadedInterval=5;
 refreshSymbol();showOHLC(original);save.click();
 const again=read();
 showOHLC([...original.slice(0,4),1.0220001]);save.click();
 const revised=read();
 showOHLC(original,{forming:true,gapBefore:true});save.click();
 showOHLC(original,{gapBefore:true});save.click();
 lens.value='60';loadedInterval=60;showOHLC(original);save.click();
 const distinct=read();
 showOHLC([1798735500,1.02300001,1.02300004,1.02300000,1.02300002]);save.click();
 const precise=read()[0];
 clear.click();
 return {initial,translated,again,revised,distinct,precise};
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
  const selection=await page.evaluate(()=>window.selectionProbe());
  assert.deepEqual(selection,{before:'12',after:'12',kept:50,writes:0,updated:'20',total:50,stable:true,latest:true,cleared:true});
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
  const result2=await page.evaluate(()=>window.localeProbe());
  const {initial,translated,again,revised,distinct,precise}=result2;
  assert.deepEqual(errors,[]);
  assert.equal(initial.length,1);assert.equal(translated.length,1);
  const locale=tr?'en-US':'tr-TR',label=n=>n.toLocaleString(locale,{maximumFractionDigits:6});
  const stamp=new Date(1798735500000).toLocaleString(tr?'en-GB':'tr-TR',{timeZone:'UTC'})+' UTC';
  const originalFields=[1.023,1.024,1.021,1.022].map(label);
  assert.deepEqual(translated[0].fields,originalFields,'saved prices must use the new locale');
  assert.equal(translated[0].heading,tr?'Open':'Açılış');
  assert.equal(translated[0].caption,['EUR/USD',tr?'5m':'5 dk',tr?'Closed candle':'Kapanmış mum',stamp,'biquote'].join(' · '));
  assert.deepEqual(again,translated,'same capture in another language is not a second reading');
  assert.equal(revised.length,2,'different raw close despite identical rounded prices');
  assert.deepEqual(revised[1],translated[0]);
  assert.equal(revised[0].fields[3],tr?'1.0220001':'1,0220001','distinguish a sub-tick revision');
  assert.equal(distinct.length,5,'keep period, gap, forming and confirmed readings separate');
  assert.match(distinct[0].caption,tr?/1h/:/1 sa/);
  assert.match(distinct[1].caption,tr?/Closed candle.*Time gap before/:/Kapanmış mum.*Öncesinde zaman boşluğu/);
  assert.match(distinct[2].caption,tr?/Open candle.*Time gap before/:/Açık mum.*Öncesinde zaman boşluğu/);
  assert.equal(new Set(precise.fields).size,4);
  assert(precise.fields.every(v=>v.includes(tr?'.':',')));
  console.log(width,lang,'saved candle locale switch, stable identity and raw revisions passed');
  await page.close();
 }
 console.log('Tables: all FX, metals, energy and sample index/crypto labels, biquote/Kraken vs CSV, stale scope, plain text, 50-row cap, deduplication and clear in TR/EN at 320/390/1440.');
}finally{await browser.close();}
