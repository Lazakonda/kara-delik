import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const js=await readFile('src/observatory.js','utf8');
const chunk=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)));
const upgraded=js.includes('resolveChartQuestion(input,instruments)');
const legacy=upgraded?'':chunk('const marketSearchKey =','function renderChartAnswer(');
const impl=upgraded?"import {marketSearchKey,marketSearchMatches,resolveChartQuestion} from '/src/market-search.js';":legacy;
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href="/src/observatory.css">
<label>Sembol ara <input id=market-search type=search></label><div id=market-results class=symbol-row></div>
<div id=watchlist></div><button id=pin-symbol></button>
<form id=question-form><label>ADAM’a sor <input id=question-input></label><button>Sor</button></form>
<canvas id=chart tabindex=0></canvas><p id=question-answer></p><select id=lens><option value=60>1 saat</option><option value=240>4 saat</option><option value=5>5 dakika</option></select>
<script type=module>
import {metalSymbols,forexSymbols,energySymbols,symbolCode} from '/src/instruments.js';
${impl}
const instruments=[...forexSymbols,...metalSymbols,...energySymbols].map(x=>({name:x[0],code:symbolCode(x),aliases:x[4]??[],category:['Piyasa']}));
const instrumentsByName=new Map(instruments.map(x=>[x.name,x]));
const phrase=(_,tr)=>tr,byId=id=>document.getElementById(id),watchlist=[];
const copperReference='COPPERUSDT';let language=1, chartQuestion=null, view='bars',source='fixture',state='loading',loadedInterval='60';
window.selected='XAG/USD';const currentSymbol=()=>[window.selected],renderMarketCatalog=()=>{};
function loadMarket(){loadedInterval=byId('lens').value;renderChartAnswer();}
function selectInstrument(item){window.selected=item.name;byId('market-search').value='';loadMarket();renderSymbols();}
${chunk('function renderChartAnswer(','function renderMarketCatalog()')}
${chunk('function renderSymbols()','function renderSpiderDecision()')}
${chunk("byId('market-search').addEventListener('keydown'","byId('pin-symbol').addEventListener('click'")}
byId('market-search').addEventListener('input',renderMarketSearch);
renderSymbols();document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://local').pathname;
 if(path==='/')return res.setHeader('content-type','text/html').end(html);
 if(!/^\/src\/[a-z-]+\.(?:js|css)$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type',path.endsWith('.css')?'text/css':'text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
 browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:720},isMobile:width<500,hasTouch:width<500});
  page.setDefaultTimeout(4000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('http://127.0.0.1:'+server.address().port);await page.locator('body[data-ready=yes]').waitFor();
  const search=page.getByRole('searchbox'), question=page.locator('#question-input');
  await search.fill('usd');await search.press('Enter');
  assert.equal(await page.evaluate(()=>window.selected),'XAG/USD','ambiguous usd must not replace the chart');
  await page.getByRole('status').getByText(/bir sembol seç/i).waitFor();
  await search.press('ArrowDown');
  assert(await page.locator('#market-results button').first().evaluate(n=>n===document.activeElement));
  const options=page.locator('#market-results button');
  await page.keyboard.press('ArrowDown');assert(await options.nth(1).evaluate(n=>n===document.activeElement));
  await page.keyboard.press('End');assert(await options.last().evaluate(n=>n===document.activeElement));
  await page.keyboard.press('Home');await page.keyboard.press('ArrowUp');
  assert(await search.evaluate(n=>n===document.activeElement));
  await search.press('ArrowDown');await page.keyboard.press('Escape');
  assert.equal(await search.inputValue(),'');assert(await search.evaluate(n=>n===document.activeElement));
  await search.fill('XAU/USD');await search.press('ArrowDown');await page.keyboard.press('Enter');
  assert.equal(await page.evaluate(()=>window.selected),'XAU/USD');
  assert(await page.locator('#chart').evaluate(n=>n===document.activeElement));
  await search.fill('XAU/USD');await search.press('Enter');
  assert.equal(await page.evaluate(()=>window.selected),'XAU/USD');
  assert(await page.locator('#chart').evaluate(n=>n===document.activeElement));
  const ask=async text=>{await question.fill(text);await page.getByRole('button',{name:'Sor',exact:true}).click();};
  await ask('ABC/USD hedef');assert.match(await page.locator('#question-answer').textContent(),/katalogda yok/);
  await ask('bakır 4 saat');assert.match(await page.locator('#question-answer').textContent(),/COPPERUSDT.*XCU\/USD/);
  assert.equal(await page.evaluate(()=>window.selected),'XAU/USD');
  await ask('OTC bakır 4 saat');assert.equal(await page.evaluate(()=>window.selected),'XCU/USD');
  assert.equal(await page.locator('#lens').inputValue(),'240');
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  assert.deepEqual(errors,[]);
  console.log(width+'px: ambiguity, arrow navigation, Escape, chart focus and exact OTC handoff passed.');
  await page.close();
 }
}finally{await browser?.close();await new Promise(r=>server.close(r));}
