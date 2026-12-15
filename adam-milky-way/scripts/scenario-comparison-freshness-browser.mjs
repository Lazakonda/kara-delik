import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
const comparison=app.slice(app.indexOf('let scenarioOrderNote=null;'),app.indexOf('function syncTrackSetupAction('))+
 app.slice(app.indexOf('function renderMarketBrief('),app.indexOf('function renderImageNextStep()'))+
 app.slice(app.indexOf('function syncTrackSetupAction('),app.indexOf('function renderScreenshotReview()',app.indexOf('function syncTrackSetupAction('))).split('  if (!bars.length) return;')[0]+'\n}';
const timerStart=app.indexOf('setInterval(() => {\n  syncLiveMarketView();');
assert(timerStart>=0,'closed-feed UI timer must be present');
const timer=app.slice(timerStart,app.indexOf('}, 15000);',timerStart)+10);
const visibilityStart=app.indexOf("document.addEventListener('visibilitychange',",app.indexOf('liveMarketView=createLiveMarketView'));
assert(visibilityStart>=0,'chart visibility handler must be present');
const visibility=app.slice(visibilityStart,app.indexOf('\nrefreshLabels();',visibilityStart));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500});
  await page.route('http://adam.test/**',async route=>{
   const path=new URL(route.request().url()).pathname;
   if(path==='/')return route.fulfill({contentType:'text/html',body:`<meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><dialog id=chart-drawer open><details id=scenario-compare open><summary id=scenario-ready></summary><section id=scenario-list></section></details></dialog><section id=market-brief>
<h2 id=market-brief-title></h2><p id=market-brief-model></p><p id=market-brief-reason></p>
<div id=market-brief-levels><span id=market-brief-trigger-label></span><span id=market-brief-trigger></span>
<span id=market-brief-stop></span><span id=market-brief-target></span></div>
<button id=inspect-live-evidence>Yönleri kıyasla</button></section><dl id=facts></dl><p id=bias></p><p id=reason></p><div id=plan></div><button id=track-setup>Takip</button>`});
   if(path!=='/src/scenario-preview.js')return route.abort();
   return route.fulfill({contentType:'text/javascript',body:await readFile('.'+path,'utf8')});
  });
  await page.goto('http://adam.test/');
  await page.evaluate(async ({code,timer,visibility})=>{
   const {scenarioPreview}=await import('/src/scenario-preview.js');
   const byId=id=>document.getElementById(id),phrase=(_en,tr)=>tr,language=1,setupMode=()=>'breakout',setupName=String;
   const setupLabels={breakout:'Kırılım'},activeDrawer='analysis-panel',view='bars',state='ready',loadedInterval='5';
   let chartOffset=0,source='Kraken',replayEnd=null,autoFollow=true,feedWarning=false,kind='ready';
   const revealed=()=>Array.from({length:24},(_,i)=>[1800000000+i*300,100,101,99,100]);
   const scenarioFor=()=>({mode:'breakout',setup:true,direction:1,entry:102});
   const liveCandidateContext=()=>({kind});
   const historicalSettings=()=>({total:0}),currentChartLevelMode=()=>'standard',scenarioRegime=()=>null;
   const rankContextualScenarios=models=>models.map(model=>({model})),scenarioOrderingCopy=()=>'',scenarioReason=()=>'Kapanış bekleniyor';
   const reviewScenarios=()=>null,historicalComparisonBasis=()=>({rate:null,judged:0}),frozenTradePlan=null,priceText=String;
   const bars=revealed(),tracked=null,spiderDecision=null;
   const matchingTradePlan=()=>false,currentSymbol=()=>['BTC/USD'],scenarioIndicatorStatus=()=> 'aligned';
   const currentChartCandidates=()=>[{}],renderImageScenarios=()=>{};
   const binding={};const analysis=scenarioFor();
   let uiTick=null,draws=0,comparisonRenders=0;
   const setInterval=fn=>{uiTick=fn};
   const syncLiveMarketView=()=>{},refreshFrozenTradePanel=()=>{},renderQuoteReadiness=()=>{},renderPairView=()=>{},followCandles=()=>{};
   const scenarioSpider={stop(){}};
   const displayedChartLevels=()=>({}),eligibleFrozenLevels=()=>null,liveState={kind:'empty'},draw=()=>{draws++};
   new MutationObserver(()=>{comparisonRenders++}).observe(byId('scenario-list'),{childList:true});
   eval(code+';'+timer+';'+visibility+';binding.render=renderScenarioComparison;binding.brief=renderMarketBrief;binding.report=report;');
   window.changeComparisonVisibility=(hidden,next)=>{
    kind=next;
    Object.defineProperty(document,'hidden',{configurable:true,value:hidden});
    document.dispatchEvent(new Event('visibilitychange'));
   };
   window.tickComparison=next=>{
    kind=next;uiTick();
    return draws;
   };
   window.comparisonRenders=()=>comparisonRenders;
   window.useScenarioView=mode=>{
    kind=mode==='stale'?'stale':mode==='closed'?'closed':'ready';
    chartOffset=mode==='panned'?4:0;source=mode==='csv'?'CSV':'Kraken';replayEnd=mode==='replay'?12:null;
    autoFollow=mode!=='paused';feedWarning=mode==='feed-warning';
    binding.render();binding.brief(scenarioFor());binding.report(scenarioFor());
   };
   window.useScenarioView('live');
  },{code:comparison,timer,visibility});
  const list=page.locator('#scenario-list');
  const ready=page.locator('#scenario-ready');
  assert.equal(await ready.textContent(),'1 izlenebilir');
  assert.deepEqual(await list.locator('svg text').allTextContents(),['Tetik']);
  const brief=page.locator('#market-brief');
  const briefTitle=brief.locator('#market-brief-title'),briefLevels=brief.locator('#market-brief-levels'),liveEvidence=brief.locator('#inspect-live-evidence');
  assert.match(await briefTitle.textContent(),/tetik bekleniyor/);
  assert(await briefLevels.isVisible()&&await liveEvidence.isVisible());
  assert.equal(await brief.locator('#market-brief-trigger').textContent(),'102');
  const plan=page.locator('#plan'),watch=page.locator('#track-setup'),reason=page.locator('#reason');
  assert.match(await plan.textContent(),/Kırılım tetiği102/);
  assert(await watch.isVisible());
  await list.locator('button').focus();
  await page.evaluate(()=>window.tickComparison('stale'));
  assert.equal(await ready.textContent(),'Güncel tetik yok','UI clock must retire a stale trigger without a frozen plan');
  assert.equal(await list.locator('svg text').count(),0);
  assert(await list.locator('button').evaluate(button=>button===document.activeElement));
  const renderCount=await page.evaluate(()=>window.comparisonRenders());
  await page.evaluate(()=>window.tickComparison('stale'));
  assert.equal(await page.evaluate(()=>window.comparisonRenders()),renderCount,'unchanged timer tick should not rebuild cards');
  assert.equal(await page.evaluate(()=>window.tickComparison('ready')),0,'scope-only changes do not redraw the main chart');
  assert.equal(await ready.textContent(),'1 izlenebilir','UI clock restores the current comparison after freshness returns');
  assert.deepEqual(await list.locator('svg text').allTextContents(),['Tetik']);
  await page.evaluate(()=>{
   window.changeComparisonVisibility(true,'ready');
   window.changeComparisonVisibility(false,'stale');
  });
  assert.equal(await ready.textContent(),'Güncel tetik yok','returning to the tab must retire stale comparison before the periodic clock');
  assert.equal(await list.locator('svg text').count(),0);
  assert(!await briefLevels.isVisible()&&!await plan.isVisible()&&!await watch.isVisible());
  assert(await list.locator('button').evaluate(button=>button===document.activeElement));
  await page.evaluate(()=>window.changeComparisonVisibility(false,'ready'));
  assert.equal(await ready.textContent(),'1 izlenebilir');
  assert(await briefLevels.isVisible()&&await plan.isVisible()&&await watch.isVisible());
  const resumedRenders=await page.evaluate(()=>window.comparisonRenders());
  await page.evaluate(()=>{
   window.changeComparisonVisibility(true,'ready');
   window.changeComparisonVisibility(false,'ready');
  });
  assert.equal(await page.evaluate(()=>window.comparisonRenders()),resumedRenders,'unchanged comparison survives a tab switch without rebuilding');
  for(const mode of ['stale','closed','panned','feed-warning','paused']){
   await page.evaluate(m=>window.useScenarioView(m),mode);
   assert.equal(await ready.textContent(),'Güncel tetik yok');
   assert(!await briefLevels.isVisible()&&!await liveEvidence.isVisible());
   assert.equal(await briefTitle.textContent(),mode==='panned'?'Geçmiş görünüm':'Güncel tetik yok');
   assert(!await plan.isVisible()&&!await watch.isVisible());
   assert.doesNotMatch(await reason.textContent(),/Kapanış bekleniyor/);
   assert.equal(await list.locator('svg text').count(),0,'a non-current view cannot display a current trigger');
   assert.doesNotMatch(await list.textContent(),/Tetiği izle|İzleme tetiği/);
   assert.match(await list.textContent(),/güncel tetik gösterilmiyor/i);
   assert(await list.locator('button').evaluate(button=>button===document.activeElement));
  }
  for(const mode of ['csv','replay']){
   await page.evaluate(m=>window.useScenarioView(m),mode);
   assert.equal(await ready.textContent(),'Geçmiş karşılaştırması');
   assert.equal(await briefTitle.textContent(),'Geçmiş görünüm');
   assert.match(await plan.textContent(),/Geçmiş tetik102/);
   assert(await plan.isVisible()&&!await watch.isVisible());
   assert(!await briefLevels.isVisible()&&!await liveEvidence.isVisible());
   assert.deepEqual(await list.locator('svg text').allTextContents(),['Geçmiş tetik']);
   assert.match(await list.textContent(),/Geçmiş tetik/);
   assert.doesNotMatch(await list.textContent(),/Tetiği izle|İzleme tetiği/);
  }
  await page.context().setOffline(true);
  await page.evaluate(()=>window.useScenarioView('live'));
  assert(!await briefLevels.isVisible()&&!await liveEvidence.isVisible());
  await page.context().setOffline(false);
  await page.evaluate(()=>window.useScenarioView('live'));
  assert(await briefLevels.isVisible()&&await liveEvidence.isVisible());
  assert.deepEqual(await list.locator('svg text').allTextContents(),['Tetik']);
  await page.close();
  console.log(width+' px: current, historical and non-current comparison levels cannot masquerade as each other.');
 }
}finally{await browser.close();}
