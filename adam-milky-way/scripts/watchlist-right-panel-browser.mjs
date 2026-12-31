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
<select id=lens><option value=5>5 dk</option><option value=60>1 sa</option></select>
<script type=module>
import {mountWorkbench} from '/src/workbench-shell.js';
import {renderWatchListCards} from '/src/watch-list-cards.js';
import {privateWatchSummary,watchSparkline} from '/src/watchlist-evidence.js';
import {readSnapshotQuote} from '/src/quote-integrity.js';
import {symbolBadge} from '/src/symbol-badges.js';
const now=${now};
Date.now=()=>now*1000;
const language=location.search==='?tr'?1:0;
const byId=id=>document.getElementById(id),phrase=(en,tr)=>language?tr:en,priceText=String,symbolList=byId('watchlist');
const symbols=[['XAU/USD',''],['EUR/USD',''],['BTC/USD','XBTUSD'],['NASDAQ 100 CFD','']];
const items=[['XAUUSD',phrase('Gold','Altın'),'Emtia'],['EURUSD','Avro','Forex'],['BTCUSD','Bitcoin','Kripto'],['USTEC','Nasdaq','Index']];
const markets=[{symbols}];
const instrumentsByName=new Map(items.map(([code,alias,category],i)=>[symbols[i][0],{group:0,symbol:i,code,name:symbols[i][0],aliases:[alias,alias],category:[category,category]}]));
let active=0,replayEnd=null,view='bars',state='ready',source='biquote',loadedInterval='5',feedWarning=false,
 watchlist=symbols.map(item=>item[0]), favoriteWatchKey='',favoriteQuoteExpiry=null;
const rows=[-1500,-1200,-600,-300,0].map((delta,i)=>[now-30+delta,25+i,30+i,24+i,25+i]);
let bars=rows;
const quote=(symbol,mid,delay=0,state='open')=>({symbol,mid,bid:mid-1,ask:mid+1,dayDiffPercent:0,lastQuoteAt:new Date((now-delay)*1000).toISOString(),marketState:state});
let snapshot={XAUUSD:quote('XAUUSD',42),EURUSD:quote('BTCUSD',80),BTCUSD:quote('BTCUSD',99)};
const currentSymbol=()=>symbols[active],copperReference='COPPERUSDT';
function selectInstrument(instrument){active=instrument.symbol;source=active===2?'Kraken':'biquote';bars=[[now-600,20,22,19,21]];renderFavoriteWatch();}
${take(code,'function marketButton(instrument','function renderMarketCatalog()')}
${take(code,'function renderFavoriteWatch(){','function renderSymbols() {')}
const bench=mountWorkbench({chart:byId('chart-panel'),drawer:byId('drawer'),reader:byId('reader'),
 symbolList,symbolPin:byId('pin'),refreshWatch:renderFavoriteWatch,phrase});
window.fixture={
 open:()=>bench.showInstrument('watchlist'),
 refresh:renderFavoriteWatch,
 changeContext:(kind)=>{
  if(kind==='replay')replayEnd=2;
  if(kind==='resume')replayEnd=null;
  if(kind==='wrongPeriod')byId('lens').value='60';
  if(kind==='samePeriod')byId('lens').value='5';
  if(kind==='closed')snapshot={XAUUSD:quote('XAUUSD',42,10,'closed')};
  if(kind==='old')snapshot={XAUUSD:quote('XAUUSD',42,600,'open')};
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
  const page=await browser.newPage({viewport:{width,height:720},isMobile:width<500,hasTouch:width<500});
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
  const filter=page.locator('.workbench-watch-filter'),summary=host.locator('.mw-watch-overview');
  const status=page.locator('#workbench-instrument-panel [role=status]');
  const expectResults=async(query,symbols,showGold)=>{
   await filter.fill(query);
   assert.deepEqual(await host.locator('[data-watch-symbol]:visible').evaluateAll(rows=>rows.map(row=>row.dataset.watchSymbol)),symbols,query);
   assert.equal(await summary.isVisible(),showGold,query+' selected summary');
   assert.equal(await status.innerText(),symbols.length?symbols.length+' / 4 '+(tr?'sembol':'symbols'):(tr?'Eşleşen sembol yok':'No matching symbol'));
  };
  for(const query of ['42','420','USDXAU','unmatched'])await expectResults(query,[],false);
  for(const query of ['100','USTEC','nasdaq 100'])await expectResults(query,['NASDAQ 100 CFD'],false);
  await expectResults('EUR/USD',['EUR/USD'],false);
  await expectResults('BTCUSD',['BTC/USD'],false);
  for(const stage of ['wrongPeriod','samePeriod']){
   await change(stage);
   assert(await btc.isVisible());assert(await gold.isHidden());assert(await summary.isHidden());
   assert.equal(await filter.evaluate(el=>document.activeElement===el),true);
  }
  await expectResults(tr?'altin':'GOLD',['XAU/USD'],true);
  assert.equal(await host.locator('[data-watch-group]:visible').count(),1);
  await expectResults('',['XAU/USD','EUR/USD','BTC/USD','NASDAQ 100 CFD'],true);
  assert.equal(await host.locator('[data-watch-group]:visible').count(),4);
  await filter.fill('Bitcoin');await filter.press('Escape');
  assert.equal(await host.evaluate(el=>el.parentElement.id),'watch-side');
  assert(await summary.isVisible());assert(await gold.isVisible());
  await page.evaluate(()=>window.fixture.open());assert.equal(await filter.inputValue(),'');
  assert(await gold.isVisible());assert(await summary.isVisible());
  await gold.focus();assert.equal(await gold.evaluate(e=>e===document.activeElement),true);
  const node=await gold.elementHandle();await page.evaluate(()=>window.fixture.refresh());
  assert.equal(await gold.evaluate((element,previous)=>element===previous,node),true,'no rebuild on unchanged evidence');
  await change('wrongPeriod');assert.equal(await gold.locator('.mw-watch-spark path').count(),0);
  await change('samePeriod');
  await change('closed');assert.equal(await gold.locator('[data-change=missing]').innerText(),'—');assert.match(await gold.innerText(),tr?/Kapalı/:/Closed/);
  await change('old');assert.equal(await gold.locator('.mw-watch-numbers strong').innerText(),'28','newer actually closed bar beats old quote');
  await change('replay');assert.equal(await gold.locator('.mw-watch-numbers strong').innerText(),'—');assert.equal(await gold.locator('.mw-watch-spark path').count(),0);
  await change('resume');await btc[width<500?'tap':'click']();
  assert.equal(await btc.getAttribute('aria-pressed'),'true');
  assert.match(await host.getByRole('region',{name:tr?'Seçili sembol özeti':'Selected symbol summary'}).innerText(),/BTC\/USD[\s\S]*Kraken/);
  const box=await btc.boundingBox();assert(box.x>=0&&box.x+box.width<=width);assert.deepEqual(errors,[]);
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
