import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const code=await readFile('src/observatory.js','utf8');
const take=(source,a,b)=>{const i=source.indexOf(a),j=source.indexOf(b,i+1);assert(i>=0&&j>i);return source.slice(i,j);};
const now=1800000100;
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/mission-shell.css>
<div class=chart-reading-layout><div id=chart-panel><button id=reader>ADAM</button></div></div>
<dialog id=drawer></dialog><aside id=watch-side><button id=pin>+</button><div id=watchlist></div></aside>
<div id=market-catalog hidden><output id=snapshot-status></output><div id=snapshot-list></div></div>
<select id=lens><option value=5>5 dk</option><option value=60>1 sa</option></select>
<script type=module>
import {mountWorkbench} from '/src/workbench-shell.js';
import {renderWatchListCards} from '/src/watch-list-cards.js';
import {watchChangeBadge} from '/src/watch-evidence-ui.js';
import {privateWatchSummary,watchSparkline} from '/src/watchlist-evidence.js';
import {readSnapshotQuote} from '/src/quote-integrity.js';
import {symbolBadge} from '/src/symbol-badges.js';
const now=${now};
Date.now=()=>now*1000;
const language=location.search==='?tr'?1:0;
const byId=id=>document.getElementById(id),phrase=(en,tr)=>language?tr:en,priceText=String,symbolList=byId('watchlist');
const symbols=[['XAU/USD',''],['EUR/USD',''],['BTC/USD','XBTUSD'],['NASDAQ 100 CFD',''],['S&P 500 CFD','']];
const items=[['XAUUSD',phrase('Gold','Altın'),'Emtia'],['EURUSD','Avro','Forex'],['BTCUSD','Bitcoin','Kripto'],['USTEC','Nasdaq','Index'],['US500','S&P 500','Index']];
// Exercise real catalog spellings without adding aliases to visible labels.
const names=(()=>{
 const forexSymbols=[],metalSymbols=[],energySymbols=[];
 ${take(code,'const markets = [','const layerNames =')}
 return new Map(markets.flatMap(m=>m.symbols.map(row=>[row[0],row[4]])));
})();
names.set('XAU/USD',['Gold','Altın']);
const markets=[{symbols}];
const instrumentsByName=new Map(items.map(([code,alias,category],i)=>[symbols[i][0],{group:0,symbol:i,code,name:symbols[i][0],aliases:names.get(symbols[i][0])??[alias,alias],category:[category,category]}]));
let active=0,replayEnd=null,view='bars',state='ready',source='biquote',loadedInterval='5',feedWarning=false,
 watchlist=symbols.map(item=>item[0]), favoriteWatchKey='',favoriteQuoteExpiry=null;
const rows=[-1500,-1200,-600,-300,0].map((delta,i)=>[now-30+delta,25+i,30+i,24+i,25+i]);
let bars=rows;
const quote=(symbol,mid,delay=0,state='open')=>({symbol,mid,bid:mid-1,ask:mid+1,dayDiffPercent:0,lastQuoteAt:new Date((now-delay)*1000).toISOString(),marketState:state});
let snapshot={XAUUSD:quote('XAUUSD',42),EURUSD:quote('BTCUSD',80),BTCUSD:quote('BTCUSD',99)};
let marketConnectionEpoch=0,snapshotEpoch=0,snapshotPhase='ready',feedIssue=null,online=true;
let refreshConnectionRequest=null,comparisonController=null,customPair=null,refreshDue=0;
let snapshotController=null,snapshotKind='metals',marketFilter='metals',snapshotRequest=0,pendingQuote,reads=0;
Object.defineProperty(navigator,'onLine',{get:()=>online});
const syncPriceAlarm=()=>{},updateNavigation=()=>{},renderPairView=()=>{},refreshFrozenTradePanel=()=>{};
const renderScenarioComparison=()=>{},draw=()=>{},canRetryMarket=()=>false,followCandles=()=>{},syncRecentChartPlan=()=>{};
const snapshotMarkets=()=>['XAU/USD'],withinRequestBudget=(_,__,fn)=>fn();
const quoteBasis=()=>'';
${take(code,'const timeLabel = (seconds)','const axisTime =')}
byId('market-catalog').open=true;
const requestBiquoteJson=()=>new Promise(resolve=>{reads++;pendingQuote=value=>resolve({XAUUSD:quote('XAUUSD',value)});});
${take(code,'function updateConnectionDisplay()', 'const startupHash=')}
${take(code,'function repaintClosedFeedState(', 'function probeLiveClosedBoundary()')}
${take(code,'let snapshotAgeTimer=null;', 'function renderFavoriteWatch()')}
const currentSymbol=()=>symbols[active],copperReference='COPPERUSDT';
function selectInstrument(instrument){active=instrument.symbol;source=active===2?'Kraken':'biquote';bars=[[now-600,20,22,19,21]];renderFavoriteWatch();}
${take(code,'function marketButton(instrument','function renderMarketCatalog()')}
${take(code,'function renderFavoriteWatch(){','function renderSymbols() {')}
const bench=mountWorkbench({chart:byId('chart-panel'),drawer:byId('drawer'),reader:byId('reader'),
 symbolList,symbolPin:byId('pin'),refreshWatch:renderFavoriteWatch,phrase});
window.fixture={
 daily(value,mode='open'){
  snapshot.XAUUSD={...quote('XAUUSD',42,mode==='old'?301:0,mode==='old'?'open':mode),dayDiffPercent:value};
  renderSnapshot();renderFavoriteWatch();
 },
 open:()=>bench.showInstrument('watchlist'),
 refresh:renderFavoriteWatch,
 network(value){
  online=value;window.dispatchEvent(new Event(value?'online':'offline'));
 },
 recover(){
  const before=feedWarning,prior=feedIssue;
  feedWarning=false;feedIssue=null;
  repaintClosedFeedState(before,prior);
 },
 beginQuote(){window.read=loadSnapshot();},
 async resolveQuote(value){pendingQuote(value);await window.read;},
 reads:()=>reads,
 changeContext:(kind)=>{
  if(kind==='replay')replayEnd=2;
  if(kind==='resume')replayEnd=null;
  if(kind==='wrongPeriod')byId('lens').value='60';
  if(kind==='samePeriod')byId('lens').value='5';
  if(kind==='closed'){snapshotPhase='ready';snapshotEpoch=marketConnectionEpoch;}
  if(kind==='closed')snapshot={XAUUSD:quote('XAUUSD',42,10,'closed')};
  if(kind==='old')snapshot={XAUUSD:quote('XAUUSD',42,600,'open')};
  if(kind==='future'||kind==='unknown'){
   snapshotEpoch=marketConnectionEpoch;snapshotPhase='ready';
   snapshot={XAUUSD:quote('XAUUSD',47,kind==='future'?-30:0,kind==='future'?'open':'unknown')};
   renderSnapshot();
  }
  if(kind==='empty')watchlist=[];
  renderFavoriteWatch();
 }
};
window.fixture.open();
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;if(path==='/')return res.setHeader('Content-Type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('Content-Type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440])for(const lang of ['tr','en']){
  const tr=lang==='tr';
  const timezoneId=tr?'Europe/Istanbul':'America/New_York';
  const page=await browser.newPage({timezoneId,viewport:{width,height:720},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(5000);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?'+lang);await page.waitForFunction(()=>window.fixture);
  const host=page.locator('#watchlist'),gold=host.locator('[data-watch-symbol="XAU/USD"]'),eur=host.locator('[data-watch-symbol="EUR/USD"]'),btc=host.locator('[data-watch-symbol="BTC/USD"]');
  const change=kind=>page.evaluate(kind=>window.fixture.changeContext(kind),kind);
  assert.equal(await host.locator('section[data-watch-group]').count(),4);
  assert.equal(await gold.locator('.mw-watch-numbers strong').innerText(),'42');
  assert.equal(await gold.locator('[data-change=flat]').innerText(),tr?'%0':'0%');
  assert.equal(await btc.locator('[data-change=missing]').innerText(),'—');
  assert.equal(await btc.locator('.mw-watch-numbers strong').innerText(),'—','not a Biquote quote on a Kraken symbol');
  assert.equal(await eur.locator('.mw-watch-numbers strong').innerText(),'—','not a differently identified quote');
  assert.equal(await gold.locator('.mw-watch-spark path').count(),2);
  assert.equal(await btc.locator('.mw-watch-spark path').count(),0);
  // The catalog and favorites must agree for the same verified quote.
  const quoteMeta=page.locator('#snapshot-list small');
  const expectTime=async (row,seconds,provider,compareCatalog=false)=>{
   const stamp=new Date(seconds*1000).toLocaleString(tr?'tr-TR':'en-GB',{timeZone:'UTC'})+' UTC';
   const source=provider+' · '+stamp;
   if(compareCatalog)assert.equal((await quoteMeta.textContent()).split(' · ').at(-1),stamp);
   assert.equal(await row.locator('.mw-watch-numbers strong').getAttribute('title'),source,timezoneId);
   const caption=host.locator('.mw-watch-overview small');
   assert((await caption.textContent()).includes(source),source);
   assert(await caption.evaluate(el=>el.clientWidth>0&&el.scrollWidth<=el.clientWidth+1&&
    el.getBoundingClientRect().right<=window.innerWidth+1),'timestamp fits the watchlist');
  };
  await page.evaluate(()=>window.fixture.daily(0));
  await expectTime(gold,now,'biquote',true);
  const bound=tr?'%0,01':'0.01%';
  await gold.focus();
  for(const n of [.001,-.001,.0049,-.0049,.007,-.007,.01,-.01,1.23,-1.23,null,0]){
   await page.evaluate(value=>window.fixture.daily(value),n);
   const badge=await gold.locator('[data-change]').textContent();
   const meta=await quoteMeta.textContent();
   if(n===null){assert.equal(badge,'—');assert.doesNotMatch(meta,/%/);}
   else{
    if(n!==0&&Math.abs(n)<.01)assert.equal(badge,(n>0?'+':'−')+'<'+bound);
    if(n===0)assert.equal(badge,tr?'%0':'0%');
    assert.equal(meta.split(' · ')[0],badge,width+' '+lang+' '+n);
   }
   assert(await gold.evaluate(el=>document.activeElement===el));
  }
  for(const mode of ['closed','old','unknown']){
   await page.evaluate(mode=>window.fixture.daily(.001,mode),mode);
   // An older quote is replaced by the most recent verified close, with its own timestamp.
   await expectTime(gold,mode==='old'?now-30:now,'biquote',mode!=='old');
   assert.doesNotMatch(await quoteMeta.textContent(),/%/);
   assert.equal(await gold.locator('[data-change=missing]').count(),1);
  }
  await page.evaluate(()=>window.fixture.daily(0));
  console.log(width+'px '+lang+': catalog and favorites agree for tiny changes, thresholds, zero and unavailable quotes.');
  const filter=page.locator('.workbench-watch-filter'),summary=host.locator('.mw-watch-overview');
  const status=page.locator('#workbench-instrument-panel [role=status]');
  const expectResults=async(query,symbols,showGold)=>{
   await filter.fill(query);
   assert.deepEqual(await host.locator('[data-watch-symbol]:visible').evaluateAll(rows=>rows.map(row=>row.dataset.watchSymbol)),symbols,query);
   assert.equal(await summary.isVisible(),showGold,query+' selected summary');
   assert.equal(await status.innerText(),symbols.length?symbols.length+' / 5 '+(tr?'sembol':'symbols'):(tr?'Eşleşen sembol yok':'No matching symbol'));
  };
  for(const query of ['42','420','USDXAU','unmatched'])await expectResults(query,[],false);
  const nasdaq=host.locator('[data-watch-symbol="NASDAQ 100 CFD"]');
  const title=await nasdaq.getAttribute('title'),label=await nasdaq.getAttribute('aria-label');
  assert.equal(title,'NASDAQ 100');
  assert.doesNotMatch(label,/NAS100|US100|US Tech/i);
  for(const query of ['100','USTEC','nasdaq 100','NAS100','NAS 100','US100','US 100','US Tech 100','USTECH100','US Tech100','USTech 100'])
   await expectResults(query,['NASDAQ 100 CFD'],false);
  for(const query of ['SP500','S&P 500','US500'])await expectResults(query,['S&P 500 CFD'],false);
  for(const query of ['XBT','XBTUSD','Bitcoin'])await expectResults(query,['BTC/USD'],false);
  for(const query of ['XBTXBTUSD','100US100','BTCUSDBitcoin','NAS100EUR','NAS100 CME','US100 Kraken','NQH2027'])
   await expectResults(query,[],false);
  await expectResults('us 100',['NASDAQ 100 CFD'],false);
  for(const stage of ['wrongPeriod','samePeriod']){
   await change(stage);
   assert.equal(await filter.inputValue(),'us 100');
   assert.equal(await filter.evaluate(el=>document.activeElement===el),true);
   assert.deepEqual(await host.locator('[data-watch-symbol]:visible').evaluateAll(rows=>rows.map(row=>row.dataset.watchSymbol)),['NASDAQ 100 CFD']);
   assert.equal(await nasdaq.getAttribute('title'),title);
   assert.equal(await nasdaq.getAttribute('aria-label'),label);
   assert.equal(await nasdaq.getAttribute('aria-pressed'),'false');
   assert(await summary.isHidden());
  }
  await expectResults('Gold',['XAU/USD'],true);
  await expectResults('altin',['XAU/USD'],true);
  assert.equal(await gold.getAttribute('title'),tr?'Altın':'Gold');
  await expectResults('EUR/USD',['EUR/USD'],false);
  await expectResults('BTCUSD',['BTC/USD'],false);
  for(const stage of ['wrongPeriod','samePeriod']){
   await change(stage);
   assert(await btc.isVisible());assert(await gold.isHidden());assert(await summary.isHidden());
   assert.equal(await filter.evaluate(el=>document.activeElement===el),true);
  }
  await expectResults(tr?'altin':'GOLD',['XAU/USD'],true);
  assert.equal(await host.locator('[data-watch-group]:visible').count(),1);
  await expectResults('',['XAU/USD','EUR/USD','BTC/USD','NASDAQ 100 CFD','S&P 500 CFD'],true);
  assert.equal(await host.locator('[data-watch-group]:visible').count(),4);
  // A child can handle Escape itself. Protected keys must not dismiss the
  // panel, clear the native search field, or change the filtered results.
  await expectResults('Bitcoin',['BTC/USD'],false);
  const panel=page.locator('#workbench-instrument-panel');
  const retained=async key=>{
   assert(await panel.isVisible(),key);
   assert(await filter.evaluate(el=>document.activeElement===el),key);
   assert.equal(await filter.inputValue(),'Bitcoin',key);
   assert.deepEqual(await host.locator('[data-watch-symbol]:visible').evaluateAll(rows=>rows.map(row=>row.dataset.watchSymbol)),['BTC/USD'],key);
  };
  await filter.evaluate(input=>input.addEventListener('keydown',e=>e.preventDefault(),{once:true}));
  await filter.press('Escape');await retained('already handled');
  for(const key of ['Shift+Escape','Control+Escape','Alt+Escape','Meta+Escape']){
   await filter.press(key);await retained(key);
  }
  for(const init of [{isComposing:true},{keyCode:229}]){
   await filter.dispatchEvent('keydown',{key:'Escape',code:'Escape',bubbles:true,cancelable:true,...init});
   await retained(JSON.stringify(init));
  }
  // With focus outside the search input a native modal can dismiss itself.
  const heading=panel.locator('#workbench-instrument-title');
  await heading.focus();
  for(const key of ['Shift+Escape','Control+Escape','Alt+Escape','Meta+Escape']){
   await page.keyboard.press(key);
   assert(await panel.isVisible(),key);
   assert(await heading.evaluate(el=>document.activeElement===el),key);
   assert.equal(await filter.inputValue(),'Bitcoin',key);
  }
  await filter.fill('Bitcoin');await filter.press('Escape');
  assert.equal(await host.evaluate(el=>el.parentElement.id),'watch-side');
  assert(await summary.isVisible());assert(await gold.isVisible());
  await page.evaluate(()=>window.fixture.open());assert.equal(await filter.inputValue(),'');
  assert(await gold.isVisible());assert(await summary.isVisible());
  // A native close request (no keydown) must still perform full cleanup.
  await filter.fill('Bitcoin');
  await panel.evaluate(el=>el.requestClose());
  assert(await panel.isHidden());
  assert.equal(await host.evaluate(el=>el.parentElement.id),'watch-side');
  await page.evaluate(()=>window.fixture.open());
  assert.equal(await filter.inputValue(),'');
  assert(await gold.isVisible());assert(await summary.isVisible());
  await gold.focus();assert.equal(await gold.evaluate(e=>e===document.activeElement),true);
  const node=await gold.elementHandle();await page.evaluate(()=>window.fixture.refresh());
  assert.equal(await gold.evaluate((element,previous)=>element===previous,node),true,'no rebuild on unchanged evidence');
  await change('wrongPeriod');assert.equal(await gold.locator('.mw-watch-spark path').count(),0);
  await change('samePeriod');
  await change('closed');assert.equal(await gold.locator('[data-change=missing]').innerText(),'—');assert.match(await gold.innerText(),tr?/Kapalı/:/Closed/);
  await expectTime(gold,now-10,'biquote');
  await change('old');assert.equal(await gold.locator('.mw-watch-numbers strong').innerText(),'28','newer actually closed bar beats old quote');
  await change('replay');assert.equal(await gold.locator('.mw-watch-numbers strong').innerText(),'—');assert.equal(await gold.locator('.mw-watch-spark path').count(),0);
  await change('resume');await btc[width<500?'tap':'click']();
  assert.equal(await btc.getAttribute('aria-pressed'),'true');
  await expectTime(btc,now-300,'Kraken');
  console.log(width+'px '+lang+' '+timezoneId+': UTC quote and candle times match the displayed source.');
  assert.match(await host.getByRole('region',{name:tr?'Seçili sembol özeti':'Selected symbol summary'}).innerText(),/BTC\/USD[\s\S]*Kraken/);
  const box=await btc.boundingBox();assert(box.x>=0&&box.x+box.width<=width);assert.deepEqual(errors,[]);
  const net=value=>page.evaluate(value=>window.fixture.network(value),value);
  const recover=()=>page.evaluate(()=>window.fixture.recover());
  const number=row=>row.locator('.mw-watch-numbers strong').innerText();
  await filter.fill('Bitcoin');await btc.focus();
  assert.equal(await number(btc),'21');
  await net(false);
  assert.equal(await number(btc),'—','disconnected candle price must not remain in the open watchlist');
  assert.equal(await summary.count(),0);
  assert(await btc.evaluate(e=>document.activeElement===e));
  assert.equal(await filter.inputValue(),'Bitcoin');assert(await gold.isHidden());
  await net(true);
  assert.equal(await number(btc),'—','online event is not candle verification');
  await recover();
  assert.equal(await number(btc),'21','unchanged candle recovery must refresh the open list');
  assert(await summary.isVisible());assert(await btc.evaluate(e=>document.activeElement===e));
  assert.equal(await filter.inputValue(),'Bitcoin');assert(await gold.isHidden());
  const same=await btc.elementHandle();await recover();
  assert(await btc.evaluate((node,old)=>node===old,same),'unchanged refresh must not rebuild the list');
  assert.equal(await page.evaluate(()=>window.fixture.reads()),0,'network events must not fetch watchlist quotes');
  await filter.fill('');
  await page.evaluate(()=>window.fixture.beginQuote());
  await page.evaluate(()=>window.fixture.resolveQuote(43));
  const catalog=page.locator('#snapshot-list small');
  assert.equal(await number(gold),'43');assert.equal(await gold.locator('[data-change=flat]').count(),1);
  assert.match(await catalog.textContent(),/%/);
  await net(false);
  assert.match(await catalog.textContent(),tr?/Eski kotasyon/:/Older quote/);
  assert.doesNotMatch(await catalog.textContent(),/%/);
  assert.match(await gold.innerText(),tr?/Eski/:/Older/);
  assert.equal(await gold.locator('[data-change=missing]').count(),1);
  await net(true);await recover();
  assert.match(await gold.innerText(),tr?/Eski/:/Older/,'a Kraken candle cannot refresh a cached gold quote');
  await page.evaluate(()=>window.fixture.beginQuote());await net(false);await net(true);
  await page.evaluate(()=>window.fixture.resolveQuote(77));
  assert.notEqual(await number(gold),'77','a delayed response cannot certify the new connection');
  assert.match(await catalog.textContent(),tr?/Eski kotasyon/:/Older quote/);
  assert.doesNotMatch(await catalog.textContent(),/%/);
  assert.match(await gold.innerText(),tr?/Eski/:/Older/);
  await page.evaluate(()=>window.fixture.beginQuote());
  await page.evaluate(()=>window.fixture.resolveQuote(44));
  assert.match(await catalog.textContent(),/%/);
  assert.equal(await number(gold),'44');assert.equal(await gold.locator('[data-change=flat]').count(),1);
  await change('future');
  assert.equal(await number(gold),'—');assert.equal(await catalog.count(),0);
  await change('unknown');
  assert.match(await catalog.textContent(),tr?/Seans belirsiz/:/Session unknown/);
  assert.doesNotMatch(await catalog.textContent(),/%/);
  assert.equal(await gold.locator('[data-change=missing]').count(),1);
  await change('closed');await net(false);assert.match(await gold.innerText(),tr?/Kapalı/:/Closed/);
  await net(true);await recover();await change('replay');await net(false);await net(true);await recover();
  assert.equal(await number(btc),'—');assert.equal(await number(gold),'—');
  assert.equal(await page.evaluate(()=>window.fixture.reads()),3,'only requested quote reads');
  assert.deepEqual(errors,[]);
  console.log(width+'px '+lang+': catalog aliases, lost connection, same-candle recovery, quote isolation, filter, focus and replay passed.');
  await change('empty');assert.equal(await host.locator('button').count(),0);
  await host.evaluate(list=>{
   const group=document.createElement('section');group.dataset.watchGroup='';
   const badge=document.createElement('h4');badge.className='mw-watch-category';
   const total=document.createElement('small');total.textContent='2';badge.append(total);group.append(badge);
   for(const name of ['EUR','CAD','USD']){
    const button=document.createElement('button');button.textContent=name;button.hidden=name==='USD';
    if(name==='EUR')button.dataset.watchSearch='Euro';
    group.append(button);
   }
   const hidden=group.cloneNode(true);hidden.hidden=true;list.append(group,hidden);
  });
  await filter.fill('Euro');
  assert.deepEqual(await host.locator('button:visible').allInnerTexts(),['EUR']);
  assert.equal(await host.locator('small:visible').count(),0);
  await filter.fill('');
  assert.deepEqual(await host.locator('button:visible').allInnerTexts(),['EUR','CAD']);
  await filter.fill('CAD');await filter.press('Escape');
  assert.deepEqual(await host.locator('button:visible').allInnerTexts(),['EUR','CAD']);
  assert.equal(await host.locator('small:visible').count(),1);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Watchlist panel TR/EN identity-only search, refresh, summary and close: 320/390/1440, source/period/replay guards, zero/missing, stale/closed, gap, focus and button routing.');
}finally{await browser.close();server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
