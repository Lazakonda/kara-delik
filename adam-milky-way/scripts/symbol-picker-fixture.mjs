import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Use the real catalog, dialog, styles and keyboard bindings with local
// synthetic prices only. The fixture never connects to a provider.
export async function pickerFixture(take){
 const bench=await readFile('src/workbench-shell.js','utf8');
 const i=bench.indexOf("const picker=doc.getElementById?.('workspace-symbol-search');");
 const j=bench.indexOf('  function refresh(){',i);
 assert(i>0&&j>i);
 return `<!doctype html><html class="mw-focus mission-shell"><meta charset=utf-8>
<meta name=viewport content="width=device-width,initial-scale=1">
<link rel=stylesheet href=/src/observatory.css><link rel=stylesheet href=/src/classic-quality.css>
<link rel=stylesheet href=/src/mission-shell.css>
<section id=terminal><div class=workbench-shell><div id=chart-panel><header class=terminal-header>
<div class=chart-actions-main><label for=market-search>Symbol</label><input id=market-search type=search>
<div id=market-results class=symbol-row></div><select id=lens><option>5</option></select>
<div id=chart-types><select></select></div></div></header><canvas id=chart tabindex=0></canvas></div></div></section>
<script type=module>
import {marketSearchKey,marketSearchMatches} from '/src/market-search.js';
import {metalSymbols,forexSymbols,energySymbols,symbolCode,copperReference} from '/src/instruments.js';
import {symbolBadge} from '/src/symbol-badges.js';
import {readSnapshotQuote,formatMarketPrice} from '/src/quote-integrity.js';
import {privateWatchSummary} from '/src/watchlist-evidence.js';
const doc=document,byId=id=>doc.getElementById(id),phrase=(en,tr)=>language?tr:en,chartPanel=byId('chart-panel');
const language=location.search==='?tr'?1:0;
let chartTabSearch=null,workbench=null,periodPicker=null,typePicker=null,chartTabs=null;
const workspaceRail=doc.createElement('div'),mountChartPeriods=()=>{},mountChartSelectPopover=()=>null;
let state='loading',view='bars',replayEnd=null,snapshot=null,snapshotPhase='ready',snapshotEpoch=0,marketConnectionEpoch=0;
let source='Kraken',bars=[],loadedInterval='5',feedWarning=false;
${take('function priceText(value,','const axisTime =')}
${take('const markets = [','const layerNames =')}
${take('const majorCurrencies =','const knownWorkspaceSymbol')}
window.picks=[];const currentSymbol=()=>['BTC/USD'],selectInstrument=i=>window.picks.push(i.name);
${take('function snapshotIsCurrent()', 'function renderSnapshot()')}
${take('function marketButton(','function renderMarketCatalog()')}
${take('function openMarketSearchMatch(','function renderSpiderDecision()')}
${take("byId('market-search').addEventListener('input',","byId('market-catalog').addEventListener('toggle'")}
${take("byId('market-search').addEventListener('keydown'","byId('pin-symbol').addEventListener('click'")}
${take("const symbolSearch = byId('market-search');","async function runAdamChartTab(")}
${bench.slice(i,j)}
refreshShortcuts();
window.refreshSearch=renderMarketSearch;
const now=Date.parse('2026-12-31T14:56:00Z');
let clock=now;
Date.now=()=>clock;
window.previewProbe=()=>{
 const input=byId('market-search'),detail=byId('workspace-symbol-preview').querySelector('small');
 const show=query=>{input.value=query;startMarketSearch();return detail.textContent;};
 const listed=instruments.filter(item=>!markets[item.group].symbols[item.symbol][1]);
 const quote=(symbol,delta=-60000,marketState='open')=>({symbol,bid:101,ask:103,mid:102,
   marketState,lastQuoteAt:new Date(now+delta).toISOString()});
 snapshot=Object.fromEntries(listed.map(item=>[item.code,quote(item.code,-86400000,'closed')]));
 const closed=listed.filter(item=>/Kapalı|kapalı|closed/i.test(show(item.code))&&detail.textContent.includes('102'));
 const results={total:listed.length,closed:closed.length};
 snapshot.XAUUSD=quote('XAUUSD');
 results.normal=show('XAUUSD');
 marketConnectionEpoch++;results.preDisconnect=show('XAUUSD');snapshotEpoch=marketConnectionEpoch;
 replayEnd=1;results.replay=show('XAUUSD');replayEnd=null;
 snapshot.XAUUSD=quote('XAUUSD',30000);results.future=show('XAUUSD');
 snapshot.XAUUSD=quote('XAGUSD');results.foreign=show('XAUUSD');
 snapshot.XAUUSD=quote('XAUUSD',-300001);results.old=show('XAUUSD');
 snapshot.XAUUSD=quote('XAUUSD',-60000,'unknown');results.unknown=show('XAUUSD');
 snapshot.XAUUSD=quote('XAUUSD');snapshotPhase='error';results.failed=show('XAUUSD');snapshotPhase='ready';
 state='ready';
 const valid=[now/1000-360,1,3,1,2],forming=[now/1000-60,2,10,1,9];
 bars=[valid,forming];results.candle=show('BTCUSD');
 bars=[forming];results.unclosed=show('BTCUSD');
 bars=[valid];feedWarning=true;results.paused=show('BTCUSD');feedWarning=false;
 loadedInterval='60';results.period=show('BTCUSD');loadedInterval='5';
 source='biquote';results.provider=show('BTCUSD');
 source='CSV';results.csv=show('BTCUSD');
 source='Kraken';bars=[[now/1000-601,1,3,1,2]];results.oldCandle=show('BTCUSD');
 snapshot.XAUUSD=quote('XAUUSD',-299850);
 show('XAUUSD');
 const result=byId('market-results').querySelector('button');
 result.focus();
 results.ageStart=detail.textContent;
 window.advanceClock=()=>{clock+=2000;};
 return results;
};
window.previewReplay=value=>{
 replayEnd=value?1:null;
 document.dispatchEvent(new Event('visibilitychange'));
};
</script></html>`;
}

// Exercise both captured and bubbled shortcuts on the actual dialog. Return
// violations instead of throwing inside the page so each case is identifiable.
function protectedPickerKeys(){
 const doc=document,dialog=doc.getElementById('workspace-symbol-search'),launch=doc.getElementById('workspace-symbol-launch');
 const input=doc.getElementById('market-search'),group=dialog.querySelector('.workspace-symbol-categories button');
 const invalid={},seen={};
 for(const [where,keys] of [['input',['Enter','ArrowDown','Escape']],['result',['End','ArrowDown','Escape']],['group',['ArrowRight','ArrowLeft','Escape']]]){
  for(const key of keys)for(const flags of [{altKey:true},{ctrlKey:true},{metaKey:true},{shiftKey:true},{isComposing:true},{keyCode:229},{cancel:true}]){
    if(!dialog.open)launch.click();
    if(dialog.dataset.category)group.click();
    const query=key==='Enter'?'XAU/USD':'usd';
    input.value=query;input.dispatchEvent(new Event('input',{bubbles:true}));
    const target=where==='group'?group:where==='result'?doc.querySelector('#market-results button'):input;
    target.focus();
    const count=window.picks.length,before=dialog.dataset.category;
    const stroke=new KeyboardEvent('keydown',{key,bubbles:true,cancelable:true,...flags});
    if(flags.cancel)stroke.preventDefault();
    target.dispatchEvent(stroke);
    const id=where+':'+key;
    seen[id]=(seen[id]??0)+1;
    if(!dialog.open||input.value!==query||doc.activeElement!==target||window.picks.length!==count||
      before!==dialog.dataset.category||stroke.defaultPrevented!==!!flags.cancel){
      (invalid[id]??=[]).push(Object.keys(flags)[0]);
    }
  }
 }
 return {invalid,seen};
}

export async function checkPicker(browser,origin){
 const sizes=[[320,650],[390,844],[568,320],[667,375],[760,650],[844,390],[1024,768],[1440,900]];
 const cases=process.env.ADAM_SEARCH_MATRIX?
  sizes.flatMap(([w,h])=>['tr','en'].map(lang=>[w,h,lang])):
  [[320,650,'tr'],[844,390,'en'],[1440,900,'tr']];
 const hit=n=>{
  const b=n.getBoundingClientRect();
  return n.contains(document.elementFromPoint(b.x+b.width/2,b.y+b.height/2));
 };
 for(const [width,height,lang] of cases){
  const page=await browser.newPage({viewport:{width,height},isMobile:width<900,hasTouch:width<900,reducedMotion:'reduce'});
  const errors=[];page.on('pageerror',e=>errors.push(e.message));page.setDefaultTimeout(6000);
  try{
   await page.goto(origin+'/picker?'+lang);
   await page.waitForFunction(()=>typeof window.refreshSearch==='function');
   const launch=page.locator('#workspace-symbol-launch'),search=page.locator('#market-search');
   const list=page.locator('#market-results'),rows=list.locator('button'),groups=page.locator('.workspace-symbol-categories button');
   await launch.focus();await launch.press('Enter');
   assert(await search.evaluate(n=>document.activeElement===n));
   assert(await rows.count()>140);
   const protectedKeys=await page.evaluate(protectedPickerKeys);
   assert.deepEqual(protectedKeys.invalid,{},width+' '+lang+': modified, composing or cancelled shortcut');
   assert.equal(Object.values(protectedKeys.seen).reduce((a,b)=>a+b,0),63);
   assert.deepEqual(await page.evaluate(()=>window.picks),[]);
   await search.fill('');
   await groups.first().focus();
   await page.keyboard.press('ArrowRight');
   assert.equal(await groups.nth(1).getAttribute('aria-pressed'),'true');
   await page.keyboard.press('ArrowLeft');
   assert.equal(await groups.first().getAttribute('aria-pressed'),'true');
   await search.press('ArrowDown');await page.keyboard.press('ArrowUp');
   assert(await search.evaluate(n=>document.activeElement===n),'first result returns focus to the input');
   console.log(width+'px '+lang+': 63 protected keys unchanged, ordinary keyboard navigation passed.');
   await search.press('ArrowDown');await page.keyboard.press('End');
   assert(await rows.last().evaluate(hit),'last symbol reachable');
   const position=await list.evaluate(n=>[n.scrollTop,n.scrollLeft,document.activeElement.dataset.marketSearchSymbol]);
   await page.evaluate(()=>window.refreshSearch());
   assert.deepEqual(await list.evaluate(n=>[n.scrollTop,n.scrollLeft,document.activeElement.dataset.marketSearchSymbol]),position,'passive refresh keeps focus and scroll');
   await search.fill('usd');await search.press('Enter');
   assert.deepEqual(await page.evaluate(()=>window.picks),[]);
   assert(await list.getByRole('status').evaluate(hit),'ambiguous query hint must be visible');
   assert(await rows.first().evaluate(hit),'first match must be visible');
   assert(await list.evaluate(n=>n.scrollWidth<=n.clientWidth+1&&n.scrollTop===0&&n.scrollLeft===0),'one vertical column');
   await list.evaluate(n=>{n.scrollTop=n.scrollHeight;});
   await groups.nth(2).click();
   assert(await list.evaluate(n=>n.scrollTop===0));
   assert(await rows.first().evaluate(hit));
   await search.fill('');await groups.last().click();
   await page.keyboard.press('Escape');await page.locator('dialog').waitFor({state:'hidden'});
   await launch.press('Enter');
   assert(await groups.first().evaluate(hit),'All visible on reopen');
   assert.equal(await groups.first().getAttribute('aria-pressed'),'true');
   // The dialog dispatches close later. A quick reopen may already own a new query.
   await search.fill('eur');
   const reopened=await page.evaluate(()=>new Promise(resolve=>{
    const dlg=document.querySelector('#workspace-symbol-search'),input=document.querySelector('#market-search');
    let initial;
    dlg.addEventListener('close',()=>resolve([initial,input.value,dlg.open,document.activeElement===input]),{once:true});
    dlg.close();
    document.querySelector('#workspace-symbol-launch').click();
    initial=input.value;
    input.value='XAU/USD';input.dispatchEvent(new Event('input',{bubbles:true}));
   }));
   assert.deepEqual(reopened,['','XAU/USD',true,true],'old close must not clear the new search');
   assert.equal(await rows.count(),1);
   await search.press('Enter');
   assert.deepEqual(await page.evaluate(()=>window.picks),['XAU/USD']);
   assert(await page.locator('#chart').evaluate(n=>n===document.activeElement));
   const expected=['XAU/USD'];
   for(const [query,name] of [['Bitcoin','BTC/USD'],['Ethereum','ETH/USD'],['Solana','SOL/USD'],
       ['Nasdaq 100','NASDAQ 100 CFD'],['US100','NASDAQ 100 CFD'],['NAS100','NASDAQ 100 CFD'],
       ['US Tech 100','NASDAQ 100 CFD'],['NAS 100','NASDAQ 100 CFD'],['US 100','NASDAQ 100 CFD'],['S&P 500','S&P 500 CFD'],['Microsoft','MSFT']]){
    await launch.press('Enter');
    await search.fill(query);
    assert.equal(await rows.count(),1,query);
    assert.equal(await rows.first().getAttribute('data-market-search-symbol'),name,query);
    assert.equal(await rows.first().getAttribute('title'),name==='NASDAQ 100 CFD'?'NASDAQ 100':query);
    if(width>=844&&name==='NASDAQ 100 CFD'){
     const preview=page.locator('#workspace-symbol-preview');
     assert.equal(await preview.getAttribute('data-symbol'),name);
     assert.match(await preview.locator('p').textContent(),/^USTEC · (Indices|Endeksler) · Biquote$/);
    }
    assert(await rows.first().evaluate(hit),query);
    await search.press('Enter');expected.push(name);
    assert.deepEqual(await page.evaluate(()=>window.picks),expected);
   }
   await launch.press('Enter');
   for(const query of ['BTC/USDT','XBT/USDT','NQ','MNQ','NQH2027','NDX','US100/USD','NAS100/EUR']){
    await search.fill(query);await search.press('Enter');
    assert.equal(await rows.count(),0,query);
    assert.deepEqual(await page.evaluate(()=>window.picks),expected);
   }
   await search.press('Escape');
   assert.deepEqual(errors,[]);
   if(width>=844){
    if(!await search.isVisible())await launch.press('Enter');
    assert(await search.isVisible());
    const probe=await page.evaluate(()=>window.previewProbe());
    assert.equal(probe.total,164);
    assert.equal(probe.closed,probe.total,'closed market must be identified in every quoted preview');
    assert.match(probe.normal,/102.*UTC/);
    assert.match(probe.replay,/tekrar|replay/i);assert(!probe.replay.includes('102'));
    for(const key of ['future','foreign','unclosed','period','provider','csv'])
     assert(!/\d/.test(probe[key]),key+' exposed an unrelated price: '+probe[key]);
    for(const key of ['old','failed','oldCandle','preDisconnect'])assert.match(probe[key],/eski|older/i);
    assert.match(probe.unknown,/belirsiz|unknown/i);
    assert.match(probe.candle,/: 2 .*14:55:00 UTC/);
    assert.match(probe.paused,/duraklat|kesildi|paused/i);assert(!probe.paused.includes('UTC'));
    const detail=page.locator('#workspace-symbol-preview small');
    assert(await detail.isVisible());
    assert.match(probe.ageStart,/102.*UTC/);assert(!/eski|older/i.test(probe.ageStart));
    const marker=()=>list.evaluate(n=>[n.scrollTop,n.scrollLeft,document.activeElement.dataset.marketSearchSymbol]);
    const prior=await marker();
    assert.equal(prior[2],'XAU/USD');
    await page.evaluate(()=>window.advanceClock());
    await page.waitForFunction(()=>/eski|older/i.test(document.querySelector('#workspace-symbol-preview small').textContent));
    assert.deepEqual(await marker(),prior,'age change moved focus');
    await page.evaluate(()=>window.previewReplay(true));
    assert.match(await detail.textContent(),/tekrar|replay/i);
    assert.deepEqual(await marker(),prior,'replay update moved focus');
    await page.evaluate(()=>window.previewReplay(false));
    assert.match(await detail.textContent(),/eski|older/i);
    await page.locator('#workspace-symbol-search header button').click();
    await page.locator('#workspace-symbol-search').waitFor({state:'hidden'});
    assert.deepEqual(await page.evaluate(()=>window.picks),expected);
    assert.deepEqual(errors,[]);
    console.log(lang+' '+width+'px: 164 closed market previews, time/source/replay guards and passive price expiry.');
   }
   console.log(lang+' '+width+'px: picker focus, first result, ambiguity, categories, reopening and exact match.');
  }finally{await page.close();}
 }
}
