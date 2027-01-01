import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {readWorkspaceAction as parseFixtureCommand} from '../src/adam-local.js';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const script=await readFile('src/observatory.js','utf8');
const take=(start,end)=>{
 const a=script.indexOf(start),b=script.indexOf(end,a);
 assert(a>=0&&b>a,start);return script.slice(a,b);
};
const fixture=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<form><label>ADAM <input id=question-input></label><button>Sor</button></form>
<button type=button id=fixture-fullscreen>Test full screen</button><div id=fixture-other></div><div id=terminal-grid></div><button type=button id=chart-wide aria-pressed=false>Geniş</button><output id=answer></output><input type=hidden id=lens value=5>
<div class=chart-reading-layout><section id=terminal>
 <div id=stage style="height:371.6px;width:210px"></div><output id=chart-size></output><style>#terminal.custom-height.mw-sized #stage {height:var(--chart-height) !important;max-height:650px}</style><button id=reader>Chat</button><span id=chart-types></span><canvas id=chart></canvas>
 <button id=auto-follow aria-pressed=true>Canlı</button><div id=watchlist></div><button id=pin-symbol aria-pressed=false>İzle</button>
 <details id=replay><summary>Tekrar</summary><select id=replay-speed><option value=3600000>Fikstür normal</option><option value=1250>Fikstür hızlı</option><option value=0>Geçersiz</option><option value=500 disabled>Kapalı seçenek</option></select>
 <button id=replay-play>Oynat</button><input id=replay-position type=range min=12 max=42 value=42><output id=replay-time></output><button id=step-back></button><button id=step-forward></button><button id=latest></button></details>
</section></div><dialog id=drawer></dialog>
<section id=pair-workspace hidden><details id=pair-compare data-inline-pair=true hidden><div id=pair-content>
<span id=pair-left-name></span><span id=pair-right-name></span>
<output id=pair-cursor></output><output id=pair-performance></output>
</div><output id=pair-status></output></details></section>
<script type=module>
import {candlePriceLabels,candleChangeText} from '/src/candle-data-view.js?v=100003';
import {readWorkspaceAction,tools as adamTools} from '/src/adam-local.js';
import {mountChartPeriods,isExtraChartPeriod,chartPeriodBaseMinutes} from '/src/chart-periods.js';
import {isLiveInterval} from '/src/broker-data.js';

import {readAdamSymbolSwitch} from '/src/adam-symbol-intent.js';
import {resolveChartQuestion} from '/src/market-search.js';
import {metalSymbols,symbolCode} from '/src/instruments.js';

import {scanIssueMessage} from '/src/trade-desk.js';
import {interpretDialogue,correctChartText} from '/src/adam-dialogue.js';
import {evaluateConditionalBreak} from '/src/adam-conditional-break.js';
import {mountWorkbench} from '/src/workbench-shell.js';
import {mountSavedDrawingsPanel} from '/src/saved-drawings-panel.js';
import {readAdamSavedDrawingIntent} from '/src/adam-saved-drawing-intent.js';
import {normalizeAdam} from '/src/adam-conversation.js';
import {chartObjects} from '/src/chart-object-catalog.js';
import {createMarketDrawingState} from '/src/manual-market-drawings.js';
import {mountChartPresentations,chartPresentations} from '/src/chart-presentation.js';
import {createAppearancePrefs,normalizeAppearance} from '/src/chart-appearance-prefs.js';
import {mountChartAppearancePanel} from '/src/chart-appearance-panel.js?v=99952';
import {practiceStart} from '/src/research-practice.js';
import {alignedCandles,pairCoverage,pairedPriceKey} from '/src/pair-chart.js';
import {chartHistoryPrefix,chartDiscontinuities} from '/src/chart-viewport.js';
import {describeMarketReadiness} from '/src/market-readiness.js';
const byId=id=>document.getElementById(id),phrase=(en,tr)=>tr,chartPanel=byId('terminal'),drawer=byId('drawer'),chart=byId('chart');
let chartShows=0,paired=false,shiftOnShow=false;
let fixtureFullscreenError=null;
byId('fixture-fullscreen').addEventListener('click',()=>{
 const target=byId('fixture-fullscreen').dataset.target==='other'?byId('fixture-other'):chartPanel;
 target.requestFullscreen().catch(error=>{fixtureFullscreenError=error.name;});
});
window.fullscreenSnapshot=()=>({owner:document.fullscreenElement?.id??null,focus:chartPanel.classList.contains('chart-focus'),
 active:document.activeElement?.id,chartShows,fixtureFullscreenError});

const chartReadingDock={showChart:()=>{chartShows++;if(shiftOnShow){shiftOnShow=false;shiftTab();}return true;},isOpen:()=>true};
const workbench=mountWorkbench({chart:chartPanel,drawer,replay:byId('replay'),reader:byId('reader'),symbolList:byId('watchlist'),symbolPin:byId('pin-symbol'),phrase,openDrawer(){},closeDrawer(){},
 calendar:()=>panel('Etkinlikler'),dataWindow:()=>panel('OHLCV'),objectTree:()=>panel('Manuel çizimler'),chartSettings:()=>panel('Izgara')});
function panel(text){const element=document.createElement('section');element.textContent=text;return {element,open(){},refresh(){},close(){}};}
let view='bars',state='ready',source='biquote',chartType='candles',watchlist=[],replayEnd=null,replayTimer=null,chartOffset=0,hovered=null;
const anchor=Math.floor(Date.now()/1000/300)*300;
let bars=Array.from({length:42},(_,i)=>[anchor-(42-i)*300,9,10,7,9]);
let symbol='XAU/USD',loadedInterval='5',items=[],replayActive=false,drawingMode=false;
let chartBroker='',request=1,chartFrame=null,chartRightSlots=0,manualPriceRange=null,feedIssue=null,feedWarning=false,online=true;
Object.defineProperty(navigator,'onLine',{get:()=>online});
let lockFixture=null;
const currentSymbol=()=>[symbol],watchKey='watchFixture',marketDrawings={
 get:()=>lockFixture?.get()??({mode:drawingMode,scope:objectTreeScope(),items}),
 treeItems:scope=>lockFixture?.treeItems(scope)??[]
},pairWorkspace={isOpen:()=>paired};
const objectTreeScope=()=>state==='ready'&&replayEnd===null&&!replayActive?JSON.stringify([source,symbol,loadedInterval,'',null]):'';
let retryAnalysisKind='ready';
const liveCandidateContext=()=>({kind:retryAnalysisKind});
const studyGate=()=>({ready:state==='ready'&&!feedWarning&&online&&retryAnalysisKind==='ready'});
let activeTab='primary',retryOptions=[],finishRetry=null,uploadState='',refreshDue=0,shiftBeforeRetry=false;
let autoFollow=true,refreshBusy=false,hiddenFixture=false,refreshClicks=0,denyFollowStorage=false,shiftOnFollow=false;
Object.defineProperty(document,'hidden',{get:()=>hiddenFixture});
const chartDisplayKey='adam-chart-display-v1';
const updateWorkspaceShortcuts={};
let wideChart=false,wideWrites=0,chartHeight=450,denyWideSave=false,shiftBeforeWideEdit=false;
const minChartHeight=280,maxChartHeight=1400;
let resizeDrag=null,shiftBeforeHeightEdit=false;
window.staleHeightEdit=()=>{shiftBeforeHeightEdit=true;};
${take('function setChartHeight(height, persist = true) {','function closeChartFocus() {')}

const stage=byId('stage');
window.chartHeightFixture=({height=371.6,hidden=false,stale=false,custom=false,fitted=false,pairedView=false}={})=>{
 stage.style.height=height+'px';
 stage.style.visibility=hidden?'hidden':'visible';
 chartPanel.classList.toggle('custom-height',custom);
 chartPanel.classList.toggle('compact-chart-focus',fitted);
 if(custom)chartPanel.style.setProperty('--chart-height',chartHeight+'px');
 else chartPanel.style.removeProperty('--chart-height');
 paired=pairedView;
 renderChartDisplay();
 if(stale)byId('chart-size').textContent='0 px';
};
window.chartHeightSnapshot=()=>({label:byId('chart-size').textContent,style:stage.style.cssText,
 chartHeight,wideWrites,chartShows,active:document.activeElement?.id});

${take('var workspacePreferenceWriteFailures;', 'function snapshotSavedWorkspacePreferences(')}
${take('function persistChartDisplay(field, previousWide) {','const compactChartViewport =').replace('function persistChartDisplay(field, previousWide) {','function persistChartDisplay(field, previousWide) {wideWrites++;')}
window.wideFixtureFaults=({deny=false,shift=false}={})=>{denyWideSave=deny;shiftBeforeWideEdit=shift;};
function renderChartDisplay(){
 const fitted=chartPanel.classList.contains('compact-chart-focus');
 ${take("  chartPanel.classList.toggle('custom-height', chartHeight !== null);","  byId('terminal-grid').classList.toggle")}
 ${take('  const height = Math.round(stage.getBoundingClientRect().height);',"  byId('height-down').disabled")}
 ${take("  byId('terminal-grid').classList.toggle('chart-wide', wideChart);","  byId('chart-fullscreen').setAttribute")}
}
${take("byId('chart-wide').addEventListener('click', () => {","byId('height-down').addEventListener")}
window.chartWideSnapshot=()=>({wideChart,wideWrites,css:byId('terminal-grid').classList.contains('chart-wide'),
 pressed:byId('chart-wide').getAttribute('aria-pressed'),active:document.activeElement?.id,chartShows});

${take('function closeChartFocus() {',"byId('chart-wide').addEventListener")}
window.fixtureFallbackFocus=()=>{
 chartPanel.classList.add('chart-focus');
 chartPanel.setAttribute('role','dialog');
 chartPanel.setAttribute('aria-modal','true');
 document.body.classList.add('chart-focus-open');
};
const storageSet=Storage.prototype.setItem;
Storage.prototype.setItem=function(key,value){
 if(denyFollowStorage&&key==='adam-follow-candles')throw Error('fixture storage unavailable');
 if(denyWideSave&&key===chartDisplayKey)throw Error('fixture wide storage unavailable');
 return storageSet.call(this,key,value);
};
function renderFeedControl(){
 byId('auto-follow').setAttribute('aria-pressed',String(autoFollow));
 if(shiftOnFollow){shiftOnFollow=false;shiftTab();}
}
${take("byId('auto-follow').addEventListener('click', () => {","  syncLiveMarketView();")}
 refreshClicks++;
});


let oldPeriodFixture=null;
const isChartMarketPeriod=value=>oldPeriodFixture?isLiveInterval(value)||isExtraChartPeriod(value):['5','15'].includes(String(value));
window.periodFixture=enabled=>{
 if(enabled){
  oldPeriodFixture=byId('lens');
  const select=document.createElement('select');select.id='lens';
  oldPeriodFixture.replaceWith(select);mountChartPeriods(select);
 }else{
  byId('lens').replaceWith(oldPeriodFixture);oldPeriodFixture=null;
 }
};

const adamFxActiveTab=()=>activeTab;
const chartTabOwner=()=>JSON.stringify([request,view,replayEnd,symbol,byId('lens').value,chartType]);
${take('function canFollow() {','const liveViewScope=')}
async function loadMarket(options){
 retryOptions.push(options);request++;state='loading';renderChartAnswer();
 await new Promise(resolve=>{finishRetry=(next,feed)=>{state=next;source=feed;finishRetry=null;resolve();};});
}

const shiftTab=()=>{activeTab=activeTab==='primary'?'second':'primary';};
const objectTreeCurrentKey=scope=>JSON.stringify([scope,request,activeTab]);
const savedDrawings=mountSavedDrawingsPanel({doc:document,phrase,storage:localStorage,returnToChart(){},
 getChart:()=>objectTreeScope()?{scope:objectTreeScope(),items,times:bars.map(row=>row[0]),label:symbol}:null,
 apply:(scope,result)=>{if(scope!==objectTreeScope())return false;items=result;return true;}});
let chartQuestion=null;
const renderChartAnswer=()=>{
 const present=text=>{answer.textContent=text;};
 if(!chartQuestion){present('');return;}
 ${take('  if(chartQuestion.chartRetry){','  if(chartQuestion.symbolSwitch){')}
 present(chartQuestion.workspaceReply??'');
};
const replyAdam=text=>{chartQuestion={workspaceReply:text};renderChartAnswer();};
${take('function runAdamSavedDrawing(','function runAdamWorkspace(')}
let sample=null, skipNextDraw=false, tabOnNextDraw=false;
const currentOpenCandle=()=>replayEnd===null&&chartOffset===0&&chartFrame?.count===chartFrame?.closedCount+1?
  [chartFrame.times.at(-1)]:null;
let fixtureEdgeWindow=null,manualChartWindow=null;
const chartWindow=()=>manualChartWindow??fixtureEdgeWindow??bars.length,maximumOffset=()=>Math.max(0,(replayEnd??bars.length)-chartWindow());
let keyboardCandle=null;
const candleKeyboardStatus=document.createElement('output');
const analysis=null,restingQuote=()=>'',renderSpiderDecision=()=>{},renderMarketBrief=()=>{},
 renderChartScenarioPlan=()=>{},refreshFrozenTradePanel=()=>{},updateNavigation=()=>{},updateBrokerPriceCompare=()=>{},
 renderBenchmark=()=>{},renderHistory=()=>{},renderJournal=()=>{};
${take('function moveChart(offset,',"chart.addEventListener('pointerdown', (event) => {")}
${take('function changeZoom() {',"byId('zoom').addEventListener('change',")}
window.configureHorizontalFixture=(preset,override,offset)=>{
  if(!byId('zoom')){const input=document.createElement('input');input.id='zoom';input.type='hidden';document.body.append(input);}
  byId('zoom').value=String(preset);fixtureEdgeWindow=preset;manualChartWindow=override;chartOffset=offset;draw();
};
window.horizontalFixtureState=()=>({manualChartWindow,chartOffset,window:chartWindow(),frame:chartFrame,
  vertical:manualPriceRange,objects:items,chartShows,fetches:retryOptions.length});
window.startOldestFixture=(capacity=16,padding=0)=>{
  for(const id of ['quote','validation','history','journal']){
    if(!byId(id)){const el=document.createElement('output');el.id=id;document.body.append(el);}
  }
  fixtureEdgeWindow=capacity;chartOffset=0;chartRightSlots=padding;draw();
};
window.panFixtureChart=offset=>moveChart(offset);
window.endOldestFixture=()=>{fixtureEdgeWindow=null;manualChartWindow=null;chartOffset=0;draw();};
window.setRangeFixtureType=kind=>{const old=chartType;chartType=kind;draw();return old;};
window.setVisibleRangeScale=range=>{if(range)setChartPriceRange(range);else{manualPriceRange=null;draw();}};
window.visibleRangeFixture=()=>({offset:chartOffset,capacity:chartWindow(),frame:chartFrame,manualPriceRange,chartShows,
  lastLoaded:bars.at(-1)[0],requests:retryOptions.length,replayEnd});
window.setFixtureCandleValues=(index,prices,redraw=false)=>{
 const row=bars.at(index),old=row.slice(1);row.splice(1,4,...prices);
 if(redraw)draw();return old;
};
window.latestEdgeTimes=()=>({last:bars.at(-1)[0],lastClosed:chartFrame.times[chartFrame.closedCount-1],
  lastRendered:chartFrame.times.at(-1)});
window.oldestSnapshot=()=>({offset:chartOffset,first:chartFrame.first,time:chartFrame.times[0],earliest:bars[0][0],
  chartShows,replayEnd,requests:retryOptions.length,window:chartWindow()});

function draw(){
 if(skipNextDraw){skipNextDraw=false;return;}
 if(tabOnNextDraw){activeTab=activeTab==='primary'?'second':'primary';tabOnNextDraw=false;}
 const scale=manualPriceRange??{min:6,max:12},candleRight=215,plotRight=candleRight,bottom=300;
 const end=(replayEnd??bars.length)-chartOffset;
 const rightSlots=chartOffset||replayEnd!==null?0:Math.min(chartRightSlots,Math.floor(Math.min(end,chartWindow())*.35));
 const firstVisible=fixtureEdgeWindow?Math.max(0,end-chartWindow())+rightSlots:0;
 const closedBars=sample?.closed??(fixtureEdgeWindow?bars.slice(firstVisible,end):bars);
 const forming=sample?.open??(fixtureEdgeWindow&&chartOffset===0&&replayEnd===null?
   [bars.at(-1)[0]+300,9,90,1,9]:null);
 const visibleBars=forming?[...closedBars,forming]:closedBars,priceBars=visibleBars;
 ${take('    chartFrame={first:firstVisible,closedCount:closedBars.length,count:visibleBars.length,','    const savedAnalysis=')}
}
${take('function setChartPriceRange(range){','mountChartGestures(chart,{')}
let pinClicks=0;
byId('pin-symbol').addEventListener('click',()=>{
 pinClicks++;
 watchlist=watchlist.includes(symbol)?watchlist.filter(name=>name!==symbol):[...watchlist,symbol];
 localStorage.setItem(watchKey,JSON.stringify(watchlist));
 byId('pin-symbol').setAttribute('aria-pressed',String(watchlist.includes(symbol)));
});
const appearancePrefs=createAppearancePrefs(localStorage,'fixtureAppearance');
let chartAppearance=appearancePrefs.read();
function changeChartAppearance(id,value){
 ${take("  if(id==='type'){\n    const picker=byId('chart-types')", "  if(id==='resetScale'){")}
 ${take("  if(id==='resetScale'){", "  if(view!=='bars'&&id!=='resetAppearance')")}
 const result=id==='resetAppearance'?appearancePrefs.reset():appearancePrefs.set(id,value);
 if(result.kind==='changed')chartAppearance=result.settings;
 return result;
}
const paperCursorHigh=new WeakMap();let paperReplayComplete;
let paperOptions=[],moveOnPause=false;
const renderPaperReplay=(data,options)=>{
 if(options){
   paperOptions.push(options.storeOutcomes);
   if(moveOnPause&&options.storeOutcomes===false){replayEnd++;moveOnPause=false;}
 }
};
const resetTrace=()=>{};
function render(){
 renderReplayButton();
 if(bars.length){
 ${take("    const position = replayEnd ?? bars.length;","    byId('step-forward').disabled")}
 }
}
const revealed=()=>bars.slice(0,replayEnd??bars.length);
let drawType=false,switchTabOnType=false,typeChanges=0;
mountChartPresentations(byId('chart-types'),value=>{
 if(chartType===value)return;
 chartType=value;chart.dataset.type=value;typeChanges++;
 if(switchTabOnType)shiftTab();
 if(drawType)draw();
});
${take('function runAdamWorkspace(','function adamExamples(')}
${take('function renderReplayButton()','byId(\'replay-position\').addEventListener')}
${take("byId('replay-speed').addEventListener('change', () => {","byId('replay').addEventListener('toggle', (event) => {")}
byId('replay').addEventListener('toggle',event=>{if(!event.target.open)stopReplay();});
let staleReplaySpeed=false;
window.makeReplaySpeedStale=()=>{staleReplaySpeed=true;};

const instruments=[{name:'BTC/USD',code:'XBTUSD',aliases:[]},{name:'EUR/USD',code:'EURUSD',aliases:[]},
 ...metalSymbols.map(row=>({name:row[0],code:symbolCode(row),aliases:row[4]??[]}))];
const instrumentsByName=new Map(instruments.map(item=>[item.name,item]));
${take('const adamChartSymbolShortcuts=','function adamSymbolSwitchContext(')}

const peerSymbol=()=>['EUR/USD'],timeLabel=String,priceText=String,language=1;
let pairChoice='',comparisonState='ready',comparisonBars=bars.map(row=>row.slice()),comparisonSource='biquote';
const comparisonController={};
let pairDataKey='',pairError=false,pairLoading=false,chartDiagnosisMarket=null,pairPaints=0,pairReads=0;
const pairCharts={setData(){pairPaints++;}},createPairCharts=()=>{throw Error('Unexpected fixture chart mount');};
const getCustomPair=()=>{pairReads++;return {state:comparisonState,series:comparisonBars,source:comparisonSource};};
${take('let adamRenderedPair=null,', 'function getCustomPair(')}
const answer=byId('answer');
document.querySelector('form').addEventListener('submit',event=>{
 event.preventDefault();
 const input=byId('question-input').value,submitted=input;
 ${take('  const exactDrawingName=','  const explanation=')}
 const saved=exactDrawingName;
 if(saved){runAdamSavedDrawing(saved);return;}
 const scopedAction=readWorkspaceAction(submitted);
 const axisLabelStepScope=scopedAction?.id==='axis-label-size-step'?adamAppearanceEditSnapshot():null;
 const displayZoneScope=scopedAction?.id==='appearance'&&scopedAction.key==='zone'?adamAppearanceEditSnapshot():null;
 const retryOwner=scopedAction?.id==='chart-retry'?adamChartRetryOwner():null;
 const autoRefreshOwner=scopedAction?.id==='auto-refresh-set'?adamAutoRefreshEditOwner():null;
 const panelCloseScope=scopedAction?.id==='side-panel-close'?adamSidePanelCloseScope(scopedAction.panel):null;
 const fullscreenExitScope=scopedAction?.id==='chart-fullscreen-exit'?adamFullscreenExitScope():null;
 const wideChartScope=scopedAction?.id==='chart-wide-set'?adamWideChartScope():null;
 const chartHeightScope=scopedAction?.id==='chart-height-set'?adamChartHeightScope():null;
 const replaySpeedScope=scopedAction?.id==='replay-speed-set'?adamReplaySpeedScope():null;
 const loadedEdgeActions=['chart-oldest-loaded','chart-newest-loaded'];
 ${take('  const loadedEdgeScope=loadedEdgeActions.', '  const relativePanScope=')}
 const relativePanScope=scopedAction?.id==='chart-relative-pan'?adamRelativePanScope():null;
 const horizontalZoomScope=['chart-horizontal-reset','chart-horizontal-set'].includes(scopedAction?.id)?adamHorizontalResetScope():null;
 const priceAxisEditScope=scopedAction?.id==='chart-price-axis-set'?adamPriceAxisEditScope():null;
 const utcPanScope=scopedAction?.id==='closed-candle-utc-pan'?adamUtcPanScope(scopedAction):null;
 if(staleReplaySpeed){request++;staleReplaySpeed=false;}

 if(shiftBeforeHeightEdit){request++;shiftBeforeHeightEdit=false;}

 if(shiftBeforeWideEdit){request++;shiftBeforeWideEdit=false;}

 if(shiftBeforeFullscreenExit){request++;shiftBeforeFullscreenExit=false;}

 if(nextPanelBeforeClose){workbench.showInstrument(nextPanelBeforeClose);nextPanelBeforeClose=null;}

 if(shiftBeforeRetry){shiftBeforeRetry=false;shiftTab();}
 ${take('  const direct=chartReadingDock?.isOpen()?readWorkspaceAction(correctChartText(submitted)):null;',
  '  const dialogue=chartReadingDock?.isOpen()?chartReadingDock.workspace?.interpret?.(submitted):null;')}
 const step=interpretDialogue(input).steps?.[0];
 if(step?.kind!=='conditionalBreak'){answer.textContent='Belirsiz';return;}
 const end=bars.length-1,mark=['breaks',10,'BOS ↑',end-2,null,end];
 const result=evaluateConditionalBreak(mark,bars,300,Date.now()/1000);
 if(result.kind==='confirmed')chart.dataset.marker='break';
 answer.textContent=result.kind;
});
let shiftBeforeFullscreenExit=false;
window.delayFullscreenScope=()=>{shiftBeforeFullscreenExit=true;};
let currentDrawerParent=null,nextPanelBeforeClose=null,dismissCalls=0,blockDismiss=false;
const nativeDismiss=workbench.dismissInstrument;
workbench.dismissInstrument=()=>{dismissCalls++;if(!blockDismiss)nativeDismiss();};
let replayDiagnosisStoredBars=null;
window.fixture={
 intervalLoadFixture({selected='5',interval='5',mode='ready',feed='biquote',warning=false}={}){
   byId('lens').value=selected;loadedInterval=interval;state=mode;source=feed;feedWarning=warning;
 },
 intervalLoadSnapshot(){return {selected:byId('lens').value,loadedInterval,state,source,chartShows,request,
   retry:retryOptions.length,rows:bars.length};},
 replayDiagnosisFixture(key){
   if(replayDiagnosisStoredBars)bars=replayDiagnosisStoredBars;
   replayDiagnosisStoredBars=null;view='bars';state='ready';
   if(key==='few'){replayDiagnosisStoredBars=bars;bars=bars.slice(0,9);}
   if(key==='image')view='image';
   if(key==='loading')state='loading';
 },

 instrumentShow(kind){return workbench.showInstrument(kind);},
 instrumentShiftBeforeClose(kind){nextPanelBeforeClose=kind;},
 instrumentBlockDismiss(value){blockDismiss=value;},
 instrumentDismissCalls:()=>dismissCalls,

 instrumentClose(){workbench.dismissInstrument();},
 instrumentDrawer(open){
  if(currentDrawerParent&&open)throw Error('fixture drawer already attached');
  if(open){currentDrawerParent=drawer.parentElement;byId('workbench-utility').append(drawer);drawer.show();}
  else{drawer.close();currentDrawerParent.append(drawer);currentDrawerParent=null;}
 },
 instrumentCorrupt(value){document.querySelector('[data-workbench-tool="data-window"]').setAttribute('aria-expanded',String(value));},
 instrumentSnapshot(){
  const dialog=byId('workbench-instrument-panel');
  return {open:dialog.open,modal:dialog.matches(':modal'),parent:dialog.parentElement.id,title:byId('workbench-instrument-title').textContent,
    openers:[...document.querySelectorAll('[aria-controls="workbench-instrument-panel"][aria-expanded="true"]')].map(x=>x.dataset.workbenchTool),
    focus:document.activeElement?.id,chartShows,request,symbol,interval:loadedInterval};
 },
 refreshTest(config){
 if('preference' in config)autoFollow=config.preference;
 if('pressed' in config)byId('auto-follow').setAttribute('aria-pressed',String(config.pressed));
 if('busy' in config)refreshBusy=config.busy;
 if('hidden' in config)hiddenFixture=config.hidden;
 if('offset' in config)chartOffset=config.offset;
 if('denyStorage' in config)denyFollowStorage=config.denyStorage;
 if('shift' in config)shiftOnFollow=config.shift;

 },refreshSnapshot(){return {autoFollow,pressed:byId('auto-follow').getAttribute('aria-pressed'),refreshClicks,refreshDue,
 chartShows,request,refreshBusy,hiddenFixture,view,state,source,chartOffset,replayEnd,symbol,paired,saved:localStorage.getItem('adam-follow-candles')};},
 pairRender(open){paired=open;const el=byId('pair-compare');byId('pair-workspace').hidden=!open;el.hidden=!open;el.open=open;if(open)renderPairView({refreshPeer:false});},
 pairMode(on){const el=byId('pair-compare');if(on)el.dataset.inlinePair='true';else delete el.dataset.inlinePair;},
 pairTiny(){comparisonBars.at(-1)[4]=8.99999;},
 pairData(phase,limit=bars.length){comparisonState=phase;comparisonBars=phase==='ready'?bars.slice(0,limit).map(row=>row.slice()):[];},
 pairSource(next){comparisonSource=next;},pairGap(){comparisonBars=bars.filter((_,i)=>i!==10).map(row=>row.slice());},pairOnline(on){online=on;},pairRendererError(on){pairError=on;},pairChoose(choice){pairChoice=choice;},
 pairEvidence(){return {paired,pairReads,pairPaints,panels:byId('pair-content').hidden,chartShows,proof:adamRenderedPair,block:adamPairBlock};},shiftTab,shiftNextShow(){shiftOnShow=true;},expireReset(){runAdamWorkspace.pendingAppearanceReset.at-=91000;},pinState:()=>({chartShows,pinClicks,watchlist,saved:localStorage.getItem(watchKey)}),
 watchNamedFixture(values){watchlist=values.slice();},watchReadScope(){return {chartShows,request,symbol,interval:loadedInterval};},
 saveWatchFixture(raw){if(raw===null)localStorage.removeItem(watchKey);else localStorage.setItem(watchKey,raw);},scaleDraw(mode){skipNextDraw=mode==='skip';tabOnNextDraw=mode==='tab';},drawingMode(value){drawingMode=value;},typeMode(redraw,tab=false){drawType=redraw;switchTabOnType=tab;},typeChanges:()=>typeChanges,clearFrame(){chartFrame=null;},capDrawings(){items=Array.from({length:24},(_,i)=>({kind:'horizontal',price:20+i}));},
 omitAnchor(){return bars.shift();},restoreAnchor(row){bars.unshift(row);},expireDrawingName(){if(chartQuestion?.savedDrawingName)chartQuestion.savedDrawingName.at-=91000;},redraw:draw,feed(next,issue=null,warning=false,connection=true){
 state=next;feedIssue=issue;feedWarning=warning;online=connection;
 },retryAnalysis(value){retryAnalysisKind=value;},retryOptions:()=>retryOptions.slice(),retryShiftBefore(){shiftBeforeRetry=true;},retryFinish(next,feed='biquote'){finishRetry(next,feed);},
 retryLimit(value){refreshDue=value?Date.now()+60000:0;},retryUpload(value){uploadState=value?'reading':'';},
 retryView(value){view=value;},retryLens(value){byId('lens').value=value;},retryReplay(value){replayEnd=value?1:null;},
 retryStop(){cancelAdamChartRetryReceipt();chartQuestion=null;renderChartAnswer();},retrySource(value){source=value;},loadReadState(){return {state,feedIssue,feedWarning,online,chartShows,source,request,interval:byId('lens').value};},candleSample(open){sample={closed:[[anchor-900,9,10,8,9],[anchor-600,11.6,12,11.5,12],
 [anchor-300,9,11,7,10]],open:open?[anchor,10,11,8,9]:null};draw();},
 dropSample(){sample=null;},manualScale(){setChartPriceRange({min:7,max:11});},
 scaleReadState(){return {frame:chartFrame,manualPriceRange,chartShows};},
 staleScale(){request++;},setFrameMismatch(){chartFrame.min++;},seed(){items=[{kind:'horizontal',price:10},{kind:'trend',a:{time:bars[0][0],price:8},b:{time:bars[1][0],price:9}}];},
 wipe(){items=[{kind:'horizontal',price:11}];},objects:()=>items,changeSymbol:value=>{symbol=value;},
 setupLocks(mode){
  if(mode==='off'){lockFixture=null;return;}
  lockFixture=createMarketDrawingState();
  lockFixture.setScope(mode==='wrong'?'other':objectTreeScope());
  if(mode==='empty')return;
  lockFixture.restore(lockFixture.get().scope,[{kind:'horizontal',price:10},
    {kind:'trend',a:{time:bars[0][0],price:8},b:{time:bars[1][0],price:9}}]);
  const first=lockFixture.treeItems(lockFixture.get().scope)[0];
  if(mode!=='all-visible')lockFixture.setItemVisible(lockFixture.get().scope,first.id,false);
  if(mode==='global')lockFixture.toggle();
 },
 readLocks(){return {state:lockFixture.get(),rows:lockFixture.treeItems(lockFixture.get().scope),chartShows};},
 replayActive(value){replayActive=value;},prefs:()=>appearancePrefs.read(),cursor:()=>replayEnd,scope:()=>watchlist,
 breakClose(value){bars.at(-1)[2]=12;bars.at(-1)[4]=value;},
 setLoading(){state='loading';},setPaired(value){paired=value;},
 changeView(offset,feed){chartOffset=offset;source=feed;},finishReplay(){moveReplay(bars.length);},seekReplayFixture(position){moveReplay(position);},
 replayReadState(){return {replayEnd,timer:replayTimer!==null,chartOffset,source,chartShows,open:byId('replay').open,
   sliderValue:byId('replay-position').value,sliderMax:byId('replay-position').max,speed:byId('replay-speed').value};},
 replaySpeedFixture(value){byId('replay-speed').value=value;},
 replayCursorFixture(){return {remaining:bars.length-replayEnd,time:bars[replayEnd-1]?.[0]};},
 loadedBoundaries(){return {first:bars[0][0],last:bars.at(-1)[0],current:bars[(replayEnd??bars.length)-1][0]};},
 candleTimestamps:()=>bars.map(row=>row[0]),
 loadedTimeAt(index,value){const row=bars.at(index),old=row[0];row[0]=value;return old;},
 shiftInitialLoadedTimes(count,delta){for(let i=0;i<count;i++)bars[i][0]+=delta;
   return {left:bars[count-1][0],right:bars[count][0]};},

 replayBackFixture(){return {available:replayEnd-12,first:bars[11]?.[0],oldest:bars[0]?.[0],paper:paperOptions.slice()};},

 replayCursorBadTime(value){const row=bars[replayEnd-1],old=row[0];row[0]=value;return old;},
 replayRender:render,paperOptions:()=>paperOptions.slice(),shiftOnPause(){moveOnPause=true;},
 appearanceDrift(on){chartAppearance=on?{...appearancePrefs.read(),priceLine:false,gridColor:'#010203'}:appearancePrefs.read();},
 axisSizeDrift(on){chartAppearance=on?{...appearancePrefs.read(),axisLabelSize:11}:appearancePrefs.read();},
 appearanceReadState(){return {chartShows,prefs:chartAppearance,saved:localStorage.getItem('fixtureAppearance')};}};
window.appearanceFieldCheck=()=>{
 const prefs=createAppearancePrefs(null),panel=mountChartAppearancePanel(document,{phrase,read:()=>({canvas:[{
  id:'axisLabelSize',type:'number',label:'Axis size',value:prefs.read().axisLabelSize,min:9,max:15
 }]}),change:(id,value)=>prefs.set(id,value)});
 document.body.append(panel.element);panel.open();
 panel.element.querySelector('#mw-appearance-tab-canvas').click();
 const field=()=>panel.element.querySelector('[data-preference=axisLabelSize]');
 const edit=v=>{const el=field();el.focus();el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}));return {value:field().value,focus:document.activeElement===field(),pref:prefs.read().axisLabelSize};};
 const high=edit('15'),clamped=edit('99'),invalid=edit(''),low=edit('9'),clampedLow=edit('-25');
 panel.element.remove();return {high,clamped,invalid,low,clampedLow};
};
document.body.dataset.ready='yes';
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('content-type','text/html; charset=utf-8').end(fixture);
 if(path!=='/src/vendor/papaparse-5.7.0.js'&&!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{return res.setHeader('content-type','text/javascript').end(await readFile('.'+path));}
 catch{return res.writeHead(404).end();}
});
await new Promise(r=>server.listen(0,'127.0.0.1',r));
const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [320,390,1440]){
  const page=await browser.newPage({viewport:{width,height:700},isMobile:width<500,hasTouch:width<500});
  const errors=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('body[data-ready=yes]').waitFor({timeout:5000});
  const high={value:'15',focus:true,pref:15},low={value:'9',focus:true,pref:9};
  assert.deepEqual(await page.evaluate(()=>window.appearanceFieldCheck()),{high,clamped:high,invalid:high,low,clampedLow:low});
  const ask=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByRole('button',{name:'Sor',exact:true}).click();};
  const answer=()=>page.locator('#answer').textContent();
  const submitPanel=input=>page.evaluate(text=>{
    document.querySelector('form input').value=text;document.querySelector('form').requestSubmit();
  },input);
  const askPanel=async(input,pattern)=>{
    const before=await page.evaluate(()=>window.fixture.instrumentSnapshot());
    // Dispatch the actual submit handler without moving focus as a user click would.
    await submitPanel(input);
    assert.match(await answer(),pattern,input);
    assert.deepEqual(await page.evaluate(()=>window.fixture.instrumentSnapshot()),before);
  };
  const checkWide=async(expected)=>{
    const before=await page.evaluate(()=>window.chartWideSnapshot());
    await submitPanel('Grafik geniş görünümde mi?');
    assert.match(await answer(),expected);
    assert.deepEqual(await page.evaluate(()=>window.chartWideSnapshot()),before);
  };
  await checkWide(/Geniş grafik görünümü ayarı kapalı/);
  const wideButton=page.locator('#chart-wide');
  await wideButton.click();
  await checkWide(/Geniş grafik görünümü ayarı açık/);
  await wideButton.evaluate(el=>el.setAttribute('aria-pressed','false'));
  await checkWide(/ayarını doğrulayamadım/);
  await wideButton.evaluate(el=>el.setAttribute('aria-pressed','true'));
  await page.evaluate(()=>document.getElementById('terminal-grid').classList.remove('chart-wide'));
  await checkWide(/ayarını doğrulayamadım/);
  await page.evaluate(()=>document.getElementById('terminal-grid').classList.add('chart-wide'));
  await page.evaluate(()=>document.getElementById('terminal').classList.add('chart-focus'));
  await checkWide(/ayarı açık.*odak görünümünden ayrı/);
  await page.evaluate(()=>document.getElementById('terminal').classList.remove('chart-focus'));
  await wideButton.click();
  await checkWide(/Geniş grafik görünümü ayarı kapalı/);
  const wideOn='Grafiğin geniş görünümünü aç',wideOff='Geniş görünümü kapat';
  const wideState=()=>page.evaluate(()=>window.chartWideSnapshot());
  await submitPanel(wideOn);assert.equal(await answer(),'Geniş grafik görünümünü açtım.');
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('adam-chart-display-v1'))),{height:450,wide:true});
  const verifiedWide=await wideState();
  await submitPanel(wideOn);assert.match(await answer(),/zaten açıktı/);
  assert.deepEqual(await wideState(),verifiedWide);
  for(const input of ['Geniş görünümü kapatma','Geniş görünümü kapat ve BTC aç','“Geniş görünümü kapat”']){
    await submitPanel(input);assert.deepEqual(await wideState(),verifiedWide);
  }
  await page.evaluate(()=>window.wideFixtureFaults({shift:true}));
  await submitPanel(wideOff);assert.match(await answer(),/Ayara dokunmadım/);
  assert.deepEqual(await wideState(),verifiedWide);
  await page.evaluate(()=>window.wideFixtureFaults({deny:true}));
  await submitPanel(wideOff);assert.match(await answer(),/kapattım.*kaydedildiğini doğrulayamadım/);
  assert.equal((await wideState()).wideChart,false);
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('adam-chart-display-v1')).wide),true);
  await page.evaluate(()=>window.wideFixtureFaults());
  await wideButton.evaluate(el=>{el.disabled=true;});
  await submitPanel(wideOn);assert.match(await answer(),/Ayara dokunmadım/);
  assert.equal((await wideState()).wideChart,false);
  await wideButton.evaluate(el=>{el.disabled=false;});
  await submitPanel(wideOn);assert.equal(await answer(),'Geniş grafik görünümünü açtım.');
  await submitPanel(wideOff);assert.equal(await answer(),'Geniş grafik görünümünü kapattım.');
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('adam-chart-display-v1'))),{height:450,wide:false});
  const heightCases=[
    [{},/yüksekliği: 372 CSS piksel/],
    [{height:310,custom:true},/310 CSS piksel.*yükseklik ayarı: 450 CSS piksel/],
    [{height:266,fitted:true},/266 CSS piksel.*Ekrana sığdırma etkin/],
    [{height:0},/yüksekliğini doğrulayamadım/],
    [{stale:true},/yüksekliğini doğrulayamadım/],
    [{hidden:true},/yüksekliğini doğrulayamadım/],
    [{pairedView:true},/yüksekliğini doğrulayamadım/],
  ];
  for(const [config,expected] of heightCases){
    await page.evaluate(options=>window.chartHeightFixture(options),config);
    const before=await page.evaluate(()=>window.chartHeightSnapshot());
    await submitPanel('Grafiğin yüksekliği kaç piksel?');
    assert.match(await answer(),expected);
    assert.deepEqual(await page.evaluate(()=>window.chartHeightSnapshot()),before);
  }
  await page.evaluate(()=>window.chartHeightFixture({custom:true, height:450}));
  await submitPanel(wideOn);
  const measure=()=>page.evaluate(()=>window.chartHeightSnapshot());
  let priorHeight=await measure();
  await page.evaluate(()=>window.staleHeightEdit());
  await submitPanel('Grafiğin yüksekliğini 480 piksel yap');
  assert.match(await answer(),/Ayara dokunmadım/);
  assert.deepEqual(await measure(),priorHeight);
  for(const value of [279,1401]){
    await submitPanel('Grafiğin yüksekliğini '+value+' piksel yap');
    assert.match(await answer(),/280–1400.*Ayara dokunmadım/);
    assert.deepEqual(await measure(),priorHeight);
  }
  await submitPanel('Grafiğin yüksekliğini 480 piksel yap');
  await submitPanel('Grafik yüksekliğini 480 px yap');
  assert.match(await answer(),/zaten 480 CSS piksel/);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('adam-chart-display-v1'))),{height:480,wide:true});
  await submitPanel('Grafiğin yüksekliğini 900 piksel yap');
  assert.match(await answer(),/900 CSS piksel yaptım.*grafik alanı: 650 CSS piksel/);
  await page.evaluate(()=>window.wideFixtureFaults({deny:true}));
  await submitPanel('Grafiğin yüksekliğini 500 piksel yap');
  assert.match(await answer(),/500 CSS piksel yaptım.*kaydedildiğini doğrulayamadım/);
  await page.evaluate(()=>window.wideFixtureFaults());
  await page.evaluate(()=>{document.getElementById('stage').style.height='371.6px';});
  let chosenHeight=await measure();
  const autoHeight='Grafiğin yüksekliğini otomatiğe al';
  await submitPanel('Grafiğin yüksekliğini otomatiğe alma');
  assert.deepEqual(await measure(),chosenHeight);
  await page.evaluate(()=>window.staleHeightEdit());
  await submitPanel(autoHeight);assert.match(await answer(),/Ayara dokunmadım/);
  assert.deepEqual(await measure(),chosenHeight);
  await submitPanel(autoHeight);
  assert.match(await answer(),/otomatiğe aldım.*Geniş görünüm ayarı değişmedi.*372 CSS piksel/);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('adam-chart-display-v1'))),{height:null,wide:true});
  assert(await page.evaluate(()=>!document.getElementById('terminal').classList.contains('mw-sized')));
  assert(await page.evaluate(()=>window.chartWideSnapshot().wideChart));
  chosenHeight=await measure();
  await submitPanel(autoHeight);assert.match(await answer(),/zaten otomatik/);
  assert.deepEqual(await measure(),chosenHeight);
  await submitPanel(wideOff);
  await page.evaluate(()=>window.chartHeightFixture());
  const fullscreenQuestion='Grafik tam ekranda mı?';
  const askFullscreen=async(expected)=>{
    const before=await page.evaluate(()=>window.fullscreenSnapshot());
    await submitPanel(fullscreenQuestion);
    assert.match(await answer(),expected);
    assert.deepEqual(await page.evaluate(()=>window.fullscreenSnapshot()),before);
  };
  await askFullscreen(/ne tam ekran ne de odak görünümünde/);
  const exitQuestion='Grafiği tam ekrandan çıkar';
  await submitPanel(exitQuestion);assert.match(await answer(),/zaten normal görünümde/);
  await page.evaluate(()=>window.fixtureFallbackFocus());
  await submitPanel('Grafiği tam ekrandan çıkarma');
  assert(await page.evaluate(()=>window.fullscreenSnapshot().focus));
  await submitPanel('Grafiği tam ekrandan çıkar ve BTC aç');
  assert(await page.evaluate(()=>window.fullscreenSnapshot().focus));
  await page.evaluate(()=>window.delayFullscreenScope());
  await submitPanel(exitQuestion);
  assert.match(await answer(),/Görünüme dokunmadım/);
  assert(await page.evaluate(()=>window.fullscreenSnapshot().focus));
  await submitPanel(exitQuestion);
  assert.match(await answer(),/odak görünümünden çıktı/);
  assert(await page.evaluate(()=>!window.fullscreenSnapshot().focus&&
    !document.body.classList.contains('chart-focus-open')&&!document.getElementById('terminal').hasAttribute('aria-modal')));

  await page.evaluate(()=>document.getElementById('terminal').classList.add('chart-focus'));
  await askFullscreen(/odak görünümünde; tarayıcının tam ekran modu değil/);
  await page.evaluate(()=>document.getElementById('terminal').classList.remove('chart-focus'));
  if(width===1440){
    const button=page.locator('#fixture-fullscreen');
    await button.click();
    await page.waitForFunction(()=>window.fullscreenSnapshot().owner==='terminal');
    await page.evaluate(()=>{
      // Focus inside the fullscreen owner before taking the read-only snapshot.
      const element=document.fullscreenElement;
      element.tabIndex=-1;
      element.focus();
    });
    await askFullscreen(/tarayıcının tam ekran modunda/);
    await page.evaluate(()=>{document.exitFullscreen=async()=>{throw Error('fixture denied');};});
    await submitPanel(exitQuestion);
    await page.waitForFunction(()=>document.getElementById('answer').textContent.includes('çıktığını doğrulayamadım'));
    assert.equal(await page.evaluate(()=>window.fullscreenSnapshot().owner),'terminal');
    await page.evaluate(()=>{delete document.exitFullscreen;});
    await submitPanel(exitQuestion);
    await page.waitForFunction(()=>document.getElementById('answer').textContent.includes('Grafik tam ekrandan çıktı.'));
    assert.equal(await page.evaluate(()=>window.fullscreenSnapshot().owner),null);
    await button.evaluate(el=>el.dataset.target='other');
    await button.click();
    await page.waitForFunction(()=>window.fullscreenSnapshot().owner==='fixture-other');
    await page.evaluate(()=>{
      // Focus inside the fullscreen owner before taking the read-only snapshot.
      const element=document.fullscreenElement;
      element.tabIndex=-1;
      element.focus();
    });
    await askFullscreen(/Tam ekranda grafik değil, başka bir öğe var/);
    await submitPanel(exitQuestion);
    assert.match(await answer(),/Başka bir öğe tam ekranda. Ona dokunmadım/);
    assert.equal(await page.evaluate(()=>window.fullscreenSnapshot().owner),'fixture-other');
    await page.evaluate(()=>document.exitFullscreen());
  }
  await page.evaluate(()=>Object.defineProperty(document,'fullscreenElement',{configurable:true,value:undefined}));
  await askFullscreen(/tam ekran durumunu doğrulayamadım/);
  await page.evaluate(()=>{delete document.fullscreenElement;});
  await askFullscreen(/ne tam ekran ne de odak görünümünde/);
  await askPanel('Şu anda hangi yan panel açık?',/Açık grafik yan paneli yok/);
  await askPanel('Veri penceresi açık mı?',/Veri penceresi kapalı/);
  assert.equal(await page.evaluate(()=>window.fixture.instrumentShow('data-window')),true);
  const openedPanel=await page.evaluate(()=>window.fixture.instrumentSnapshot());
  assert.deepEqual(openedPanel.openers,['data-window']);
  assert.equal(openedPanel.modal,width<1280);
  await askPanel('Hangi yan panel açık?',/Açık grafik yan paneli: Veri penceresi/);
  await askPanel('Veri penceresi açık mı?',/Veri penceresi açık/);
  await askPanel('Nesne ağacı açık mı?',/Nesne ağacı kapalı/);
  await page.evaluate(()=>window.fixture.instrumentCorrupt(false));
  await askPanel('Veri penceresi açık mı?',/doğrulayamadım/);
  await page.evaluate(()=>window.fixture.instrumentCorrupt(true));
  assert.equal(await page.evaluate(()=>window.fixture.instrumentShow('calendar')),true);
  await askPanel('Hangi yan panel açık?',/Açık grafik yan paneli: Ekonomik takvim/);
  await askPanel('Veri penceresi kapalı mı?',/Veri penceresi kapalı/);
  await page.evaluate(()=>window.fixture.instrumentClose());
  await page.evaluate(()=>window.fixture.instrumentCorrupt(true));
  await askPanel('Hangi yan panel açık?',/doğrulayamadım/);
  await page.evaluate(()=>window.fixture.instrumentCorrupt(false));
  await askPanel('Hangi yan panel açık?',/Açık grafik yan paneli yok/);
  await page.evaluate(()=>window.fixture.instrumentDrawer(true));
  await askPanel('Hangi yan panel açık?',/Çalışma alanı çekmecesi açık/);
  await page.evaluate(()=>window.fixture.instrumentDrawer(false));
  const closePanel='Veri penceresini kapat';
  const afterPanel=()=>page.evaluate(()=>window.fixture.instrumentSnapshot());
  const dismissCalls=()=>page.evaluate(()=>window.fixture.instrumentDismissCalls());
  const initialDismisses=await dismissCalls();
  await askPanel(closePanel,/Veri penceresi zaten kapalı/);
  await page.evaluate(()=>window.fixture.instrumentShow('data-window'));
  await askPanel('Nesne ağacını kapat',/Başka bir panel açık: Veri penceresi.*açık bıraktım/);
  await askPanel('Veri penceresini kapatma',/Panel kapatmadım/);
  await askPanel('Veri penceresini kapat ve takvimi aç',/Panel kapatmadım/);
  await askPanel('"Veri penceresini kapat"',/Panel kapatmadım/);
  await page.evaluate(()=>window.fixture.instrumentCorrupt(false));
  await askPanel(closePanel,/paneli doğrulayamadım/);
  await page.evaluate(()=>{window.fixture.instrumentCorrupt(true);window.fixture.instrumentShiftBeforeClose('calendar');});
  await submitPanel(closePanel);assert.match(await answer(),/paneli doğrulayamadım/);
  assert.deepEqual((await afterPanel()).openers,['calendar']);
  assert.equal(await dismissCalls(),initialDismisses);
  await page.evaluate(()=>{window.fixture.instrumentShow('data-window');window.fixture.instrumentBlockDismiss(true);});
  await askPanel(closePanel,/panelin kapandığını doğrulayamadım/);
  assert.equal(await dismissCalls(),initialDismisses+1);
  await page.evaluate(()=>window.fixture.instrumentBlockDismiss(false));
  const chartBeforePanel=await afterPanel();
  await submitPanel(closePanel);assert.match(await answer(),/Veri penceresi kapatıldı/);
  const closedPanel=await afterPanel();
  for(const field of ['chartShows','request','symbol','interval'])assert.equal(closedPanel[field],chartBeforePanel[field]);
  assert.equal(closedPanel.open,false);
  assert.deepEqual(closedPanel.openers,[]);
  assert.equal(await dismissCalls(),initialDismisses+2);
  await askPanel(closePanel,/zaten kapalı/);
  assert.equal(await dismissCalls(),initialDismisses+2);
  const pairPrompt='Yan yana hangi grafikler açık?';
  const expectPair=async(pattern,prompt=pairPrompt)=>{
    const before=await page.evaluate(()=>window.fixture.pairEvidence());
    await ask(prompt);assert.match(await answer(),pattern);
    assert.deepEqual(await page.evaluate(()=>window.fixture.pairEvidence()),before);
  };
  const pairWhy='Eş grafik neden boş?', pairCount='Eş grafikte kaç mum eşleşti?', pairSources='Eş grafiğin veri kaynağı ne?';
  const pairAlignment='Yan yana grafikler birlikte mi kayıyor?';
  await expectPair(/eş grafik açık değil/);
  await expectPair(/eş grafik açık değil/,pairWhy);
  await expectPair(/eş grafik açık değil/,pairCount);
  await expectPair(/eş grafik açık değil/,pairSources);
  await expectPair(/eş grafik açık değil/,pairAlignment);
  await page.evaluate(()=>{window.fixture.pairData('loading');window.fixture.pairRender(true);});
  await expectPair(/mumları hâlâ yükleniyor/,pairWhy);
  await page.evaluate(()=>window.fixture.pairChoose('BTC/USD'));
  await expectPair(/iki grafiği doğrulayamadım/,pairWhy);
  await page.evaluate(()=>{window.fixture.pairChoose('');window.fixture.pairData('error');window.fixture.pairRender(true);});
  await expectPair(/mum verisine ulaşılamadı/,pairWhy);
  await page.evaluate(()=>{window.fixture.pairOnline(false);window.fixture.pairRender(true);});
  await expectPair(/Tarayıcı çevrimdışı/,pairWhy);
  await page.evaluate(()=>{window.fixture.pairOnline(true);window.fixture.pairData('ready',7);window.fixture.pairRender(true);});
  await expectPair(/Eşleşen mum: 7; en az 12 gerekiyor/,pairWhy);
  await expectPair(/Eşleşen mum: 7.*en az 12 gerekiyor/,pairCount);
  await page.evaluate(()=>{window.fixture.pairData('ready');window.fixture.pairRendererError(true);window.fixture.pairRender(true);});
  await expectPair(/Karşılaştırma grafiği açılamadı/,pairWhy);
  await page.evaluate(()=>{window.fixture.pairRendererError(false);window.fixture.pairData('loading');window.fixture.pairRender(true);});
  await expectPair(/iki grafiği doğrulayamadım/);
  await page.evaluate(()=>{window.fixture.pairData('ready');window.fixture.pairRender(true);});
  await expectPair(/XAU\/USD \/ EUR\/USD · 5 dk/);
  await expectPair(/Ana grafik: XAU\/USD · Biquote.*\nEş grafik: EUR\/USD · Biquote.*\nİkisi aynı veri kaynağını/,pairSources);
  await expectPair(/aynı açılış zamanına sahip mumları eşleştiriyor.*ayrı ayrı kayar ve yakınlaşır/,pairAlignment);
  await page.evaluate(()=>window.fixture.pairMode(false));
  await expectPair(/hizasını doğrulayamadım/,pairAlignment);
  await page.evaluate(()=>window.fixture.pairMode(true));
  await expectPair(/grafik de şu anda görünüyor.*Önceki denemede/,pairWhy);
  await expectPair(/Karşılaştırmaya yüklenen eşleşen mum: 42.*\nMum açılışları \(UTC\): \d{4}-\d{2}-\d{2} \d{2}:\d{2} → /,pairCount);
  assert.doesNotMatch(await answer(),/boşluk|canlı/);
  await page.evaluate(()=>{window.fixture.pairTiny();window.fixture.pairRender(true);});
  assert.equal(await page.locator('#pair-performance').textContent(),'XAU/USD %0 · EUR/USD −<%0,01 · aynı zaman aralığı');
  await page.evaluate(()=>{window.fixture.pairGap();window.fixture.pairRender(true);});
  await expectPair(/eşleşen mum: 41.*\n.*UTC.*\nEşleşen mumlar arasındaki boşluk: 1/,pairCount);

  await page.evaluate(()=>window.fixture.pairChoose('BTC/USD'));
  await expectPair(/iki grafiği doğrulayamadım/);
  await page.evaluate(()=>window.fixture.pairRender(true));
  await expectPair(/XAU\/USD \/ BTC\/USD · 5 dk/);
  await page.evaluate(()=>{window.fixture.pairSource('Kraken');window.fixture.pairRender(true);});
  await expectPair(/Eş grafik: BTC\/USD · Kraken.*\nVeri kaynakları farklı/, 'Eş grafikte iki fiyat aynı kaynaktan mı?');
  await page.evaluate(()=>{window.fixture.pairSource('unverified-source');window.fixture.pairRender(true);});
  await expectPair(/Eş grafik: BTC\/USD · doğrulanamadı.*\nKaynakların aynı olup olmadığını doğrulayamadım/,pairSources);
  assert.doesNotMatch(await answer(),/unverified-source/);
  await page.evaluate(()=>{window.fixture.pairSource('biquote');window.fixture.shiftTab();});
  await expectPair(/iki grafiği doğrulayamadım/);
  await expectPair(/iki grafiği doğrulayamadım/,pairCount);
  await expectPair(/iki grafiği doğrulayamadım/,pairSources);
  await expectPair(/iki grafiği doğrulayamadım/,pairAlignment);
  await page.evaluate(()=>window.fixture.pairRender(true));
  await expectPair(/XAU\/USD \/ BTC\/USD · 5 dk/);
  await page.evaluate(()=>window.fixture.pairRender(false));
  await expectPair(/eş grafik açık değil/);
  await ask('basamaklı çizgiye geç');
  assert.equal(await page.locator('canvas').getAttribute('data-type'),'stepped');
  const beforeTypeQuestion=await page.evaluate(()=>window.fixture.appearanceReadState());
  await ask('Hangi grafik türündeyiz?');assert.match(await answer(),/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.redraw());
  await ask('Grafik türü ne?');assert.match(await answer(),/Etkin grafik türü: Basamaklı çizgi/);
  assert.deepEqual(await page.evaluate(()=>window.fixture.appearanceReadState()),beforeTypeQuestion);
  await ask('Heikin Ashi aç');
  await page.evaluate(()=>window.fixture.redraw());
  await ask('Hangi grafik türündeyiz?');assert.match(await answer(),/Heikin Ashi.*\n.*gerçek açılış ve kapanış fiyatlarını birebir göstermez/);
  await page.locator('#chart-types select').evaluate(el=>{el.value='candles';});
  await ask('Grafik türü ne?');assert.match(await answer(),/kullanılamıyor/);
  await ask('basamaklı çizgiye geç');
  await page.evaluate(()=>{window.fixture.redraw();window.fixture.setPaired(true);});
  await ask('Grafik türü ne?');assert.match(await answer(),/kullanılamıyor/);
  await ask('Heikin Ashi aç, sonra grafik türünü doğrula');assert.match(await answer(),/kullanılamıyor/);
  assert.equal(await page.locator('canvas').getAttribute('data-type'),'stepped');
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.typeMode(true);});
  const typeChanges=()=>page.evaluate(()=>window.fixture.typeChanges());
  const n=await typeChanges();
  await ask('Heikin Ashi aç, sonra grafik türünü doğrula');
  assert.match(await answer(),/Değiştirdim ve doğruladım.*\nEtkin grafik türü: Heikin Ashi.*\n.*birebir göstermez/);
  assert.equal(await typeChanges(),n+1);
  await ask('Heikin Ashi aç, sonra grafik türü ne?');
  assert.match(await answer(),/^Etkin grafik türü: Heikin Ashi/);
  assert.equal(await typeChanges(),n+1);
  await page.evaluate(()=>window.fixture.typeMode(false));
  await ask('Grafik türünü mum yap, sonra hangi grafik türündeyiz?');
  assert.match(await answer(),/aynı grafikte doğrulayamadım/);
  assert.equal(await page.locator('canvas').getAttribute('data-type'),'candles');
  await page.evaluate(()=>{window.fixture.redraw();window.fixture.typeMode(true,true);});
  await ask('Çizgi grafiğe geç, sonra grafik türünü doğrula');
  assert.match(await answer(),/aynı grafikte doğrulayamadım/);
  await page.evaluate(()=>{window.fixture.typeMode(false);window.fixture.clearFrame();});

  const askDiff=async pattern=>{
    const before=await page.evaluate(()=>window.fixture.appearanceReadState());
    await ask('Hangi grafik ayarları varsayılandan farklı?');assert.match(await answer(),pattern);
    assert.deepEqual(await page.evaluate(()=>window.fixture.appearanceReadState()),before);
  };
  const askColor=async(prompt,pattern)=>{
    const before=await page.evaluate(()=>window.fixture.appearanceReadState());
    await ask(prompt);assert.match(await answer(),pattern);
    assert.deepEqual(await page.evaluate(()=>window.fixture.appearanceReadState()),before);
  };
  await askColor('Izgara rengi ne?',/^Izgara rengi: #24262a$/);
  await askDiff(/varsayılanlarla aynı/);
  await page.evaluate(()=>window.fixture.appearanceDrift(true));
  await askDiff(/etkin görünüm ayarlarını doğrulayamadım/);
  await askColor('Izgara rengi ne?',/etkin rengini doğrulayamadım/);
  await page.evaluate(()=>window.fixture.appearanceDrift(false));
  await ask('ızgarayı kapat');let prefs=await page.evaluate(()=>window.fixture.prefs());
  assert(!prefs.horizontalGrid&&!prefs.verticalGrid);
  await askColor('Izgara rengi ne?',/#24262a.*\n.*yatay ve dikey ızgara kapalı/);
  await ask('ızgarayı açma');assert.deepEqual(await page.evaluate(()=>window.fixture.prefs()),prefs);
  await ask('Eksen yazı boyutunu 13 yap');
  assert.equal(await page.evaluate(()=>window.fixture.prefs().axisLabelSize),13);
  await ask('yatay ızgarayı aç');
  const readPrefs=()=>page.evaluate(()=>window.fixture.appearanceReadState());
  const beforeRead=await readPrefs();
  await ask('Eksen yazı boyutu kaç?');assert.match(await answer(),/Eksen yazı boyutu: 13 px/);
  await ask('Izgara açık mı?');assert.match(await answer(),/Yatay ızgara: Açık\nDikey ızgara: Kapalı/);
  await askDiff(/Dikey ızgara: Kapalı \(varsayılan: Açık\).*\nEksen yazı boyutu: 13 px \(varsayılan: 12 px\)/);
  assert.doesNotMatch(await answer(),/Yatay ızgara|SMA/);
  await ask('Son fiyat çizgisi açık mı?');assert.match(await answer(),/Son fiyat çizgisi: Açık/);
  await ask('Grafiğin saat dilimi ne?');assert.match(await answer(),/saat dilimi: UTC/);
  await page.evaluate(()=>window.fixture.setPaired(true));
  await ask('Eksen yazı boyutu kaç?');assert.match(await answer(),/kullanılamıyor/);
  await askDiff(/kullanılamıyor/);
  await askColor('Izgara rengi ne?',/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.setPaired(false));
  await ask('Izgara açık mı ve kapat');
  assert.deepEqual(await readPrefs(),beforeRead);
  const expectScale=async(prompt,pattern)=>{
    const before=await page.evaluate(()=>window.fixture.scaleReadState());
    await ask(prompt);assert.match(await answer(),pattern);
    assert.deepEqual(await page.evaluate(()=>window.fixture.scaleReadState()),before);
  };
  await expectScale('Fiyat ölçeği otomatik mi?',/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.redraw());
  await expectScale('Fiyat ölçeği otomatik mi?',/otomatik ayarlanıyor/);
  const axisRange='Grafikte görünen fiyat aralığı ne?';
  await expectScale('Grafiğin fiyat ölçeği otomatik mi?',/otomatik ayarlanıyor/);
  await expectScale('Grafiğin fiyat ekseni hangi aralıkta?',/Görünen fiyat ekseni: 6 → 12/);
  await expectScale(axisRange,/Görünen fiyat ekseni: 6 → 12 \(otomatik\).*\n.*mumların en düşük ve en yüksek fiyatları değil/s);
  await page.evaluate(()=>window.fixture.manualScale());
  await expectScale('Fiyat ekseni elle mi ayarlı?',/elle ayarlanmış/);
  await expectScale(axisRange,/Görünen fiyat ekseni: 7 → 11 \(elle ayarlı\)/);
  await page.evaluate(()=>{document.getElementById('pair-compare').open=true;});
  await expectScale(axisRange,/kullanılamıyor/);
  await page.evaluate(()=>{document.getElementById('pair-compare').open=false;});
  await page.evaluate(()=>window.fixture.setFrameMismatch());
  await expectScale('Fiyat ölçeği otomatik mi?',/kullanılamıyor/);
  await expectScale(axisRange,/kullanılamıyor/);
  await page.evaluate(()=>{window.fixture.redraw();window.fixture.staleScale();});
  await expectScale('Fiyat ölçeği otomatik mi?',/kullanılamıyor/);
  await ask('fiyat eksenini sıfırla');
  await expectScale('Fiyat ölçeği otomatik mi?',/otomatik ayarlanıyor/);
  const resetAndCheck='Fiyat ölçeğini sıfırla, sonra fiyat ölçeği otomatik mi?';
  await expectScale(resetAndCheck,/zaten otomatikti/);
  await page.evaluate(()=>{window.fixture.manualScale();window.fixture.setPaired(true);});
  await expectScale(resetAndCheck,/kullanılamıyor/);
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.drawingMode(true);});
  await expectScale(resetAndCheck,/kullanılamıyor/);
  await page.evaluate(()=>{window.fixture.drawingMode(false);window.fixture.staleScale();});
  await expectScale(resetAndCheck,/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.redraw());
  await ask(resetAndCheck);
  assert.match(await answer(),/sıfırladım ve doğruladım.*\n.*otomatik ayarlanıyor/);
  const confirmed=await page.evaluate(()=>window.fixture.scaleReadState());
  assert.equal(confirmed.manualPriceRange,null);
  assert.equal(confirmed.frame.manualScale,false);
  for(const mode of ['skip','tab']){
    await page.evaluate(mode=>{window.fixture.manualScale();window.fixture.scaleDraw(mode);},mode);
    await ask(resetAndCheck);
    assert.match(await answer(),/Aynı grafikte otomatik ölçeği doğrulayamadım/);
    await page.evaluate(()=>window.fixture.redraw());
  }
  await expectScale('Grafikte kaç mum görünüyor?',/mum çizilmiyor/);
  await ask('mum grafiğine geç');
  await expectScale('Grafikte kaç mum görünüyor?',/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.candleSample(true));
  await expectScale('Grafikte kaç mum görünüyor?',/mumlar: 4 · Kapanmış: 3 · Oluşan: 1/);
  await expectScale('Ekranda kaç kapanmış mum var?',/kapanmış: 3$/);
  await page.evaluate(()=>window.fixture.manualScale());
  await expectScale('Grafikte kaç mum görünüyor?',/mumlar: 3 · Kapanmış: 2 · Oluşan: 1/);
  await page.evaluate(()=>{window.fixture.candleSample(false);window.fixture.staleScale();});
  await expectScale('Grafikte kaç mum görünüyor?',/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.redraw());
  await expectScale('Grafikte kaç mum görünüyor?',/mumlar: 2 · Kapanmış: 2$/);
  await ask('basamaklı çizgiye geç');
  await page.evaluate(()=>window.fixture.dropSample());
  await ask('fiyat eksenini sıfırla');
  const expectChartLoad=async(prompt,pattern)=>{
    const before=await page.evaluate(()=>window.fixture.loadReadState());
    await ask(prompt);assert.match(await answer(),pattern);
    assert.deepEqual(await page.evaluate(()=>window.fixture.loadReadState()),before);
  };
  await page.evaluate(()=>window.fixture.feed('loading'));
  await expectChartLoad('Grafik niye yüklenmedi?',/hâlâ yükleniyor/);
  await page.evaluate(()=>window.fixture.feed('error','timeout'));
  await expectChartLoad('Mumlar neden gelmedi?',/yükleyemedi.*\n.*zamanında göndermedi/);
  await page.evaluate(()=>window.fixture.feed('error','limited'));
  await expectChartLoad('Grafik neden açılmadı?',/isteklere geçici sınır/);
  await page.evaluate(()=>window.fixture.feed('ready','older',true));
  await expectChartLoad('Mumlar neden güncellenmiyor?',/son kabul edilen mumları gösteriyor.*\n.*daha eskiydi/);
  await page.evaluate(()=>window.fixture.feed('ready','browser',true,false));
  await expectChartLoad('Mumlar neden güncellenmiyor?',/çevrimdışı olduğunu bildiriyor/);
  await page.evaluate(()=>window.fixture.feed('error','<raw provider text>'));
  await expectChartLoad('Grafik niye yüklenmedi?',/kesin bir neden doğrulayamadım/);
  assert.doesNotMatch(await answer(),/raw provider text/);
  await page.evaluate(()=>window.fixture.feed('ready'));
  await expectChartLoad('Grafik niye yüklenmedi?',/şu anda yüklü/);
  const retryPrompt='Grafik yüklenemedi, aynı grafiği tekrar dene';
  const retryStatus='Son yeniden deneme ne oldu?';
  await expectChartLoad(retryStatus,/doğrulanmış bir ADAM yeniden deneme sonucu yok/);

  const retryOptions=()=>page.evaluate(()=>window.fixture.retryOptions());
  const expectLoadAnswer=async pattern=>await page.waitForFunction(expression=>new RegExp(expression).test(document.querySelector('#answer').textContent),pattern.source);
  await ask(retryPrompt);assert.match(await answer(),/Yeniden yüklemedim/);
  await page.evaluate(()=>window.fixture.feed('error','timeout'));
  await ask('Grafiği yeniden yükleme');assert.match(await answer(),/yeniden yüklemedim/);
  await ask('Grafiği yeniden yükle ve XAUUSD aç');assert.match(await answer(),/yeniden yüklemedim/);
  await ask('"Bu grafiği tekrar dene"');assert.match(await answer(),/yeniden yüklemedim/);
  await page.evaluate(()=>window.fixture.feed('error','network',false,false));
  await ask(retryPrompt);assert.match(await answer(),/çevrimdışı/);
  await page.evaluate(()=>{window.fixture.feed('error','limited');window.fixture.retryLimit(true);});
  await ask(retryPrompt);assert.match(await answer(),/istekleri hâlâ sınırlıyor/);
  await page.evaluate(()=>{window.fixture.retryLimit(false);window.fixture.feed('error','timeout');});
  for(const [flag,start,end] of [
    ['setPaired',true,false],['drawingMode',true,false],['retryUpload',true,false],
    ['retryView','image','bars'],['retryLens','15','5'],['retryReplay',true,false],['retrySource','CSV','biquote']
  ]){
    await page.evaluate(([key,value])=>window.fixture[key](value),[flag,start]);
    await ask(retryPrompt);assert.match(await answer(),/yeniden yüklenemez/);
    await page.evaluate(([key,value])=>window.fixture[key](value),[flag,end]);
  }
  await page.evaluate(()=>window.fixture.retryShiftBefore());
  await ask(retryPrompt);assert.match(await answer(),/Grafik değişti. Yeniden denemedim/);
  assert.deepEqual(await retryOptions(),[]);
  await ask(retryPrompt);assert.match(await answer(),/mumları yeniden yükleniyor/);
  await ask(retryPrompt);assert.match(await answer(),/mumları yeniden yükleniyor/);
  assert.deepEqual(await retryOptions(),[{remember:false,retry:true}]);
  await page.evaluate(()=>{window.fixture.retryAnalysis('gap');window.fixture.retryFinish('ready');});
  await expectLoadAnswer(/XAU\/USD · 5 dk · .*aynı grafikte mumlar yüklendi/);
  assert.match(await answer(),/mum dizisinde hâlâ boşluk var/);
  await expectChartLoad('Grafik neden yüklenmedi?',/şu anda yüklü/);
  await expectChartLoad(retryStatus,/XAU\/USD · 5 dk · .*son yeniden denemesinde mumlar yüklendi[\s\S]*Yeni analiz için hazır değil/);
  await page.evaluate(()=>window.fixture.retryAnalysis('ready'));
  await expectChartLoad(retryStatus,/Güncel mumlar yeni analize hazır. Analiz başlatmadım/);
  assert.deepEqual(await retryOptions(),[{remember:false,retry:true}]);
  console.log('Verified retry load and independent analysis readiness at',width);
  await page.evaluate(()=>window.fixture.shiftTab());
  await expectChartLoad(retryStatus,/sonucu yok/);
  await page.evaluate(()=>window.fixture.shiftTab());
  await expectChartLoad(retryStatus,/mumlar yüklendi/);
  await page.evaluate(()=>window.fixture.staleScale());
  await expectChartLoad(retryStatus,/sonucu yok/);

  await page.evaluate(()=>window.fixture.feed('error','timeout'));
  await ask(retryPrompt);
  await page.evaluate(()=>window.fixture.retryFinish('ready','wrong-source'));
  await expectLoadAnswer(/mumların yüklendiğini doğrulayamadım/);
  await expectChartLoad('Grafiği yeniden denediğinde ne oldu?',/son yeniden denemesinde mumların yüklendiğini doğrulayamadım/);

  await page.evaluate(()=>window.fixture.feed('error','timeout'));
  await ask(retryPrompt);
  await page.evaluate(()=>{window.fixture.shiftTab();window.fixture.retryFinish('ready');});
  await expectLoadAnswer(/doğrulamadan grafik değişti/);
  await expectChartLoad(retryStatus,/sonucu yok/);

  await page.evaluate(()=>window.fixture.feed('error','timeout'));
  await ask(retryPrompt);
  await page.evaluate(()=>window.fixture.retryFinish('error'));
  await expectLoadAnswer(/mumların yüklendiğini doğrulayamadım/);
  await page.evaluate(()=>{window.fixture.feed('error','timeout');window.fixture.shiftTab();});
  await ask(retryPrompt);
  await page.evaluate(()=>{window.fixture.retryStop();window.fixture.retryFinish('ready');});
  assert.equal(await answer(),'');
  await expectChartLoad(retryStatus,/sonucu yok/);
  await page.evaluate(()=>window.fixture.feed('error','timeout'));
  await ask(retryPrompt);
  await expectChartLoad(retryStatus,/yeniden denemesi hâlâ sürüyor/);
  await page.evaluate(()=>window.fixture.retryFinish('ready'));
  assert.match(await answer(),/yeniden denemesi hâlâ sürüyor/);
  await expectChartLoad('Grafiği yeniden denediğinde ne oldu?',/son yeniden denemesinde mumlar yüklendi/);
  assert.equal((await retryOptions()).length,6);

  await page.evaluate(()=>window.fixture.redraw());
  const expectRefresh=async(pattern,input='Otomatik yenileme açık mı?')=>{
    const before=await page.evaluate(()=>window.fixture.refreshSnapshot());
    await ask(input);assert.match(await answer(),pattern);
    assert.deepEqual(await page.evaluate(()=>window.fixture.refreshSnapshot()),before);
  };
  await expectRefresh(/yenilemeye uygun.*güncel olduğunu doğrulamaz/);
  await page.evaluate(()=>window.fixture.refreshTest({preference:false,pressed:false}));
  await expectRefresh(/^Otomatik yenileme: kapalı\.$/,'Grafiğin mumları otomatik yenileniyor mu?');
  await expectRefresh(/^Otomatik yenileme: kapalı\.$/,'Grafiğin otomatik yenilemesi açık mı?');
  await page.evaluate(()=>window.fixture.refreshTest({preference:true}));
  await expectRefresh(/ayarını doğrulayamadım/);
  await page.evaluate(()=>window.fixture.refreshTest({pressed:true,busy:true}));
  await expectRefresh(/isteği zaten sürüyor/);
  await page.evaluate(()=>window.fixture.refreshTest({busy:false,hidden:true}));
  await expectRefresh(/sekme görünür olana kadar/);
  await page.evaluate(()=>window.fixture.refreshTest({hidden:false,offset:12}));
  await expectRefresh(/Geçmiş mumlara bakarken/);
  await page.evaluate(()=>{window.fixture.refreshTest({offset:0});window.fixture.retryReplay(true);});
  await expectRefresh(/tekrarı sırasında/);
  await page.evaluate(()=>{window.fixture.retryReplay(false);window.fixture.retrySource('CSV');});
  await expectRefresh(/canlı mumlar otomatik yenilenmez/);
  await page.evaluate(()=>{window.fixture.retrySource('biquote');window.fixture.feed('ready',null,false,false);});
  await expectRefresh(/çevrimdışı/);
  await page.evaluate(()=>window.fixture.feed('loading'));
  await expectRefresh(/şu anda yükleniyor/);
  await page.evaluate(()=>{window.fixture.feed('error','timeout');window.fixture.retryLimit(true);});
  await expectRefresh(/otomatik kontrol için bekleniyor/);
  await page.evaluate(()=>window.fixture.retryLimit(false));
  await expectRefresh(/yeniden denemeye uygun.*geldiğini doğrulamadım/);
  await page.evaluate(()=>{window.fixture.feed('ready');window.fixture.setPaired(true);});
  await expectRefresh(/Eş grafik açık.*tek grafiğe dön/);
  await page.evaluate(()=>window.fixture.setPaired(false));
  const refreshEdit=async(input,pattern)=>{
    await ask(input);assert.match(await answer(),pattern,input);
    return page.evaluate(()=>window.fixture.refreshSnapshot());
  };
  const refreshBefore=await page.evaluate(()=>window.fixture.refreshSnapshot());
  const toggleOn='Otomatik yenilemeyi aç',toggleOff='Otomatik yenilemeyi kapat';
  assert.deepEqual(await refreshEdit(toggleOn,/zaten açıktı/),refreshBefore);
  assert.deepEqual(await refreshEdit('Otomatik yenilemeyi kapatma',/dokunmadım/),refreshBefore);
  assert.deepEqual(await refreshEdit('Otomatik yenilemeyi kapat ve grafiği değiştir',/dokunmadım/),refreshBefore);
  assert.deepEqual(await refreshEdit('"Otomatik yenilemeyi kapat"',/dokunmadım/),refreshBefore);
  await page.evaluate(()=>window.fixture.retryShiftBefore());
  assert.deepEqual(await refreshEdit(toggleOff,/Grafik veya yenileme ayarı değişti/),refreshBefore);
  const off=await refreshEdit(toggleOff,/yenilemeyi kapattım/);
  assert.deepEqual(off,{...refreshBefore,autoFollow:false,pressed:'false',refreshClicks:1,saved:'off'});
  assert.deepEqual(await refreshEdit(toggleOff,/zaten kapalıydı/),off);
  for(const [key,start,end] of [
    ['setPaired',true,false],['drawingMode',true,false],['retryUpload',true,false],['retryView','image','bars'],
    ['retryLens','15','5'],['retryReplay',true,false],['retrySource','CSV','biquote'],['pairOnline',false,true]
  ]){
    await page.evaluate(([name,value])=>window.fixture[name](value),[key,start]);
    const scope=await page.evaluate(()=>window.fixture.refreshSnapshot());
    assert.deepEqual(await refreshEdit(toggleOn,/Ayara dokunmadım/),scope);
    await page.evaluate(([name,value])=>window.fixture[name](value),[key,end]);
  }
  await page.evaluate(()=>window.fixture.refreshTest({denyStorage:true}));
  const on=await refreshEdit(toggleOn,/açtım.*Yeni mum geldiğini doğrulamadım.*kaydedildiğini doğrulayamadım/);
  assert.deepEqual(on,{...off,autoFollow:true,pressed:'true',refreshClicks:2});
  await page.evaluate(()=>window.fixture.refreshTest({denyStorage:false,shift:true}));
  await refreshEdit(toggleOff,/aynı grafikte doğrulayamadım/);
  const reon=await refreshEdit(toggleOn,/açtım.*Yeni mum geldiğini doğrulamadım/);
  assert.deepEqual(reon,{...on,refreshClicks:4,saved:'on'});
  await ask('Eksen yazı boyutunu 16 yap');
  assert.equal(await page.evaluate(()=>window.fixture.prefs().axisLabelSize),13);
  const readColorPrefs=()=>page.evaluate(()=>window.fixture.prefs());
  const candleTimes=()=>page.evaluate(()=>window.fixture.candleTimestamps());
  const zoneTimes=await candleTimes();
  for(const [mode,pattern] of [
    ['empty',/kilitli manuel çizim yok/],['local',/kilitli manuel çizim yok/],
    ['wrong',/manuel çizimlerini doğrulayamadım/],
    ['global',/tüm çizimleri gizle.*\n1\. Yatay çizgi\n2\. Trend çizgisi.*\nBu, çizimlerin tek tek kilitlendiği anlamına gelmez/]
  ]){
    await page.evaluate(value=>window.fixture.setupLocks(value),mode);
    const before=await page.evaluate(()=>window.fixture.readLocks());
    await ask('Grafikte kilitli çizimler hangileri?');assert.match(await answer(),pattern);
    assert.deepEqual(await page.evaluate(()=>window.fixture.readLocks()),before);
    if(mode==='global'){
      await page.evaluate(()=>window.fixture.setPaired(true));
      await ask('Grafikte kilitli çizimler hangileri?');assert.match(await answer(),/manuel çizimlerini doğrulayamadım/);
      await page.evaluate(()=>window.fixture.setPaired(false));
    }
  }
  for(const [mode,pattern] of [
    ['empty',/gizli tamamlanmış manuel çizim yok/],['all-visible',/gizli tamamlanmış manuel çizim yok/],
    ['local',/Tek tek gizlenen manuel çizimler: 1 \/ 2\n1\. Yatay çizgi\nÇizimlerin görünürlüğü değiştirilmedi/],
    ['global',/tümü toplu ayar nedeniyle gizli.*\n1\. Yatay çizgi\n2\. Trend çizgisi/],
    ['wrong',/manuel çizimlerini doğrulayamadım/]
  ]){
    await page.evaluate(test=>window.fixture.setupLocks(test),mode);
    const before=await page.evaluate(()=>window.fixture.readLocks());
    await ask('Hangi çizimler gizli?');assert.match(await answer(),pattern);
    assert.deepEqual(await page.evaluate(()=>window.fixture.readLocks()),before);
  }
  await page.evaluate(()=>window.fixture.setupLocks('off'));

  const openingPrompt='Son kapanmış mum grafik saatine göre kaçta açıldı?';
  const isoOpening=stamp=>new Date(stamp*1000).toISOString();
  const windowOpening='Zaman penceresindeki son kapanmış mumun açılışını grafik saat diliminde göster';
  const firstOpening=windowOpening.replace('son kapanmış','ilk kapanmış');
  const readOpening=async({stamp,zone,offsetHours,replay=false,inWindow=false,first=false})=>{
    const before=await readPrefs(),bounds=await page.evaluate(()=>window.fixture.loadedBoundaries());
    await ask(inWindow?(first?firstOpening:windowOpening):openingPrompt);const response=await answer();
    const offset=(offsetHours<0?'-':'+')+String(Math.abs(offsetHours)).padStart(2,'0')+':00';
    const local=isoOpening(stamp+offsetHours*3600).slice(0,19).replace('T',' ');
    const label=inWindow?(replay?'Mum tekrarı · ':'')+'Zaman penceresindeki '+(first?'ilk':'son')+' kapanmış mum':
      replay?'Tekrarda açığa çıkan son kapanmış mum':'Son yüklü kapanmış mum';
    assert.equal(response,['XAU/USD · 5 dk · '+label,
      'Grafik saati ('+zone+'): '+local+' UTC'+offset,'UTC açılışı: '+isoOpening(stamp)].join('\n'));
    assert.deepEqual(await readPrefs(),before);
    assert.deepEqual(await page.evaluate(()=>window.fixture.loadedBoundaries()),bounds);
    return response;
  };
  await readOpening({stamp:zoneTimes.at(-1),zone:'UTC',offsetHours:0});
  const askZoneOptions=async(pattern,prompt='Grafikte hangi saat dilimlerini kullanabilirim?')=>{
    const before=await readPrefs();await ask(prompt);const response=await answer();
    assert.match(response,/Grafik saat dilimleri: UTC, İstanbul, Londra, New York\./);
    assert.match(response,pattern);
    assert.match(response,/Mum kayıtları UTC saatini korur/);
    assert.deepEqual(await readPrefs(),before);
    assert.deepEqual(await candleTimes(),zoneTimes);
    return parseFixtureCommand(/“([^”]+)”/.exec(response)[1])?.value;
  };
  assert.equal(await askZoneOptions(/Şu an grafikte: UTC/),'Europe/Istanbul');
  await page.evaluate(()=>window.fixture.setPaired(true));
  await askZoneOptions(/Grafikte seçili saat dilimini doğrulayamadım/,'What time zones can this chart use?');
  await ask(openingPrompt);assert.match(await answer(),/etkin grafik saat dilimini doğrulayamadım/);
  await page.evaluate(()=>window.fixture.setPaired(false));
  for(const [prompt,zone] of [
    ['Saat dilimini İstanbula al','Europe/Istanbul'],
    ['Grafik saat dilimini Londraya al','Europe/London'],
    ['Set chart time zone to New York','America/New_York'],
    ['Saat dilimini UTC’ye al','UTC'],
  ]){
    const before=await readColorPrefs();await ask(prompt);
    assert((await answer()).includes('Grafik saat dilimi: '+zone));
    const after=await readPrefs();
    assert.deepEqual(after.prefs,{...before,zone});assert.deepEqual(JSON.parse(after.saved),after.prefs);
    assert.deepEqual(await candleTimes(),zoneTimes);
    if(zone==='Europe/Istanbul')assert.equal(await askZoneOptions(/Şu an grafikte: İstanbul/),'Europe/London');
    if(zone==='Europe/Istanbul')await readOpening({stamp:zoneTimes.at(-1),zone,offsetHours:3});
    if(zone==='America/New_York'){
      const stamp=zoneTimes.at(-1);
      const offsetPart=new Intl.DateTimeFormat('en-GB',{timeZone:zone,timeZoneName:'longOffset'}).formatToParts(new Date(stamp*1000)).find(({type})=>type==='timeZoneName');
      const offsetHours=Number(offsetPart.value.slice(3,6));
      assert([-4,-5].includes(offsetHours));
      await readOpening({stamp,zone,offsetHours});
    }
  }
  const zoneBefore=await readColorPrefs();
  await ask('Saat dilimini UTCye al');assert.match(await answer(),/UTC.*zaten seçili/);
  for(const q of ['Saat dilimini Londraya alma','Saat dilimini UTC+3 yap','BTC saat dilimini Londraya al',
    'Saat dilimini Londraya al ve çiz','“Saat dilimini Londra’ya al”']){
    await ask(q);assert.deepEqual(await readColorPrefs(),zoneBefore);
  }
  await page.evaluate(()=>window.fixture.shiftNextShow());
  await ask('Saat dilimini New Yorka al');assert.match(await answer(),/Saat dilimini değiştirmedim/);
  assert.deepEqual(await readColorPrefs(),zoneBefore);
  await page.evaluate(()=>window.fixture.shiftTab());
  assert.deepEqual(await candleTimes(),zoneTimes);
  const increaseAxis='Eksen yazı boyutunu bir artır';
  const axisLimits='Eksen yazı boyutu sınırları neler?';
  const readAxisLimits=async(pattern,prompt=axisLimits)=>{
    const before=await readPrefs();await ask(prompt);assert.match(await answer(),pattern);
    assert.deepEqual(await readPrefs(),before);
  };
  await readAxisLimits(/boyutu: 13 px. Sınırlar: 9–15 px.*\nÜst sınıra: 2 px · Alt sınıra: 4 px/);
  await page.evaluate(()=>window.fixture.axisSizeDrift(true));
  await readAxisLimits(/Etkin eksen yazı boyutunu doğrulayamadım/);
  await page.evaluate(()=>window.fixture.axisSizeDrift(false));
  const axisStep=async(prompt,pattern,expected=null)=>{
    const before=await readColorPrefs();await ask(prompt);assert.match(await answer(),pattern);
    const after=await readPrefs();
    assert.deepEqual(after.prefs,expected===null?before:{...before,axisLabelSize:expected});
    if(expected!==null)assert.deepEqual(JSON.parse(after.saved),after.prefs);
  };
  await axisStep(increaseAxis,/13 → 14 px/,14);
  await axisStep('Eksen yazı boyutunu 2 piksel küçült',/14 → 12 px/,12);
  await axisStep('Increase axis label size by 3 pixels',/12 → 15 px/,15);
  await readAxisLimits(/boyutu: 15 px.*\nÜst sınıra: 0 px · Alt sınıra: 6 px/,'Eksen yazısı ne kadar büyütülebilir?');
  await axisStep(increaseAxis,/15 px.*16 px.*9–15 px.*değiştirmedim/);
  await axisStep('Eksen yazı boyutunu 6 piksel küçült',/15 → 9 px/,9);
  await readAxisLimits(/boyutu: 9 px.*\nÜst sınıra: 6 px · Alt sınıra: 0 px/,'What are the axis label size limits?');
  await axisStep('Eksen yazı boyutunu bir azalt',/9 px.*8 px.*9–15 px.*değiştirmedim/);
  await page.evaluate(()=>window.fixture.setPaired(true));
  await axisStep(increaseAxis,/Ayarı değiştirmedim/);
  await readAxisLimits(/kullanılamıyor/);
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.shiftNextShow();});
  await axisStep(increaseAxis,/Ayarı değiştirmedim/);
  await page.evaluate(()=>window.fixture.shiftTab());
  const beforeComplexStep=await readColorPrefs();
  for(const prompt of ['Eksen yazı boyutunu +2 px artır','Eksen yazı boyutunu 2.5 px artır',
    'Eksen yazı boyutunu bir artırma','Eksen yazı boyutunu bir artır ve çiz','“Eksen yazı boyutunu bir artır”']){
    await ask(prompt);assert.deepEqual(await readColorPrefs(),beforeComplexStep);
  }
  await ask('Eksen yazı boyutunu 13 yap');
  for(const [prompt,key,value] of [
    ['Izgara rengini gri yap','gridColor','#808080'],
    ['Grafiğin eksen yazı rengini beyaz yap','axisText','#ffffff'],
    ['Set the axis background color to black','axisBackground','#000000'],
  ]){
    const before=await readColorPrefs();
    await ask(prompt);assert.match(await answer(),/Grafik ayarını değiştirdim/);
    assert.deepEqual(await readColorPrefs(),{...before,[key]:value});
    await ask(prompt);assert.match(await answer(),/zaten istediğin durumdaydı/);
  }
  const namedColors=await readColorPrefs();
  for(const prompt of ['Izgara rengini kırmızı yapma','Izgara rengini kırmızı yap ve çiz',
    'Izgara rengini kırmızı veya mavi yap','BTC ızgara rengini kırmızı yap','“Izgara rengini kırmızı yap”',
    'Izgara rengini tanımsız ton yap']){
    await ask(prompt);assert.deepEqual(await readColorPrefs(),namedColors);
  }
  await page.evaluate(()=>window.fixture.setPaired(true));
  await ask('Izgara rengini kırmızı yap');assert.match(await answer(),/kullanılamıyor/);
  assert.deepEqual(await readColorPrefs(),namedColors);
  await page.evaluate(()=>window.fixture.setPaired(false));
  const beforeColorHelp=await readPrefs();
  for(const [prompt,key] of [['Hangi renk adlarını kullanabilirim?','gridColor'],
    ['Eksen yazı rengini hangi renk adlarıyla ayarlayabilirim?','axisText'],
    ['Which color names can I use for axis background color?','axisBackground']]){
    await ask(prompt);
    const response=await answer();
    assert.match(response,/Desteklenen grafik renk adları: beyaz, siyah, gri, kırmızı, yeşil, mavi, sarı, turuncu, mor, turkuaz\./);
    assert.match(response,/#RRGGBB/);
    assert.equal(parseFixtureCommand(/“([^”]+)”/.exec(response)[1])?.key,key);
    assert.deepEqual(await readPrefs(),beforeColorHelp);
  }
  await ask('Hangi renk adlarını kullanabilirim ve ızgarayı kapat');
  assert.doesNotMatch(await answer(),/Desteklenen grafik renk adları/);
  assert.deepEqual(await readPrefs(),beforeColorHelp);
  const resetGridOnly='Izgara rengini varsayılana döndür';
  const checkGridDefault='Izgara rengi varsayılan mı?';
  const checkAxisDefault='Eksen yazı boyutunun varsayılanı ne?';
  const askDefault=async(prompt,pattern)=>{
    const before=await readPrefs();await ask(prompt);assert.match(await answer(),pattern);
    assert.deepEqual(await readPrefs(),before);
  };
  await askDefault(checkGridDefault,/Izgara rengi: şu an #808080 · varsayılan #24262a \(farklı\)/);
  await askDefault(checkAxisDefault,/Eksen yazı boyutu: şu an 13 px · varsayılan 12 px \(farklı\)/);
  await askDefault('Grafiğin eksen yazı renginin varsayılanı nedir?',/#ffffff · varsayılan #a4a9b2 \(farklı\)/);
  await askDefault('What is the default axis background color?',/#000000 · varsayılan #151719 \(farklı\)/);
  await page.evaluate(()=>window.fixture.setPaired(true));
  await askDefault(checkGridDefault,/kullanılamıyor/);
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.appearanceDrift(true);});
  await askDefault(checkGridDefault,/Etkin ayarı doğrulayamadım/);
  await page.evaluate(()=>window.fixture.appearanceDrift(false));
  const beforeCompoundDefault=await readPrefs();
  await ask('Izgara rengi varsayılan mı ve değiştir');
  assert.doesNotMatch(await answer(),/varsayılan #24262a/);
  assert.deepEqual(await readPrefs(),beforeCompoundDefault);
  for(const prompt of ['Izgara rengini varsayılana döndürme','Izgara rengini varsayılana döndür ve çiz',
    'BTC ızgara rengini varsayılana döndür','“Izgara rengini varsayılana döndür”']){
    await ask(prompt);assert.deepEqual(await readColorPrefs(),namedColors);
  }
  await page.evaluate(()=>window.fixture.setPaired(true));
  await ask(resetGridOnly);assert.match(await answer(),/kullanılamıyor/);
  assert.deepEqual(await readColorPrefs(),namedColors);
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.appearanceDrift(true);});
  await ask(resetGridOnly);assert.match(await answer(),/kullanılamıyor/);
  assert.deepEqual(await readColorPrefs(),namedColors);
  await page.evaluate(()=>{window.fixture.appearanceDrift(false);window.fixture.shiftNextShow();});
  await ask(resetGridOnly);assert.match(await answer(),/kullanılamıyor/);
  assert.deepEqual(await readColorPrefs(),namedColors);
  await page.evaluate(()=>window.fixture.shiftTab());
  for(const [prompt,key,value] of [
    [resetGridOnly,'gridColor','#24262a'],
    ['Eksen yazı rengini varsayılana döndür','axisText','#a4a9b2'],
    ['Eksen arka planını varsayılana döndür','axisBackground','#151719'],
    ['Eksen yazı boyutunu varsayılana döndür','axisLabelSize',12],
  ]){
    const before=await readColorPrefs();
    await ask(prompt);assert.match(await answer(),/varsayılana döndü/);
    const after=await readPrefs();
    assert.deepEqual(after.prefs,{...before,[key]:value});
    assert.deepEqual(JSON.parse(after.saved),after.prefs);
    await ask(prompt);assert.match(await answer(),/zaten varsayılan/);
    assert.deepEqual(await readColorPrefs(),after.prefs);
  }
  await askDefault(checkGridDefault,/#24262a · varsayılan #24262a \(aynı\)/);
  await askDefault(checkAxisDefault,/12 px · varsayılan 12 px \(aynı\)/);
  await ask('Eksen yazı boyutunu 13 yap');
  await ask('Izgara rengini #31343A yap');
  await ask('Eksen yazı rengini #d2d6db ayarla');
  await ask('Eksen arka planı #17191b olsun');
  let colors=await page.evaluate(()=>window.fixture.prefs());
  assert.equal(colors.gridColor,'#31343a');
  assert.equal(colors.axisText,'#d2d6db');
  await askColor('Izgara rengi ne?',/^Izgara rengi: #31343a$/);
  await askColor('Eksen metin rengi ne?',/^Eksen metin rengi: #d2d6db$/);
  await askColor('Eksen arka plan rengi ne?',/^Eksen arka planı: #17191b$/);
  const askResetExplain=async(prompt,pattern)=>{
    const before=await page.evaluate(()=>window.fixture.appearanceReadState());
    await ask(prompt);assert.match(await answer(),pattern);
    assert.deepEqual(await page.evaluate(()=>window.fixture.appearanceReadState()),before);
  };
  const whyReset='Görünüm ayarlarını sıfırlarsam ne değişir?';
  await askResetExplain(whyReset,/Izgara rengi: #31343a → #24262a.*\n.*Eksen metin rengi: #d2d6db → #a4a9b2/);
  assert.match(await answer(),/Çizimler, indikatörler ve grafik zaman dilimi sıfırlanmaz/);
  await askResetExplain('Grafik görünümü sıfırlanırsa ne olur?',/İki ayrı sıfırlama var.*\n.*yakınlaştırmayı/);
  await page.evaluate(()=>window.fixture.setPaired(true));
  await askResetExplain(whyReset,/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.setPaired(false));
  assert.equal(colors.axisBackground,'#17191b');
  await ask('Eksen arka planı #ffffff yapma');
  assert.deepEqual(await page.evaluate(()=>window.fixture.prefs()),colors);
  await ask('Görünüm tercihlerini sıfırlamayı onayla');
  assert.match(await answer(),/önizlemesi yok/);
  assert.deepEqual(await page.evaluate(()=>window.fixture.prefs()),colors);
  await ask('Görünüm tercihlerini sıfırla');
  assert.match(await answer(),/Henüz değişiklik yapmadım/);
  assert.deepEqual(await page.evaluate(()=>window.fixture.prefs()),colors);
  await page.evaluate(()=>window.fixture.changeSymbol('EUR/USD'));
  await ask('Görünüm tercihlerini sıfırlamayı onayla');
  assert.match(await answer(),/önizlemesi yok/);
  await page.evaluate(()=>window.fixture.changeSymbol('XAU/USD'));
  for(const shift of ['shiftTab','staleScale','expireReset']){
    await ask('Görünüm tercihlerini sıfırla');
    assert.match(await answer(),/Henüz değişiklik yapmadım/);
    const before=await page.evaluate(()=>window.fixture.appearanceReadState());
    await page.evaluate(key=>window.fixture[key](),shift);
    await ask('Görünüm tercihlerini sıfırlamayı onayla');
    assert.match(await answer(),/önizlemesi yok/);
    assert.deepEqual(await page.evaluate(()=>window.fixture.appearanceReadState()),before);
  }
  await ask('Görünüm tercihlerini sıfırla');
  await page.evaluate(()=>window.fixture.shiftNextShow());
  await ask('Görünüm tercihlerini sıfırlamayı onayla');
  assert.match(await answer(),/önizlemesi yok/);
  assert.deepEqual(await page.evaluate(()=>window.fixture.prefs()),colors);
  await ask('Görünüm tercihlerini sıfırla');
  await ask('Görünüm tercihlerini sıfırlamayı onayla');
  assert.match(await answer(),/tercihlerini sıfırladım/);
  await ask('Görünüm tercihlerini sıfırlamayı onayla');
  assert.match(await answer(),/önizlemesi yok/);
  assert.equal((await page.evaluate(()=>window.fixture.prefs())).gridColor,'#24262a');
  await askResetExplain(whyReset,/zaten varsayılan değerlerinde/);
  await askDiff(/varsayılanlarla aynı/);

  const pinQuestion='Bu sembol izleme listemde mi?';
  const pinState=()=>page.evaluate(()=>window.fixture.pinState());
  const pinNamed=async(input,pattern)=>{
    const before=await pinState(),scope=await page.evaluate(()=>window.fixture.watchReadScope());
    await ask(input);assert.match(await answer(),pattern,input);
    assert.deepEqual(await pinState(),before);
    assert.deepEqual(await page.evaluate(()=>window.fixture.watchReadScope()),scope);
  };
  const initialWatch=await pinState();
  await page.evaluate(()=>{
    window.fixture.watchNamedFixture(['EUR/USD','BTC/USD','EUR/USD','UNKNOWN','XAG/JPY']);
    window.fixture.saveWatchFixture(JSON.stringify(['EUR/USD','BTC/USD','XAG/JPY']));
  });
  await pinNamed('İzleme listemde hangi semboller var?',/^Şu an izleme listesinde 3 sembol var\.\nEUR\/USD · BTC\/USD · XAG\/JPY$/);
  await pinNamed('İzleme listemde kaç sembol var?',/^Şu an izleme listesinde 3 sembol var\.$/);
  await page.evaluate(()=>window.fixture.saveWatchFixture(JSON.stringify(['BTC/USD','EUR/USD','XAG/JPY'])));
  await pinNamed('Which symbols are on my watchlist?',/3 sembol var.*\nEUR\/USD · BTC\/USD · XAG\/JPY\n.*oturumdaki listeden farklı/);
  await page.evaluate(()=>{window.fixture.watchNamedFixture([]);window.fixture.saveWatchFixture('[]');});
  await pinNamed('Takip listemdeki pariteleri listele',/^Şu an izleme listesi boş \(0 sembol\)\.$/);
  await page.evaluate(()=>window.fixture.saveWatchFixture('{'));
  await pinNamed('İzleme listemde kaç sembol var?',/0 sembol.*\n.*kayıtlı bir liste doğrulayamadım/);
  await pinNamed('İzleme listemde hangi semboller var ve BTC ekle',/Belirsiz/);

  await page.evaluate(()=>{
    window.fixture.watchNamedFixture(['BTC/USD']);
    window.fixture.saveWatchFixture(JSON.stringify(['BTC/USD']));
  });
  await pinNamed('BTC/USD izleme listemde mi?',/BTC\/USD · Şu an izleme listesinde\..*\n.*kayıtlı listede de var/);
  await pinNamed('Is BTC on my watchlist?',/BTC\/USD · Şu an izleme listesinde/);
  await pinNamed('EURUSD izleme listesinde mi?',/EUR\/USD · Şu an izleme listesinde değil/);
  await pinNamed('Altın izleme listemde mi?',/Hangi parite.*XAU\/USD.*XAU\/AUD/);
  await pinNamed('Gümüş izleme listemde mi?',/Hangi parite.*XAG\/USD.*XAG\/JPY/);
  await pinNamed('ZZZUSD izleme listemde mi?',/kataloğunda bulamadım/);
  await page.evaluate(()=>window.fixture.saveWatchFixture(JSON.stringify(['EUR/USD'])));
  await pinNamed('BTC izleme listemde mi?',/Şu an izleme listesinde.*\n.*oturumdaki listeden farklı/);
  await pinNamed('EURUSD izleme listemde mi?',/izleme listesinde değil.*\n.*oturumdaki listeden farklı/);
  await page.evaluate(()=>window.fixture.saveWatchFixture('{'));
  await pinNamed('BTC izleme listemde mi?',/kayıtlı bir liste doğrulayamadım/);
  await pinNamed('BTC ve EURUSD izleme listemde mi?',/Belirsiz/);
  await pinNamed('BTC izleme listemde mi ve ekle',/Belirsiz/);
  await page.evaluate(initial=>{window.fixture.watchNamedFixture(initial.watchlist);window.fixture.saveWatchFixture(initial.saved);},initialWatch);

  const expectPin=async pattern=>{
    const before=await pinState();await ask(pinQuestion);assert.match(await answer(),pattern);
    assert.deepEqual(await pinState(),before);
  };
  await page.evaluate(()=>{window.fixture.redraw();window.fixture.setPaired(true);});
  await expectPin(/kullanılamıyor/);
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.staleScale();});
  await expectPin(/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.redraw());
  await expectPin(/XAU\/USD · Şu an izleme listesinde değil.*\n.*doğrulayamadım/);
  await ask('bu sembolü izleme listesine ekle');assert.deepEqual(await page.evaluate(()=>window.fixture.scope()),['XAU/USD']);
  await expectPin(/XAU\/USD · Şu an izleme listesinde\..*\n.*kayıtlı listede de var/);
  await page.evaluate(()=>window.fixture.saveWatchFixture('[]'));
  await expectPin(/kayıtlı liste oturumdaki listeden farklı/);
  await page.evaluate(()=>window.fixture.saveWatchFixture('invalid'));
  await expectPin(/kayıtlı bir liste doğrulayamadım/);
  await page.evaluate(()=>window.fixture.saveWatchFixture('["XAU/USD"]'));
  await page.locator('#pin-symbol').evaluate(el=>el.setAttribute('aria-pressed','false'));
  await expectPin(/kullanılamıyor/);
  await page.locator('#pin-symbol').evaluate(el=>el.setAttribute('aria-pressed','true'));

  await ask('bu sembolü izleme listesine ekle');assert.match(await answer(),/Zaten/);
  await ask('nesne ağacını aç');await page.getByRole('dialog',{name:'Nesne ağacı'}).waitFor();
  await page.getByRole('button',{name:'Kapat',exact:true}).click();
  await ask('takvimi aç');await page.getByRole('dialog',{name:'Ekonomik takvim'}).waitFor();
  await page.getByRole('button',{name:'Kapat',exact:true}).click();
  await ask('Hangi zaman dilimleri yerel CSV gerektiriyor?');
  assert.match(await answer(),/kullanılamıyor/);
  await page.evaluate(()=>window.periodFixture(true));
  const samePeriod=()=>page.evaluate(()=>window.fixture.intervalLoadSnapshot());
  const periodBefore=await samePeriod();
  const csvTimes='Hangi zaman dilimleri yerel CSV gerektiriyor?';
  await ask(csvTimes);
  assert.match(await answer(),/Yerel CSV arşivi gerekenler: 1 dk · CSV\nYerel dosyanın yüklü olup olmadığını/);
  assert.deepEqual(await samePeriod(),periodBefore);
  await ask('Hangi zaman dilimlerinde piyasa verisi yolu var?');
  assert.match(await answer(),/Piyasa veri yolu tanımlı zaman dilimleri: 5 dk.*2 sa.*1 gün\n.*güncel mum bulunduğunu kanıtlamaz/);
  assert.doesNotMatch(await answer(),/1 dk · CSV/);
  assert.deepEqual(await samePeriod(),periodBefore);
  await page.locator('#lens').evaluate(el=>{
    const group=document.createElement('optgroup');group.hidden=true;
    group.append(new Option('Gizli CSV rotası','3'));el.append(group);
    el.add(new Option('Çift CSV rotası','1'));
  });
  await ask(csvTimes);
  assert.match(await answer(),/doğrulanan seçeneklerde yok/);
  assert.doesNotMatch(await answer(),/Gizli CSV|Çift CSV/);
  const intervalSource='Seçtiğim zaman diliminin mumları nereden geliyor?';
  for(const [config,pattern,banned] of [
    [{},/doğrudan isteme.*\n.*kaynağı: biquote/,/CSV/],
    [{selected:'120',interval:'120',feed:'Kraken'},/eksiksiz 1 sa piyasa mumlarını birleştirme.*\n.*kaynağı: Kraken/,/doğrulanmadı/],
    [{selected:'480',interval:'60'},/eksiksiz 4 sa piyasa mumlarını birleştirme.*\n.*seri(si)? doğrulanmadı/,/biquote|Kraken/],
    [{selected:'15',interval:'15',feed:'Kraken',mode:'loading'},/doğrudan isteme.*\n.*doğrulanmadı/,/Kraken/],
    [{selected:'1',interval:'1',mode:'archive-only'},/yalnızca yerel CSV arşivi.*\n.*doğrulanmadı/,/biquote/],
    [{selected:'120',interval:'120',feed:'CSV'},/yerel CSV dosyasından geliyor/,/birleştirme|Kraken/],
  ]){
    await page.evaluate(options=>window.fixture.intervalLoadFixture(options),config);
    const before=await samePeriod();
    await ask(intervalSource);assert.match(await answer(),pattern);
    assert.doesNotMatch(await answer(),banned);
    assert.deepEqual(await samePeriod(),before);
  }
  await page.evaluate(()=>window.fixture.intervalLoadFixture());
  await page.evaluate(()=>window.periodFixture(false));
  const intervalCases=[
    [{},/Seçilen zaman dilimi: 5 dk.*mumları yüklü.*doğrulamaz/s],
    [{selected:'15'},/Seçilen zaman dilimi: 15 dk.*seri.*5 dk.*yüklenmiş değil/s],
    [{selected:'15',interval:'15',mode:'loading'},/15 dk.*Hâlâ yükleniyor.*doğrulamadım/s],
    [{selected:'15',interval:'15',mode:'error'},/15 dk.*mumlar yüklenemedi/s],
    [{selected:'15',interval:'15',mode:'archive-only'},/yerel CSV arşivi gerekir/],
    [{selected:'15',interval:'15',feed:'CSV'},/Yerel CSV arşivinden yüklendi/],
    [{warning:true},/Önceden kabul edilmiş mumlar yüklü/],
    [{selected:'15',mode:'loading'},/Süren yüklemenin seçilen zaman dilimine ait olduğunu doğrulayamadım/],
  ];
  for(const [config,expected] of intervalCases){
    await page.evaluate(options=>window.fixture.intervalLoadFixture(options),config);
    const before=await page.evaluate(()=>window.fixture.intervalLoadSnapshot());
    await ask('Seçtiğim zaman dilimi yüklendi mi?');assert.match(await answer(),expected);
    assert.deepEqual(await page.evaluate(()=>window.fixture.intervalLoadSnapshot()),before);
  }
  await page.evaluate(()=>window.fixture.intervalLoadFixture());
  await page.evaluate(()=>window.startOldestFixture());
  const readingHelp='Açık grafik hakkında neler okuyabilirsin?';
  const helpActions=async expected=>{
    const snapshot=()=>page.evaluate(()=>({
      chart:window.visibleRangeFixture(),load:window.fixture.loadReadState(),replay:window.fixture.replayReadState()}));
    const before=await snapshot();await ask(readingHelp);
    const result=await answer();
    const examples=[...result.matchAll(/“([^”]+)”/g)].map(item=>parseFixtureCommand(item[1])?.id);
    assert.deepEqual(examples,expected,result);
    assert.deepEqual(await snapshot(),before);
    return result;
  };
  const oldestRequest='Grafikte en eski yüklü mumu göster';
  const oldestSnapshot=()=>page.evaluate(()=>window.oldestSnapshot());
  const priorRangeType=await page.evaluate(()=>window.setRangeFixtureType('candles'));
  const initialOldest=await oldestSnapshot();
  const visibleRange='Grafikte görünen mumlar hangi zaman aralığında?';
  const readRange=()=>page.evaluate(()=>window.visibleRangeFixture());
  const expectVisibleRange=async({inReplay=false,forming=false}={})=>{
    const before=await readRange(),{frame}=before;
    assert(frame.visibleCandles.closed>0);
    await ask(visibleRange);
    const response=await answer();
    const first=frame.times[frame.visibleCandles.firstClosed],last=frame.times[frame.visibleCandles.lastClosed];
    assert(response.includes('Görünen kapanmış mumların açılışları: '+first+' → '+last),response);
    assert.equal(response.includes('Mum tekrarı · '),inReplay,response);
    assert.equal(response.includes('Oluşan mumun açılışı: '),forming,response);
    if(forming)assert(response.includes('Oluşan mumun açılışı: '+frame.times.at(-1)),response);
    if(inReplay)assert(!response.includes(String(before.lastLoaded)),response);
    assert.deepEqual(await readRange(),before);
  };
  await expectVisibleRange({forming:true});
  const bothOpening=windowOpening.replace('son kapanmış','ilk ve son kapanmış');
  const readBothOpening=async({replay=false}={})=>{
    const before=await readRange(),prefs=await readPrefs(),frame=before.frame;
    const first=frame.times[0],last=frame.times[frame.closedCount-1];
    await ask(bothOpening);
    const reply=await answer(),row=stamp=>'Grafik saati (UTC): '+isoOpening(stamp).slice(0,19).replace('T',' ')+
      ' UTC+00:00 · UTC açılışı: '+isoOpening(stamp);
    const header='XAU/USD · 5 dk · '+(replay?'Mum tekrarı · ':'');
    assert.equal(reply,first===last?[header+'Zaman penceresinde tek kapanmış mum',row(first)].join('\n'):
      [header+'Zaman penceresindeki ilk ve son kapanmış mum','İlk · '+row(first),'Son · '+row(last)].join('\n'));
    assert.deepEqual(await readRange(),before);assert.deepEqual(await readPrefs(),prefs);
    return reply;
  };
  const openingEdge=await page.evaluate(()=>window.latestEdgeTimes());
  assert(openingEdge.lastRendered>openingEdge.lastClosed);
  assert(!(await readOpening({stamp:openingEdge.lastClosed,zone:'UTC',offsetHours:0})).includes(isoOpening(openingEdge.lastRendered)));
  assert(!(await readOpening({stamp:openingEdge.lastClosed,zone:'UTC',offsetHours:0,inWindow:true})).includes(isoOpening(openingEdge.lastRendered)));
  const narrowOpening=await readRange();
  assert(narrowOpening.frame.first>0);
  assert(!(await readOpening({stamp:narrowOpening.frame.times[0],zone:'UTC',offsetHours:0,inWindow:true,first:true})).includes(isoOpening(zoneTimes[0])));
  assert.deepEqual(await readRange(),narrowOpening);
  assert(!(await readBothOpening()).includes(isoOpening(openingEdge.lastRendered)));
  await page.evaluate(()=>window.startOldestFixture(1));
  await readBothOpening();
  await page.evaluate(()=>window.startOldestFixture(16));
  assert.deepEqual(await readRange(),narrowOpening);
  const readCandleAt=(stamp,zone='UTC')=>new Date(stamp*1000).toISOString().slice(0,16).replace('T',' ')+
    (zone?' '+zone:'')+' mumunu oku';
  const goCandleAt=stamp=>readCandleAt(stamp).replace('mumunu oku','mumuna git');
  const diagnoseCandleAt=stamp=>readCandleAt(stamp).replace('mumunu oku','mumu neden yok?');
  const plusThree=stamp=>readCandleAt(stamp+10800,'UTC+03:00');
  const askAt=async (prompt,pattern)=>{
    const before=await readRange();await ask(prompt);const response=await answer();
    assert.match(response,pattern);assert.deepEqual(await readRange(),before);
    return response;
  };
  const intervalQuestion=(from,to)=>readCandleAt(from).replace(' mumunu oku','')+
    ' ile '+readCandleAt(to).replace(' mumunu oku','')+' arasında kaç kapanmış mum var?';
  const intervalGaps=(from,to)=>intervalQuestion(from,to).replace('kaç kapanmış mum var?','zaman boşluğu var mı?');
  const intervalSummary=(from,to)=>intervalQuestion(from,to).replace('arasında kaç kapanmış mum var?',
    'arasındaki kapanmış mumları özetle');
  const exactBounds=await page.evaluate(()=>window.fixture.loadedBoundaries());
  const listThree='Son 3 kapanmış mumu listele';
  const listWindow='Penceredeki son 3 kapanmış mumu listele';
  const windowGaps='Grafik penceresinde zaman boşluğu var mı?';
  const windowSummary='Grafik penceresindeki kapanmış mumları özetle';
  const anchoredSummary='Yüklü son mumdan geriye 30 dakikayı özetle';
  const anchoredResponse=await askAt(anchoredSummary,/şu anki saat değil.*\nYüklü kapanmış mumlar: 7/);
  assert(anchoredResponse.includes((exactBounds.last-1800)+' → '+exactBounds.last));
  await askAt('Yüklü son mumdan geriye 1440 dakikayı özetle',/Yüklü kapanmış mumlar: 42.*[\s\S]*yalnızca bir bölümü/);
  const lastBackup=await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,22,4,16]));
  const recentList=await askAt(listThree,/En son yüklü kapanmış mumlar: 3/);
  assert.deepEqual(recentList.split('\n').slice(2),[
    (exactBounds.last-600)+' · 9 / 10 / 7 / 9',
    (exactBounds.last-300)+' · 9 / 10 / 7 / 9',
    exactBounds.last+' · 9 / 22 / 4 / 16',
  ]);
  assert.doesNotMatch(recentList,new RegExp(String(exactBounds.last+300)));
  const previousBackup=await page.evaluate(()=>window.setFixtureCandleValues(-2,[9,11,4,5]));
  await askAt('Son 3 kapanmış mumda kaç yükseliş ve düşüş var?',
    /XAU\/USD · 5 dk · biquote · Doğrulanan yüklü kapanmış mumlar: 3\nYükseliş: 1 · Düşüş: 1 · Açılış = kapanış: 1/);
  await page.evaluate(prices=>window.setFixtureCandleValues(-2,prices,true),previousBackup);
  const streakQuestion='Son 3 kapanmış mumda art arda en çok kaç mum aynı yönde kapandı?';
  const streakBackup=await page.evaluate(()=>[-3,-2].map(i=>window.setFixtureCandleValues(i,[7,11,4,10])));
  await askAt(streakQuestion,/Doğrulanan yüklü kapanmış mumlar: 3\nEn uzun yükseliş serisi: 3 · En uzun düşüş serisi: 0/);
  const streakTime=await page.evaluate(stamp=>window.fixture.loadedTimeAt(-2,stamp),exactBounds.last-360);
  await askAt(streakQuestion,/En uzun yükseliş serisi: 1 · En uzun düşüş serisi: 0[\s\S]*Zaman kopukluğu: 2/);
  await page.evaluate(stamp=>window.fixture.loadedTimeAt(-2,stamp),streakTime);
  await page.evaluate(([earlier,previous])=>{
    window.setFixtureCandleValues(-3,earlier);
    window.setFixtureCandleValues(-2,previous,true);
  },streakBackup);
  await askAt(streakQuestion,/En uzun yükseliş serisi: 1 · En uzun düşüş serisi: 0/);
  const widestQuestion='Son 3 kapanmış mumda en geniş fiyat aralığı hangi mumdaydı?';
  const uniqueWidest=await askAt(widestQuestion,
    /XAU\/USD · 5 dk · biquote · Doğrulanan yüklü kapanmış mumlar: 3\nEn geniş fiyat aralığı: 18\n.*En yüksek: 22 · En düşük: 4/);
  assert(uniqueWidest.includes('UTC açılış: '+exactBounds.last+' ·'));
  assert(!uniqueWidest.includes(String(exactBounds.last+300)));
  const tieBackup=await page.evaluate(()=>window.setFixtureCandleValues(-2,[9,23,5,9]));
  const tiedWidest=await askAt(widestQuestion,/En geniş fiyat aralığı: 18\nEn geniş aralıkta eşit mum sayısı: 2/);
  assert(tiedWidest.includes('UTC açılış: '+(exactBounds.last-300)+' · En yüksek: 23 · En düşük: 5'));
  assert(tiedWidest.includes('UTC açılış: '+exactBounds.last+' · En yüksek: 22 · En düşük: 4'));
  await page.evaluate(prices=>window.setFixtureCandleValues(-2,prices,true),tieBackup);
  const positionQuestion='Son kapanmış mum kendi aralığının neresinde kapandı?';
  const position=await askAt(positionQuestion,
    /XAU\/USD · 5 dk · biquote · Doğrulanan son yüklü kapanmış mum[\s\S]*En düşük: 4 · Kapanış: 16 · En yüksek: 22\nDipten itibaren konum: %66,67 · tepeye daha yakın/);
  assert(position.includes('UTC açılış: '+exactBounds.last));
  assert(!position.includes(String(exactBounds.last+300)));
  for(const [price,expected] of [[4,/%0 · dipte/],[22,/%100 · tepede/],[8,/%22,22 · dibe daha yakın/],[13,/%50 · tam ortada/]]){
    await page.evaluate(close=>window.setFixtureCandleValues(-1,[9,22,4,close]),price);
    await askAt(positionQuestion,expected);
  }
  await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,9,9,9]));
  const flatPosition=await askAt(positionQuestion,/Tepe ve dip eşit; aralık içindeki konum hesaplanamaz/);
  assert.doesNotMatch(flatPosition,/%/);
  await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,22,4,16],true));
  await page.evaluate(()=>window.fixture.retryReplay(true));
  const replayPosition=await askAt(positionQuestion,/Tekrarda açığa çıkan son kapanmış mum/);
  assert(replayPosition.includes('UTC açılış: '+exactBounds.first));
  await page.evaluate(()=>{window.fixture.retryReplay(false);window.fixture.redraw();});
  const compositionQuestion='Son kapanmış mumun gövdesi ve fitilleri aralığın yüzde kaçı?';
  const composition=await askAt(compositionQuestion,/XAU\/USD · 5 dk · biquote · Doğrulanan son yüklü kapanmış mum/);
  assert(composition.includes('UTC açılış: '+exactBounds.last));
  assert.match(composition,/Tepe − dip: 18\nGövde: 7 · %38,89\nÜst fitil: 6 · %33,33\nAlt fitil: 5 · %27,78/);
  await page.evaluate(()=>window.setFixtureCandleValues(-1,[16,22,4,9]));
  await askAt(compositionQuestion,/Gövde: 7 · %38,89\nÜst fitil: 6 · %33,33\nAlt fitil: 5 · %27,78/);
  await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,22,4,9]));
  await askAt(compositionQuestion,/Gövde: 0 · %0\nÜst fitil: 13 · %72,22\nAlt fitil: 5 · %27,78/);
  await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,9,9,9]));
  const flatComposition=await askAt(compositionQuestion,/Gövde: 0\nÜst fitil: 0\nAlt fitil: 0\nTepe ve dip eşit; oran hesaplanamaz/);
  assert.doesNotMatch(flatComposition,/%/);
  await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,22,4,16],true));
  await page.evaluate(()=>window.fixture.retryReplay(true));
  const replayComposition=await askAt(compositionQuestion,/Tekrarda açığa çıkan son kapanmış mum/);
  assert(replayComposition.includes('UTC açılış: '+exactBounds.first));
  await page.evaluate(()=>{window.fixture.retryReplay(false);window.fixture.redraw();});
  const bodyShareQuestion='Son iki kapanmış mumdan hangisinin gövde oranı daha yüksek?';
  const bodyShareBackup=await page.evaluate(()=>window.setFixtureCandleValues(-2,[9,11,4,5],true));
  const previousWins=await askAt(bodyShareQuestion,/Önceki mumun gövde oranı daha yüksek/);
  assert(previousWins.includes('UTC açılış: '+(exactBounds.last-300)+' · %57,14'));
  assert(previousWins.includes('UTC açılış: '+exactBounds.last+' · %38,89'));
  assert(!previousWins.includes(String(exactBounds.last+300)));
  await page.evaluate(()=>window.setFixtureCandleValues(-2,[9,22,4,16],true));
  await askAt(bodyShareQuestion,/İki mumun gövde oranı eşit/);
  await page.evaluate(()=>window.setFixtureCandleValues(-2,[9,11,4,9],true));
  await askAt(bodyShareQuestion,/Son mumun gövde oranı daha yüksek/);
  const shareStamp=await page.evaluate(stamp=>window.fixture.loadedTimeAt(-2,stamp),exactBounds.last-360);
  await askAt(bodyShareQuestion,/Mumlar arasında zaman kopukluğu var; ardışık değiller/);
  await page.evaluate(stamp=>window.fixture.loadedTimeAt(-2,stamp),shareStamp);
  await page.evaluate(()=>window.setFixtureCandleValues(-2,[9,9,9,9],true));
  await askAt(bodyShareQuestion,/hesaplanamaz \(tepe = dip\)[\s\S]*Sıfır aralık nedeniyle karşılaştırma yapılamaz/);
  await page.evaluate(prices=>window.setFixtureCandleValues(-2,prices,true),bodyShareBackup);
  await page.evaluate(()=>window.fixture.retryReplay(true));
  await askAt(bodyShareQuestion,/Tekrarda açığa çıkan kapanmış mumlar\nKarşılaştırmak için doğrulanmış iki kapanmış mum gerekiyor/);
  await page.evaluate(()=>{window.fixture.retryReplay(false);window.fixture.redraw();});
  const overlapQuestion='Son iki kapanmış mumun fiyat aralıkları örtüşüyor mu?';
  const overlapBackup=await page.evaluate(()=>window.setFixtureCandleValues(-2,[9,11,2,5],true));
  const overlap=await askAt(overlapQuestion,/Ortak fiyat aralığı: 4 – 11 · Genişlik: 7/);
  assert(overlap.includes('UTC açılış: '+(exactBounds.last-300)+' · 2 – 11'));
  assert(overlap.includes('UTC açılış: '+exactBounds.last+' · 4 – 22'));
  assert(!overlap.includes(String(exactBounds.last+300)));
  await page.evaluate(()=>window.setFixtureCandleValues(-2,[2,4,1,3],true));
  await askAt(overlapQuestion,/Aralıklar yalnızca şu fiyatta temas ediyor: 4/);
  await page.evaluate(()=>window.setFixtureCandleValues(-2,[2,3,1,3],true));
  await askAt(overlapQuestion,/Fiyat aralıkları örtüşmüyor. Aralarındaki mesafe: 1/);
  await page.evaluate(()=>window.setFixtureCandleValues(-2,[24,26,24,25],true));
  await askAt(overlapQuestion,/Fiyat aralıkları örtüşmüyor. Aralarındaki mesafe: 2/);
  const overlapStamp=await page.evaluate(stamp=>window.fixture.loadedTimeAt(-2,stamp),exactBounds.last-360);
  await askAt(overlapQuestion,/Mumlar arasında zaman kopukluğu var; ardışık değiller/);
  await page.evaluate(stamp=>window.fixture.loadedTimeAt(-2,stamp),overlapStamp);
  await page.evaluate(prices=>window.setFixtureCandleValues(-2,prices,true),overlapBackup);
  await page.evaluate(()=>window.fixture.retryReplay(true));
  await askAt(overlapQuestion,/Tekrarda açığa çıkan kapanmış mumlar\nKarşılaştırmak için doğrulanmış iki kapanmış mum gerekiyor/);
  await page.evaluate(()=>{window.fixture.retryReplay(false);window.fixture.redraw();});
  const wickQuestion='Son 5 kapanmış mumda kaç kez fitil taştı ama kapanış önceki mumun aralığına döndü?';
  const wickBackup=await page.evaluate(()=>[[10,14,6,10],[10,15,6,14],[10,15,5,8],[10,16,4,9],[17,18,4,10],[9,19,4,19]]
    .map((prices,i)=>window.setFixtureCandleValues(i-6,prices,i===5)));
  await askAt(wickQuestion,/İstenen: 5 · Karşılaştırılan: 5\nFitili taşan, gövdesi önceki aralıkta kalan mum: 3 · Üstte: 2 · Altta: 2/);
  const wickEvidenceQuestion='Son beş kapanmış mumda önceki aralığa dönen fitillerin zamanlarını göster';
  const evidence=await askAt(wickEvidenceQuestion,/Fitili taşan, gövdesi önceki aralıkta kalan mum: 3 · Üstte: 2 · Altta: 2[\s\S]*Eşleşen kapanmış mumlar:/);
  assert(evidence.includes('UTC açılış: '+(exactBounds.last-1200)+' · Üst fitil · Mum dip–tepe: 6 – 15 · Önceki dip–tepe: 6 – 14'));
  assert(evidence.includes('UTC açılış: '+(exactBounds.last-900)+' · Alt fitil · Mum dip–tepe: 5 – 15 · Önceki dip–tepe: 6 – 15'));
  assert(evidence.includes('UTC açılış: '+(exactBounds.last-600)+' · İki taraf · Mum dip–tepe: 4 – 16 · Önceki dip–tepe: 5 – 15'));
  assert.equal(evidence.split('UTC açılış: ').length-1,3);
  assert.doesNotMatch(await askAt(wickQuestion,/mum: 3 · Üstte: 2 · Altta: 2/),/Eşleşen kapanmış mumlar:/);
  const wickStamp=await page.evaluate(stamp=>window.fixture.loadedTimeAt(-4,stamp),exactBounds.last-960);
  await askAt(wickQuestion,/İstenen: 5 · Karşılaştırılan: 3\nFitili taşan, gövdesi önceki aralıkta kalan mum: 1 · Üstte: 1 · Altta: 0\nZaman kopukluğu nedeniyle atlanan: 2/);
  const gapEvidence=await askAt(wickEvidenceQuestion,/Zaman kopukluğu nedeniyle atlanan: 2/);
  assert.equal(gapEvidence.split('UTC açılış: ').length-1,1);
  await page.evaluate(stamp=>window.fixture.loadedTimeAt(-4,stamp),wickStamp);
  await page.evaluate(values=>values.forEach((prices,i)=>window.setFixtureCandleValues(i-6,prices,i===5)),wickBackup);
  await page.evaluate(()=>window.fixture.retryReplay(true));
  await askAt(wickQuestion,/Tekrarda açığa çıkan kapanmış mumlar\nİstenen: 5 · Karşılaştırılan: 0\nKarşılaştırılabilir ardışık kapanmış mum yok\.\nGeçmiş veri yetersiz olduğu için karşılaştırılamayan: 5/);
  const replayWickEvidence=await askAt(wickEvidenceQuestion,/Karşılaştırılabilir ardışık kapanmış mum yok/);
  assert.doesNotMatch(replayWickEvidence,/UTC açılış:/);
  await page.evaluate(()=>{window.fixture.retryReplay(false);window.fixture.redraw();});
  for(const [words,digits,expected] of [
    ['Son üç kapanmış mumu listele','Son 3 kapanmış mumu listele',/En son yüklü kapanmış mumlar: 3/],
    ['Son beş kapanmış mumun kaçı yükseldi?','Son 5 kapanmış mumun kaçı yükseldi?',/Doğrulanan yüklü kapanmış mumlar: 5/],
    ['Grafik penceresindeki son üç kapanmış mumu listele',listWindow,/Zaman penceresindeki kapanmış mumlar: 3/],
    ['Son beş kapanmış mumda kaç kez fitil taştı ama kapanış aralığa döndü?',
      'Son 5 kapanmış mumda kaç kez fitil taştı ama kapanış aralığa döndü?',/İstenen: 5 · Karşılaştırılan: 5/],
  ]) assert.equal(await askAt(words,expected),await askAt(digits,expected),words);
  for(const [alias,canonical,expected] of [
    ['Son 3 kapanmış barı listele','Son 3 kapanmış mumu listele',/En son yüklü kapanmış mumlar: 3/],
    ['Son beş kapanan mumun kaçı yükseldi?','Son 5 kapanmış mumun kaçı yükseldi?',/Doğrulanan yüklü kapanmış mumlar: 5/],
    ['Grafik penceresindeki son üç kapanan barı listele',listWindow,/Zaman penceresindeki kapanmış mumlar: 3/],
    ['Son 5 kapanan barda kaç yükseliş ve düşüş var?','Son 5 kapanmış mumda kaç yükseliş ve düşüş var?',/Doğrulanan yüklü kapanmış mumlar: 5/],
    ['Son kapanan bar tepesine mi dibine mi yakın kapandı?',positionQuestion,/Dipten itibaren konum: %66,67/],
  ]) assert.equal(await askAt(alias,expected),await askAt(canonical,expected),alias);
  const implicitNote='Bu sorguda yalnızca kapanmış mumlar esas alınır; oluşan mum hariç.';
  for(const [short,explicit,expected] of [
    ['Son üç mumu listele','Son 3 kapanmış mumu listele',/En son yüklü kapanmış mumlar: 3/],
    ['Son 5 mumun kaçı yükseldi?','Son 5 kapanmış mumun kaçı yükseldi?',/Doğrulanan yüklü kapanmış mumlar: 5/],
    ['Son beş mumda en geniş fiyat aralığı hangi mumdaydı?','Son 5 kapanmış mumda en geniş fiyat aralığı hangi mumdaydı?',/En geniş fiyat aralığı: 18/],
    ['Son iki mumun fiyat aralıkları örtüşüyor mu?',overlapQuestion,/Doğrulanan yüklü kapanmış mumlar/]
  ]){
    const shortReply=await askAt(short,expected);
    const explicitReply=await askAt(explicit,expected);
    assert.equal(shortReply,implicitNote+'\n'+explicitReply,short);
    assert(!shortReply.includes(String(exactBounds.last+300)));
  }
  console.log('Scoped implicit closed list queries passed.');
  console.log('Scoped Turkish closed bar phrases passed.');
  console.log('Scoped Turkish written candle counts passed.');
  const latestOne=await askAt('Son 1 kapanmış mumu listele',/En son yüklü kapanmış mumlar: 1/);
  assert.equal(latestOne.split('\n').at(-1),exactBounds.last+' · 9 / 22 / 4 / 16');
  const initialWindowList=await askAt(listWindow,/Zaman penceresindeki kapanmış mumlar: 3/);
  assert.deepEqual(initialWindowList.split('\n').slice(-3),recentList.split('\n').slice(-3));
  const initialSummary=await askAt(windowSummary,
    /XAU\/USD · 5 dk · biquote · 16 kapanmış mum.*\nİlk açılış fiyatı: 9 .*Son kapanış fiyatı: 16 .*\nEn düşük: 4 · En yüksek: 22/);
  assert(initialSummary.includes('mum açılışı: '+(exactBounds.last-4500)),initialSummary);
  assert(initialSummary.includes('mum açılışı: '+exactBounds.last+')'),initialSummary);
  assert(!initialSummary.includes(String(exactBounds.last+300)));
  await page.evaluate(()=>window.panFixtureChart(5));
  const pannedWindowList=await askAt(listWindow,/Zaman penceresindeki kapanmış mumlar: 3/);
  assert.deepEqual(pannedWindowList.split('\n').slice(-3),[7,6,5].map(offset=>
    (exactBounds.last-300*offset)+' · 9 / 10 / 7 / 9'));
  const pannedSummary=await askAt(windowSummary,/Son kapanış fiyatı: 9 .*\nEn düşük: 7 · En yüksek: 10/);
  assert(pannedSummary.includes('mum açılışı: '+(exactBounds.last-1500)+')'),pannedSummary);
  assert(!pannedSummary.includes(String(exactBounds.last)));
  assert.equal((await askAt(listThree,/En son yüklü kapanmış mumlar: 3/)).split('\n').at(-1),
    exactBounds.last+' · 9 / 22 / 4 / 16');
  await page.evaluate(()=>window.startOldestFixture(2));
  await askAt(listWindow,/Zaman penceresindeki kapanmış mumlar: 2.*\n.*\nİstenen: 3/);
  await page.evaluate(()=>window.startOldestFixture());
  await page.evaluate(prices=>window.setFixtureCandleValues(-1,prices,true),lastBackup);
  await page.evaluate(()=>window.fixture.replayDiagnosisFixture('few'));
  await askAt('Son 10 kapanmış mumu listele',/En son yüklü kapanmış mumlar: 9.*\nİstenen: 10/);
  await askAt('Son 10 kapanmış mumun yön dağılımı nedir?',
    /Doğrulanan yüklü kapanmış mumlar: 9\n.*\nİstenen: 10; yalnızca mevcut mumlar sayıldı/);
  await askAt('Son 10 kapanmış mumda en uzun yükseliş ve düşüş serisi kaç?',
    /Doğrulanan yüklü kapanmış mumlar: 9[\s\S]*İstenen: 10; yalnızca mevcut mumlar sayıldı/);
  await askAt('Son 10 kapanmış mumun en genişi hangisi?',
    /Doğrulanan yüklü kapanmış mumlar: 9[\s\S]*İstenen: 10; yalnızca mevcut mumlar sayıldı/);
  console.log('Scoped closed candle direction count, gap-bounded streaks, widest range and close position passed.');
  await page.evaluate(()=>{window.fixture.replayDiagnosisFixture(null);window.fixture.redraw();});
  await page.evaluate(()=>window.fixture.setPaired(true));
  await askAt(listThree,/kullanılamıyor/);
  await askAt('Son 5 kapanmış mumun kaçı yükseldi?',/kullanılamıyor/);
  await askAt(listWindow,/kullanılamıyor/);
  await askAt(streakQuestion,/kullanılamıyor/);
  await askAt(widestQuestion,/kullanılamıyor/);
  await askAt(positionQuestion,/kullanılamıyor/);
  await askAt(compositionQuestion,/kullanılamıyor/);
  await askAt(bodyShareQuestion,/kullanılamıyor/);
  await askAt(overlapQuestion,/kullanılamıyor/);
  await askAt(wickQuestion,/kullanılamıyor/);
  await askAt(wickEvidenceQuestion,/kullanılamıyor/);
  console.log('Scoped closed candle wick evidence passed.');
  console.log('Scoped closed candle wick reentry count passed.');
  console.log('Scoped closed candle price overlap passed.');
  console.log('Scoped closed candle body share comparison passed.');
  console.log('Scoped closed candle composition passed.');
  await page.evaluate(()=>window.fixture.setPaired(false));
  await askAt(diagnoseCandleAt(exactBounds.first),/Kapanmış mum yüklü.*\n.*zaman penceresinin dışında/);
  await askAt(diagnoseCandleAt(exactBounds.last+300),/henüz oluşuyor/);
  await askAt(diagnoseCandleAt(exactBounds.last+3600),/açılış saati gelecekte/);
  const noRecord=await askAt(diagnoseCandleAt(exactBounds.first+60),/Komşu kayıtların açılışları: (\d+) → (\d+).*\n.*tam bir grafik zaman dilimi/);
  assert(noRecord.includes(exactBounds.first+' → '+(exactBounds.first+300)));
  await askAt(diagnoseCandleAt(exactBounds.first-300),/aralığının dışında.*\nMevcut en eski açılış/);
  const gapBackup=await page.evaluate(stamp=>window.fixture.loadedTimeAt(1,stamp),exactBounds.first+420);
  await askAt(diagnoseCandleAt(exactBounds.first+300),/Komşu kayıtların açılışları.*\n.*boşluğun nedenini doğrulamıyor/);
  await page.evaluate(stamp=>window.fixture.loadedTimeAt(1,stamp),gapBackup);
  const ohlcBackup=await page.evaluate(()=>[
    window.setFixtureCandleValues(0,[8,12,6,10]),
    window.setFixtureCandleValues(1,[10,17,5,14]),
    window.setFixtureCandleValues(2,[13,16,7,15]),
    window.setFixtureCandleValues(3,[9,99,1,9])]);
  const boundedSummary=await askAt(intervalSummary(exactBounds.first,exactBounds.first+600),
    /Yüklü kapanmış mumlar: 3.*\nİlk kayıt açılışı: 8 .*Son kayıt kapanışı: 15 .*\nEn yüksek: 17 · En düşük: 5/);
  assert(boundedSummary.includes('İlk kayıt açılışı: 8 ('+exactBounds.first+')'));
  assert(boundedSummary.includes('Son kayıt kapanışı: 15 (mum açılışı: '+(exactBounds.first+600)+')'));
  await askAt(intervalSummary(exactBounds.first-300,exactBounds.first+300),/En yüksek: 17 · En düşük: 5.*\n.*yalnızca bir bölümü/);
  const emptySummary=await askAt(intervalSummary(exactBounds.first+60,exactBounds.first+240),/fiyat özeti çıkarılacak kapanmış kayıt yok/);
  assert.doesNotMatch(emptySummary,/En yüksek:|En düşük:/);
  await page.evaluate(values=>values.forEach((prices,index)=>window.setFixtureCandleValues(index,prices)),ohlcBackup);
  await askAt(intervalQuestion(exactBounds.first,exactBounds.first+600),/iki sınır dahil.*\nYüklü kapanmış mumlar: 3/);
  await askAt(intervalQuestion(exactBounds.first,exactBounds.first),/Yüklü kapanmış mumlar: 1/);
  await askAt(intervalGaps(exactBounds.first,exactBounds.first+600),/zaman boşluğu: 0.*\n.*eksik veri olduğunu veya boşluğun nedenini kanıtlamaz/);
  await askAt(intervalGaps(exactBounds.first,exactBounds.first),/aralıkta en az iki kapanmış mum gerekir/);
  await askAt(intervalQuestion(exactBounds.first+60,exactBounds.first+240),/Yüklü kapanmış mumlar: 0/);
  await askAt(intervalQuestion(exactBounds.first-300,exactBounds.first+300),/Yüklü kapanmış mumlar: 2.*\n.*yalnızca bir bölümü/);
  await askAt(intervalQuestion(exactBounds.first-600,exactBounds.first-300),/aralık yüklü mumların dışında/);
  const movedRow=await page.evaluate(stamp=>window.fixture.loadedTimeAt(1,stamp),exactBounds.first+900-60);
  const badOrder=await askAt(intervalQuestion(exactBounds.first,exactBounds.first+600),/kayıtlarını veya sıralarını doğrulayamadım/);
  assert.doesNotMatch(badOrder,/kapanmış mumlar: /);
  await page.evaluate(stamp=>window.fixture.loadedTimeAt(1,stamp),movedRow);
  const gapRows=await page.evaluate(()=>window.fixture.shiftInitialLoadedTimes(2,-300));
  await askAt(intervalQuestion(gapRows.left-300,gapRows.right),/Yüklü kapanmış mumlar: 3.*\n.*kesintisiz olduğunu göstermez/);
  const gapAnswer=await askAt(intervalGaps(gapRows.left-300,gapRows.right),/zaman boşluğu: 1/);
  assert(gapAnswer.includes('Son boşluğun iki yanındaki kayıt açılışları: '+gapRows.left+' → '+gapRows.right));
  const boundedZero=await askAt(intervalGaps(gapRows.right,gapRows.right+300),/zaman boşluğu: 0/);
  assert.doesNotMatch(boundedZero,/Son boşluğun iki yanındaki/);
  await page.evaluate(()=>window.fixture.shiftInitialLoadedTimes(2,300));
  await askAt(readCandleAt(exactBounds.first),/XAU\/USD · 5 dk · biquote.*\n.*Açılış: 9 · En yüksek: 10 · En düşük: 7 · Kapanış: 9/s);
  const sameUtc=await askAt(readCandleAt(exactBounds.first),/Kapanmış mumun açılış zamanı/);
  assert.equal(await askAt(plusThree(exactBounds.first),/Kapanmış mumun açılış zamanı/),sameUtc);
  await askAt(readCandleAt(exactBounds.first+60),/Yakındaki mumu kullanmadım/);
  await askAt(readCandleAt(exactBounds.first,''),/geçerli tarih, saat ve UTC/);
  await askAt('2026-02-30 14:35 UTC mumunu oku',/geçerli tarih, saat ve UTC/);
  await askAt(readCandleAt(exactBounds.last+300),/henüz oluşuyor/);
  await askAt(readCandleAt(exactBounds.last+3600),/gelecekte/);
  const duplicateBackup=await page.evaluate(stamp=>window.fixture.loadedTimeAt(1,stamp),exactBounds.first);
  await askAt(readCandleAt(exactBounds.first),/yüklü mum kayıtlarını doğrulayamadım/);
  await askAt(diagnoseCandleAt(exactBounds.first),/mum kayıtlarını ve sırasını doğrulayamadım/);
  await page.evaluate(value=>window.fixture.loadedTimeAt(1,value),duplicateBackup);
  const badOhlcBackup=await page.evaluate(()=>window.setFixtureCandleValues(0,[9,8,7,9]));
  await askAt(readCandleAt(exactBounds.first),/yüklü mum kayıtlarını doğrulayamadım/);
  await page.evaluate(value=>window.setFixtureCandleValues(0,value),badOhlcBackup);
  const capacityQuestion='Kaç mumluk pencere seçili?';
  const askCapacity=async(pattern,prompt=capacityQuestion)=>{
    const before=await readRange();await ask(prompt);const response=await answer();
    assert.match(response,pattern);assert.deepEqual(await readRange(),before);return response;
  };
  await askCapacity(/pencere ayarı: 16 mum.*\n.*kapanmış mum: 16.*\n.*görünen kapanmış mum: 16/);
  await askCapacity(/pencere ayarı: 16 mum/,'Grafiğin yatay pencere kapasitesi kaç mum?');
  const beforeCapacityQuestions=await readRange();
  for(const input of ['BTC grafiğin yatay pencere kapasitesi kaç mum?',
    'Grafiğin yatay pencere kapasitesi kaç mum ve çiz','Grafiğin yatay pencere kapasitesi kaç mum söyleme']){
    await ask(input);assert.doesNotMatch(await answer(),/pencere ayarı: 16 mum/);
    assert.deepEqual(await readRange(),beforeCapacityQuestions);
  }
  await page.evaluate(()=>window.startOldestFixture(60));
  await askCapacity(/pencere ayarı: 60 mum.*\n.*kapanmış mum: 42.*\n.*görünen kapanmış mum: 42/);
  await page.evaluate(()=>{window.startOldestFixture();window.fixture.staleScale();});
  await askCapacity(/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.redraw());
  const offsetQuestion='Kaç mum geriye kaydırılmışım?';
  const readOffset=async(pattern)=>{
    const before=await readRange();
    await ask(offsetQuestion);const result=await answer();assert.match(result,pattern);
    assert.deepEqual(await readRange(),before);
    return result;
  };
  const rightEdge=await page.evaluate(()=>window.latestEdgeTimes());
  assert((await readOffset(/en sağda: 0 mum geride/)).includes('En son yüklü kapanmış mum: '+rightEdge.last));
  await page.evaluate(()=>window.fixture.staleScale());
  await readOffset(/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.redraw());
  const typoReadOnly=await readRange();
  await ask('Grafikte kaç mum görnüyor?');assert.match(await answer(),/mumlar: 17 · Kapanmış: 16 · Oluşan: 1/);
  await ask('Grafikte görnnen fiyat aralığı ne?');assert.match(await answer(),/Görünen fiyat ekseni: 6 → 12/);
  await ask('Grafikte görnüen mumlar hangi zaman aralığında?');assert.match(await answer(),/Görünen kapanmış mumların açılışları/);
  await ask('Açık grafik hakkında neler okuyabilrsin?');assert.match(await answer(),/Yüklü seri:/);
  assert.deepEqual(await readRange(),typoReadOnly);
  await ask('Grafikte kaç mum görnüyor ve çiz');
  assert.doesNotMatch(await answer(),/Kapanmış: 16/);
  assert.deepEqual(await readRange(),typoReadOnly);
  const readingIds=['loaded-candle-range','selected-interval-source','visible-candle-range','window-candle-extrema','price-axis-range'];
  assert.match(await helpActions([...readingIds,'chart-oldest-loaded','chart-newest-loaded']),/güncellik teyidi değil/);
  await page.evaluate(()=>window.fixture.setPaired(true));
  assert.match(await helpActions(['paired-chart-status','paired-chart-sources']),/İki grafik açık/);
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.intervalLoadFixture({mode:'loading'});});
  assert.match(await helpActions(['selected-interval-status']),/henüz doğrulayamıyorum/);
  await page.evaluate(()=>{window.fixture.intervalLoadFixture();window.fixture.staleScale();});
  assert.match(await helpActions(readingIds.slice(0,2)),/Grafik penceresini henüz doğrulayamıyorum/);
  await page.evaluate(()=>window.fixture.redraw());
  const windowExtrema='Grafik penceresindeki kapanmış mumların en yüksek ve en düşük fiyatı ne?';
  await askAt(windowGaps,/16 kapanmış mum.*\nPencere içindeki zaman boşluğu: 0/);
  const windowEdge=await page.evaluate(()=>window.fixture.shiftInitialLoadedTimes(26,-300));
  await page.evaluate(()=>window.fixture.redraw());
  const excludedBoundary=await askAt(windowGaps,/Pencere içindeki zaman boşluğu: 0/);
  assert(!excludedBoundary.includes(String(windowEdge.left)));
  await page.evaluate(()=>{window.fixture.shiftInitialLoadedTimes(26,300);window.fixture.redraw();});
  const insideGap=await page.evaluate(()=>window.fixture.shiftInitialLoadedTimes(30,-300));
  await askAt(windowGaps,/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.redraw());
  const oneGap=await askAt(windowGaps,/Pencere içindeki zaman boşluğu: 1[\s\S]*eksik veri olduğunu kanıtlamaz/);
  assert(oneGap.includes(insideGap.left+' → '+insideGap.right),oneGap);
  await page.evaluate(()=>window.panFixtureChart(13));
  await askAt(windowGaps,/Pencere içindeki zaman boşluğu: 0/);
  await page.evaluate(()=>{window.fixture.shiftInitialLoadedTimes(30,300);window.startOldestFixture(1);});
  await askAt(windowGaps,/1 kapanmış mum.*\n.*en az iki kapanmış mum gerekir/);
  await page.evaluate(()=>{window.startOldestFixture();window.fixture.setPaired(true);});
  await askAt(windowGaps,/kullanılamıyor/);
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.redraw();});
  const askWindowExtrema=async pattern=>{
    const before=await readRange();
    await ask(windowExtrema);assert.match(await answer(),pattern);
    assert.deepEqual(await readRange(),before);
  };
  const oldestPrices=await page.evaluate(()=>window.setFixtureCandleValues(0,[9,81,2,9],true));
  const latestPrices=await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,14,5,9],true));
  await askWindowExtrema(/16 kapanmış mum.*\nEn düşük: 5 · En yüksek: 14/);
  await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,8,7,9]));
  await askWindowExtrema(/kullanılamıyor/);
  await askAt(windowSummary,/kullanılamıyor/);
  await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,14,5,9],true));
  await page.evaluate(()=>window.setVisibleRangeScale({min:101,max:103}));
  const allClipped=await readRange();
  await ask(visibleRange);assert.match(await answer(),/fiyat ölçeğinde kapanmış mum görünmüyor/);
  assert.doesNotMatch(await answer(),/Oluşan mumun açılışı/);
  assert.deepEqual(await readRange(),allClipped);
  await askCapacity(/pencere ayarı: 16 mum.*\n.*kapanmış mum: 16.*\n.*görünen kapanmış mum: 0/);
  await askWindowExtrema(/En düşük: 5 · En yüksek: 14.*\n.*fiyat ekseninde görünmeyenler dahil/);
  await askAt(windowSummary,/İlk açılış fiyatı: 9 .*Son kapanış fiyatı: 9 .*\nEn düşük: 5 · En yüksek: 14.*\n.*fiyat ekseninde görünmeyenler dahil/);
  await askAt(listWindow,/Zaman penceresindeki kapanmış mumlar: 3.*\nFiyat ekseninde görünmeyenler de dahil/);
  await page.evaluate(()=>window.setVisibleRangeScale(null));
  await page.evaluate(()=>window.fixture.staleScale());
  await ask(visibleRange);assert.match(await answer(),/kullanılamıyor/);
  await askAt(listWindow,/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.redraw());
  assert(initialOldest.first>0);
  await ask('En eski yüklü muma gitme');assert.deepEqual(await oldestSnapshot(),initialOldest);
  await ask('Daha eski mumları yükle');assert.deepEqual(await oldestSnapshot(),initialOldest);
  await page.evaluate(()=>window.fixture.setPaired(true));
  await ask(oldestRequest);assert.match(await answer(),/Grafiği kaydırmadım/);
  assert.deepEqual(await oldestSnapshot(),initialOldest);
  await page.evaluate(()=>{window.fixture.setPaired(false);document.getElementById('pair-compare').open=true;});
  await ask(oldestRequest);assert.match(await answer(),/Grafiği kaydırmadım/);
  assert.deepEqual(await oldestSnapshot(),initialOldest);
  await page.evaluate(()=>{document.getElementById('pair-compare').open=false;});
  await ask(oldestRequest);assert.match(await answer(),/en eski yüklü muma kaydırdım/);
  assert.deepEqual(await oldestSnapshot(),{...initialOldest,first:0,time:initialOldest.earliest,offset:26,chartShows:initialOldest.chartShows+1});
  await ask(oldestRequest);assert.match(await answer(),/zaten en eski yüklü mumdan başlıyor/);
  await expectVisibleRange();
  const pannedOpening=await page.evaluate(()=>window.latestEdgeTimes());
  const pannedBefore=await readRange();
  assert(pannedOpening.lastClosed<pannedOpening.last);
  assert(!(await readOpening({stamp:pannedOpening.lastClosed,zone:'UTC',offsetHours:0,inWindow:true})).includes(isoOpening(pannedOpening.last)));
  await readOpening({stamp:pannedOpening.last,zone:'UTC',offsetHours:0});
  assert(pannedBefore.frame.times[0]<narrowOpening.frame.times[0]);
  await readOpening({stamp:pannedBefore.frame.times[0],zone:'UTC',offsetHours:0,inWindow:true,first:true});
  assert.deepEqual(await readRange(),pannedBefore);
  assert(!(await readBothOpening()).includes(isoOpening(pannedOpening.last)));
  await askCapacity(/pencere ayarı: 16 mum.*\n.*kapanmış mum: 16/);
  const leftFrame=await readRange();
  assert((await readOffset(/geride: 26 kapanmış mum/)).includes(
    'Penceredeki son kapanmış mum: '+leftFrame.frame.times.at(-1)));
  await askWindowExtrema(/16 kapanmış mum.*\nEn düşük: 2 · En yüksek: 81/);
  await page.evaluate(([first,last])=>{
    window.setFixtureCandleValues(0,first);
    window.setFixtureCandleValues(-1,last,true);
  },[oldestPrices,latestPrices]);
  const latestRequest='En son yüklü muma dön ve doğrula';
  const beforeLatest=await oldestSnapshot();
  await ask('En son yüklü muma dönme');assert.deepEqual(await oldestSnapshot(),beforeLatest);
  await ask('“En son yüklü muma dön”');assert.deepEqual(await oldestSnapshot(),beforeLatest);
  await page.evaluate(()=>window.fixture.setPaired(true));
  await ask(latestRequest);assert.match(await answer(),/Grafiği kaydırmadım/);
  assert.deepEqual(await oldestSnapshot(),beforeLatest);
  await page.evaluate(()=>window.fixture.setPaired(false));
  await ask(latestRequest);assert.match(await answer(),/en son yüklü muma kaydırdım.*güncelliği kontrol edilmedi/);
  assert.deepEqual(await oldestSnapshot(),{...initialOldest,chartShows:beforeLatest.chartShows+1});
  const edgeTimes=await page.evaluate(()=>window.latestEdgeTimes());
  assert.equal(edgeTimes.lastClosed,edgeTimes.last);
  assert.equal(edgeTimes.lastRendered,edgeTimes.last+300);
  await ask(latestRequest);assert.match(await answer(),/zaten en son yüklü mumu gösteriyor/);
  assert.deepEqual(await oldestSnapshot(),{...initialOldest,chartShows:beforeLatest.chartShows+2});
  const panBack='Grafiği 10 mum geriye kaydır',panForward='Grafiği 5 mum ileri kaydır';
  const noPan=async(prompt,pattern)=>{
    const before=await readRange();await ask(prompt);
    if(pattern)assert.match(await answer(),pattern);
    assert.deepEqual(await readRange(),before);
  };
  await noPan('Grafiği 50 mum geriye kaydır',/yüklü mumların dışına çıkar/);
  await noPan(panForward,/yüklü mumların dışına çıkar/);
  await noPan('Grafiği -10 mum geriye kaydır');
  await noPan('“Grafiği 10 mum geriye kaydır”');
  await noPan('Grafiği 10 mum geriye kaydr');
  await page.evaluate(()=>{window.fixture.setPaired(true);});
  await noPan(panBack,/Grafiği kaydırmadım/);
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.drawingMode(true);});
  await noPan(panBack,/Grafiği kaydırmadım/);
  await page.evaluate(()=>{window.fixture.drawingMode(false);window.fixture.staleScale();});
  await noPan(panBack,/Grafiği kaydırmadım/);
  await page.evaluate(()=>{window.fixture.redraw();window.setVisibleRangeScale({min:8,max:11});});
  const prePan=await readRange();
  await ask(panBack);assert.match(await answer(),/10 mum geriye kaydırdım.*son kapanmış mum/);
  const back=await readRange();
  assert.equal(back.offset,10);
  assert.equal(back.frame.first,16);
  assert.equal(back.frame.times.at(-1),prePan.lastLoaded-3000);
  assert.equal(back.requests,prePan.requests);
  assert.deepEqual(back.manualPriceRange,prePan.manualPriceRange);
  await ask(panForward);assert.match(await answer(),/5 mum ileriye kaydırdım/);
  const forward=await readRange();
  assert.equal(forward.offset,5);
  assert.equal(forward.frame.times.at(-1),prePan.lastLoaded-1500);
  assert.deepEqual(forward.manualPriceRange,prePan.manualPriceRange);
  const wantedUtc=exactBounds.first+10*300;
  await noPan(goCandleAt(wantedUtc+60),/yüklü ve kapanmış bir mum yok/);
  await noPan(goCandleAt(exactBounds.last+300),/yüklü ve kapanmış bir mum yok/);
  await page.evaluate(()=>window.fixture.setPaired(true));
  await noPan(goCandleAt(wantedUtc),/Grafiği kaydırmadım/);
  await page.evaluate(()=>window.fixture.setPaired(false));
  await noPan(readCandleAt(wantedUtc,'UTC+14:01').replace('mumunu oku','mumuna git'),/geçerli tarih, saat ve UTC/);
  await ask(plusThree(wantedUtc).replace('mumunu oku','mumuna git'));
  assert.match(await answer(),/zaman penceresini şu mum açılışına kaydırdım/);
  const atUtc=await readRange();
  assert(atUtc.frame.times.slice(0,atUtc.frame.closedCount).includes(wantedUtc));
  assert.equal(atUtc.frame.closedCount,16);
  assert.equal(atUtc.requests,prePan.requests);
  assert.deepEqual(atUtc.manualPriceRange,prePan.manualPriceRange);
  await ask(goCandleAt(wantedUtc));assert.match(await answer(),/zaten grafiğin zaman penceresinde/);
  assert.deepEqual(await readRange(),{...atUtc,chartShows:atUtc.chartShows+1});
  const resetHorizontal='Sadece yatay yakınlaştırmayı sıfırla';
  const horizontalState=()=>page.evaluate(()=>window.horizontalFixtureState());
  await page.evaluate(()=>window.configureHorizontalFixture(20,12,4));
  const beforeHorizontal=await horizontalState();
  const zoomLimits='Grafiğin konumunu bozmadan en fazla kaç mum gösterebilirim?';
  const askLimits=async pattern=>{
    const before=await horizontalState();await ask(zoomLimits);
    const response=await answer();assert.match(response,pattern);assert.deepEqual(await horizontalState(),before);
    return response;
  };
  await askLimits(/konumunu koruyarak: 10–38 mum.*\n.*pencere: 12 mum.*Seçili hazır ayar: 20 mum/);
  await page.evaluate(()=>window.configureHorizontalFixture(20,12,0));
  await askLimits(/konumunu koruyarak: 10–42 mum/);
  await page.evaluate(()=>window.configureHorizontalFixture(20,12,4));
  const exactHorizontal='Yatay yakınlaştırmayı 30 muma ayarla';
  await ask(exactHorizontal);assert.match(await answer(),/Yalnız yatay yakınlaştırma değişti: 30 mum/);
  const setHorizontal=await horizontalState();
  assert.equal(setHorizontal.manualChartWindow,30);
  assert.equal(setHorizontal.frame.closedCount,30);
  assert.equal(setHorizontal.chartOffset,beforeHorizontal.chartOffset);
  assert.equal(setHorizontal.fetches,beforeHorizontal.fetches);
  assert.deepEqual(setHorizontal.vertical,beforeHorizontal.vertical);
  assert.deepEqual(setHorizontal.objects,beforeHorizontal.objects);
  await ask(exactHorizontal);assert.match(await answer(),/zaten 30 mum/);
  assert.deepEqual(await horizontalState(),setHorizontal);
  await ask('Yatay yakınlaştırmayı 45 muma ayarla');assert.match(await answer(),/aralığın dışında: 10–42/);
  assert.deepEqual(await horizontalState(),setHorizontal);
  await ask('Yatay yakınlaştırmayı 40 muma ayarla');assert.match(await answer(),/konumunu kaydırır/);
  assert.deepEqual(await horizontalState(),setHorizontal);
  await ask('Yatay yakınlaştırmayı +25 muma ayarla');
  assert.deepEqual(await horizontalState(),setHorizontal);
  const axisSet='Fiyat eksenini 8,25 ile 10,75 arasına ayarla';
  await ask(axisSet);assert.match(await answer(),/Yalnız fiyat ekseni değişti: 8.25 → 10.75/);
  const axisAfter=await horizontalState();
  assert.deepEqual(axisAfter.vertical,{min:8.25,max:10.75});
  assert.equal(axisAfter.frame.min,8.25);assert.equal(axisAfter.frame.max,10.75);
  assert.equal(axisAfter.window,setHorizontal.window);
  assert.equal(axisAfter.chartOffset,setHorizontal.chartOffset);
  assert.equal(axisAfter.fetches,setHorizontal.fetches);
  assert.deepEqual(axisAfter.objects,setHorizontal.objects);
  await ask(axisSet);assert.match(await answer(),/zaten bu sınırları/);
  assert.deepEqual(await horizontalState(),axisAfter);
  await ask('Fiyat eksenini 80 ile 100 arasına ayarla');assert.match(await answer(),/uygun değil/);
  assert.deepEqual(await horizontalState(),axisAfter);
  await ask('Fiyat eksenini 3.600 ile 3.700 arasına ayarla');assert.match(await answer(),/Binlik ayırıcı kullanmadan/);
  assert.deepEqual(await horizontalState(),axisAfter);
  await ask('Fiyat eksenini 9 ile 10 arasına ayarla ve çiz');
  assert.deepEqual(await horizontalState(),axisAfter);
  await ask('Fiyat ölçeğini sıfırla, sonra fiyat ölçeği otomatik mi?');
  assert.match(await answer(),/sıfırladım ve doğruladım/);
  const axisReset=await horizontalState();
  assert.equal(axisReset.window,setHorizontal.window);
  assert.equal(axisReset.chartOffset,setHorizontal.chartOffset);
  assert.equal(axisReset.vertical,null);
  await page.evaluate(()=>window.setVisibleRangeScale({min:8,max:11}));
  await ask(resetHorizontal);assert.match(await answer(),/Yalnız yatay yakınlaştırma seçili ayara döndü: 20 mum/);
  const horizontal=await horizontalState();
  assert.equal(horizontal.manualChartWindow,null);
  assert.equal(horizontal.window,20);
  assert.equal(horizontal.frame.closedCount,20);
  assert.equal(horizontal.chartOffset,4);
  assert.equal(horizontal.fetches,beforeHorizontal.fetches);
  assert.deepEqual(horizontal.vertical,beforeHorizontal.vertical);
  assert.deepEqual(horizontal.objects,beforeHorizontal.objects);
  await ask(resetHorizontal);assert.match(await answer(),/zaten seçili yatay ayarı/);
  assert.deepEqual(await horizontalState(),horizontal);
  await page.evaluate(()=>window.configureHorizontalFixture(28,12,20));
  const incompatible=await horizontalState();
  await askLimits(/konumunu koruyarak: 10–22 mum.*[\s\S]*Hazır ayara şimdi dönmek grafiğin konumunu kaydırır/);
  await ask(resetHorizontal);assert.match(await answer(),/konumunu kaydırır. Sıfırlamadım/);
  assert.deepEqual(await horizontalState(),incompatible);
  await page.evaluate(()=>{window.configureHorizontalFixture(20,12,4);window.fixture.setPaired(true);});
  const pairedHorizontal=await horizontalState();
  await askLimits(/değişikliğini doğrulayamıyorum/);
  await ask(resetHorizontal);assert.match(await answer(),/Sıfırlamadım/);
  assert.deepEqual(await horizontalState(),pairedHorizontal);
  await page.evaluate(()=>{window.fixture.setPaired(false);window.fixture.staleScale();});
  const staleHorizontal=await horizontalState();
  await askLimits(/değişikliğini doğrulayamıyorum/);
  await ask(resetHorizontal);assert.match(await answer(),/Sıfırlamadım/);
  assert.deepEqual(await horizontalState(),staleHorizontal);
  await page.evaluate(()=>{window.setVisibleRangeScale(null);window.endOldestFixture();window.startOldestFixture(60,12);});
  const padded=await oldestSnapshot();
  assert.equal(padded.first,12);assert.equal(padded.offset,0);
  await ask(latestRequest);assert.match(await answer(),/zaten en son/);
  assert.equal((await oldestSnapshot()).first,12,'latest keeps intentional space');
  await page.evaluate(()=>window.fixture.shiftNextShow());
  await ask(oldestRequest);assert.match(await answer(),/Grafiği kaydırmadım/);
  assert.equal((await oldestSnapshot()).first,12,'same symbol, different tab');
  await page.evaluate(()=>window.fixture.shiftTab());
  await ask(oldestRequest);assert.match(await answer(),/en eski yüklü muma kaydırdım/);
  assert.deepEqual(await oldestSnapshot(),{...padded,first:0,time:padded.earliest,chartShows:padded.chartShows+3});
  await page.evaluate(()=>window.endOldestFixture());
  await page.evaluate(type=>window.setRangeFixtureType(type),priorRangeType);
  const readReplay=()=>page.evaluate(()=>window.fixture.replayReadState());
  const expectReplay=async(prompt,pattern)=>{
    const before=await readReplay();
    await ask(prompt);assert.match(await answer(),pattern);
    assert.deepEqual(await readReplay(),before);
  };
  await expectReplay('Mum tekrarı açık mı?',/etkin değil/);
  const loadedCount='Grafiğe toplam kaç mum yüklü?';
  const countPaperBefore=await page.evaluate(()=>window.fixture.paperOptions());
  await expectReplay(loadedCount,/XAU\/USD · 5 dk · biquote\nGrafiğe yüklenen toplam mum kaydı: 42\.\nBu sayı ekranda görünen mum sayısı değildir/);
  assert.doesNotMatch(await answer(),/açığa çıkan kayıt/);
  const loadedRange='Yüklü mumlar hangi tarih aralığında?';
  const loadedGaps='Yüklü mumlarda zaman boşluğu var mı?';
  await expectReplay(loadedGaps,/Yüklü mumlar arasındaki zaman boşluğu: 0.*\n.*eksik veri olduğunu kanıtlamaz/);
  const gapExample=await page.evaluate(()=>window.fixture.shiftInitialLoadedTimes(30,-300));
  await expectReplay(loadedGaps,new RegExp('zaman boşluğu: 1.*açılışları: '+gapExample.left+' → '+gapExample.right+'.*eksik veri olduğunu kanıtlamaz','s'));
  await page.evaluate(()=>window.fixture.shiftInitialLoadedTimes(30,300));

  const bounds=await page.evaluate(()=>window.fixture.loadedBoundaries());
  await expectReplay(loadedRange,new RegExp('Yüklü mumların açılışları: '+bounds.first+' → '+bounds.last+'.*kesintisiz','s'));
  const savedTime=await page.evaluate(value=>window.fixture.loadedTimeAt(1,value),bounds.first);
  await expectReplay(loadedRange,/sırasını ve zamanlarını doğrulayamadım/);
  await expectReplay(loadedGaps,/sırasını ve zamanlarını doğrulayamadım/);
  await page.evaluate(value=>window.fixture.loadedTimeAt(1,value),savedTime);

  await page.evaluate(()=>window.fixture.replayDiagnosisFixture('few'));
  await expectReplay(loadedCount,/toplam mum kaydı: 9/);
  await page.evaluate(()=>window.fixture.replayDiagnosisFixture('loading'));
  await expectReplay(loadedCount,/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.replayDiagnosisFixture('ready'));
  for(const [configure,restore] of [['setPaired',false],['retryView','bars'],['retryLens','5']]){
    const invalid=configure==='setPaired'?true:configure==='retryView'?'image':'15';
    await page.evaluate(([method,value])=>window.fixture[method](value),[configure,invalid]);
    await expectReplay(loadedCount,/kullanılamıyor/);
    assert.doesNotMatch(await answer(),/42/);
    await page.evaluate(([method,value])=>window.fixture[method](value),[configure,restore]);
  }
  assert.deepEqual(await page.evaluate(()=>window.fixture.paperOptions()),countPaperBefore);

  await page.evaluate(()=>window.fixture.replayRender());
  await expectReplay('Mum tekrarı hızı ne?',/Seçili mum tekrarı hızı: Fikstür normal · 3\.600 sn\/mum \(ayar değeri\).*etkin değil/);

  await expectReplay('Mum tekrarında kaç mum kaldı?',/tekrarı etkin değil/);
  const replayDiagnosis='Mum tekrarı neden başlamıyor?';
  await expectReplay(replayDiagnosis,/etkin değil.*doğrulanmış bir engel görünmüyor/);
  for(const [state,pattern] of [['few',/en az 13.*Yüklü mum: 9/],['image',/mum grafiği değil/],['loading',/henüz hazır değil/]]){
    await page.evaluate(key=>window.fixture.replayDiagnosisFixture(key),state);
    await expectReplay(replayDiagnosis,pattern);
  }
  await page.evaluate(()=>window.fixture.replayDiagnosisFixture('ready'));
  await page.locator('#replay-play').evaluate(el=>{el.disabled=true;});
  await expectReplay(replayDiagnosis,/oynatma düğmesi devre dışı/);
  await page.locator('#replay-play').evaluate(el=>{el.disabled=false;});
  await page.locator('#replay-play').evaluate(el=>el.setAttribute('aria-pressed','true'));
  await expectReplay(replayDiagnosis,/uyuşmuyor veya doğrulanamadı/);
  await page.evaluate(()=>window.fixture.replayRender());
  const replayHelp='Mum tekrarında neler yapabilirsin?';
  await expectReplay(replayHelp,/Başlat: “Mum tekrarını başlat”.*\n.*Sadece bilgi:.*\n.*“Mum tekrarı hızını 1,25 saniye yap”/);
  assert.doesNotMatch(await answer(),/Bir mum ileri|Son piyasa mumlarına dön/);
  await page.evaluate(()=>window.fixture.setPaired(true));
  await expectReplay(replayHelp,/kontrollerini doğrulayamadım/);
  assert.doesNotMatch(await answer(),/Başlat|saniye yap/);
  await page.evaluate(()=>window.fixture.setPaired(false));

  const backLimit='Mum tekrarında kaç mum geriye gidebilirim?';
  await expectReplay(backLimit,/tekrarı etkin değil/);
  const pauseAndCheck='Mum tekrarını duraklat, sonra mum tekrarı duraklatıldı mı?';
  await expectReplay(pauseAndCheck,/etkin değil/);
  await ask('mum tekrarını aç');
  await expectReplay('Mum tekrarı açık mı?',/Kontroller açık ama/);
  await ask('mum tekrarını başlat');const cursor=await page.evaluate(()=>window.fixture.cursor());assert(Number.isInteger(cursor));
  await expectReplay('Mum tekrarı oynuyor mu?',/oynuyor.*\nTekrar konumu:/);
  await expectReplay(loadedCount,new RegExp('toplam mum kaydı: 42.*açığa çıkan kayıt: '+cursor,'s'));
  const replayBounds=await page.evaluate(()=>window.fixture.loadedBoundaries());
  assert(replayBounds.current<replayBounds.last);
  assert(!(await readOpening({stamp:replayBounds.current,zone:'UTC',offsetHours:0,replay:true})).includes(isoOpening(replayBounds.last)));
  await expectReplay(loadedRange,new RegExp('açığa çıkan mumların açılışları: '+replayBounds.first+' → '+replayBounds.current));
  assert(!(await answer()).includes(String(replayBounds.last)));
  await page.evaluate(()=>window.startOldestFixture());
  const replayRangeType=await page.evaluate(()=>window.setRangeFixtureType('candles'));
  await noPan(panBack,/Grafiği kaydırmadım/);
  await noPan(resetHorizontal,/Sıfırlamadım/);
  await noPan(exactHorizontal,/Değiştirmedim/);
  await noPan(axisSet,/Değişiklik yapmadım/);
  await askLimits(/değişikliğini doğrulayamıyorum/);
  await noPan(goCandleAt(replayBounds.current),/Grafiği kaydırmadım/);
  await expectVisibleRange({inReplay:true});
  const replayOpeningEdge=await page.evaluate(()=>window.latestEdgeTimes());
  assert(replayOpeningEdge.lastClosed<=replayBounds.current);
  assert(!(await readOpening({stamp:replayOpeningEdge.lastClosed,zone:'UTC',offsetHours:0,replay:true,inWindow:true})).includes(isoOpening(replayBounds.last)));
  const replayFirstOpening=await readRange();
  assert(!(await readOpening({stamp:replayFirstOpening.frame.times[0],zone:'UTC',offsetHours:0,replay:true,inWindow:true,first:true})).includes(isoOpening(replayBounds.last)));
  assert.deepEqual(await readRange(),replayFirstOpening);
  assert(!(await readBothOpening({replay:true})).includes(isoOpening(replayBounds.last)));
  await askAt(readCandleAt(replayBounds.current),/Kapanmış mumun açılış zamanı/);
  const replayList=await askAt(listThree,/Tekrarda açığa çıkan kapanmış mumlar: 3/);
  assert.equal(replayList.split('\n').at(-1),replayBounds.current+' · 9 / 10 / 7 / 9');
  assert(!replayList.includes(String(replayBounds.last)));
  await askAt(diagnoseCandleAt(replayBounds.current),/Kapanmış mum tekrarda açığa çıkmış/);
  assert.doesNotMatch(await askAt(diagnoseCandleAt(replayBounds.current+60),/açığa çıkan mumların sonrasına/),
    /Komşu kayıtların|En yüksek:/);
  await askAt(intervalQuestion(replayBounds.current-300,replayBounds.current+300),
    /Tekrarda açığa çıkan mumlar: 2.*\n.*yalnızca bir bölümü/);
  await askAt(intervalQuestion(replayBounds.current+300,replayBounds.last),/tekrarda açığa çıkan mumların dışında/);
  const replayGaps=await askAt(intervalGaps(replayBounds.current-600,replayBounds.current+300),
    /Tekrarda açığa çıkan mumlar: 3.*\n.*yalnızca bir bölümü.*\n.*zaman boşluğu: 0/);
  assert.doesNotMatch(replayGaps,/Son boşluğun iki yanındaki/);
  const replayAnchored=await askAt(anchoredSummary,/tekrarda açığa çıkan son kapanmış mumun açılışı.*\nTekrarda açığa çıkan mumlar: 7/);
  assert(replayAnchored.includes((replayBounds.current-1800)+' → '+replayBounds.current));
  assert(!replayAnchored.includes(String(replayBounds.last)));
  const replaySummary=await askAt(intervalSummary(replayBounds.current-300,replayBounds.current+300),
    /Tekrarda açığa çıkan mumlar: 2.*\n[\s\S]*En yüksek: 10 · En düşük: 7/);
  assert(replaySummary.includes('Son kayıt kapanışı: 9 (mum açılışı: '+replayBounds.current+')'));
  assert.doesNotMatch(await askAt(readCandleAt(replayBounds.last),/Tekrarda bu UTC saatinde.*henüz görünmüyor/),/En yüksek:|Kapanış:/);
  await askCapacity(/Mum tekrarı · Yatay pencere ayarı: 16 mum.*\n.*kapanmış mum: 16/);
  await page.evaluate(()=>window.panFixtureChart(2));
  const replayOffset=await readOffset(/geride: 2 kapanmış mum.*\n[\s\S]*Tekrarda en son açığa çıkan mum:/);
  assert(replayOffset.includes('Tekrarda en son açığa çıkan mum: '+replayBounds.current));
  assert(!replayOffset.includes(String(replayBounds.last)));
  const pannedReplayList=await askAt(listWindow,/Mum tekrarı · Zaman penceresindeki kapanmış mumlar: 3/);
  assert.deepEqual(pannedReplayList.split('\n').slice(-3),[4,3,2].map(offset=>
    (replayBounds.current-300*offset)+' · 9 / 10 / 7 / 9'));
  assert(!pannedReplayList.includes(String(replayBounds.current)));
  assert(!pannedReplayList.includes(String(replayBounds.last)));
  const replayHiddenGap=await page.evaluate(()=>window.fixture.shiftInitialLoadedTimes(30,-300));
  await page.evaluate(()=>window.fixture.redraw());
  const replayWindowGaps=await askAt(windowGaps,/Mum tekrarı · XAU\/USD.*\nPencere içindeki zaman boşluğu: 0/);
  assert(!replayWindowGaps.includes(String(replayHiddenGap.right)));
  await page.evaluate(()=>{window.fixture.shiftInitialLoadedTimes(30,300);window.fixture.redraw();});
  await page.evaluate(()=>window.panFixtureChart(0));
  assert.match(await helpActions(readingIds),/Mum tekrarı.*yalnızca açığa çıkmış mumları/);
  const futurePrices=await page.evaluate(()=>window.setFixtureCandleValues(-1,[9,99,1,9],true));
  await askWindowExtrema(/Mum tekrarı · XAU\/USD.*\nEn düşük: 7 · En yüksek: 10/);
  const replayWindowSummary=await askAt(windowSummary,/Mum tekrarı · XAU\/USD.*\nİlk açılış fiyatı: 9 .*Son kapanış fiyatı: 9 .*\nEn düşük: 7 · En yüksek: 10/);
  assert(replayWindowSummary.includes('mum açılışı: '+replayBounds.current+')'));
  assert(!replayWindowSummary.includes(String(replayBounds.last)));
  await page.evaluate(prices=>window.setFixtureCandleValues(-1,prices,true),futurePrices);
  await expectScale(axisRange,/Mum tekrarı · XAU\/USD · Görünen fiyat ekseni: 6 → 12 \(otomatik\)/);
  await page.evaluate(type=>{window.endOldestFixture();window.setRangeFixtureType(type);},replayRangeType);
  await page.evaluate(()=>window.fixture.shiftInitialLoadedTimes(30,-300));
  await expectReplay(loadedGaps,/Tekrarda açığa çıkan mumlar arasındaki zaman boşluğu: 0/);
  assert.doesNotMatch(await answer(),/Son boşluğun iki yanındaki/);
  await page.evaluate(()=>window.fixture.shiftInitialLoadedTimes(30,300));



  await expectReplay('Tekrarda bir mum kaç saniye sürüyor?',/Fikstür normal.*ayar değeri.*oynuyor/);
  const editReplaySpeed='Mum tekrarı hızını 1,25 saniye yap';
  await expectReplay(editReplaySpeed,/önce mum tekrarını duraklat/);
  await expectReplay(replayDiagnosis,/şu anda oynuyor/);

  await expectReplay(replayHelp,/Duraklat:.*\n[\s\S]*Sohbetten hızı değiştirmeden önce/);
  assert.doesNotMatch(await answer(),/Oynatmayı başlatmadan hız seç/);

  const listReplaySpeeds='Mum tekrarında hangi hızlar var?';
  const originalPaperOptions=await page.evaluate(()=>window.fixture.paperOptions());
  await expectReplay(listReplaySpeeds,/hızları: 3\.600 · 1,25 sn\/mum\.\nSeçili: 3\.600 sn\/mum\./);
  assert.deepEqual(await page.evaluate(()=>window.fixture.paperOptions()),originalPaperOptions);



  const backProof=()=>page.evaluate(()=>window.fixture.replayBackFixture());
  const proof=await backProof();
  await expectReplay(backLimit,new RegExp('geri gidebileceğin mum: '+proof.available+'.*ilk mumun açılış zamanı: '+proof.first+'.*en eski mumun açılış zamanı: '+proof.oldest,'s'));
  assert.deepEqual(await backProof(),proof);
  await page.locator('#replay-position').evaluate(el=>el.min=11);
  await expectReplay(backLimit,/konumu doğrulayamadım/);
  await page.locator('#replay-position').evaluate(el=>el.min=12);
  await page.locator('#step-back').evaluate(el=>el.disabled=!el.disabled);
  await expectReplay(backLimit,/konumu doğrulayamadım/);
  await page.evaluate(()=>window.fixture.replayRender());
  const replayProof=await page.evaluate(()=>window.fixture.replayCursorFixture());
  await expectReplay('Mum tekrarında kaç mum kaldı?',new RegExp('kalan mum: '+replayProof.remaining+'\\.\\n.*açılış zamanı: '+replayProof.time));
  await expectReplay('Tekrarda hangi mumdayım?',/Tekrar konumundaki mumun açılış zamanı/);
  await page.locator('#replay-position').evaluate(el=>el.value=Number(el.value)+1);
  await expectReplay('Mum tekrarında kaç mum kaldı?',/konumu doğrulayamadım/);
  await page.evaluate(()=>{window.fixture.replayRender();window.fixture.retryLens('15');});
  await expectReplay('Mum tekrarında kaç mum kaldı?',/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.retryLens('5'));
  const oldTime=await page.evaluate(()=>window.fixture.replayCursorBadTime(null));
  await expectReplay('Tekrarda hangi mumdayım?',/konumu doğrulayamadım/);
  await page.evaluate(value=>window.fixture.replayCursorBadTime(value),oldTime);
  await page.evaluate(()=>window.fixture.setPaired(true));
  await expectReplay('Mum tekrarında kaç mum kaldı?',/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.setPaired(false));

  await page.evaluate(()=>window.fixture.setPaired(true));
  await expectReplay(pauseAndCheck,/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.setPaired(false));
  await page.locator('#replay-play').evaluate(el=>el.setAttribute('aria-pressed','false'));
  await expectReplay(pauseAndCheck,/kullanılamıyor/);
  await page.locator('#replay-play').evaluate(el=>el.setAttribute('aria-pressed','true'));
  const paperBefore=await page.evaluate(()=>window.fixture.paperOptions());
  const playingBefore=await readReplay();
  await ask(pauseAndCheck);
  assert.match(await answer(),/konumu değiştirmeden duraklattım.*\nTekrar konumu:/);
  assert.deepEqual(await readReplay(),{...playingBefore,timer:false});
  assert.deepEqual(await page.evaluate(()=>window.fixture.paperOptions()),[...paperBefore,false]);
  await expectReplay(pauseAndCheck,/zaten duraklatılmıştı/);
  await expectReplay(replayDiagnosis,/duraklatılmış.*ilerleyebileceği yüklü mumlar var/);

  const paperBeforeHelp=await page.evaluate(()=>window.fixture.paperOptions());
  await expectReplay(replayHelp,/Sürdür: “Mum tekrarını oynat”/);
  assert.deepEqual(await page.evaluate(()=>window.fixture.paperOptions()),paperBeforeHelp);

  await expectReplay('Mum tekrarı açık mı?',/duraklatılmış/);
  const pausedBeforeSpeed=await readReplay(),paperBeforeSpeed=await page.evaluate(()=>window.fixture.paperOptions());
  await page.evaluate(()=>window.makeReplaySpeedStale());
  await expectReplay(editReplaySpeed,/Hıza dokunmadım/);
  await expectReplay('Mum tekrarı hızını 0,5 saniye yap',/tek ve etkin bir hız seçeneği değil/);
  await page.locator('#replay-speed').evaluate(el=>el.add(new Option('Aynı test hızı','1250')));
  await expectReplay(listReplaySpeeds,/hızları: 3\.600 sn\/mum\.\nSeçili: 3\.600 sn\/mum\./);

  await expectReplay(editReplaySpeed,/tek ve etkin bir hız seçeneği değil/);
  await page.locator('#replay-speed').evaluate(el=>el.remove(el.length-1));
  await ask(editReplaySpeed);
  assert.match(await answer(),/hız ayarı: 1,25 sn\/mum/);
  assert.deepEqual(await readReplay(),{...pausedBeforeSpeed,speed:'1250'});
  assert.deepEqual(await page.evaluate(()=>window.fixture.paperOptions()),paperBeforeSpeed);
  await expectReplay(editReplaySpeed,/zaten 1,25 sn\/mum/);
  await page.locator('#replay-speed').evaluate(el=>{
    const group=document.createElement('optgroup');group.hidden=true;
    group.append(new Option('Gizli test hızı','777'));el.append(group);
  });
  await expectReplay(listReplaySpeeds,/hızları: 3\.600 · 1,25 sn\/mum\.\nSeçili: 1,25 sn\/mum\./);
  await page.locator('#replay-speed optgroup').evaluate(el=>el.remove());


  await expectReplay('Mum tekrarı hızı ne?',/Fikstür hızlı · 1,25 sn\/mum.*duraklatılmış/);
  await page.evaluate(()=>window.fixture.replaySpeedFixture('0'));
  await expectReplay('Mum tekrarı hızı ne?',/hızını doğrulayamadım/);
  await expectReplay(listReplaySpeeds,/hızları: 3\.600 · 1,25 sn\/mum\.\nSeçili hızı doğrulayamadım/);

  await page.evaluate(()=>window.fixture.replaySpeedFixture('500'));
  await expectReplay('Mum tekrarı hızı ne?',/hızını doğrulayamadım/);
  await page.evaluate(()=>window.fixture.replaySpeedFixture('3600000'));

  await ask('mum tekrarında bir mum ileri git');assert.equal(await page.evaluate(()=>window.fixture.cursor()),cursor+1);
  await page.evaluate(()=>window.fixture.finishReplay());
  await expectReplay('Mum tekrarı bitti mi?',/bitti; grafik hâlâ tekrar modunda/);
  await expectReplay(replayDiagnosis,/yüklü son muma ulaşmış/);

  await expectReplay('Mum tekrarı hızı ne?',/Fikstür normal.*sona ulaştı/);

  await expectReplay('Mum tekrarında kaç mum kaldı?',/kalan mum: 0.*\n.*açılış zamanı.*\n.*yüklü son muma ulaştı/);

  await expectReplay(backLimit,/geri gidebileceğin mum: 30/);
  await page.evaluate(()=>window.fixture.seekReplayFixture(12));
  await expectReplay(backLimit,/geri gidebileceğin mum: 0/);
  await page.evaluate(()=>window.fixture.finishReplay());
  await expectReplay(pauseAndCheck,/bitti; grafik hâlâ tekrar modunda/);
  await ask('mum tekrarını başlat');
  await page.evaluate(()=>window.fixture.shiftOnPause());
  await ask(pauseAndCheck);
  assert.match(await answer(),/Aynı tekrar konumunda duraklamayı doğrulayamadım/);
  await ask('canlıya dön');assert.equal(await page.evaluate(()=>window.fixture.cursor()),null);
  await expectReplay('Güncel mumları mı görüyorum?',/yüklü son mumlarda; bu, verinin canlı olduğunu doğrulamaz/);
  await page.evaluate(()=>window.fixture.changeView(3,'biquote'));
  await expectReplay('Güncel mumları mı görüyorum?',/eski mumlara kaydırılmış/);
  await page.evaluate(()=>window.fixture.changeView(0,'CSV'));
  await expectReplay('Güncel mumları mı görüyorum?',/yerel CSV arşivi/);
  await page.evaluate(()=>{window.fixture.changeView(0,'biquote');window.fixture.setPaired(true);});
  await expectReplay('Mum tekrarı açık mı?',/kullanılamıyor/);
  await page.evaluate(()=>window.fixture.setPaired(false));
  await page.evaluate(()=>window.fixture.breakClose(9));await ask('kırdıysa çiz, kırmadıysa neden beklediğini söyle');
  assert.equal(await answer(),'not-confirmed');assert.equal(await page.locator('canvas').getAttribute('data-marker'),null);
  await page.evaluate(()=>window.fixture.breakClose(11));await ask('kırdıysa çiz, kırmadıysa neden beklediğini söyle');
  assert.equal(await answer(),'confirmed');assert.equal(await page.locator('canvas').getAttribute('data-marker'),'break');
  const storageSets=()=>page.evaluate(()=>localStorage.getItem('samanyolu-drawing-presets-v1'));
  const beforeSavePrompt=await storageSets();
  await ask('Kayıtlı çizimi geri getir');assert.match(await answer(),/kayıtlı çizim seti yok/);
  await ask('Set adı: “İzinsiz”');assert.match(await answer(),/Bekleyen bir kayıt isteği yok/);
  await ask('Çizimlerimi kaydet');assert.match(await answer(),/elle yapılmış çizim yok/);
  assert.equal(await storageSets(),beforeSavePrompt);
  await page.evaluate(()=>window.fixture.seed());
  await ask('Bu grafikteki çizimlerimi kaydet');assert.match(await answer(),/set adı ne olsun/);
  assert.equal(await storageSets(),beforeSavePrompt);
  await page.evaluate(()=>window.fixture.wipe());
  await ask('Set adı: “Eski”');assert.match(await answer(),/değişti.*kaydetmedim/);
  assert.equal(await storageSets(),beforeSavePrompt);
  await page.evaluate(()=>window.fixture.seed());
  await ask('Çizimlerimi kaydet');assert.match(await answer(),/set adı ne olsun/);
  await page.evaluate(()=>window.fixture.changeSymbol('EUR/USD'));
  await ask('Set adı: “Başka sembol”');assert.match(await answer(),/değişti.*kaydetmedim/);
  assert.equal(await storageSets(),beforeSavePrompt);
  await page.evaluate(()=>window.fixture.changeSymbol('XAU/USD'));
  await ask('Çizimlerimi kaydet');assert.match(await answer(),/set adı ne olsun/);
  await page.evaluate(()=>window.fixture.expireDrawingName());
  await ask('Set adı: “Geciken”');assert.match(await answer(),/Bekleyen bir kayıt isteği yok/);
  assert.equal(await storageSets(),beforeSavePrompt);
  await ask('Çizimlerimi kaydet');assert.match(await answer(),/set adı ne olsun/);
  await ask('Set adı: “İki Nokta”');assert.match(await answer(),/kaydettim: İki Nokta/);
  const namedSet=JSON.parse(await storageSets());
  assert.deepEqual(namedSet.map(set=>[set.name,set.objects.length]),[['İki Nokta',2]]);
  await page.evaluate(()=>window.fixture.wipe());
  await ask('Kayıtlı çizimi yükle');assert.match(await answer(),/Hangi seti yükleyeyim.*İki Nokta/);
  assert.equal((await page.evaluate(()=>window.fixture.objects())).length,1);
  await ask('Açılacak set: “iki nokta”');assert.match(await answer(),/tam ad seçeneklerde yok/);
  assert.equal((await page.evaluate(()=>window.fixture.objects())).length,1);
  await ask('Açılacak set: “İki Nokta”');assert.match(await answer(),/2 çizimi özgün konumlarına yükledim/);
  assert.equal((await page.evaluate(()=>window.fixture.objects())).length,3);
  await ask('Açılacak set: “İki Nokta”');assert.match(await answer(),/Bekleyen bir yükleme seçimi yok/);
  assert.deepEqual(JSON.parse(await storageSets()),namedSet);
  await page.evaluate(()=>window.fixture.wipe());
  await ask('Kayıtlı çizimi yükle');assert.match(await answer(),/Hangi seti yükleyeyim/);
  await page.evaluate(()=>window.fixture.changeSymbol('EUR/USD'));
  await ask('Açılacak set: “İki Nokta”');assert.match(await answer(),/değişti.*yüklemedim/);
  await page.evaluate(()=>window.fixture.changeSymbol('XAU/USD'));
  await ask('Kayıtlı çizimi geri getir');assert.match(await answer(),/Hangi seti yükleyeyim/);
  const storeKey='samanyolu-drawing-presets-v1';
  await page.evaluate(key=>{
    const current=JSON.parse(localStorage.getItem(key));current[0].updatedAt++;
    localStorage.setItem(key,JSON.stringify(current));
  },storeKey);
  await ask('Açılacak set: “İki Nokta”');assert.match(await answer(),/değişti.*yüklemedim/);
  assert.equal((await page.evaluate(()=>window.fixture.objects())).length,1);
  await page.evaluate(([key,sets])=>localStorage.setItem(key,JSON.stringify(sets)),[storeKey,namedSet]);
  await page.evaluate(()=>window.fixture.seed());

  await ask('Set adı: “Başka”');assert.match(await answer(),/Bekleyen bir kayıt isteği yok/);
  assert.deepEqual(JSON.parse(await storageSets()),namedSet);
  await ask('Çizimlerimi kaydet');
  await ask('Set adı: “Sil me”');assert.match(await answer(),/kaydettim: Sil me/);
  assert.equal(JSON.parse(await storageSets()).at(-1).name,'Sil me');
  assert.equal((await page.evaluate(()=>window.fixture.objects())).length,2);

  await page.evaluate(()=>window.fixture.seed());
  await ask('çizimlerimi “ICT çizgi” adıyla kaydet');assert.match(await answer(),/kaydettim/);
  await ask('çizimlerimi “ICT çizgi” adıyla kaydet');assert.match(await answer(),/Üzerine yazmadım/);
  await page.evaluate(()=>window.fixture.wipe());
  await ask('kayıtlı çizimleri listele');assert.match(await answer(),/ICT çizgi \(2\)/);
  const readState=()=>page.evaluate(()=>({objects:window.fixture.objects(),
    stored:localStorage.getItem('samanyolu-drawing-presets-v1'),open:document.querySelector('#mw-saved-drawings').open}));
  const beforeInspect=await readState();
  await ask('Kayıtlı çizim “ICT çizgi” yüklenebilir mi?');
  assert.match(await answer(),/2 çizim eklenebilir.*Bir şey yüklemedim/);
  assert.deepEqual(await readState(),beforeInspect);
  await ask('Kayıtlı çizim “ICT çizgi” hangi mumlara bağlı?');
  assert.match(await answer(),/Mum açılış zamanları \(UTC\): 2 · Yüklü değil: 0/);
  assert.deepEqual(await readState(),beforeInspect);
  const detached=await page.evaluate(()=>window.fixture.omitAnchor());
  await ask('Kayıtlı çizim “ICT çizgi” yüklenebilir mi?');
  assert.match(await answer(),/1 mum grafikte yüklü değil.*Bir şey yüklemedim/);
  assert.deepEqual(await readState(),beforeInspect);
  await ask('Kayıtlı çizim “ICT çizgi” hangi mumlara bağlı?');
  assert.match(await answer(),/Mum açılış zamanları \(UTC\): 2 · Yüklü değil: 1/);
  const missingLabel=new Date(detached[0]*1000).toISOString().slice(0,19).replace('T',' ');
  assert((await answer()).includes(missingLabel+' · Yüklü değil'));
  assert.deepEqual(await readState(),beforeInspect);
  await page.evaluate(row=>window.fixture.restoreAnchor(row),detached);
  await page.evaluate(()=>window.fixture.capDrawings());
  const capacity=await readState();
  await ask('Kayıtlı çizim “ICT çizgi” yüklenebilir mi?');assert.match(await answer(),/Çizim sınırına ulaşıldı/);
  assert.deepEqual(await readState(),capacity);
  await page.evaluate(()=>window.fixture.wipe());

  await ask('Kayıtlı çizim “ICT çizgi” içinde ne var?');
  assert.match(await answer(),/ICT çizgi \(2\): Yatay çizgi · Trend çizgisi/);
  assert.deepEqual(await readState(),beforeInspect);
  await ask('“ict çizgi” setinde hangi çizimler var?');assert.match(await answer(),/kayıt yok/);
  await page.evaluate(()=>window.fixture.changeSymbol('EUR/USD'));
  await ask('Kayıtlı çizim “ICT çizgi” içinde ne var?');assert.match(await answer(),/kayıt yok/);
  await ask('Kayıtlı çizim “ICT çizgi” hangi mumlara bağlı?');assert.match(await answer(),/kayıt yok/);
  assert.deepEqual(await readState(),beforeInspect);
  await ask('kayıtlı çizim “ICT çizgi” yükle');assert.match(await answer(),/kayıt yok/);
  assert.equal((await page.evaluate(()=>window.fixture.objects())).length,1);
  await page.evaluate(()=>{window.fixture.changeSymbol('XAU/USD');window.fixture.replayActive(true);});
  await ask('kayıtlı çizim “ICT çizgi” yükle');assert.match(await answer(),/zaman dilimini aç/);
  await page.evaluate(()=>window.fixture.replayActive(false));
  await ask('kayıtlı çizim “ICT çizgi” yükle');assert.match(await answer(),/2 çizimi/);
  assert.deepEqual((await page.evaluate(()=>window.fixture.objects())).map(o=>o.kind),['horizontal','horizontal','trend']);
  await ask('kayıtlı çizim “ICT çizgi” yükle');assert.match(await answer(),/zaten/);
  const existing=await readState();
  await ask('Kayıtlı çizim “ICT çizgi” yüklenebilir mi?');
  assert.match(await answer(),/zaten grafikte.*Bir şey yüklemedim/);
  assert.deepEqual(await readState(),existing);

  await page.evaluate(()=>window.fixture.setLoading());await ask('fiyat sütunlarına geç');
  assert.equal(await page.locator('canvas').getAttribute('data-type'),'stepped');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('ADAM workspace browser controls passed at 320, 390 and 1440 CSS px.');
}finally{await browser.close();server.close();}

// Keep catalog parity in the existing browser release checks.
await import("./adam-catalog-controls-browser.mjs");
await import("./adam-drawing-tools-chat-browser.mjs");

await import("./adam-favorite-chat-browser.mjs");

await import("./adam-preset-chat-browser.mjs");

await import("./adam-context-clarification-browser.mjs");

await import("./adam-study-reference-browser.mjs");

await import("./adam-idempotent-chain-browser.mjs");

await import("./adam-candle-direction-browser.mjs");

await import("./adam-fx-draw-browser.mjs");

await import("./calendar-data-guard-browser.mjs");

await import("./watch-small-change-browser.mjs");
