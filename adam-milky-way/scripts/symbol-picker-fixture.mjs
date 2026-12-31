import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

// Use the real catalog, dialog, styles and keyboard bindings. No price data,
// account or network provider is needed to check search and selection.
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
import {readSnapshotQuote} from '/src/quote-integrity.js';
const doc=document,byId=id=>doc.getElementById(id),phrase=(en,tr)=>language?tr:en,chartPanel=byId('chart-panel');
const language=location.search==='?tr'?1:0;
let chartTabSearch=null,workbench=null,periodPicker=null,typePicker=null,chartTabs=null;
const workspaceRail=doc.createElement('div'),mountChartPeriods=()=>{},mountChartSelectPopover=()=>null;
const state='loading',view='bars',replayEnd=null,snapshot=null;
${take('const markets = [','const layerNames =')}
${take('const majorCurrencies =','const knownWorkspaceSymbol')}
window.picks=[];const currentSymbol=()=>['BTC/USD'],selectInstrument=i=>window.picks.push(i.name);
${take('function marketButton(','function renderMarketCatalog()')}
${take('function openMarketSearchMatch(','function renderSpiderDecision()')}
${take("byId('market-search').addEventListener('input',","byId('market-catalog').addEventListener('toggle'")}
${take("byId('market-search').addEventListener('keydown'","byId('pin-symbol').addEventListener('click'")}
${take("const symbolSearch = byId('market-search');","async function runAdamChartTab(")}
${bench.slice(i,j)}
refreshShortcuts();
window.refreshSearch=renderMarketSearch;
</script></html>`;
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
       ['Nasdaq 100','NASDAQ 100 CFD'],['S&P 500','S&P 500 CFD'],['Microsoft','MSFT']]){
    await launch.press('Enter');
    await search.fill(query);
    assert.equal(await rows.count(),1,query);
    assert.equal(await rows.first().getAttribute('data-market-search-symbol'),name,query);
    assert.equal(await rows.first().getAttribute('title'),query==='Nasdaq 100'?'NASDAQ 100':query);
    assert(await rows.first().evaluate(hit),query);
    await search.press('Enter');expected.push(name);
    assert.deepEqual(await page.evaluate(()=>window.picks),expected);
   }
   await launch.press('Enter');
   for(const query of ['BTC/USDT','XBT/USDT','NQ','MNQ']){
    await search.fill(query);await search.press('Enter');
    assert.equal(await rows.count(),0,query);
    assert.deepEqual(await page.evaluate(()=>window.picks),expected);
   }
   await search.press('Escape');
   assert.deepEqual(errors,[]);
   console.log(lang+' '+width+'px: picker focus, first result, ambiguity, categories, reopening and exact match.');
  }finally{await page.close();}
 }
}
