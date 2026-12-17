import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const js=await readFile('src/observatory.js','utf8');
function excerpt(a,b){const start=js.indexOf(a);const end=js.indexOf(b,start);assert(start>=0&&end>start);return js.slice(start,end);}
const fixture=`<!doctype html><html class=mission-shell lang=tr><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href=/src/observatory.css>
<main class=mission-main><article class="chart-panel panel" id=chart-panel><header class=terminal-header><h2>Grafik</h2>
<div class=chart-actions-main><label for=market-search>Sembol ara</label><input id=market-search type=search>
<button id=open-pair-chart>Eş Grafik</button><button id=open-chart-drawer>Grafik araçları</button></div></header>
<div class=symbol-row id=market-results hidden></div>
<div id=stage class=chart-stage><canvas id=chart tabindex=0></canvas></div></article></main>
<script type=module>
import {marketSearchKey,marketSearchMatches} from '/src/market-search.js';
const byId=id=>document.getElementById(id),stage=byId('stage'),chartPanel=byId('chart-panel'),phrase=(_,tr)=>tr;
const instruments=[{name:'XAU/USD',code:'XAUUSD',aliases:[],category:['Metals','Metaller']},{name:'EUR/USD',code:'EURUSD',aliases:[],category:['Forex','Döviz']}];
window.opens=0;let workbench;let language=1;let active='EUR/USD';const currentSymbol=()=>[active];
const marketButton=(i,pick)=>{const b=document.createElement('button');b.textContent=i.name;b.onclick=()=>pick(i);return b};
const selectInstrument=i=>{active=i.name;byId('market-search').value='';window.opens++;refreshWorkspaceChrome()};
window.clicked=[];for(const id of ['open-chart-drawer','open-pair-chart'])byId(id).onclick=()=>window.clicked.push(id);
${excerpt("function openMarketSearchMatch(instrument)","function renderSpiderDecision()")}
${excerpt("byId('market-search').addEventListener('keydown'","byId('pin-symbol').addEventListener('click'")}
byId('market-search').addEventListener('input',renderMarketSearch);
${excerpt("const workspacePlot = document.createElement('div');","byId('image-next-step')")}
document.body.dataset.ready='1';
</script>`;
const server=createServer(async(req,res)=>{
  const path=new URL(req.url,'http://local').pathname;
  if(path==='/')return res.setHeader('content-type','text/html').end(fixture);
  if(!/^\/src\/[a-z-]+\.(?:css|js)$/.test(path))return res.writeHead(404).end();
  return res.setHeader('content-type',path.endsWith('.js')?'text/javascript':'text/css').end(await readFile('.'+path));
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
let browser;
try{
  browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
  for(const width of [320,390,820,1440,1920]){
    const page=await browser.newPage({viewport:{width,height:850},hasTouch:width<500});
    page.setDefaultTimeout(4000);
    const errors=[];page.on('pageerror',e=>errors.push(e.message));
    await page.goto('http://127.0.0.1:'+server.address().port);
    await page.locator('body[data-ready="1"]').waitFor().catch(e=>{throw Error(errors.join('; ')||e.message)});
    const rail=page.getByRole('navigation',{name:'Grafik kısayolları'});
    const [r,c]=await Promise.all([rail.boundingBox(),page.locator('#stage').boundingBox()]);
    assert(width>=1100?r.x+r.width<=c.x+1:r.y+r.height<=c.y+1);
    for(const name of ['Grafik araçları','Eş Grafik'])await rail.getByRole('button',{name}).click();
    assert.deepEqual(await page.evaluate(()=>window.clicked),['open-chart-drawer','open-pair-chart']);
    const launch=page.locator('#workspace-symbol-launch'),box=page.getByRole('searchbox');
    await launch.focus();await page.keyboard.press('Enter');
    assert(await page.getByRole('dialog',{name:'Sembol ara'}).isVisible());
    assert(await box.evaluate(e=>e===document.activeElement));
    assert.equal(await page.locator('#market-results button').count(),2);
    await page.getByRole('button',{name:'Metaller',exact:true}).click();
    assert.equal(await page.locator('#market-results button').count(),1);
    assert.equal(await page.locator('#market-results button').textContent(),'XAU/USD');
    await page.getByRole('button',{name:'Tümü',exact:true}).click();
    await box.fill('usd');await box.press('Enter');
    assert.equal(await page.evaluate(()=>window.opens),0);
    await box.fill('XAUUSD');await box.press('ArrowDown');await page.keyboard.press('Enter');
    assert.equal(await page.evaluate(()=>window.opens),1);
    assert.equal(await launch.textContent(),'XAU/USD');
    assert(!await page.getByRole('dialog').isVisible());
    assert(await page.locator('#chart').evaluate(e=>e===document.activeElement));
    await launch.click();await page.keyboard.press('Escape');
    assert(!await page.getByRole('dialog').isVisible());
    assert(await launch.evaluate(e=>e===document.activeElement));
    assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
    assert.deepEqual(errors,[]);
    await page.close();console.log(width+' px: workspace rail, actual action callbacks, scoped symbol dialog and keyboard.');
  }
}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));}
