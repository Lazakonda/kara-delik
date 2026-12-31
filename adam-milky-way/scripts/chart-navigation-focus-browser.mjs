import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const js=await readFile(process.argv[2]||'src/observatory.js','utf8');
const css=await readFile('src/observatory.css','utf8');
const slice=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)));
const nav=slice('function updateNavigation(', 'function moveChart(');
const inputs=slice("byId('chart-older').addEventListener", 'const historyLabels');
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:720}});
  await page.setContent(`<meta name="viewport" content="width=device-width,initial-scale=1"><style>${css}</style>
  <button id="outside">Başka kontrol</button>
  <article id="chart-panel"><canvas id="chart" tabindex="0"></canvas>
  <div id="chart-navigation" class="chart-navigation"><button id="chart-older">Daha eski</button><button id="chart-newer">Yeni mumlar</button><button id="chart-edge">Son mum</button><time id="chart-period"></time></div></article>
  <script>const byId=id=>document.getElementById(id),chart=byId('chart');
  let chartOffset=0,max=40,chartRightSlots=0,replayEnd=null;const maximumOffset=()=>max,chartWindow=()=>40,
  syncLiveMarketView=()=>{},visibleCandleEnd=()=>max+40-chartOffset,loadedInterval=5,bars=[],
  renderQuoteReadiness=()=>true,updateProvenance=()=>{},importUI={},phrase=()=>{},timeLabel=()=>{},priceText=()=>{};
  ${nav}
  function moveChart(offset){chartRightSlots=0;chartOffset=Math.min(max,Math.max(offset,0));updateNavigation();}
  ${inputs}
  updateNavigation();</script>`);
  const focused=()=>page.evaluate(()=>document.activeElement.id);
  const press=async id=>{await page.locator('#'+id).focus();await page.keyboard.press('Enter');};
  await press('chart-older');assert.equal(await focused(),'chart-older','still available after one step');
  await press('chart-older');assert.equal(await focused(),'chart-newer','oldest end preserves navigation');
  await press('chart-newer');assert.equal(await focused(),'chart-newer','still available after one step');
  await press('chart-newer');assert.equal(await focused(),'chart-older','newest end preserves navigation');
  await press('chart-older');await press('chart-edge');assert.equal(await focused(),'chart-older','jump to end preserves navigation');
  await page.locator('#outside').focus();await page.evaluate(()=>moveChart(40));assert.equal(await focused(),'outside','updates do not steal unrelated focus');
  await page.locator('#chart-newer').focus();await page.evaluate(()=>{max=0;moveChart(0);});assert.equal(await focused(),'chart','no navigation available');
  await page.evaluate(()=>{chartRightSlots=8;updateNavigation();});
  assert(await page.locator('#chart-older').isEnabled(),'right margin hides the first bars');
  await press('chart-older');
  assert(await page.locator('#chart-older').isDisabled());
  assert.equal(await focused(),'chart','clearing the margin returns focus to the chart');
  await page.evaluate(()=>{replayEnd=40;chartRightSlots=8;updateNavigation();});
  assert(await page.locator('#chart-older').isDisabled(),'replay ignores margin');
  await page.close();
  console.log(width+' px: chart navigation focus survives both history boundaries, without stealing unrelated focus.');
 }
}finally{await browser.close();}
