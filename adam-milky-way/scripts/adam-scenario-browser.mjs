import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
const {chromium}=await import(process.env.ADAM_PLAYWRIGHT_MODULE||'playwright');
const app=await readFile('src/observatory.js','utf8');
function source(a,b){const start=app.indexOf(a),end=app.indexOf(b,start+a.length);assert(start>=0&&end>start,a);return app.slice(start,end);}
const html=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">
<style>body{background:#141719;color:white;margin:0}canvas{display:block}output{white-space:pre-line}</style>
<form id=question-form><input aria-label="ADAM"><button>Send</button></form>
<canvas id=chart height=348></canvas><output></output><pre id=trace></pre>
<button id=pan-history>Pan into history</button><button id=clear-history-pan>Back to live</button><button id=revise-history>Revise a visible candle</button><button id=short-fixture>Modify short test sample</button><button id=clip>Clip canvas</button><button id=forget>Unrelated chat</button><button id=stop>Stop</button><button id=next>Another close</button><button id=other>Another chart</button>
<button id=outcome>Load outcome fixture</button><button id=ambiguous>Load ambiguity fixture</button><button id=observation>Load observation fixture</button><button id=retest>Load retest fixture</button><button id=data-gap>Load data fixture</button><button id=readiness>Load review fixture</button><dialog id=pair-compare></dialog><select id=lens><option>5</option><option>15</option><option>30</option><option>60</option></select>
<script type=module>
import {candlePriceLabels} from '/src/candle-data-view.js?v=99990';
import {readAdamVolumeProfile} from '/src/adam-volume-profile.js?v=99904';
import {readAdamLayerCommand,readLiquidityLayerCommand,readGreyZoneQuestion} from '/src/adam-layer-command.js';
${source('function directAdamDraw(', 'function runAdamDirectDraw(')}
import {liquidityZoneMarks} from '/src/liquidity-zones.js';
const volumeProfiles=new Map(); // VP renderer has its own browser fixture.

import {isAdamH4Auto as readH4Auto,formatH4BreakoutReading,normalizeGannSettings,readH4BreakoutGann,compareH4BreakoutGann} from '/src/h4-breakout-gann.js';
import {heikinAshiBars} from '/src/chart-presentation.js';
import {readScenarioRequest} from '/src/adam-scenario-request.js';
import {readAdamMarketCompare} from '/src/adam-market-compare.js';
import {normalizeAdam} from '/src/adam-conversation.js';
import {readAdamRsiAtrQuestion,adamRsiAtrEvidence,formatAdamRsiAtrReading} from '/src/adam-rsi-atr-reading.js';
import {rsiText} from '/src/adam-rsi-display.js';
import {readScopedAdamStatistic} from '/src/adam-scoped-statistics.js';
import {candleDirectionStats,formatCandleDirectionStats} from '/src/adam-candle-statistics.js';
import {studyClosedStreak,formatClosedStreak} from '/src/adam-streak-study.js';
import {isAdamStatEvidence,formatAdamStatEvidence} from '/src/adam-stat-evidence.js';
import {createGuidedPlayback,isAdamClearChart,isAdamAmbiguousClearChart} from '/src/adam-guided-plot.js';
import {createMarketDrawingState} from '/src/manual-market-drawings.js';
import {adamTermExplanations} from '/src/adam-chart-action.js';
import {auditCopy,auditEvidenceCopy,auditWindowCopy,auditTriggerCopy,auditExitCopy,auditRetestCopy,auditDataCopy,recheckReadinessCopy} from '/src/adam-context-copy.js';
import {auditPrior,inspectPriorWindow,inspectRecheckReadiness} from '/src/adam-scenario-context.js';
import {isAdamHistoricalAnalogs,formatAdamHistoricalAnalogs} from '/src/adam-history-summary.js';
import {scenarioHistoricalAnalogs,createScenarioScan,measureVisibleHistoricalReading,measureShortVisibleReading,measureGappedVisibleReading,validVisibleReadingSample,scenarioReadDataBlock} from '/src/adam-scenario-study.js';
import {buildAnalysisMarkup,analysisMarkupCopy,paintAnalysisMarkup,overlapsGuidedLiquidity,planGreyContext,scenarioSelection,scenarioFrame,paintScenario,studyAnswer,studyReviewAnswer,studyWaitingReason,studyDecisionReason,studyEvidenceAnswer,studyInvalidation,studyFilteredOptions,studyScoredAlternatives,studySourceAnswer,studyClosedAgeAnswer,studyFreshnessAnswer,studyRiskDistanceAnswer,studyLevelBasisAnswer,studyTriggerDistanceAnswer,studyTriggerQualityAnswer,studyRecapAnswer} from '/src/adam-scenario-view.js';
import {readAdamSymbolSwitch} from '/src/adam-symbol-intent.js';
import {validBar as validMarketBar} from '/src/market.js';
import {depthCopy} from '/src/adam-chart-depth.js';
import {describeTradeFeedContext} from '/src/trade-feed-context.js';
import {describeChartDecision as realChartDecision} from '/src/chart-decision-summary.js';
import {visibleBiquoteMarketStatus} from '/src/biquote-market-status.js';
const useEnglish=new URLSearchParams(location.search).get('lang')==='en';
const language=useEnglish?'en':'tr';
const phrase=(en,tr)=>useEnglish?en:tr,byId=id=>document.getElementById(id);
let tab='BTC/USD',source='Kraken',loadedInterval='5',marketRevision=1,autoFollow=true,chartOffset=0,chartQuestion=null;
let chartType='candles';
const chartBroker='',tracked=null,liveState={},pairWorkspace=null,view='bars',uploadState='idle';
let state='ready';
let feedWarning=false;
window.setTestPresentation=type=>{chartType=type;draw();return [bars.at(-1)[4],heikinAshiBars(bars,loadedInterval).at(-1)[4]].map(priceText);};
window.setRetainedFeed=(failed)=>{feedWarning=failed;};
const liveScopeKey=()=>[tab,source,loadedInterval,fixtureRequest].join('|');
window.setTestMarketSession=(kind,age=0,matches=true)=>{
 liveState.marketStatus=kind?{kind,checkedAt:Date.now()-age}:null;
 liveState.key=matches?liveScopeKey():'previous-chart';
};
window.ageGapFixture=()=>{
 bars=makeBars(280).map(row=>[row[0]-1800,...row.slice(1)]);
 testOpen=null;marketRevision++;draw();
};
let replayEnd=null,fixtureRequest=0;
const revisionFixture=new URLSearchParams(location.search).has('scope-reload');
const output=document.querySelector('output'),trace=byId('trace'),chart=byId('chart'),clearGuided={};
const instruments=['BTC/USD','XAU/USD'].map(name=>({name,code:name.replace('/','')}));
const instrumentsByName=new Map(instruments.map(i=>[i.name,i]));
const resolveChartQuestion=name=>{const choices=instruments.filter(i=>i.code===name.replace('/','').toUpperCase());return {instrument:choices[0],choices};};
const currentSymbol=()=>[tab],chartTabOwner=()=>tab+'|'+loadedInterval+(revisionFixture?'|'+fixtureRequest:''),chartTabTarget=s=>({symbol:[s.symbol,s.symbol==='BTC/USD']});
const motionAllowed=()=>!matchMedia('(prefers-reduced-motion: reduce)').matches;
const priceText=n=>n.toFixed(3),timeLabel=String,canvas=chart.getContext('2d');
let fixtureCost=0;
window.setFixtureCost=cost=>{fixtureCost=cost;};
window.correctLastDecisionCandle=()=>{
 const last=bars.at(-1);
 bars=[...bars.slice(0,-1),[last[0],last[1],last[2]+.125,last[3],last[4]]];
 marketRevision++;
};
const historicalSettings=()=>({total:fixtureCost,horizon:12});
const currentChartLevelMode=()=>'standard',canUseChartTabs=()=>!feedWarning;
const isAdamH4Auto=input=>new URLSearchParams(location.search).has('h4')&&readH4Auto(input);
const marketConnectionEpoch=0,withinRequestBudget=async(signals,timeout,callback)=>callback(signals[0]);
const fetchBars=async([name],period)=>{
 if(name!==tab||period!=='240')throw Error('Wrong H4 request');
 const edge=Math.floor(Date.now()/14400000)*14400;
 return {source,series:Array.from({length:120},(_,i)=>[edge-(120-i)*14400,100,102,98,101])};
};
const periodFixture=new URLSearchParams(location.search).has('period-follow');
let nativeTab='main',request=0;
let indicatorTab=null;
window.setIndicatorTab=id=>{indicatorTab=id;renderChartAnswer();};
const adamFxActiveTab=()=>periodFixture?nativeTab:indicatorTab;
const isChartMarketPeriod=p=>['5','15','30','60'].includes(String(p));
const requestedFixturePeriods=[],fixturePeriodResults=new Map();
window.setFixturePeriodResult=(period,ms,failed=false)=>fixturePeriodResults.set(period,{ms,failed});
window.requestedFixturePeriods=()=>[...requestedFixturePeriods];
async function loadMarket(){
 const selected=++request,interval=byId('lens').value;
 const {ms,failed}=fixturePeriodResults.get(interval)??{ms:interval==='60'?65:15,failed:false};
 requestedFixturePeriods.push(interval);
 loadedInterval=interval;state='loading';chartOffset=0;bars=[];
 await new Promise(r=>setTimeout(r,ms));
 if(selected!==request)return;
 if(failed){state='error';draw();return;}
 state='ready';bars=makeBars(280,interval);marketRevision++;draw();
}
${source('let adamPeriodRefresh=0;', "byId('symbols').addEventListener('change'")}
window.switchPeriod=p=>{byId('lens').value=p;byId('lens').dispatchEvent(new Event('change'));};
window.otherNativeTab=()=>{nativeTab='other';};

let fixtureConfirmation=null;
const chartDecisionInput=now=>fixtureConfirmation?{...fixtureConfirmation,now:now??Date.now()/1000}:{};
const describeChartDecision=(input,t)=>fixtureConfirmation?realChartDecision(input,t):{data:'ready',entry:'no-match'};
window.confirmFixtureDecision=()=>{
 const entry=bars.at(-1)[4];
 fixtureConfirmation={readiness:'latest',feedKind:'ready',validUntil:Date.now()/1000+2,planMode:'breakout',
   decision:{kind:'standard',reason:'technical',levels:{entry,stop:entry-8,target:entry+20}}};
};
window.expireFixtureDecision=()=>{marketNow=fixtureConfirmation.validUntil*1000;};
${source('function liveCandidateContext(', 'function frozenChartDecision(')}
const originalLiveCandidateContext=liveCandidateContext;
liveCandidateContext=()=>byId('clear-history-pan').dataset.gapTour?originalLiveCandidateContext():{kind:'ready'};
const isExtraChartPeriod=()=>false;
const currentChartTabScope=()=>({symbol:tab,type:chartType,interval:loadedInterval});
const adamStudyScope=()=>({symbol:tab,source,interval:loadedInterval});
const adamDialogueOwner=chartTabOwner;
// Market time is pinned; animation frames and browser timers stay real.
let marketNow=Date.UTC(2026,11,21,16);
Date.now=()=>marketNow;
function makeBars(n,period=loadedInterval){
 const step=Number(period)*60,now=Math.floor(Date.now()/1000/step)*step;
 return Array.from({length:n},(_,i)=>{const o=4000+Math.sin(i*.37)*13+i*.4,c=4000+Math.sin((i+1)*.37)*13+(i+1)*.4;
 return [now-(n-i)*step,o,Math.max(o,c)+2,Math.min(o,c)-2,c];});
}
let bars=makeBars(280);
let adamAverage=null;
const adamAverageKey=()=>'current';
window.manualBands=enabled=>{adamAverage=enabled?{type:'BB',key:'current'}:null;draw();};
let testOpen=null;
window.loadGreyTest=(retest=false)=>{
 const first=[103,105.9,102.8,104],next=[103,105.2,102.8,104];
 const candles=[...Array(35).fill([103,104,102,103]),[105,106,104,105],[104,104.5,102,103],
   [102,103,100,101],[101,102,100,101],[102,104,101,103],first];
 if(retest)candles.push([104,104.9,103,104.5],next);
 bars=candles.map((b,i)=>[Date.now()/1000-(candles.length-i)*300,...b]);
 marketRevision++;draw();
};
window.loadLiquidityFixture=(following=null,intervening=null)=>{
 const ps=intervening===null?[95,96,100,96,95,94,96,100.1,96,95,100,102,105]:
   [95,96,100,95,94,98,106,105,96,95,100.1,95,94,100,102,99];
 const now=Math.floor(Date.now()/300000)*300;
 bars=Array.from({length:80},(_,i)=>[now-(80-i)*300,94,95,93,94]);
 ps.forEach((h,i)=>{const j=bars.length-ps.length+i;bars[j]=[bars[j][0],h-1,h,h-3,h-1];});
 bars.at(-2).splice(1,4,99,102,97,98);
 if(intervening!==null){
   bars.at(-10).splice(1,4,99,106,98,intervening);
   bars.at(-9).splice(1,4,99,105,96,97);
 }
 if(following)bars.at(-1).splice(1,4,...following);
 marketRevision++;draw();
};

window.loadSweepExpiry=dual=>{
 const now=Math.floor(Date.now()/300000)*300;
 bars=Array.from({length:181},(_,i)=>[now-(181-i)*300,95,96,94,95]);
 for(const i of [61,67])bars[i][2]=100;
 if(dual)bars[2][3]=90;
 bars[8][3]=90;
 bars[163].splice(1,4,95,102,88,94);
 bars[164].splice(1,4,94,95,86,87);
 marketRevision++;draw();
};
window.returnDetails=()=>currentStudyAnswer(chartQuestion.comparisonStudy).details;
// Exercise both real painting passes on an isolated canvas, using only
// the markup saved by the previous actual "Analiz et" request.
window.liquidityPair=()=>{
 const probe=document.createElement('canvas');probe.width=innerWidth-2;probe.height=348;
 const context=probe.getContext('2d'),right=probe.width-14,marketClip=[8,12,right,325];
 const firstVisible=Math.max(0,bars.length-50),closedBars=bars.slice(firstVisible);
 const position=i=>12+(probe.width-30)*(i+.5)/50,priceY=p=>160-(p-bars.at(-1)[4])*4;
 const progress=1,projection=null,savedAnalysis=retainedAnalysisMarkup();
 const visibleMarks=liquidityZoneMarks(bars,300),tracePoints=[],colors={},chartLabel=s=>s,fixed=null;
 const rects=[],labels=[],fill=context.fillRect.bind(context),text=context.fillText.bind(context);
 context.fillRect=function(x,y,w,h){rects.push([x,y,w,h]);fill(x,y,w,h);};
 context.fillText=function(...args){labels.push(args[0]);text(...args);};
 const high=visibleMarks.find(m=>m[2]==='EQH · Sweep');
 if(!high)throw Error('Expected native EQH sweep');
 ${source('    const animatingZones=projection?.frame.phase===', '    const anchor = analysis?.lab?.anchor;')}
 if(savedAnalysis)paintAnalysisMarkup(context,savedAnalysis,{box:marketClip,bars:closedBars,x:position,y:priceY,t:phrase,price:priceText});
 return {native:tracePoints.filter(t=>t[4]===high[2]).length,
   guided:labels.filter(label=>label.startsWith(high[2])).length,
   fills:rects.filter(r=>r[1]===priceY(high[1])).length};
};

const currentOpenCandle=()=>testOpen,currentLiveQuote=()=>null;
window.observeDraftStop=()=>{
 const plan=lastCompletedAdamStudy,stop=plan.selection.levels.stop;
 testOpen=[plan.scan.at,stop,stop,stop,stop];
 draw(); // Normal chart repaint records the touch without another scan.
 testOpen=null;
 return plan.stopTouched===true;
};
const scopedColloquial=new URLSearchParams(location.search).has('scoped-colloquial');
let holdScopedRead=null,releaseScopedRead=null;
window.holdNextScopedRead=()=>{holdScopedRead=new Promise(resolve=>{releaseScopedRead=resolve;});};
window.releaseNextScopedRead=()=>{releaseScopedRead?.();releaseScopedRead=null;};
const readChartTab=async s=>{
 if(scopedColloquial&&holdScopedRead){const wait=holdScopedRead;holdScopedRead=null;await wait;}
 const rows=makeBars(280,s.interval);
 // The unmodified 280-bar fixture closes outside both range stops.
 // Keep it for the hold test and use an eligible close for the overlay checks.
 if(s.symbol==='XAU/USD'){
   const last=rows.at(-1);last[4]+=10;last[2]=Math.max(last[2],last[4]+.1);
 }
 return {kind:'ready',bars:rows};
};
const installChartTab=(p,s)=>{fixtureRequest++;tab=s.symbol;loadedInterval=s.interval;source='biquote';if(scopedColloquial){byId('lens').value=s.interval;source=s.symbol==='BTC/USD'?'Kraken':'biquote';}bars=p.bars;marketRevision++;if(revisionFixture)draw();return true;};
let statisticAction=null,heldStatisticAction=null,statisticSaves=0;
const adamStatReports={save(){statisticSaves++;return {kind:'saved'};}};
window.holdStatisticAction=()=>{heldStatisticAction=statisticAction;return Boolean(heldStatisticAction);};
window.invokeHeldStatisticAction=()=>{heldStatisticAction?.();return statisticSaves;};
window.reviseStatisticCandle=()=>{const row=bars.at(-1);row[4]=row[3];renderChartAnswer();};
const chartReadingDock={isOpen:()=>true,showResearchAction:fn=>{statisticAction=fn;},refreshReports(){},recordVerified:s=>trace.textContent+=s+'\\n',showChart:()=>true,
 response:(k,s)=>{if(s)trace.textContent+=s+'\\n';}};
const replyAdam=(s,details='',historyReading=null,fullReading=null)=>{chartQuestion={workspaceReply:s,workspaceDetails:details,historyReading,fullReading};output.textContent=s;chart.dataset.hovered=String(hovered);chart.dataset.keyboard=String(keyboardCandle);};
const present=text=>{output.textContent=text;};
const visibleCandleEnd=()=>bars.length-chartOffset,format=n=>n.toFixed(3);
const chartReadinessEvidence=({last,minutes})=>({kind:'ready',lastClosed:last+minutes*60});
${source('function adamStatisticScope(', 'function adamIndicatorDialogueOwner(')}
${source('function currentAdamIndicatorReading(', 'function adamPriceAlarmScope(')}
window.getFixtureStudy=()=>({close:lastCompletedAdamStudy?.closeTime,paused:lastCompletedAdamStudy?.stopTouched===true,
 running:chartQuestion?.studyJob===true});
window.setAtrFixtureGap=()=>{bars.splice(bars.length-5,1);draw();};
window.setIndicatorComparison=enabled=>{byId('pair-compare').toggleAttribute('open',enabled);renderChartAnswer();};
function renderChartAnswer(){
 statisticAction=null;
 if(chartQuestion){
  ${source('  if(chartQuestion.statEvidence){','  if(chartQuestion.smaReading||chartQuestion.rsiAtrReading||chartQuestion.smaCrossReading){')}
  ${source('  if(chartQuestion.smaReading||chartQuestion.rsiAtrReading||chartQuestion.smaCrossReading){', '  if(chartQuestion.workshopRun){')}

  ${source('  if(chartQuestion.termExplanations?.length){','\n  }\n').trim()}
  }
 }
 const q=chartQuestion;
 if(q?.periodReadingCancelled){output.textContent='';return;}
 if(q?.periodReading){
  if(!sameAdamPeriodReading(q)){output.textContent='';return;}
  const {kind,text}=q.periodReading;
  output.textContent=text;chartReadingDock.response(kind,text);return;
 }
 if(q?.comparisonStudy)output.textContent=currentStudyAnswer(q.comparisonStudy).text;
 else if(q?.workspaceReply)output.textContent=q.workspaceReply;
}
let phases=new Set(),testBottom=325,draws=0,chartFrame=null,manualPriceRange=null,hovered=null,keyboardCandle=null;
const chartRuler={read(){
 const count=Number(chart.dataset.sample);
 if(!count)return null;
 const first=chartFrame.closedCount-count,last=chartFrame.closedCount-1;
 return {first,last,count,from:chartFrame.times[first],to:chartFrame.times[last]};
}};
const chartWindow=()=>Number(byId('pan-history').dataset.capacity??50),adamPriceScaleScope=()=>chartTabOwner()+'|'+source;
const render=()=>draw();
function draw(){
 scenarioPaintReceipt=null;chart.dataset.draws=String(++draws);
 const end=(replayEnd??bars.length)-chartOffset,first=Math.max(0,end-chartWindow()),closedBars=bars.slice(first,end);
 const projection=studyProjection(),bottom=testBottom;
 const open=!chartOffset&&byId('clear-history-pan').dataset.forming==='true'?marketNow/1000:null;
 const times=closedBars.map(b=>b[0]);
 if(open!==null)times.push(open);
 chartFrame={first,closedCount:closedBars.length,count:times.length,times,scaleScope:adamPriceScaleScope(),manualScale:false};
 chart.dataset.nextClose=open===null?'':String(open+Number(loadedInterval)*60);
 chart.dataset.offset=String(chartOffset);chart.dataset.firstClose=String((closedBars[0]?.[0]??0)+Number(loadedInterval)*60);
 chart.dataset.lastClose=String((closedBars.at(-1)?.[0]??0)+Number(loadedInterval)*60);
 chart.dataset.latestClose=String((bars.at(-1)?.[0]??0)+Number(loadedInterval)*60);
 chart.width=innerWidth-2;
 const context=canvas,marketClip=[8,12,chart.width-14,bottom];
 const position=i=>12+(chart.width-30)*(i+.5)/50,priceY=p=>160-(p-bars.at(-1)[4])*4;
 let comparisonPaint=null;
 if(projection){
  phases.add(projection.frame.phase);
  chart.dataset.phases=Array.from(phases).join(',');
  ${source('      comparisonPaint=()=>{','    }\n    const high = Math.max(tick')}
 }
 comparisonPaint?.();chart.dataset.visible=String(!!projection?.visible);
 const retained=retainedAnalysisMarkup();
 const fills=[],originalFill=context.fillRect;
 const originalStroke=context.stroke;let center=0,upper=0,lower=0;
 if(retained)context.stroke=function(){
   if(this.strokeStyle==='#f0c96e')center++;
   if(this.strokeStyle.startsWith('rgba(244, 126, 144,'))upper++;
   if(this.strokeStyle.startsWith('rgba(84, 211, 172,'))lower++;
   return originalStroke.call(this);
 };
 if(retained)context.fillRect=function(x,y,w,h){
   if(this.fillStyle.startsWith('rgba(168, 175, 185,'))fills.push({x,y,w,h});
   return originalFill.call(this,x,y,w,h);
 };
 let painted=0;
 try{if(retained)painted=paintAnalysisMarkup(context,retained,{box:marketClip,bars:closedBars,x:position,y:priceY,t:phrase,price:priceText,showBands:showAdamReturnBands()});}
 finally{if(retained){context.fillRect=originalFill;context.stroke=originalStroke;}}
 chart.dataset.envelope=JSON.stringify([center,upper,lower]);
 chart.dataset.markupIds=JSON.stringify(retained?.items.map(i=>i.id)??[]);
 chart.dataset.zoneFills=JSON.stringify(fills);

 chart.dataset.markup=String(painted);
 chart.dataset.markupCount=String(retained?.items.length??0);
 chart.dataset.referenceOnly=String(projection?.reference===true);
 const gapTour=chartQuestion?.gapTour;
 paintAdamGapTour(context,{first,closedBars,position,priceY,box:marketClip});
 chart.dataset.gapVisible=String(!!gapTour?.painted);
 if(gapTour?.painted)chart.dataset.gapLast=String(gapTour.rows.at(-1)[0]+Number(loadedInterval)*60);
}
${source('const adamChartSymbolShortcuts=', 'function adamMetalCatalogAnswer(')}
${source('function adamHeikinSourceBasis(', 'function adamFxText(')}
${source('async function preflightAdamChart(', 'function readAdamDialogue(')}
${source('function adamVerifiedClosedChartWindow(', 'function adamRelativePanScope(')}
${source('let adamScenarioLayer=null;', 'function liveAdamScenarioProof(')}
const objectTreeCurrentKey=owner=>owner;
${source('function volumeProfileKey(){','function startGuided(')}
const marketDrawings=createMarketDrawingState();
const objectTreeScope=()=>chartTabOwner()+'|'+source;
const guided=createGuidedPlayback({paint:()=>{if(guided.get())guided.get().visible=true;draw();},
 allowed:()=>false,schedule:requestAnimationFrame,cancel:cancelAnimationFrame});
const archives=new Map();
window.seedClearingLayers=async()=>{
 const scope=objectTreeScope(),other='other-chart';
 for(const key of [other,scope]){
  marketDrawings.setScope(key);marketDrawings.select('horizontal');
  marketDrawings.point({time:bars.at(-1)[0],price:4140});
 }
 archives.set(scope,structuredClone(marketDrawings.get().items));
 for(const group of ['fx','structure'])await new Promise(finish=>guided.start({
  group,ownerKey:chartTabOwner(),identity:guidedIdentity(),count:1,
  ...(group==='fx'?{watch:{channel:{request:{fx:true},fxTab:null}}}:{examples:[{}]}),finish
 }));
};
window.clearingState=()=>{
 const scope=objectTreeScope(),local=marketDrawings.get().items.length;
 marketDrawings.setScope('other-chart');
 const other=marketDrawings.get().items.length;marketDrawings.setScope(scope);
 return {local,other,archive:archives.get(scope)?.length,fx:[guided.get(),guided.getRetained()].some(x=>x?.group==='fx'),
  structure:[guided.get(),guided.getRetained()].some(x=>x?.group==='structure')};
};
${source('function isAdamBareDraw(', 'function isAdamFxCandleReadiness(')}
byId('question-form').onsubmit=e=>{
 e.preventDefault();const rawMessage=document.querySelector('input').value;output.textContent='';
 ${source('  if(adamIndexAliasConflict(rawMessage)){', '  const scopedAction=')}
 ${source('  if(chartReadingDock?.isOpen()&&rawMessage.length<=100', '  if(chartReadingDock?.isOpen()&&isAdamClearChart(rawMessage))')}
 ${source('  if(chartReadingDock?.isOpen()&&isAdamClearChart(rawMessage))','  if(chartReadingDock?.isOpen()&&isAdamFxVsIctQuestion(rawMessage))')}
 ${source('  const tradeStudyRequest=', '  const indicatorTalk=')}
 const input=rawMessage;
 ${source('  const termExplanations=chartReadingDock?.isOpen()?adamTermExplanations(input):[];', '  const earlyGuard=')}
 ${source('  if(chartReadingDock?.isOpen()&&isAdamStatEvidence(input)){','  const smaPeriods=')}
 ${source('  const rsiAtrTypes=chartReadingDock?.isOpen()?readAdamRsiAtrQuestion(input):null;', '  const smaCrossMode=')}
 replyAdam('No match');
};
byId('outcome').onclick=()=>{
 loadedInterval='5';
 const anchor=marketNow/1000-900;
 bars=[[anchor,98,100,97,99],[anchor+300,99,104,98,101],
   [anchor+600,101,109,94,100],[anchor+900,100,112,98,110]];
 if(byId('outcome').dataset.target==='true')bars[2]=[anchor+600,101,112,96,108];
 if(byId('outcome').dataset.preStop==='true')bars[1]=[anchor+300,99,99.5,94,96];
 lastCompletedAdamStudy={symbol:tab,provider:source,broker:chartBroker,period:'5',closeTime:anchor,
  scan:{at:anchor+300,horizon:6,window:[bars[0]]},selection:{kind:'conditional',levels:{entry:100,stop:95,target:110,direction:Number(byId('outcome').dataset.direction??1)}}};
 chartQuestion=null;
};
byId('ambiguous').onclick=()=>{
 byId('outcome').onclick();
 const time=bars[2][0];
 bars[2]=[time,101,111,94,105];
 if(byId('ambiguous').dataset.before==='true')bars[1]=[bars[1][0],99,105,94,104];
};
byId('observation').onclick=()=>{
 byId('outcome').onclick();
 const ending=byId('observation').dataset.ending==='true';
 const n=ending?6:2;
 const anchor=marketNow/1000-(n+1)*300;
 bars=[[anchor,98,100,97,99],...Array.from({length:n},(_,i)=>[anchor+(i+1)*300,98,99,97,98]),
  [marketNow/1000,98,115,90,110]];
 if(byId('observation').dataset.wick==='true')bars[n]=[anchor+n*300,98,103,97,99];
 if(byId('observation').dataset.onlyBody==='true')bars[n]=[anchor+n*300,103,105,99,101];
 if(byId('observation').dataset.clearance==='true')bars[n]=[anchor+n*300,98,104,97,101];
 lastCompletedAdamStudy={...lastCompletedAdamStudy,closeTime:anchor,scan:{at:anchor+300,horizon:6,window:[bars[0]]}};
 if(byId('observation').dataset.clearance==='true')Object.assign(lastCompletedAdamStudy.selection.levels,
  {pattern:'double-bottom',ruleVersion:'adam-rules-4',minBody:1,minClearance:2});
};
byId('retest').onclick=()=>{
 byId('outcome').onclick();
 const anchor=lastCompletedAdamStudy.closeTime;
 const pending=byId('retest').dataset.pending==='true';
 bars[1]=[anchor+300,101,103,99,100];
 bars[2]=pending?[anchor+600,100,101,96,99]:[anchor+600,100,105,98,103];
 lastCompletedAdamStudy.selection.levels.mode='pullback';
};
byId('data-gap').onclick=()=>{
 byId('outcome').onclick();
 const mode=byId('data-gap').dataset.mode;
 if(mode==='missing')bars.splice(1,1);
 if(mode==='changed')bars[0]=[bars[0][0],98,101,97,99];
 if(mode==='no-anchor')bars.shift();
 if(mode==='source-missing'||mode==='source-changed'){
   const a=bars[0][0];
   const lead=[a-900,98,100,97,99],before=[a-600,98,100,97,99],middle=[a-300,98,100,97,99];
   lastCompletedAdamStudy.scan.window=[before,middle,bars[0]];
   if(mode==='source-missing')bars=[lead,before,...bars];
   else bars=[before,[a-300,98,101,97,99],...bars];
 }

};
byId('readiness').onclick=()=>{
 const mode=byId('readiness').dataset.mode;
 source='biquote';
 byId('outcome').onclick();
 const a=marketNow/1000-300;
 const here=[a,98,100,97,99];
 bars=[here];
 lastCompletedAdamStudy={...lastCompletedAdamStudy,closeTime:a,scan:{at:a+300,horizon:6,window:[here]}};
 autoFollow=mode!=='paused';
 if(mode==='forming')bars.push([a+300,100,101,98,99]);
 if(mode==='new'){bars.push([a+300,100,101,98,99]);marketNow+=300000;}
 if(mode==='gap'){bars.push([a+600,100,101,98,99]);marketNow+=600000;}
 if(mode==='invalid-last'){
   bars.push([a+600,100,101,98,99],[a+900,100,99,98,101],[a+1200,100,102,98,101]);
   marketNow+=900000;
 }
 window.setTestMarketSession(mode==='closed'?'closed':'open');
};
byId('pan-history').onclick=()=>{chartOffset=33;hovered=18;keyboardCandle=22;draw();
 chart.dataset.hovered=String(hovered);chart.dataset.keyboard=String(keyboardCandle);
};
byId('clear-history-pan').onclick=()=>{
 if(byId('clear-history-pan').dataset.refresh)autoFollow=byId('clear-history-pan').dataset.refresh==='on';
 chartOffset=0;
 replayEnd=Number(byId('clear-history-pan').dataset.replay)||null;
 const fixture=Number(byId('clear-history-pan').dataset.load);
 if(fixture)bars=makeBars(fixture);
 if(byId('clear-history-pan').dataset.zones==='true')bars=bars.map(([at],i)=>
   [at,100,[5,32,65].includes(i)?108:101,[15,45,70].includes(i)?92:99,100]);
 const volatility=byId('clear-history-pan').dataset.volatility;
 if(volatility)bars=bars.map(([at],i)=>{
   const recent=i>=bars.length-5;
   const w=volatility==='wide'?(recent?5:1):volatility==='narrow'?(recent?1:5):recent?5:0;
   return [at,100,100+w,100-w,100];
 });
 const closes=byId('clear-history-pan').dataset.closes;
 if(closes)bars=bars.map(([at],i)=>{
   const ago=bars.length-1-i;
   const c=closes==='mixed'?((ago===5)?95:(ago===20)?110:100):100+i;
   return [at,c-0.25,c+1,c-1,c];
 });
 const extremes=byId('clear-history-pan').dataset.extremes;
 if(extremes)bars=bars.map(([at],i)=>extremes==='equal'?[at,100,100,100,100]:
   [at,100,i===75?201:i===5?115:101,i===70?2:i===10?88:99,100]);
 const directions=byId('clear-history-pan').dataset.directions;
 if(directions){
   bars=bars.map(([at],i)=>{
     const close=100+i,body=directions==='flat'?0:i%5<2?0.25:i%5===2?-0.25:0;
     return [at,close-body,close+1,close-1,close];
   });
 }
 const gap=byId('clear-history-pan').dataset.gapTour;
 if(gap){
   tab='NASDAQ 100 CFD';source='biquote';
   bars=gap==='short'||gap==='short-invalid'?makeBars(14).filter((b,i)=>i!==7&&i!==11):makeBars(280).filter((b,i)=>i!==277);
   if(gap==='short-invalid')bars[2]=[bars[2][0],100,99,98,101];
   marketRevision++;
 }
 if(byId('clear-history-pan').dataset.tiny==='yes'){
   bars=makeBars(2).map(([at],i)=>[at,144,144.000025,143.999987,i?144.000003:144.000002]);
   marketRevision++;
 }
 if(byId('clear-history-pan').dataset.flat==='true')bars=bars.map(([at])=>[at,4000,4001,3999,4000]);
 draw();
};
byId('revise-history').onclick=()=>{const i=bars.length-chartOffset-3;
 bars=bars.map((row,n)=>n===i?[row[0],row[1],row[2]+.125,row[3],row[4]]:row);if(byId('revise-history').dataset.acceptRevision==='true')marketRevision++;draw();
 if(byId('revise-history').dataset.refreshAnswer==='true')renderChartAnswer();
};
let shortSaved=null;
byId('short-fixture').onclick=()=>{
 if(shortSaved){bars=shortSaved;shortSaved=null;draw();return;}
 shortSaved=bars;
 const at=bars.length-chartOffset-5;
 const distances=byId('short-fixture').dataset.remove?.split(',').map(Number);
 const removed=new Set(distances?.map(n=>bars.length-chartOffset-n)??[at]);
 chart.dataset.gapFrom=String(bars[at-1][0]+Number(loadedInterval)*60);
 chart.dataset.gapTo=String(bars[at+1][0]);
 const variant=byId('short-fixture').dataset.variant;
 bars=variant==='invalid'?
   bars.map((row,i)=>i===at?[row[0],row[1],row[1]-1,row[3],row[4]]:row):variant==='irregular'?
   bars.map((row,i)=>removed.has(i)?[row[0]+60,...row.slice(1)]:row):
   bars.filter((_,i)=>!removed.has(i));
 draw();
};
byId('clip').onclick=()=>{testBottom=testBottom===325?80:325;draw();};
byId('forget').onclick=()=>replyAdam('Başka yanıt');
byId('stop').onclick=()=>{chartQuestion?.dialogueJob?.abort();chartQuestion=null;draw();output.textContent='Cancelled';};
byId('next').onclick=()=>{marketNow+=300000;bars=makeBars(300);marketRevision++;draw();renderChartAnswer();};
chart.onclick=()=>{chartOffset=1;draw();chart.dataset.reference=String(Boolean(studyProjection()?.reference));chartOffset=0;loadedInterval='60';fixtureRequest++;marketRevision++;draw();chart.dataset.hour=String(Boolean(studyProjection()?.reference));renderChartAnswer();};
byId('other').onclick=()=>{tab=byId('other').dataset.symbol??'BTC/USD';source=byId('other').dataset.provider??'Kraken';marketRevision++;draw();renderChartAnswer();};
</script>`;
const server=createServer(async(req,res)=>{
 const path=new URL(req.url,'http://fixture').pathname;
 if(path==='/')return res.setHeader('Content-Type','text/html; charset=utf-8').end(html);
 if(!/^\/src\/[a-z0-9.-]+\.js$/.test(path))return res.writeHead(404).end();
 try{res.setHeader('Content-Type','text/javascript').end(await readFile('.'+path));}catch{res.writeHead(404).end();}
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
// The fixture server only serves static, read-only data. Each width owns a
// browser so focus, visibility and animation frames cannot cross test runs.
async function runViewport(width){
 const browser=await chromium.launch({executablePath:process.env.ADAM_CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  const page=await browser.newPage({viewport:{width,height:800},isMobile:width===390,hasTouch:width===390,
   reducedMotion:width===390?'reduce':'no-preference'});
  const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e.message);});
  page.on('console',e=>{if(e.type()==='error')console.log(e.text());});
  await page.goto('http://127.0.0.1:'+server.address().port);
  const send=async text=>{await page.getByLabel('ADAM').fill(text);await page.getByLabel('ADAM').press('Enter');};
  const canvas=page.locator('canvas'),answer=page.locator('output');
  const wait=async pattern=>answer.filter({hasText:pattern}).waitFor({state:'visible',timeout:14000});
  for(const lang of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+lang);
    await page.emulateMedia({reducedMotion:'reduce'});
    const tr=lang==='tr',ask=tr?'işlem sun':'BTC/USD trade plan';
    await page.waitForFunction(()=>typeof window.loadGreyTest==='function');
    await page.evaluate(()=>window.loadGreyTest());
    await send(ask);
    await wait(tr?/Gri bölge · Üst · Kapanışta aşağı dönüş/:/Grey zone · Upper · Downward rejection at close/);
    await page.evaluate(()=>window.loadGreyTest(true));
    await send(ask);
    await wait(tr?/Tekrar test. Yeni işaret yok/:/Retest. No new marker/);
    assert.match(await page.evaluate(()=>window.returnDetails()),tr?/Test: 2.*Son temas:.*Dönüş kapanışı:.*Son temas orta çizgiye ulaşmadı/:/Tests: 2.*Last touch:.*Rejection close:.*Last touch missed the midpoint/);
    await page.locator('#other').evaluate(b=>{b.dataset.symbol='XAU/USD';b.click();});
    assert.doesNotMatch(await answer.innerText(),/Gri bölge ·|Grey zone ·/);
  }
  console.log('Grey plan evidence: fresh close, retest and chart change in TR/EN at',width);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.emulateMedia({reducedMotion:'no-preference'});
  await send('Analiz et');
  await wait(/Grafikteki işaretler/i);
  assert(Number(await canvas.getAttribute('data-markup'))>0);
  assert(Number(await canvas.getAttribute('data-markup-count'))<=4);
  await send('Analiz işaretlerini kaldır');
  await wait(/Analiz işaretlerini kaldırdım/);
  assert.equal(await canvas.getAttribute('data-markup-count'),'0');
  console.log('Compact FX analysis labels stay after animation and clear separately at',width);
  // Keep the special liquidity fixture in its own page: reloading the
  // original page would silently remove its established draw receipts.
  const liquidityPage=await browser.newPage({viewport:{width,height:800},isMobile:width===390,hasTouch:width===390,
    reducedMotion:'no-preference'});
  try{
    liquidityPage.on('pageerror',e=>errors.push(e.message));
    await liquidityPage.goto('http://127.0.0.1:'+server.address().port);
    await liquidityPage.waitForFunction(()=>typeof window.loadLiquidityFixture==='function');
    await liquidityPage.evaluate(()=>window.loadLiquidityFixture());
    const liquidityCanvas=liquidityPage.locator('canvas'),liquidityAnswer=liquidityPage.locator('output');
    const liquiditySend=async text=>{await liquidityPage.getByLabel('ADAM').fill(text);await liquidityPage.getByLabel('ADAM').press('Enter');};
    const liquidityWait=async pattern=>liquidityAnswer.filter({hasText:pattern}).waitFor({state:'visible',timeout:14000});
    const pairReceipt=()=>liquidityPage.evaluate(()=>window.liquidityPair());
    assert.deepEqual(await pairReceipt(),{native:1,guided:0,fills:1},'native before analysis');
    await liquiditySend('Analiz et');await liquidityWait(/Grafikteki işaretler.*EQH · Sweep/s);
    assert.match(await liquidityAnswer.innerText(),/fiyat tabanlı bölgeler/);
    const ids=JSON.parse(await liquidityCanvas.getAttribute('data-markup-ids'));
    assert(ids.includes('eqh')&&ids.includes('eql')&&ids.length<=4,JSON.stringify(ids));
    const fills=JSON.parse(await liquidityCanvas.getAttribute('data-zone-fills'));
    assert(fills.some(r=>r.w>3&&r.h>0&&r.x>=8&&r.x+r.w<=Number(width)),JSON.stringify(fills));
    assert.deepEqual(await pairReceipt(),{native:0,guided:1,fills:1},'verified analysis replaces duplicate native ink');
    await liquiditySend('Analiz işaretlerini kaldır');await liquidityWait(/Analiz işaretlerini kaldırdım/);
    assert.equal(await liquidityCanvas.getAttribute('data-markup-count'),'0');
    assert.deepEqual(await pairReceipt(),{native:1,guided:0,fills:1},'native after analysis clears');
    const envelope=async()=>JSON.parse(await liquidityCanvas.getAttribute('data-envelope'));
    assert.deepEqual(await envelope(),[0,0,0]);
    await liquiditySend('Dönüş bantlarını çiz');
    await liquidityWait(/Son 24 kapanışta teyitli süpürme dönüşü yok/);
    assert((await envelope()).every(n=>n>0));
    assert.doesNotMatch(await liquidityAnswer.innerText(),/R:R 1:/);
    await liquiditySend('Analiz işaretlerini kaldır');await liquidityWait(/Analiz işaretlerini kaldırdım/);
    assert.deepEqual(await envelope(),[0,0,0]);
    await liquidityPage.evaluate(()=>window.loadLiquidityFixture([98,99,94,96]));
    await liquiditySend('Analiz et');await liquidityWait(/Grafikteki işaretler.*EQH Return ↓/s);
    assert.match(await liquidityAnswer.innerText(),/EQH Return ↓.*R:R 1:0[.]/);
    assert.match(await liquidityPage.evaluate(()=>window.returnDetails()),/20 kapanmış mum.*karşı dış bant.*İşlem sonucu veya emir değil/s);
    const [mid,upper,lower]=await envelope();
    assert(mid>0&&upper===2*mid&&lower===2*mid);
    await liquidityPage.evaluate(()=>window.manualBands(true));
    assert.deepEqual(await envelope(),[0,0,0]);
    await liquidityPage.evaluate(()=>window.manualBands(false));
    assert.deepEqual(await envelope(),[mid,upper,lower]);
    const afterReturn=JSON.parse(await liquidityCanvas.getAttribute('data-markup-ids'));
    assert(afterReturn.includes('fx-roof')&&afterReturn.includes('sweep-return-down')&&afterReturn.length<=4);
    assert.match(await liquidityPage.evaluate(()=>window.returnDetails()),/süpürme mumunun dibinin altında.*işlem sinyali değil/s);
    // Correct just the last close to equality. Its previous return must
    // disappear even though neither the sweep nor the timestamp changed.
    await liquidityPage.evaluate(()=>window.loadLiquidityFixture([98,99,94,97]));
    assert.equal(await liquidityCanvas.getAttribute('data-markup-count'),'0');
    await liquiditySend('Analiz et');await liquidityWait(/Grafikteki işaretler/);
    assert.doesNotMatch(await liquidityAnswer.innerText(),/EQH Return/);
    assert(!JSON.parse(await liquidityCanvas.getAttribute('data-markup-ids')).includes('sweep-return-down'));

    // Same highs, different intervening close. The second run must not
    // inherit the first run's EQH band, return triangle or automatic ribbons.
    for(const close of [99,105]){
      await liquiditySend('Analiz işaretlerini kaldır');await liquidityWait(/Analiz işaretlerini kaldırdım/);
      await liquidityPage.evaluate(c=>window.loadLiquidityFixture([98,99,94,96],c),close);
      await liquiditySend('Analiz et');await liquidityWait(/Grafikteki işaretler/);
      const marks=JSON.parse(await liquidityCanvas.getAttribute('data-markup-ids'));
      assert.equal(marks.includes('sweep-return-down'),close===99);
      assert.equal(marks.includes('eqh'),close===99);
      assert(marks.includes('fx-floor'),'existing FX floor kept');
      assert.equal((await envelope()).some(n=>n>0),close===99);
      if(close===105)assert.doesNotMatch(await liquidityAnswer.innerText(),/EQH Return|R:R 1:/);
    }

    // Only the early, now expired low changes. Once both edges were
    // swept the guided answer must not revive the other side's arrow.
    for(const dual of [false,true]){
      await liquiditySend('Analiz işaretlerini kaldır');await liquidityWait(/Analiz işaretlerini kaldırdım/);
      await liquidityPage.evaluate(b=>window.loadSweepExpiry(b),dual);
      await liquiditySend('Analiz et');await liquidityWait(/Grafikteki işaretler/);
      const marks=JSON.parse(await liquidityCanvas.getAttribute('data-markup-ids'));
      assert.equal(marks.includes('sweep-return-down'),!dual,'two-sided sweep after zone expiry');
      assert.equal((await envelope()).some(n=>n>0),!dual);
      if(dual)assert.doesNotMatch(await liquidityAnswer.innerText(),/EQH Return|R:R 1:/);
    }
  }finally{await liquidityPage.close();}
  assert.equal(await canvas.getAttribute('data-markup-count'),'0','original fixture must retain its clear receipt');
  console.log('Guided EQH/EQL grey zone and price-only copy verified at',width);

  for(const prompt of ['Sadece analzi et','Grafiği analizet ama çizme','Çizmeden bi analiz etsene','Grafiği bi yorumla ama çizme','Grafiğe bir bak','Grafiğin analizini yap ama çizme']){
    const draws=await canvas.getAttribute('data-draws');
    await send(prompt);await wait(/BTC\/USD · 5 dk · Kapanmış mumlar/);
    assert.equal(await canvas.getAttribute('data-markup-count'),'0',prompt);
    assert.equal(await canvas.getAttribute('data-draws'),draws,prompt);
  }
  for(const prompt of ['Analiaz et','ADAM, anlaiz et','Bi analiz et de grafiğe çiz','Grafigi incele ve ciz','Grafiğin analizini yap','Mevcut grafiği analiz et']){
    await send(prompt);await wait(/Grafikteki işaretler/i);
    assert.match(await answer.innerText(),/BTC\/USD · 5 dk/);
    assert(Number(await canvas.getAttribute('data-markup-count'))>0,prompt);
    await send('Analiz işaretlerini kaldır');await wait(/Analiz işaretlerini kaldırdım/);
  }
  const colloquialDraws=await canvas.getAttribute('data-draws');
  for(const prompt of ['Sakın analz et','Analiaz etme','Analizet ve emir aç','“Analizz et”','Bi analiz et de grafiğe çizme','Analiz etme ama çiz',
    'Çizmeden bi analiz etsene ve emir aç','Bi analiz et de grafiğe çiz ve emir aç','Grafiğin analizini yap ve alarm kur','Grafiğe bir bak ve FX çiz']){
    await send(prompt);assert.equal(await answer.innerText(),'No match',prompt);
  }
  assert.equal(await canvas.getAttribute('data-draws'),colloquialDraws);
  assert.equal(await canvas.getAttribute('data-markup-count'),'0');
  console.log('Colloquial and misspelled Turkish analysis requests preserve text, drawing and negation boundaries at',width);
  const scopedUrl='http://127.0.0.1:'+server.address().port+'/?scoped-colloquial';
  const scopeChart=async symbol=>page.locator('#other').evaluate((el,name)=>{
    el.dataset.symbol=name;el.dataset.provider=name==='XAU/USD'?'biquote':'Kraken';el.click();
  },symbol);
  for(const [prompt,kind] of [
    ['BTC/USD 15 dk analiaz et','tour'],
    ['BTC/USD 15 dk analizet sadece yaz','text'],
    ['BTC/USD 15 dk analz et ve alarm kur','reject'],
    ['BTC/USD 15 dk Çizmeden bi analiz etsene','text'],
    ['BTC/USD 15 dk Bi analiz et de grafiğe çiz','tour'],
    ['BTC/USD 15 dk Bi analiz et de grafiğe çiz ve emir aç','reject'],
    ['BTC/USD 15 dk Çizmeden bi analiz etsene ve alarm kur','reject'],
  ]){
    await page.goto(scopedUrl);await scopeChart('XAU/USD');
    await send(prompt);
    if(kind==='reject')await wait(/^No match$/);
    else {
      await wait(kind==='tour'?/Grafikteki işaretler/:/BTC\/USD · 15 dk · Kapanmış mumlar/);
      assert.match(await answer.innerText(),/BTC\/USD · 15 dk/,prompt);
    }
    assert.equal(Number(await canvas.getAttribute('data-markup-count'))>0,kind==='tour',prompt);
  }
  for(const [prompt,initial,period,kind] of [
    ['BTC/USD sadece analiz et','XAU/USD','5','text'],
    ['BTC/USD analiz et','XAU/USD','5','tour'],
    ['15 dk grafiğe bir bak','BTC/USD','15','text'],
    ['15 dk grafiğin analizini yap','BTC/USD','15','tour'],
  ]){
    await page.goto(scopedUrl);await scopeChart(initial);
    await send(prompt);await wait(kind==='tour'?/Grafikteki işaretler/:/Kapanmış mumlar/);
    assert((await answer.innerText()).includes('BTC/USD · '+period+' dk'),prompt);
    assert.equal(Number(await canvas.getAttribute('data-markup-count'))>0,kind==='tour',prompt);
  }
  await page.goto(scopedUrl);await scopeChart('XAU/USD');
  await page.evaluate(()=>window.holdNextScopedRead());
  await send('BTC/USD 15 dk Bi analiz et de grafiğe çiz');
  await page.locator('#trace').filter({hasText:/BTC\/USD · Kapanmış mumlar kontrol ediliyor/}).waitFor();
  await scopeChart('ETH/USD');
  await page.evaluate(()=>window.releaseNextScopedRead());
  await wait(/değişti|değiştirildi/i);
  assert.equal(await canvas.getAttribute('data-markup-count'),'0');
  console.log('Scoped Turkish analysis preserves requested chart and delayed-drawing boundaries at',width);

  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.emulateMedia({reducedMotion:'reduce'});
  await send('XAUUSD işlem önerisi ver');
  await wait(/Koşullu/);
  await page.locator('#lens').evaluate(el=>el.value='5');
  const decisionDraws=await canvas.getAttribute('data-draws'),decisionTrace=await page.locator('#trace').textContent();
  await send('O zaman niye bekledin?');
  await wait(/O zamanki karar · mum kapanışı/);
  const original=await answer.innerText();
  await send('Şimdi ne değişirse karar değişir?');
  await wait(/Güncel doğrulanmış karar · mum kapanışı/);
  await page.evaluate(()=>window.correctLastDecisionCandle());
  await send('Şimdi ne değişirse karar değişir?');
  await wait(/Güncel mumlar doğrulandı, fakat bu mumlara ait doğrulanmış karar yok/);
  assert.match(await answer.innerText(),/Eski eşiği kullanmadım.*\nYeni analiz veya çizim yapmadım/);
  assert.doesNotMatch(await answer.innerText(),/Eksik koşul|TP |SL /);
  await send('O zaman neden bekledin?');
  await wait(/Yüklü veride aynı mum artık farklı/);
  assert((await answer.innerText()).includes(original.split('\n')[2]));
  assert.equal(await canvas.getAttribute('data-draws'),decisionDraws);
  assert.equal(await page.locator('#trace').textContent(),decisionTrace);
  await page.locator('#other').click();
  await send('O zaman neden bekledin?');
  await wait(/önceki karar kaydı yok/);
  console.log('Recorded decision survives a candle correction without exposing its previous threshold as current at',width);
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.emulateMedia({reducedMotion:'reduce'});
  await send('İşlem sun');
  await wait(/Giriş, stop veya hedef vermedim/);
  const separationDraws=await canvas.getAttribute('data-draws');
  await send('Şimdi ne değişirse karar değişir?');
  await wait(/Veri doğrulandı, ancak kurallara uyan giriş yok/);
  await page.evaluate(()=>window.setRetainedFeed(true));
  await send('Şimdi ne değişirse karar değişir?');
  await wait(/Güncel mum verisi doğrulanamadı/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |süresi doldu/);
  assert.equal(await canvas.getAttribute('data-draws'),separationDraws);
  await page.evaluate(()=>{window.setRetainedFeed(false);window.confirmFixtureDecision();});
  await send('İşlem sun');
  await wait(/Teyitli/);
  const confirmedDraws=await canvas.getAttribute('data-draws');
  await send('O zamanki kararın neydi?');
  await wait(/giriş teyitliydi/);
  const historicalDecision=await answer.innerText();
  await page.evaluate(()=>window.expireFixtureDecision());
  await send('Şimdi ne değişirse karar değişir?');
  await wait(/Önceki grafik teyidinin süresi doldu/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |verisi doğrulanamadı/);
  await send('O zamanki kararın neydi?');
  await wait(/giriş teyitliydi/);
  assert.equal(await answer.innerText(),historicalDecision);
  assert.equal(await canvas.getAttribute('data-draws'),confirmedDraws);
  console.log('Verified no-entry, missing data and exactly expired confirmation remain distinct at',width);

  await page.emulateMedia({reducedMotion:'no-preference'});

  await page.goto('http://127.0.0.1:'+server.address().port+'/?period-follow');
  await send('Analiz et');
  await wait(/BTC\/USD · 5 dk[\s\S]*Grafikteki işaretler/i);
  await page.evaluate(()=>{window.switchPeriod('60');window.switchPeriod('15');});
  await wait(/BTC\/USD · 15 dk[\s\S]*Grafikteki işaretler/i);
  assert(Number(await canvas.getAttribute('data-markup'))>0,'new interval must be painted');
  const traceBefore=await page.evaluate(()=>{
    window.switchPeriod('60');window.otherNativeTab();
    return document.querySelector('#trace').textContent;
  });
  await page.waitForTimeout(140);
  assert.equal(await page.locator('#trace').textContent(),traceBefore,'do not post a result in another tab');
  assert.equal(await canvas.getAttribute('data-markup-count'),'0');

  // Use the actual picker control with a controlled provider response order.
  await page.goto('http://127.0.0.1:'+server.address().port+'/?period-follow');
  await page.emulateMedia({reducedMotion:'reduce'});
  await send('Analiz et');
  await wait(/BTC\/USD · 5 dk.*Kapanmış mumlar/);
  await page.evaluate(()=>{window.setFixturePeriodResult('15',250,true);window.setFixturePeriodResult('30',65);});
  const period=page.locator('#lens'),trace=page.locator('#trace');
  await period.selectOption('15');
  await wait(/15 dk · Kapanmış mumlar bekleniyor/);
  await period.selectOption('30');
  await wait(/Analiz, yeni zaman diliminin kapanmış mumlarıyla güncellendi[\s\S]*BTC\/USD · 30 dk/);
  await page.waitForTimeout(260);
  assert.doesNotMatch(await trace.textContent(),/15 dk · Kapanmış mumlar yüklenemedi/);
  assert.match(await answer.innerText(),/BTC\/USD · 30 dk/);
  await page.evaluate(()=>window.setFixturePeriodResult('60',100,true));
  await period.selectOption('60');
  await wait(/1 sa · Kapanmış mumlar bekleniyor/);
  await page.evaluate(()=>window.switchPeriod('60')); // Duplicate events are ignored while waiting.
  await wait(/1 sa · Kapanmış mumlar yüklenemedi.*Yeni analiz çizmedim/);
  assert.deepEqual(await page.evaluate(()=>window.requestedFixturePeriods()),['15','30','60']);
  assert.equal(await canvas.getAttribute('data-markup-count'),'0');
  await period.selectOption('5');
  await wait(/Analiz, yeni zaman diliminin kapanmış mumlarıyla güncellendi[\s\S]*BTC\/USD · 5 dk/);
  assert.doesNotMatch(await answer.innerText(),/1 sa · Kapanmış mumlar yüklenemedi|Grafikteki işaretler/);
  await period.selectOption('15');
  await wait(/15 dk · Kapanmış mumlar bekleniyor/);
  await page.locator('#forget').click();
  await page.waitForTimeout(260);
  assert.equal(await answer.innerText(),'Başka yanıt','a late failure must not replace an unrelated reply');
  console.log('Period picker waiting, latest-only result, failure and recovery passed at',width);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?period-follow');
  await page.emulateMedia({reducedMotion:'reduce'});
  await send('İşlem sun');
  await wait(/Giriş, stop veya hedef vermedim/);
  assert.doesNotMatch(await answer.innerText(),/20 mumluk bant|TP |SL /);
  await send('İşlem sun');
  await wait(/Son teyitli kapanış ve karar aynı/);
  assert.deepEqual(errors,[]);
  console.log('ADAM reads the newly loaded period and never rolls a rejected trade into a range drawing at',width);

  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.emulateMedia({reducedMotion:'reduce'});
  await send('İşlem sun');
  await wait(/Giriş, stop veya hedef vermedim/);
  const noTradeDraws=await canvas.getAttribute('data-draws');
  await send('Neyi takip edeceğim?');
  await wait(/Takip edilecek doğrulanmış giriş seviyesi kaydedilmedi/);
  await send('Neresi bozuldu?');
  await wait(/gösterilecek geçersizlik seviyesi yok/);
  assert.equal(await canvas.getAttribute('data-draws'),noTradeDraws);

  await send('XAUUSD işlem önerisi ver');
  await wait(/XAU\/USD.*Koşullu/);
  const traceBeforeCost=await page.locator('#trace').textContent();
  const closeBeforeCost=await canvas.getAttribute('data-latest-close');
  await page.evaluate(()=>window.setFixtureCost(2));
  await send('Emin misin?');
  await wait(/maliyet varsayımı değişti.*Yeni tetik veya çizim yok/);
  assert.equal(await canvas.getAttribute('data-latest-close'),closeBeforeCost);
  assert.doesNotMatch((await page.locator('#trace').textContent()).slice(traceBeforeCost.length),/Çizim grafikte doğrulandı/);
  assert.deepEqual(errors,[]);
  console.log('Natural read-only no-trade and cost-only review without new drawing passed at',width);


  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?scope-reload&lang='+(tr?'tr':'en'));
    await page.emulateMedia({reducedMotion:'reduce'});
    const trace=page.locator('#trace');
    await send('XAUUSD işlem önerisi ver');
    await wait(tr?/Koşullu/:/Conditional/);
    const anchor=await canvas.getAttribute('data-latest-close');
    const before=await canvas.getAttribute('data-draws');
    await send(tr?'Eskiden aynı yerlerde ne olmuş?':'Look at similar past setups');
    await wait(tr?/Geçmiş benzerlik/:/Historical matches/);
    assert.equal(await canvas.getAttribute('data-latest-close'),anchor);
    assert.equal(await canvas.getAttribute('data-draws'),before);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |Chart overlay rendered/);
    const earlier=await answer.innerText();
    await send(tr?'Geçmişte benzer durumlarda ne olmuş?':'How did this plan work in the past?');
    await wait(tr?/Geçmiş benzerlik/:/Historical matches/);
    assert.equal(await answer.innerText(),earlier);
    assert.equal(await canvas.getAttribute('data-latest-close'),anchor);
    assert.equal(await canvas.getAttribute('data-draws'),before);
    console.log('ADAM historical analogs answer in chat without moving or repainting at',width,tr);
    assert.equal(await page.evaluate(()=>window.observeDraftStop()),true);
    await canvas.click(); // Change 5m to 60m; chart owner generation also changes.
    const oldTrace=await trace.textContent();
    await send('Emin misin?'); // Reopens the 5m source with a new owner generation.
    await wait(tr?/Daha yeni doğrulanmış bir kapanış yok.*Taslak duraklatılmış durumda/is:
      /No newer verified close.*The draft remains paused/is);
    assert.equal(await canvas.getAttribute('data-latest-close'),anchor);
    assert.equal(await canvas.getAttribute('data-reference-only'),'true','only the historical reference may remain');
    assert.doesNotMatch((await trace.textContent()).slice(oldTrace.length),/kapanmış mum kontrolü|checks on closed candles|Çizim grafikte doğrulandı|Chart overlay rendered/i);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |Entry test|Giriş koşulu|Koşullu|Conditional/);
  }
  console.log('A reloaded source interval cannot revive a paused ADAM plan on the same close at '+width+'px.');
  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
    await page.emulateMedia({reducedMotion:'reduce'});
    await send('XAUUSD işlem önerisi ver');
    await wait(tr?/Koşullu/:/Conditional/);
    const anchor=await canvas.getAttribute('data-latest-close');
    assert(await page.evaluate(()=>window.observeDraftStop()));
    const revised=page.locator('#revise-history');
    await revised.evaluate(el=>{el.dataset.acceptRevision='true';el.dataset.refreshAnswer='true';});
    await revised.click();
    const paused=tr?/Daha yeni doğrulanmış bir kapanış yok.*Taslak duraklatılmış durumda/is:
      /No newer verified close.*The draft remains paused/is;
    await wait(tr?/taslak duraklatılmış durumda|sekiz senaryo|koşullu|yeni bir karşılaştırma iste/i:
      /draft remains paused|conditional|request a fresh comparison/i);
    await page.waitForFunction(()=>!window.getFixtureStudy().running);
    assert.match(await answer.innerText(),paused,'a same-close OHLC revision must not reactivate a stopped draft');
    assert.equal(await canvas.getAttribute('data-latest-close'),anchor);
    assert.equal(await canvas.getAttribute('data-reference-only'),'true');
    assert.equal(await page.evaluate(()=>window.getFixtureStudy().paused),true);
    await page.locator('#next').click();
    await page.waitForFunction(at=>window.getFixtureStudy().close+300>Number(at)&&!window.getFixtureStudy().running,anchor);
    assert.doesNotMatch(await answer.innerText(),paused);
    assert.equal(await canvas.getAttribute('data-reference-only'),'false');
  }
  console.log('A same-close data revision cannot auto-refresh a paused ADAM draft; a new close can at '+width+'px.');
  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
    await page.emulateMedia({reducedMotion:'reduce'});
    await send('XAUUSD işlem önerisi ver');
    await wait(tr?/Koşullu/:/Conditional/);
    const anchor=await canvas.getAttribute('data-latest-close');
    assert(await page.evaluate(()=>window.observeDraftStop()));
    const trace=page.locator('#trace');
    const paused=tr?/aynı taslak.*daha yeni doğrulanmış kapanış/i:/same draft.*newer verified close/i;
    for(const command of ['XAUUSD işlem önerisi ver çizme','XAUUSD işlem önerisi ver']){
      await page.locator('#forget').click();
      const oldTrace=await trace.textContent();
      await send(command);
      await wait(tr?/aynı taslak|koşullu/i:/same draft|conditional/i);
      assert.match(await answer.innerText(),paused,'a new request must not present the same stopped draft as a new proposal');
      assert.doesNotMatch(await answer.innerText(),/TP |SL |Entry test|Giriş koşulu|Koşullu|Conditional/);
      assert.doesNotMatch((await trace.textContent()).slice(oldTrace.length),/Çizim grafikte doğrulandı|Chart overlay rendered/);
      assert.equal(await page.evaluate(()=>window.getFixtureStudy().paused),true);
      assert.equal(await canvas.getAttribute('data-latest-close'),anchor);
    }
    await page.locator('#next').click();
    await send('XAUUSD işlem önerisi ver çizme');
    const oldOpen=Number(anchor)-300;
    await page.waitForFunction(at=>window.getFixtureStudy().close>at&&!window.getFixtureStudy().running,oldOpen);
    assert.doesNotMatch(await answer.innerText(),paused);
  }
  console.log('A fresh ADAM request cannot reissue the same stopped draft on the same close at '+width+'px.');
  // A question about showing a saved plan is not permission to draw it.
  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
    await page.emulateMedia({reducedMotion:'reduce'});
    await page.locator('#clear-history-pan').click();
    await send('XAUUSD işlem önerisi ver çizme');
    await wait(tr?/Koşullu/:/Conditional/);
    assert.equal(await canvas.getAttribute('data-visible'),'false');
    const draws=await canvas.getAttribute('data-draws'),trace=await page.locator('#trace').textContent();
    await send('Grafikte göster?');
    assert.match(await answer.innerText(),tr?/Yeni çizim yapmadım/:/I did not draw the plan/);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await page.locator('#trace').textContent(),trace);
    assert.equal(await canvas.getAttribute('data-visible'),'false');
    await send('Grafikte göster');
    await wait(tr?/Koşullu/:/Conditional/);
    assert.equal(await canvas.getAttribute('data-visible'),'true');
    assert.doesNotMatch(await answer.innerText(),tr?/Emir açıldı/:/Order placed/);
  }
  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
    const fixture=page.locator('#readiness'),trace=page.locator('#trace');
    await fixture.evaluate(el=>el.dataset.mode='invalid-last');
    await fixture.click();
    const baseline=Date.UTC(2026,11,21,16)/1000;
    const valid=baseline+600,invalid=baseline+900,forming=baseline+1200;
    const question=tr?'Bu plan için son doğrulanmış kapanış ne zaman?':'When was the last verified close for this plan?';
    const loaded=tr?'Son yüklü kapanış (bu plan için doğrulanmadı): ':'Last loaded close (not verified for this plan): ';
    const drawCount=await canvas.getAttribute('data-draws'),oldTrace=await trace.textContent();
    await send(question);
    assert.match(await answer.innerText(),tr?/kesintili veya geçersiz/:/not continuous or valid/);
    assert.ok((await answer.innerText()).includes(loaded+valid),await answer.innerText());
    assert.doesNotMatch(await answer.innerText(),new RegExp(invalid+'|'+forming));
    assert.doesNotMatch(await answer.innerText(),tr?/Son doğrulanmış kapanış:/:/Last verified close:/);
    assert.equal(await canvas.getAttribute('data-draws'),drawCount);
    assert.equal(await trace.textContent(),oldTrace);
    await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
    await send(question);
    assert.match(await answer.innerText(),tr?/Bağlantı yok/:/Offline/);
    assert.doesNotMatch(await answer.innerText(),new RegExp(invalid+'|'+forming));
    await page.locator('canvas').click();
    await send(question);
    assert.match(await answer.innerText(),tr?/kaynak zaman dilimine dön/:/Return to the plan’s source interval/);
    assert.doesNotMatch(await answer.innerText(),new RegExp(valid+'|'+invalid+'|'+forming));
  }
  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
    await page.emulateMedia({reducedMotion:'reduce'});
    const ask=tr?'Planı ne bozar?':'What invalidates this plan?';
    const reached=tr?/Daha önce stop sınırına temas kaydedildi/:/A touch at the stop boundary was already recorded/;
    await send('XAUUSD işlem önerisi ver');
    await wait(tr?/Koşullu/:/Conditional/);
    const before=await canvas.getAttribute('data-draws'),trace=await page.locator('#trace').textContent();
    await send(ask);
    assert.match(await answer.innerText(),tr?/Teyitten önce fiyat stop seviyesine ulaşırsa/:/Before confirmation, a price touch/);
    assert.doesNotMatch(await answer.innerText(),reached);
    assert.equal(await canvas.getAttribute('data-draws'),before);
    assert.equal(await page.locator('#trace').textContent(),trace);
    assert.equal(await page.evaluate(()=>window.observeDraftStop()),true);
    const latchedDraws=await canvas.getAttribute('data-draws'),latchedTrace=await page.locator('#trace').textContent();
    const pausedFrame=await canvas.evaluate(el=>el.toDataURL());
    await send('Grafikte göster');
    await wait(tr?/Stop teması nedeniyle plan hâlâ duraklatıldı.*Yeni çizim yapmadım/is:
      /The stop touch still pauses this plan.*I did not draw it again/is);
    assert.equal(await canvas.getAttribute('data-draws'),latchedDraws);
    assert.equal(await page.locator('#trace').textContent(),latchedTrace);
    assert.equal(await canvas.evaluate(el=>el.toDataURL()),pausedFrame);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu|Entry test/);
    await send('Emin misin?');
    await wait(tr?/Daha yeni doğrulanmış bir kapanış yok.*Taslak duraklatılmış durumda/is:
      /No newer verified close.*The draft remains paused/is);
    assert.equal(await canvas.getAttribute('data-draws'),latchedDraws);
    assert.equal(await page.locator('#trace').textContent(),latchedTrace);
    assert.equal(await canvas.evaluate(el=>el.toDataURL()),pausedFrame);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu|Entry test|Koşullu|Conditional/);
    await send(ask);assert.match(await answer.innerText(),reached);
    assert.match(await answer.innerText(),tr?/yeni teyit değil/:/not a new confirmation/);
    assert.equal(await canvas.getAttribute('data-draws'),latchedDraws);
    assert.equal(await page.locator('#trace').textContent(),latchedTrace);
    const whyWait=tr?'Bu plan neden beklemede?':'Why is this plan on hold?';
    const paused=tr?/Teyitten önce stop sınırına temas kaydedildi/:/A stop touch was recorded before confirmation/;
    for(const question of [tr?'Giriş için ne eksik?':'What is still needed to confirm the entry?',whyWait]){
      await send(question);
      assert.match(await answer.innerText(),paused);
      assert.match(await answer.innerText(),tr?/kapanmış mumla yeniden kontrol/:/recheck with a closed candle/);
      assert.doesNotMatch(await answer.innerText(),/Eksik koşul:|Required:|[<>] [0-9]/);
    }
    const when=tr?'Bu plan ne zaman tekrar kontrol edilmeli?':'When should I recheck the plan?';
    const pauseClose=tr?/Stop teması nedeniyle taslak duraklatıldı.*yeni ve doğrulanmış bir kapanış/:/The stop touch paused the draft.*new verified close/;
    await send(when);
    assert.match(await answer.innerText(),pauseClose);
    const close=await canvas.getAttribute('data-latest-close');
    assert.match(await answer.innerText(),new RegExp((tr?'Son doğrulanmış kapanış: ':'Last verified close: ')+close));
    assert.doesNotMatch(await answer.innerText(),tr?/beklenen sonraki kapanış:/:/expected next close:/);
    await page.evaluate(()=>window.setTestMarketSession('closed'));
    await send(when);
    assert.match(await answer.innerText(),tr?/piyasanın kapalı olduğunu bildiriyor/:/market is closed/);
    assert.doesNotMatch(await answer.innerText(),new RegExp(close));
    await page.evaluate(()=>window.setTestMarketSession(null));
    assert.equal(await canvas.getAttribute('data-draws'),latchedDraws);
    await send(tr?'Bu plan neden beklemede ve FX çiz?':'Why is this plan on hold and draw FX?');
    assert.equal(await answer.innerText(),'No match');
    assert.equal(await page.locator('#trace').textContent(),latchedTrace);
    await send(tr?'Planı ne bozar ve FX çiz?':'What invalidates this plan and draw FX?');
    assert.equal(await answer.innerText(),'No match');
    assert.equal(await canvas.getAttribute('data-draws'),latchedDraws);
    await page.locator('#next').click();
    await send(ask);
    assert.match(await answer.innerText(),tr?/artık güncel değil/:/not current on this chart/);
    assert.doesNotMatch(await answer.innerText(),reached);
    await send(whyWait);
    assert.match(await answer.innerText(),tr?/artık güncel değil/:/not current on this chart/);
    assert.doesNotMatch(await answer.innerText(),paused);
    await page.locator('#other').click();
    await send(ask);
    assert.match(await answer.innerText(),tr?/kontrol edilecek bir plan yok/:/Ask for a plan on this chart first/);
    assert.doesNotMatch(await answer.innerText(),reached);
    await send(whyWait);assert.equal(await answer.innerText(),'No match');
  }
  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
    await page.emulateMedia({reducedMotion:'reduce'});
    const ask=tr?'Tetiklenmesi için ne eksik?':'What is still needed to confirm the entry?';
    await send(ask);assert.equal(await answer.innerText(),'No match');
    await send('XAUUSD işlem önerisi ver');
    await wait(tr?/Koşullu/:/Conditional/);
    const draws=await canvas.getAttribute('data-draws'),trace=await page.locator('#trace').textContent();
    await send(ask);
    assert.match(await answer.innerText(),tr?/Son incelediğim kapanıştaki karar/:/For the decision at the last analyzed close/);
    assert.match(await answer.innerText(),tr?/Eksik koşul:.*kapanışı.*[<>] [0-9]/:/Required:.*close.*[<>] [0-9]/);
    assert.match(await answer.innerText(),tr?/Fitil tek başına teyit sayılmaz/:/A wick alone does not qualify/);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |2056/);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await page.locator('#trace').textContent(),trace);
    await send(tr?'Tetiklenmesi için ne eksik ve FX çiz?':'What is still needed to confirm the entry and draw FX?');
    assert.equal(await answer.innerText(),'No match');
    await canvas.click();
    await send(ask);
    assert.match(await answer.innerText(),tr?/Önceki karar bu grafikte artık güncel değil/:/The previous decision is not current on this chart/);
    assert.doesNotMatch(await answer.innerText(),/[<>] [0-9]|Fitil tek başına|A wick alone/);
    await page.locator('#other').click();
    await send(ask);assert.equal(await answer.innerText(),'No match');
  }
  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+(tr?'tr':'en'));
    await page.emulateMedia({reducedMotion:'reduce'});
    await send('XAUUSD işlem önerisi ver');
    await wait(tr?/Koşullu/:/Conditional/);
    assert.equal(await canvas.getAttribute('data-visible'),'true');
    await page.evaluate(()=>window.seedClearingLayers());
    assert.deepEqual(await page.evaluate(()=>window.clearingState()),{local:1,other:1,archive:1,fx:true,structure:true});
    const beforeClear={local:1,other:1,archive:1,fx:true,structure:true};
    const drawCount=await canvas.getAttribute('data-draws');
    for(const ambiguous of (tr?['Temizle?', '“Temizle grafiği”']:['Clear chart?', '“Clear the chart”'])){
      await send(ambiguous);
      assert.deepEqual(await page.evaluate(()=>window.clearingState()),beforeClear,ambiguous);
      assert.equal(await canvas.getAttribute('data-visible'),'true',ambiguous);
      assert.equal(await canvas.getAttribute('data-draws'),drawCount,ambiguous);
      assert.match(await answer.innerText(),tr?/Grafikte hiçbir şeyi silmedim/:/Nothing was removed from the chart/,ambiguous);
    }
    await send(tr?'temizle grafiği':'Clear the chart');
    await wait(tr?/çizimleri temizledim/:/Cleared the drawings/);
    assert.equal(await canvas.getAttribute('data-visible'),'false');
    assert.deepEqual(await page.evaluate(()=>window.clearingState()),{local:0,other:1,archive:1,fx:false,structure:false});
    await send('Bu plan grafiğe çizildi mi?');
    await wait(tr?/Planın çizimini temizledim; plan kaydı duruyor/:/Cleared the plan drawing; the plan record was kept/);
    await send(tr?'Bu taslak alış mı satış mı?':'Was this draft long or short?');
    await wait(tr?/Kayıtlı koşullu taslağın yönü/:/Saved conditional draft direction/);
    assert.equal(await canvas.getAttribute('data-visible'),'false');
    await send(tr?'Emin misin?':'Are you sure?');
    await wait(tr?/Yeniden kontrol ettim/:/Rechecked/);
    assert.equal(await canvas.getAttribute('data-visible'),'false');
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'});
  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+(tr?'/?lang=tr':'/?lang=en'));
    const fixture=page.locator('#clear-history-pan'),trace=page.locator('#trace');
    await fixture.evaluate(el=>{el.dataset.gapTour='partial';el.dataset.forming='true';});
    await fixture.click();
    const latest=Number(await canvas.getAttribute('data-latest-close'));
    const asked=tr?'Analizde veri boşluğu nerede?':'Where is the data gap in the analysis?';
    const gap=[latest-900,latest-600].join(' → ');
    const expected=tr?/Görünen aralıktaki veri boşluğu:/:/Observed gap in the visible range:/;
    const old=await trace.textContent(),draws=await canvas.getAttribute('data-draws'),pixels=await canvas.evaluate(el=>el.toDataURL());
    await send(asked);
    assert.match(await answer.innerText(),expected);
    assert.ok((await answer.innerText()).includes(gap),(await answer.innerText()));
    assert.match(await answer.innerText(),tr?/Nedenini doğrulamadım/:/did not verify the cause/);
    assert.doesNotMatch(await answer.innerText(),/RSI14|TP |SL |Piyasa kapalı|Market closed/);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await trace.textContent(),old);
    assert.equal(await canvas.evaluate(el=>el.toDataURL()),pixels);
    await fixture.evaluate(el=>el.dataset.gapTour='short-invalid');
    await fixture.click();
    await send(asked);
    assert.match(await answer.innerText(),tr?/mumları doğrulayamadım/:/could not verify the visible closed candles/);
    assert.doesNotMatch(await answer.innerText(),/→/);
    await page.locator('#other').click();
    await fixture.evaluate(el=>{delete el.dataset.gapTour;el.dataset.load='280';});
    await fixture.click();
    await send(asked);
    assert.match(await answer.innerText(),tr?/doğrulanmış.*zaman boşluğu yok/:/No time gaps between verified closed candles/);
    assert.doesNotMatch(await answer.innerText(),/→|NASDAQ/);
    for(const prompt of (tr?['Analizde veri boşluğu nerede ve FX çiz','Analizde veri boşluğu nerede söyleme']:
       ['Where is the data gap in the analysis and draw FX','Do not tell me where the data gap in the analysis is'])){
      await send(prompt);
      assert.doesNotMatch(await answer.innerText(),/zaman boşluğu yok|No time gaps|→/);
    }
  }
  await page.goto('http://127.0.0.1:'+server.address().port+'/?lang=tr&h4=1');
  await page.emulateMedia({reducedMotion:'reduce'});
  await send('Analiz et');
  await wait(/Aynı kaynaktan 4s kırılım ve Gann kontrol edildi/);
  assert.doesNotMatch(await answer.innerText(),/Giriş koşulu|TP |SL /);
  console.log('ADAM chart analysis adds the standalone H4 Gann check without changing a trade plan at '+width+'px.');
  for(const tr of [true,false]){
    await page.goto('http://127.0.0.1:'+server.address().port+(tr?'/?lang=tr':'/?lang=en'));
    await page.emulateMedia({reducedMotion:'reduce'});
    const fixture=page.locator('#clear-history-pan'),trace=page.locator('#trace');
    await fixture.evaluate(el=>{el.dataset.gapTour='partial';});
    await fixture.click();
    const analyze=tr?'Analiz et':'Analyze';
    const gap=tr?'Analizde veri boşluğu nerede?':'Where is the data gap in the analysis?';
    const closed=tr?/Piyasa kapalı/:/Market closed/;
    const gapHeadline=tr?/Son mum dizisi kesintili/:/Recent candle sequence is interrupted/;
    const staleHeadline=tr?/Kapanmış mumlar güncel değil/:/Closed candles are not up to date/;
    const offline=tr?/İnternet bağlantısı yok/:/No internet connection/;
    const liveAction=/TP |SL |Giriş koşulu|Entry test|Grafiğe çiziliyor|Tracing verified/i;
    const visibleFacts=tr?/Ekrandaki 50 kapanmış mum/:/50 visible closed candles/;
    const lastFact=tr?'Son görünen kapanış: ':'Last visible close: ';
    const observedGap=tr?/Son görülen veri boşluğu: .* → /:/Last observed data gap: .* → /;
    const checkFacts=async(reply,hasGap)=>{
      assert.match(reply,visibleFacts);
      const last=await canvas.getAttribute('data-last-close');
      assert.ok(reply.includes(lastFact+last),reply);
      if(hasGap)assert.match(reply,observedGap);
      else assert.doesNotMatch(reply,observedGap);
      assert.doesNotMatch(reply,liveAction);
    };
    const pixels=await canvas.evaluate(el=>el.toDataURL());
    for(const [matches,age,expected] of [[false,0,gapHeadline],[true,120000,gapHeadline],[true,0,closed]]){
      await page.evaluate(([matches,age])=>window.setTestMarketSession('closed',age,matches),[matches,age]);
      await send(analyze);
      const attempt=await answer.textContent();
      assert.match(attempt,expected);
      if(expected!==closed){
        assert.doesNotMatch(attempt,closed);
        assert.match(attempt,tr?/\d+ \/ 24 ardışık kapanış/:/\d+ \/ 24 consecutive closed candles/);
        assert.match(attempt,tr?/Son doğrulanmış kapanış güncel:/ : /Latest verified close is recent:/);
        assert.match(attempt,tr?/Piyasa durumu doğrulanmadı/:/Market status not verified/);
      }
      await checkFacts(attempt,true);
      const before=await trace.textContent();
      await send(gap);
      assert.match(await answer.textContent(),/→/);
      assert.doesNotMatch(await answer.textContent(),closed);
      assert.equal(await trace.textContent(),before);
      assert.equal(await canvas.evaluate(el=>el.toDataURL()),pixels);
    }
    await page.evaluate(()=>window.setTestMarketSession('open'));
    await send(analyze);
    assert.match(await answer.textContent(),tr?/Sağlayıcı piyasayı açık bildiriyor/:/Provider reports the market open/);
    await checkFacts(await answer.textContent(),true);
    await page.evaluate(()=>window.setTestMarketSession('closed'));
    await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
    await send(analyze);
    assert.match(await answer.textContent(),offline);
    await checkFacts(await answer.textContent(),true);
    assert.equal(await canvas.evaluate(el=>el.toDataURL()),pixels);
    assert.doesNotMatch(await answer.textContent(),closed);
    await send(gap);
    assert.match(await answer.textContent(),/→/);
    assert.doesNotMatch(await answer.textContent(),closed);
    await page.evaluate(()=>{delete navigator.onLine;window.setTestMarketSession('closed',120000);window.ageGapFixture();});
    await send(analyze);
    assert.match(await answer.textContent(),staleHeadline);
    await checkFacts(await answer.textContent(),false);
    assert.doesNotMatch(await answer.textContent(),closed);
    await send(gap);
    assert.match(await answer.textContent(),tr?/zaman boşluğu yok/:/No time gaps/);
    assert.doesNotMatch(await answer.textContent(),closed);
    assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
    const [original,heikin]=await page.evaluate(()=>window.setTestPresentation('heikin'));
    assert.notEqual(original,heikin);
    await send(analyze);
    const transformedView=await answer.textContent();
    const basis=tr?'Heikin Ashi görünümü; hesap kaynak OHLC mumlarından.':'Heikin Ashi view; calculated from source OHLC candles.';
    const lastSource=tr?'Son kaynak mum kapanışı: ':'Last source candle close: ';
    const at=await canvas.getAttribute('data-last-close');
    assert.ok(transformedView.includes(basis),transformedView);
    assert.ok(transformedView.includes(lastSource+at+' · '+original),transformedView);
    assert.ok(!transformedView.includes(lastFact),transformedView);
    assert.doesNotMatch(transformedView,liveAction);
    await page.evaluate(()=>window.setTestPresentation('candles'));
    console.log('Heikin Ashi fallback distinguishes displayed and source candle closes at '+width+'px '+(tr?'TR':'EN')+'.');
    await page.evaluate(()=>window.setRetainedFeed(true));
    const retainedPixels=await canvas.evaluate(el=>el.toDataURL());
    await send(analyze);
    const retained=tr?/Piyasa verisini yenileyemedim/:/I could not refresh market data/;
    assert.match(await answer.textContent(),retained);
    await checkFacts(await answer.textContent(),false);
    for(const request of (tr?['XAU/USD işlem önerisi ver','XAU/USD grafiği derinlemesine analiz et']:
      ['XAU/USD trade plan','Analyze the chart XAU/USD'])){
      await send(request);
      assert.doesNotMatch(await answer.textContent(),visibleFacts);
      assert.doesNotMatch(await answer.textContent(),liveAction);
      assert.equal(await canvas.evaluate(el=>el.toDataURL()),retainedPixels);
    }
    await page.evaluate(()=>window.setRetainedFeed(false));
    await send(analyze);
    assert.match(await answer.textContent(),staleHeadline);
    assert.doesNotMatch(await answer.textContent(),retained);
    console.log('A failed quote refresh keeps NASDAQ chart analysis read-only at '+width+'px '+(tr?'TR':'EN')+'.');
    await fixture.evaluate(el=>{el.dataset.gapTour='short-invalid';});
    await fixture.click();
    await send(analyze);
    assert.doesNotMatch(await answer.textContent(),tr?/Son görünen kapanış:|Ekrandaki \d+ kapanmış mum/:/Last visible close:|\d+ visible closed candles/);
    await page.evaluate(()=>window.setRetainedFeed(true));
    await send(analyze);
    assert.match(await answer.textContent(),retained);
    assert.doesNotMatch(await answer.textContent(),tr?/Son görünen kapanış:|Ekrandaki \d+ kapanmış mum/:/Last visible close:|\d+ visible closed candles/);
    await page.evaluate(()=>window.setRetainedFeed(false));
    console.log('Unavailable NASDAQ live analysis reports only verified visible candle facts at '+width+'px '+(tr?'TR':'EN')+'.');
  }
  console.log('NASDAQ analysis trusts only a current chart session and separates observed gaps, stale data and offline at '+width+'px.');
  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    const tr=language==='tr';
    const count=tr?'BTC/USD: Son 3 mumun kaçı yeşil?':'BTC/USD: How many of the last 3 closed candles are green?';
    const evidence=tr?'Sayıma hangi mumlar girdi?':'Which candles were counted?';
    await send(count);await wait(tr?/Sayılan kapanmış mum: 3 \/ 3/:/Closed candles counted: 3 \/ 3/);
    await send(evidence);await wait(tr?/Görünür kapanmış mum örneklemi: 3/:/Visible closed-candle sample: 3/);
    assert(await page.evaluate(()=>window.holdStatisticAction()));
    await page.evaluate(()=>window.setIndicatorComparison(true));
    await wait(tr?/Ölçülen örneklemin bağlamı değişti/:/The measured sample has changed/);
    assert.equal(await page.evaluate(()=>window.invokeHeldStatisticAction()),0);
    await send(count);await wait(tr?/Örneklem hesaplanmadı/:/No sample was measured/);
    assert.doesNotMatch(await answer.innerText(),/3 \/ 3/);
    await page.evaluate(()=>window.setIndicatorComparison(false));
    await send(count);await wait(tr?/Sayılan kapanmış mum: 3 \/ 3/:/Closed candles counted: 3 \/ 3/);
    await send(evidence);await wait(tr?/Görünür kapanmış mum örneklemi: 3/:/Visible closed-candle sample: 3/);
    assert(await page.evaluate(()=>window.holdStatisticAction()));
    await page.evaluate(()=>window.reviseStatisticCandle());
    await wait(tr?/Ölçülen örneklemin bağlamı değişti/:/The measured sample has changed/);
    assert.equal(await page.evaluate(()=>window.invokeHeldStatisticAction()),0);
  }
  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    await page.locator('#clear-history-pan').click();
    const tr=language==='tr',trace=page.locator('#trace');
    const before=await canvas.evaluate(el=>el.toDataURL()),draws=await canvas.getAttribute('data-draws'),events=await trace.textContent();
    for(const prompt of (tr?['Bu ATR ne?','ATR nedir?','Bu Atr be']:['What is ATR?','What is ATR(14)?'])){
      await send(prompt);
      await wait(tr?/ATR:.*fiyat oynaklığını ölçer.*14 mum.*yönünü.*tahmin etmez/s:
        /ATR:.*measures price volatility.*14 candles.*direction.*does not predict/s);
      assert.doesNotMatch(await answer.innerText(),/Mum kapanışı|Candle closed|TP |SL /);
    }
    for(const [prompt,range] of (tr?[
      ['ATR yüksekse ne demek?',/daha geniş/],['ATR düşükse ne demek?',/daha dar/]
    ]:[
      ['What does a high ATR mean?',/wider/],['What does a low ATR mean?',/narrower/]
    ])){
      await send(prompt);
      await wait(tr?/ATR:.*aynı sembol ve zaman dilimi.*geçmiş.*yönü.*eşik/s:
        /ATR:.*same symbol and timeframe.*past.*direction.*cutoff/s);
      assert.match(await answer.innerText(),range,prompt);
      assert.doesNotMatch(await answer.innerText(),/Mum kapanışı|Candle closed|TP |SL /);
    }
    for(const prompt of (tr?['ATR 14 kaç?','ATR ne ve FX çiz','ATR nedir açıklama yapma','ATR yüksekse ne demek ve FX çiz']:
      ['What is ATR and draw FX?','Do not explain what ATR is','Do not explain what a high ATR means','What does a low ATR mean and draw FX?'])){
      await send(prompt);
      assert.doesNotMatch(await answer.innerText(),/^ATR:/);
    }
    assert.equal(await canvas.evaluate(el=>el.toDataURL()),before);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await trace.textContent(),events);
    await send(tr?'Neden ATR değerleri farklı?':'Why are the ATR values different?');
    await wait(tr?/14 gerçek aralığın basit ortalaması.*Wilder.*kesin nedeni/s:
      /simple average of 14 true ranges.*Wilder.*exact cause/s);
    assert.match(await answer.innerText(),tr?/aynı sembol, veri kaynağı, zaman dilimi, ATR dönemi ve kapanış/:
      /same symbol, data feed, timeframe, ATR period, and candle close/);
    assert.doesNotMatch(await answer.innerText(),/ATR14:|Mum kapanışı|Candle closed|TP |SL /);
    assert.equal(await canvas.evaluate(el=>el.toDataURL()),before);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await trace.textContent(),events);
    const askValue=tr?'Bu ATR kaç?':'What is the current ATR value?';
    await send(askValue);
    await wait(/BTC\/USD · 5 (?:dk)|BTC\/USD · 5m/);
    await wait(/ATR14: [1-9][0-9]*\.[0-9]{3}/);
    assert.match(await answer.innerText(),tr?/Mum kapanışı: .*Wilder/s:/Candle closed: .*Wilder/s);
    assert.equal(await canvas.evaluate(el=>el.toDataURL()),before);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await trace.textContent(),events);
    await page.evaluate(()=>window.setIndicatorComparison(true));
    await wait(tr?/RSI\/ATR örneği değişti/:/RSI\/ATR sample changed/);
    await send(askValue);
    await wait(tr?/Bu görünümde RSI\/ATR için doğrulanmış kapanmış mum yok/:/no verified closed candles to read RSI\/ATR in this view/);
    assert.doesNotMatch(await answer.innerText(),/ATR14:/);
    await page.evaluate(()=>window.setIndicatorComparison(false));
    await send(askValue);await wait(/ATR14: [1-9][0-9]*\.[0-9]{3}/);
    // Select a different lens without installing its bars yet.
    await page.evaluate(()=>{document.getElementById('lens').value='60';});
    await send(askValue);
    await wait(tr?/Bu görünümde RSI\/ATR için doğrulanmış kapanmış mum yok/:/no verified closed candles to read RSI\/ATR in this view/);
    assert.doesNotMatch(await answer.innerText(),/ATR14:/);
    await page.evaluate(()=>document.getElementById('lens').value='5');
    await send(askValue);await wait(/ATR14: [1-9][0-9]*\.[0-9]{3}/);
    await page.locator('#other').evaluate(el=>el.dataset.symbol='XAU/USD');
    await page.locator('#other').click();
    await wait(tr?/RSI\/ATR örneği değişti/:/RSI\/ATR sample changed/);
    assert.doesNotMatch(await answer.innerText(),/ATR14:/);
    await page.evaluate(()=>window.setAtrFixtureGap());
    await send(askValue);
    await wait(tr?/ATR14: Yeterli geçerli ve ardışık kapanmış mum yok/:/ATR14: Not enough valid consecutive closed candles/);
    assert.match(await answer.innerText(),/XAU\/USD/);
    if(tr){
      // The last 14 moves cancel out, but the earlier spike still affects Wilder RSI.
      const reset=page.locator('#clear-history-pan');
      await reset.evaluate(el=>Object.assign(el.dataset,{load:'70',closes:'mixed'}));
      await reset.click();
      const unchanged=await canvas.evaluate(el=>el.toDataURL());
      await send('RSI kaç?');
      await wait(/RSI14: 50[.]400 · Wilder RSI/);
      await page.evaluate(()=>window.setIndicatorTab('second'));
      await wait(/RSI\/ATR örneği değişti/);
      assert.doesNotMatch(await answer.innerText(),/RSI14:/);
      await page.evaluate(()=>window.setIndicatorTab(null));
      await wait(/RSI14: 50[.]400 · Wilder RSI/);
      assert.doesNotMatch(await answer.innerText(),/ATR14:|Wilder yumuşatması kullanılmaz/);
      assert.equal(await canvas.evaluate(el=>el.toDataURL()),unchanged);
    }
  }
  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    await page.emulateMedia({reducedMotion:'reduce'});
    const tr=language==='tr',ask=tr?'Animasyonu tekrar göster':'Replay the chart animation';
    const analyze=tr?'Analiz et':'Analyze';
    const disabled=tr?/animasyonlar kapalı/:/Animations are off/;
    const updated=tr?/mum verisi değişti.*eski animasyonu tekrarlamadım/s:/candle data changed.*did not replay the old animation/s;
    const closed=tr?/yeni bir mum kapandı.*eski animasyonu tekrarlamadım/s:/a new candle closed.*did not replay the old animation/s;
    const missing=tr?/yeniden gösterilecek bir animasyon kaydı yok/:/no matching chart animation to replay/;
    const trace=page.locator('#trace');
    for(const [change,expected] of [['#next',closed],['#revise-history',updated],['#pan-history',missing],['#other',missing],['#forget',missing]]){
      await page.reload();
      await page.locator('#clear-history-pan').click();
      await send(analyze);await wait(disabled);
      // Also exercise the compact receipt created after a same-chart follow-up.
      if(change==='#revise-history'){
        await send(tr?'Animasyon tamamlandı mı?':'Did the animation finish?');await wait(disabled);
        await page.locator(change).evaluate(el=>el.dataset.acceptRevision='true');
      }
      if(change==='#other')await page.locator(change).evaluate(el=>{el.dataset.symbol='XAU/USD';el.dataset.provider='biquote';});
      await page.locator(change).click();
      const beforeTrace=await trace.textContent(),beforeDraw=await canvas.getAttribute('data-draws');
      const offset=await canvas.getAttribute('data-offset');
      await send(ask);
      assert.match(await answer.innerText(),expected,language+' '+change);
      assert.equal(await trace.textContent(),beforeTrace);
      assert.equal(await canvas.getAttribute('data-draws'),beforeDraw);
      assert.equal(await canvas.getAttribute('data-offset'),offset);
    }
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'});

  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    const fixture=page.locator('#clear-history-pan'),trace=page.locator('#trace');
    await fixture.click();
    await page.emulateMedia({reducedMotion:'reduce'});
    const tr=language==='tr',ask=tr?'Animasyonu tekrar göster':'Replay the chart animation';
    const missing=tr?/yeniden gösterilecek bir animasyon kaydı yok/:/no matching chart animation to replay/;
    const disabled=tr?/animasyonlar kapalı/:/Animations are off/;
    const verified=tr?/Çizim grafikte doğrulandı/:/Chart overlay rendered/;
    const noDraw=await canvas.getAttribute('data-draws');
    await send(ask);
    assert.match(await answer.innerText(),missing,ask);
    assert.equal(await canvas.getAttribute('data-draws'),noDraw);
    await send(tr?'Çizmeden analiz et':'Analyze without drawing');
    await wait(tr?/Kapanmış mumlar/:/Closed bars/);
    await send(ask);await wait(missing);
    await send(tr?'Grafiği baştan sona oku ve animasyonlu çiz':'Walk me through the whole chart');
    await wait(disabled);
    await send(tr?'Animasyon tamamlandı mı?':'Did the animation finish?');await wait(disabled);
    const priorTrace=(await trace.textContent()).length;
    const priorDraws=await canvas.getAttribute('data-draws');
    await send(ask);await wait(disabled);
    assert.equal(await canvas.getAttribute('data-draws'),priorDraws);
    assert.equal((await trace.textContent()).length,priorTrace);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await send(ask);await wait(tr?/Okuma kapsamı:/:/Reading coverage:/);
    assert.match((await trace.textContent()).slice(priorTrace),verified);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.equal(await canvas.getAttribute('data-visible'),'false');
    await page.locator('#next').click();
    const nextTrace=await trace.textContent(),nextDraws=await canvas.getAttribute('data-draws');
    await send(ask);await wait(tr?/yeni bir mum kapandı/:/a new candle closed/);
    await send(tr?'Animasyonu tekrar göster ve emir aç':'Replay the chart animation and place an order');
    assert.equal(await answer.innerText(),'No match');
    assert.equal(await canvas.getAttribute('data-draws'),nextDraws);
    assert.equal(await trace.textContent(),nextTrace);
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'});
  // Reproduce a CFD provider's interrupted recent series with usable older closes.
  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    const tr=language==='tr',analyze=tr?'Analiz et':'Analyze',fixture=page.locator('#clear-history-pan');
    await page.emulateMedia({reducedMotion:'no-preference'});
    await fixture.evaluate(el=>{el.dataset.gapTour='partial';el.dataset.forming='true';});
    await fixture.click();
    const trace=page.locator('#trace'),choice=tr?'Analiz olanı':'The analysis one',bare=tr?'çiz':'draw';
    const prompt=tr?/Ne çizmemi istersin/:/What should I draw/;
    const noChoice=tr?/Açık bir çizim seçeneği yok/:/no pending drawing choice/;
    const initialTrace=await trace.textContent();
    await send(choice);await wait(noChoice);
    await send(bare);await wait(prompt);
    await send(choice+(tr?' değil, FX çiz':', no, draw FX'));
    await wait(tr?/Yeni çizim yapmadım/:/Nothing was drawn/);
    // Questions and quoted labels are not permission to run an animated analysis.
    for(const notAnAction of [choice+'?', '“'+choice+'”']){
      await send(bare);await wait(prompt);
      await send(notAnAction);
      assert.match(await answer.textContent(),tr?/Yeni çizim yapmadım/:/Nothing was drawn/,notAnAction);
      assert.equal(await trace.textContent(),initialTrace,notAnAction);
      assert.equal(await canvas.getAttribute('data-gap-visible'),'false',notAnAction);
      await send(choice);await wait(noChoice);
    }
    await send(bare);await wait(prompt);
    await page.locator('#stop').click();
    await send(choice);await wait(noChoice);
    await send(bare);await wait(prompt);
    // The next provider revision no longer matches the offered option.
    await fixture.click();
    await send(choice);
    await wait(tr?/Grafik veya mum verisi değişti/:/chart or candle data changed/);
    assert.equal(await trace.textContent(),initialTrace);
    assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
    await send(bare);await wait(prompt);
    await send(choice);
    await page.locator('canvas[data-gap-visible="true"]').waitFor();
    assert(await canvas.evaluate(el=>el.getContext('2d').getImageData(0,0,el.width,el.height).data
      .some((channel,i,rgba)=>i%4===0&&channel===146&&rgba[i+1]===239&&rgba[i+2]===250&&rgba[i+3]>160)));
    const receipt=tr?/yalnız görünür, kesintisiz 24 kapanış/:/only 24 consecutive visible closed candles/;
    await wait(receipt);
    assert.match(await answer.innerText(),tr?/Canlı analiz değil/:/Not a live analysis/);
    assert.match(await trace.textContent(),tr?/Görünür mum çizimi doğrulandı/:/Visible candle drawing verified/);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu|Entry test/);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
    assert.equal(Number(await canvas.getAttribute('data-gap-last'))<Number(await canvas.getAttribute('data-latest-close')),true);
    assert.equal(Number(await canvas.getAttribute('data-gap-last'))<Number(await canvas.getAttribute('data-next-close')),true);

    const rangeQuestion=tr?'Hangi mumları çizdin?':'Which candles did you draw?';
    const lastDrawn=Number(await canvas.getAttribute('data-gap-last'));
    const firstDrawn=lastDrawn-23*300;
    const range=new RegExp(firstDrawn+' .* '+lastDrawn);
    const beforeRangeDraws=await canvas.getAttribute('data-draws'),beforeRangeTrace=await trace.textContent();
    await send(rangeQuestion);
    assert.match(await answer.innerText(),range,rangeQuestion);
    assert.match(await answer.innerText(),tr?/24.*görünür kapanış/:/24.*visible closed candles/);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu|Entry test/);
    assert.equal(await canvas.getAttribute('data-draws'),beforeRangeDraws);
    assert.equal(await trace.textContent(),beforeRangeTrace);
    const gapStatus=tr?'Animasyon tamamlandı mı?':'Did the animation finish?';
    const gapDone=tr?/24 görünür kapanışın animasyonu tamamlandı.*canlı analiz yapılmadı/s:
      /animation finished for 24 visible closed candles.*no live analysis was performed/s;
    const gapUnknown=tr?/tamamlandığına dair.*kayıt yok/:/no verified record.*finished/;
    const doneTrace=await trace.textContent(),doneDraws=await canvas.getAttribute('data-draws');
    for(const prompt of [tr?'Analizi neden çizmedin?':'Why didn’t you draw the analysis?',gapStatus]){
      await send(prompt);
      assert.match(await answer.innerText(),gapDone,prompt);
      assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu|Entry test/);
    }
    assert.equal(await trace.textContent(),doneTrace);
    assert.equal(await canvas.getAttribute('data-draws'),doneDraws);
    await send(tr?'Animasyonu tekrar göster':'Replay the chart animation');
    assert.match(await answer.innerText(),tr?/Önceki kısmi çizim tamamlandı.*yeniden oynatılamıyor.*yeni çizim yapmadım/is:
      /The previous partial drawing finished.*cannot be replayed.*did not add a new drawing/is);
    assert.equal(await canvas.getAttribute('data-draws'),doneDraws);
    assert.equal(await trace.textContent(),doneTrace);
    await send(rangeQuestion);
    assert.match(await answer.innerText(),range);
    assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
    await page.locator('#other').click();
    await send(tr?'Animasyonu tekrar göster':'Replay the chart animation');
    await wait(tr?/yeniden gösterilecek bir animasyon kaydı yok/:/no matching chart animation to replay/);
    assert.doesNotMatch(await answer.innerText(),tr?/Önceki kısmi çizim tamamlandı/:/The previous partial drawing finished/);
    await send(rangeQuestion);
    await wait(tr?/doğrulanmış bir mum aralığı yok/:/no verified candle range/);
    assert.doesNotMatch(await answer.innerText(),range);
    await fixture.click(); // restore the original chart for the revision check.
    const readVisible=tr?'Ekrandaki mumları oku':'Read the visible candles';
    const showVisible=tr?'Grafikte göster':'Show on the chart';
    const gapReading=tr?/Zaman boşluğu: 1/:/Time gaps: 1/;
    const revisionFixture=page.locator('#revise-history');
    await revisionFixture.evaluate(el=>el.dataset.acceptRevision='true');
    await send(readVisible);await wait(gapReading);
    for(const ambiguous of [showVisible+'?', '“'+showVisible+'”']){
      const before=await canvas.getAttribute('data-draws');
      await send(ambiguous);
      assert.equal(await canvas.getAttribute('data-draws'),before);
      assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
    }
    await send(readVisible);await wait(gapReading);
    await revisionFixture.click();
    const beforeStaleShow=await canvas.getAttribute('data-draws');
    await send(showVisible);
    assert.match(await answer.innerText(),tr?/görünen mumlar değişti.*yeni çizim yapmadım/is:
      /visible candles changed.*did not add a drawing/is);
    assert.equal(await canvas.getAttribute('data-draws'),beforeStaleShow);
    await fixture.click();
    await send(readVisible);await wait(gapReading);
    const beforeVisibleTour=(await trace.textContent()).length;
    await send(showVisible);
    assert.match(await trace.textContent(),tr?/Yalnız doğrulanmış görünür mumlar çiziliyor/:
      /Tracing verified visible candles only/);
    await wait(receipt);
    assert.match((await trace.textContent()).slice(beforeVisibleTour),tr?/Görünür mum çizimi doğrulandı/:
      /Visible candle drawing verified/);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu|Entry test/);
    const oldLast=Number(await canvas.getAttribute('data-gap-last'));
    assert(Number.isSafeInteger(oldLast)&&oldLast>0);
    const historicalBounds=[oldLast-23*300,oldLast];
    await revisionFixture.click();
    const staleDraws=await canvas.getAttribute('data-draws'),staleTrace=await trace.textContent();
    await send(rangeQuestion);
    assert.match(await answer.innerText(),tr?/Mum verisi değişti.*eski kapanış aralığını göstermiyorum/is:
      /Candle data changed.*not showing the old close range/is);
    for(const bound of historicalBounds)assert.equal((await answer.innerText()).includes(String(bound)),false);
    assert.equal(await canvas.getAttribute('data-draws'),staleDraws);
    assert.equal(await trace.textContent(),staleTrace);
    await fixture.click();
    await send(analyze);await wait(receipt);
    await revisionFixture.click();
    const revisedDraws=await canvas.getAttribute('data-draws'),revisedTrace=await trace.textContent();
    await send(tr?'Analizi neden çizmedin?':'Why didn’t you draw the analysis?');
    await wait(tr?/Mum verisi değişti; önceki çizimin kaydı güncel değil/:/Candle data changed; the previous drawing record is out of date/);
    assert.doesNotMatch(await answer.innerText(),gapDone);
    assert.equal(await canvas.getAttribute('data-draws'),revisedDraws);
    assert.equal(await trace.textContent(),revisedTrace);
    await send(gapStatus);await wait(gapUnknown);
    await send(rangeQuestion);
    await wait(tr?/doğrulanmış bir mum aralığı yok/:/no verified candle range/);
    assert.doesNotMatch(await answer.innerText(),range);
    await fixture.click();
    await page.emulateMedia({reducedMotion:'reduce'});
    const traceLength=(await trace.textContent()).length;
    await send(analyze);
    await wait(tr?/yeni çizim yapmadım/:/did not add a drawing/);
    assert.equal((await trace.textContent()).slice(traceLength).includes(tr?'Görünür mum çizimi doğrulandı':'Visible candle drawing verified'),false);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await fixture.evaluate(el=>el.dataset.gapTour='short');
    await fixture.click();
    const beforeShort=(await trace.textContent()).length;
    await send(bare);await wait(prompt);
    await send(choice);
    await wait(tr?/yeni çizim yapmadım/:/did not add a drawing/);
    const minimum=tr?/en uzun kesintisiz bölüm.*7 kapanış.*en az 8/:/longest uninterrupted stretch.*7 closed candles.*at least 8/i;
    assert.match(await answer.innerText(),minimum);
    assert.match(await answer.innerText(),tr?/Ekrandaki mumları oku/:/Read the visible candles/);
    assert.doesNotMatch(await answer.innerText(),receipt);
    assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.doesNotMatch((await trace.textContent()).slice(beforeShort),/çiziliyor|drawing verified|Tracing verified/i);
    const shortReason=tr?'Analizi neden çizmedin?':'Why didn’t you draw the analysis?';
    const shortStatus=tr?'Animasyon tamamlandı mı?':'Did the animation finish?';
    const shortReplay=tr?'Animasyonu tekrar göster':'Replay the chart animation';
    const shortTrace=await trace.textContent(),shortDraws=await canvas.getAttribute('data-draws');
    for(const prompt of [shortReason,shortStatus,shortReason]){
      await send(prompt);
      assert.match(await answer.innerText(),minimum,prompt);
      assert.doesNotMatch(await answer.innerText(),/Animasyon tamamlandı|The animation finished/);
    }
    assert.equal(await trace.textContent(),shortTrace);
    assert.equal(await canvas.getAttribute('data-draws'),shortDraws);
    await send(shortReplay);
    await wait(tr?/yeniden gösterilecek bir animasyon kaydı yok/:/no matching chart animation to replay/);
    assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
    await send(analyze);await wait(minimum);
    await page.locator('#next').click();
    await send(shortStatus);
    await wait(tr?/tamamlandığına dair.*kayıt yok/:/no verified record.*finished/);
    await fixture.click();
    await page.emulateMedia({reducedMotion:'reduce'});
    await send(analyze);await wait(tr?/yeni çizim yapmadım/:/did not add a drawing/);
    assert.doesNotMatch(await answer.innerText(),minimum);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await fixture.evaluate(el=>el.dataset.gapTour='short-invalid');
    await fixture.click();
    const invalidTrace=await trace.textContent();
    const invalidPixels=await canvas.evaluate(el=>el.toDataURL());
    const invalid=tr?/Görünen kapanmış mumları da doğrulayamadım/:/I could not verify the visible closed candles either/;
    await send(analyze);await wait(tr?/yeni çizim yapmadım/:/did not add a drawing/);
    assert.match(await answer.innerText(),invalid);
    assert.doesNotMatch(await answer.innerText(),minimum);
    assert.doesNotMatch(await answer.innerText(),tr?/Ekrandaki mumları oku/:/Read the visible candles/);
    for(const question of [shortReason,shortStatus,shortReason]){
      await send(question);
      assert.match(await answer.innerText(),invalid);
      assert.match(await answer.innerText(),tr?/Animasyon başlamadı/:/The animation did not start/);
    }
    assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
    assert.equal(await canvas.evaluate(el=>el.toDataURL()),invalidPixels);
    assert.doesNotMatch((await trace.textContent()).slice(invalidTrace.length),/çiziliyor|drawing verified|Tracing verified/i);
    await page.locator('#next').click();
    await send(shortReason);
    await wait(tr?/önceki çizimin kaydı güncel değil/:/previous drawing record is out of date/);
    assert.doesNotMatch(await answer.innerText(),invalid);
    await fixture.evaluate(el=>el.dataset.gapTour='partial');
    await fixture.click();
    const hiddenReason=tr?/Sekme arka plana geçti; görünür mum çizimini tamamlamadım/:
      /The tab went to the background; I did not finish the visible drawing/;
    for(const change of ['replay','revision']){
      const beforeHidden=(await trace.textContent()).length;
      await send(analyze);
      await page.locator('canvas[data-gap-visible="true"]').waitFor();
      await page.evaluate(()=>{
        Object.defineProperty(document,'hidden',{configurable:true,value:true});
        document.dispatchEvent(new Event('visibilitychange'));
        delete document.hidden;
        document.dispatchEvent(new Event('visibilitychange'));
      });
      await wait(hiddenReason);
      assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
      assert.doesNotMatch((await trace.textContent()).slice(beforeHidden),/Görünür mum çizimi doğrulandı|Visible candle drawing verified/);
      const afterHiddenTrace=await trace.textContent(),afterHiddenDraws=await canvas.getAttribute('data-draws');
      for(const prompt of [shortReason,gapStatus,shortReason]){
        await send(prompt);
        assert.match(await answer.innerText(),hiddenReason,prompt);
        assert.doesNotMatch(await answer.innerText(),gapDone);
      }
      assert.equal(await trace.textContent(),afterHiddenTrace);
      assert.equal(await canvas.getAttribute('data-draws'),afterHiddenDraws);
      if(change==='replay'){
        await send(shortReplay);
        await wait(tr?/yeniden gösterilecek bir animasyon kaydı yok/:/no matching chart animation to replay/);
        assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
      }else{
        await revisionFixture.click();
        await send(rangeQuestion);
        await wait(tr?/doğrulanmış bir mum aralığı yok/:/no verified candle range/);
        assert.doesNotMatch(await answer.innerText(),range);
        await send(gapStatus);await wait(gapUnknown);
      }
      await fixture.click();
    }
    const beforeChange=(await trace.textContent()).length;
    await send(analyze);
    await page.locator('canvas[data-gap-visible="true"]').waitFor();
    await page.locator('#other').evaluate(el=>{el.dataset.symbol='BTC/USD';el.dataset.provider='Kraken';});
    await page.locator('#other').click();
    await wait(tr?/çizimini tamamlamadım/:/did not finish the visible drawing/);
    assert.equal(await canvas.getAttribute('data-gap-visible'),'false');
    assert.doesNotMatch((await trace.textContent()).slice(beforeChange),/Görünür mum çizimi doğrulandı|Visible candle drawing verified/);
    await send(gapStatus);await wait(gapUnknown);
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'});
  // Completion is a read-only receipt for the verified drawing, not the presence of an overlay.
  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.locator('#clear-history-pan').click();
    const ask=language==='tr'?'Animasyon tamamlandı mı?':'Did the animation finish?';
    const analyze=language==='tr'?'Analiz et':'Analyze';
    const done=language==='tr'?/Animasyon tamamlandı.*geçici çizim/s:/The animation finished.*temporary drawing/s;
    const unknown=language==='tr'?/tamamlandığına dair.*kayıt yok/:/no verified record.*finished/;
    const disabled=language==='tr'?/animasyonlar kapalı/:/Animations are off/;
    const trace=page.locator('#trace');
    await send(analyze);await wait(language==='tr'?/Kapanmış mumlar/:/Closed bars/);
    const priorTrace=await trace.textContent(),draws=await canvas.getAttribute('data-draws');
    assert.match(priorTrace,/Çizim grafikte doğrulandı|Chart overlay rendered/);
    assert.equal(await canvas.getAttribute('data-visible'),'false');
    for(const prompt of [language==='tr'?'Analizi neden çizmedin?':'Why didn’t you draw the analysis?',ask]){
      await send(prompt);
      assert.match(await answer.innerText(),done,prompt);
    }
    assert.equal(await trace.textContent(),priorTrace);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    await page.locator('#next').click();
    const revisedDraws=await canvas.getAttribute('data-draws'),revisedTrace=await trace.textContent();
    await send(language==='tr'?'Analizi neden çizmedin?':'Why didn’t you draw the analysis?');
    await wait(language==='tr'?/Mum verisi değişti; önceki çizimin kaydı güncel değil/:/Candle data changed; the previous drawing record is out of date/);
    assert.doesNotMatch(await answer.innerText(),done);
    assert.equal(await canvas.getAttribute('data-draws'),revisedDraws);
    assert.equal(await trace.textContent(),revisedTrace);
    await send(ask);await wait(unknown);
    await page.emulateMedia({reducedMotion:'reduce'});
    await send(analyze);await wait(disabled);
    await send(ask);await wait(disabled);
    assert.doesNotMatch(await answer.innerText(),done);
    await send(language==='tr'?'Neden animasyon yapmadın?':"Why didn't you animate?");await wait(disabled);
    await send(ask);await wait(disabled);
    await send(language==='tr'?'Animasyon tamamlandı mı ve emir aç?':'Did the animation finish and place an order?');
    assert.equal(await answer.innerText(),'No match');
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'});
  // The current live edge is fresh, but a full technical scan cannot use the sample.
  const loadedFixture=page.locator('#clear-history-pan'),shortFixture=page.locator('#short-fixture');
  await loadedFixture.evaluate(el=>el.dataset.load='20');
  await loadedFixture.click();
  const incompleteTrace=(await page.locator('#trace').textContent()).length;
  await send('Grafiği baştan sona oku');
  await wait(/20 geçerli kapanmış mum var.*24 kesintisiz/);
  assert.doesNotMatch(await answer.innerText(),/Yeni çizim yapmadım/);
  await send('Grafiği baştan sona animasyonlu oku');
  await wait(/20 geçerli kapanmış mum var/);
  assert.match(await answer.innerText(),/Yeni çizim yapmadım/);
  assert.match(await answer.innerText(),/“Ekrandaki mumları oku”/);

  const combinedFullTour='Grafiği baştan sona oku ve animasyonlu çiz';
  await send(combinedFullTour);await wait(/20 geçerli kapanmış mum var/);
  assert.match(await answer.innerText(),/Yeni çizim yapmadım/);
  assert.match(await answer.innerText(),/“Ekrandaki mumları oku”/);
  assert.doesNotMatch(await answer.innerText(),/Okuma kapsamı:|RSI14|TP |SL /);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  assert.equal(await canvas.getAttribute('data-offset'),'0');
  assert.doesNotMatch((await page.locator('#trace').textContent()).slice(incompleteTrace),/kontrolü|çiziliyor|doğrulandı/);
  await send('Tam okuma hangi mumdan hangi muma kadar?');await wait(/No match/);
  await send('Ekrandaki mumları oku');await wait(/Görünen aralık/);
  assert.match(await answer.innerText(),/Kısa pencere/);
  // Gaps in the newest candles can leave a verified descriptive viewport.
  await loadedFixture.evaluate(el=>el.dataset.load='80');
  await loadedFixture.click();
  await shortFixture.click();
  await send('Grafiği baştan sona oku');await wait(/Son mumlar arasında zaman boşluğu var.*Tam teknik okuma yapmadım/);
  assert.match(await answer.innerText(),/“Ekrandaki mumları oku”/);
  await send('Ekrandaki mumları oku');await wait(/Zaman boşluğu: 1/);
  await shortFixture.click();
  // A known invalid candle in this viewport must not be suggested for reading.
  await shortFixture.evaluate(el=>el.dataset.variant='invalid');
  await shortFixture.click();
  await send('Grafiği baştan sona oku');await wait(/Mum verilerinden bazılarını doğrulayamadım.*Tam teknik okuma yapmadım/);
  assert.doesNotMatch(await answer.innerText(),/24 kesintisiz|zaman boşluğu/);
  assert.doesNotMatch(await answer.innerText(),/Ekrandaki mumları oku|RSI14|TP |SL /);
  await send('Çizmeden analiz et');await wait(/Mum verilerinden bazılarını doğrulayamadım/);
  assert.doesNotMatch(await answer.innerText(),/24 kesintisiz|Ekrandaki mumları oku|TP |SL /);
  await send('Ekrandaki mumları oku');await wait(/Görünen kapanmış mumları doğrulayamadım/);
  await shortFixture.click();
  await shortFixture.evaluate(el=>delete el.dataset.variant);
  await loadedFixture.evaluate(el=>el.dataset.load='20');
  await loadedFixture.click();
  await send('BTC/USD işlem önerisi ver');await wait(/24 kesintisiz/);
  assert.doesNotMatch(await answer.innerText(),/Ekrandaki mumları oku|Yeni çizim yapmadım/);
  await page.goto('http://127.0.0.1:'+server.address().port+'/?lang=en');
  await loadedFixture.evaluate(el=>el.dataset.load='20');
  await loadedFixture.click();
  await send('Walk me through the whole chart');await wait(/20 valid closed candles/);
  assert.match(await answer.innerText(),/I did not add a new drawing/);
  assert.match(await answer.innerText(),/“Read the visible candles”/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.reload();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await loadedFixture.click();
  const combinedTrace=(await page.locator('#trace').textContent()).length;
  const combinedDraws=Number(await canvas.getAttribute('data-draws'));
  await send(combinedFullTour);await wait(/Okuma kapsamı:/);
  assert.match((await page.locator('#trace').textContent()).slice(combinedTrace),/Çizim grafikte doğrulandı/);
  assert(Number(await canvas.getAttribute('data-draws'))>combinedDraws);
  assert.equal(await canvas.getAttribute('data-offset'),'0');
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu|Yeni çizim yapmadım/);
  const verifiedDraws=await canvas.getAttribute('data-draws');
  for(const prompt of ['Grafiği baştan sona oku ve animasyonlu çizme',
    combinedFullTour+' ve emir aç',combinedFullTour+' ya da boş ver']){
    await send(prompt);assert.equal(await answer.innerText(),'No match',prompt);
  }
  assert.equal(await canvas.getAttribute('data-draws'),verifiedDraws);
  await page.reload();
  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    await loadedFixture.click();
    const drawing=await canvas.getAttribute('data-draws');
    const overlay=await canvas.getAttribute('data-visible');
    const trace=await page.locator('#trace').textContent();
    await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
    const request=language==='tr'?combinedFullTour:'Walk me through the whole chart';
    const label=language==='tr'?/Önceden yüklenmiş kapanmış mumlar/:/Previously loaded closed candles/;
    const reason=language==='tr'?/İnternet bağlantısı yok.*Canlı veriyi doğrulayamadım.*yeni çizim yapmadım/s:
      /No internet connection.*could not verify live data.*did not add a drawing/s;
    await send(request);await wait(label);
    assert.match(await answer.innerText(),reason);
    assert.doesNotMatch(await answer.innerText(),/Geçmiş grafiği yerinde tuttum|kept the historical chart|TP |SL /);
    assert.equal(await canvas.getAttribute('data-draws'),drawing);
    assert.equal(await canvas.getAttribute('data-visible'),overlay);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.equal(await page.locator('#trace').textContent(),trace);
    await shortFixture.evaluate(el=>el.dataset.variant='invalid');
    await shortFixture.click();
    const beforeFailure=await canvas.getAttribute('data-draws');
    const overlayBeforeFailure=await canvas.getAttribute('data-visible');
    const traceBeforeFailure=await page.locator('#trace').textContent();
    const failure=language==='tr'?/İnternet bağlantısı yok.*Önceden yüklenmiş mumları doğrulayamadım.*Yeni çizim yapmadım/s:
      /No internet connection.*could not verify the previously loaded candles.*did not add a drawing/s;
    await send(request);await wait(failure);
    assert.doesNotMatch(await answer.innerText(),/24|Okuma kapsamı:|Reading coverage:|RSI14|TP |SL /);
    assert.equal(await canvas.getAttribute('data-draws'),beforeFailure);
    assert.equal(await canvas.getAttribute('data-visible'),overlayBeforeFailure);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.equal(await page.locator('#trace').textContent(),traceBeforeFailure);
    await send(language==='tr'?'Grafiği baştan sona oku':'Read the full chart');
    const textFailure=language==='tr'?/Tam okuma için yüklü kapanmış mumları doğrulayamadım.*Grafiği değiştirmedim/s:
      /could not verify the previously loaded closed candles for a full reading.*left the chart unchanged/s;
    await wait(textFailure);
    assert.doesNotMatch(await answer.innerText(),/24|Okuma kapsamı:|Reading coverage:|RSI14|TP |SL /);
    assert.doesNotMatch(await answer.innerText(),failure);
    assert.equal(await canvas.getAttribute('data-draws'),beforeFailure);
    assert.equal(await canvas.getAttribute('data-visible'),overlayBeforeFailure);
    assert.equal(await page.locator('#trace').textContent(),traceBeforeFailure);
    await shortFixture.click();
    await shortFixture.evaluate(el=>delete el.dataset.variant);
    await shortFixture.click();
    await send(request);await wait(label);
    assert.match(await answer.innerText(),reason);
    assert.match(await answer.innerText(),language==='tr'?/Zaman boşluğu: 1/:/Time gaps: 1/);
    await shortFixture.click();
    await send(language==='tr'?'Grafiği baştan sona oku':'Read the full chart');
    await wait(language==='tr'?/Yüklü geçmiş/:/Loaded history/);
    assert.doesNotMatch(await answer.innerText(),reason);
    await page.locator('#pan-history').click();
    const historicalOffset=await canvas.getAttribute('data-offset');
    await send(request);await wait(language==='tr'?/Geçmiş grafiği yerinde tuttum/:/kept the historical chart/);
    assert.doesNotMatch(await answer.innerText(),reason);
    assert.equal(await canvas.getAttribute('data-offset'),historicalOffset);
    await page.evaluate(()=>{delete navigator.onLine;});
    await shortFixture.evaluate(el=>el.dataset.variant='invalid');
    await shortFixture.click();
    const pannedDraws=await canvas.getAttribute('data-draws');
    await send(language==='tr'?'Grafiği baştan sona oku':'Read the full chart');
    await wait(textFailure);
    assert.doesNotMatch(await answer.innerText(),/24|Okuma kapsamı:|Reading coverage:|RSI14|TP |SL /);
    assert.equal(await canvas.getAttribute('data-offset'),historicalOffset);
    assert.equal(await canvas.getAttribute('data-draws'),pannedDraws);
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  // The preceding cases simulate offline and background states. Start the
  // live tour only after the new document can actually paint foreground frames.
  await page.bringToFront();
  await page.emulateMedia({reducedMotion:'no-preference'});
  await loadedFixture.click();
  await page.waitForFunction(()=>!document.hidden&&navigator.onLine&&
    !matchMedia('(prefers-reduced-motion: reduce)').matches&&!window.getFixtureStudy().running,
    null,{timeout:5000});
  const analyzeAndShow='Analiz edip grafikte göster';
  const animateAnalysis='Grafiği animasyonla analiz et';
  for(const prompt of ['Grafiğe çizerek analiz et','Grafikte çizerek analiz et',analyzeAndShow,animateAnalysis]){
    const trace=await page.locator('#trace').textContent();
    const drawn=Number(await canvas.getAttribute('data-draws'));
    const priorVisible=await canvas.getAttribute('data-visible');
    await send(prompt);
    try{
      await wait(/Kapanmış mumlar/);
    }catch(error){
      const state=await page.evaluate(offset=>({
        hidden:document.hidden,running:window.getFixtureStudy().running,
        phases:document.querySelector('canvas').dataset.phases,
        progress:document.querySelector('#trace').textContent.slice(offset).slice(-320),
        response:document.querySelector('output').textContent.slice(0,160)
      }),trace.length);
      console.error('Synthetic chart tour failed',width,prompt,state);
      throw error;
    }
    assert.match((await page.locator('#trace').textContent()).slice(trace.length),/Çizim grafikte doğrulandı/);
    assert.equal(await page.evaluate(()=>window.getFixtureStudy().running),false,prompt);
    assert(Number(await canvas.getAttribute('data-draws'))>drawn);
    assert.equal(await canvas.getAttribute('data-visible'),priorVisible);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.doesNotMatch(await answer.innerText(),/Giriş koşulu|TP |SL |Okuma kapsamı:/);
  }
  const restoredDraws=await canvas.getAttribute('data-draws');
  const stableTrace=await page.locator('#trace').textContent();
  for(const prompt of ['US100/USD analiz et','CME:NAS100 grafiğini analiz et','Kraken US 100 göster','US100 ve BTC aç']){
    await send(prompt);
    assert.match(await answer.innerText(),/Tek bir piyasa belirt.*Grafiği değiştirmedim/,prompt);
    assert.equal(await page.evaluate(()=>window.getFixtureStudy().running),false,prompt);
    assert.equal(await page.locator('#trace').textContent(),stableTrace,prompt);
    assert.equal(await canvas.getAttribute('data-draws'),restoredDraws,prompt);
  }
  console.log('Four Turkish chart tours and four conflicting index requests verified at',width);
  for(const prompt of ['Grafiğe çizerek analiz etme','Grafiğe çizerek analiz et ve emir aç',
    'Resmi grafiğe çizerek analiz et','Planı grafikte çizerek analiz et',
    'Analiz edip grafikte gösterme',analyzeAndShow+' ve emir aç','Resmi '+analyzeAndShow.toLocaleLowerCase('tr'),
    'Planı '+analyzeAndShow.toLocaleLowerCase('tr'),analyzeAndShow+' ve grafiği değiştir',
    animateAnalysis+'me',animateAnalysis+' ve emir aç','Diğer '+animateAnalysis.toLocaleLowerCase('tr')]){
    await send(prompt);assert.equal(await answer.innerText(),'No match',prompt);
  }
  assert.equal(await canvas.getAttribute('data-draws'),restoredDraws);
  await page.locator('#pan-history').click();
  const analyzeHistoryOffset=await canvas.getAttribute('data-offset');
  const analyzeHistoryDraws=await canvas.getAttribute('data-draws');
  await send(analyzeAndShow);await wait(/Geçmiş grafiği yerinde tuttum/);
  assert.equal(await canvas.getAttribute('data-offset'),analyzeHistoryOffset);
  assert.equal(await canvas.getAttribute('data-draws'),analyzeHistoryDraws);
  await loadedFixture.evaluate(el=>el.dataset.refresh='off');
  await loadedFixture.click();
  for(const prompt of ['Grafiğe çizerek analiz et',analyzeAndShow,animateAnalysis]){
    await send(prompt);await wait(/Canlı grafiği doğrulayamadım; yeni çizim yapmadım/);
    assert.match(await answer.innerText(),/Otomatik yenileme duraklatıldı/);
  }
  await page.reload();
  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    await page.emulateMedia({reducedMotion:'reduce'});
    await loadedFixture.click();
    const ask=language==='tr'?'Analizi neden çizmedin?':'Why didn’t you draw the analysis?';
    const prompt=language==='tr'?'Analiz et':'Analyze';
    const notice=language==='tr'?/animasyonlar kapalı/:/Animations are off/;
    const unknown=language==='tr'?/kayıtlı bir neden yok/:/no recorded reason/;
    await send(ask);await wait(unknown);
    await send(prompt);await wait(notice);
    const trace=await page.locator('#trace').textContent();
    const draws=await canvas.getAttribute('data-draws');
    // The follow-up describes the actual prior run, not the current setting.
    await page.emulateMedia({reducedMotion:'no-preference'});
    await send(ask);await wait(notice);
    const reason=await answer.innerText();
    const equivalent=language==='tr'?'Neden animasyon yapmadın?':"Why didn't you animate?";
    for(const repeat of [ask,equivalent]){
      await send(repeat);await wait(notice);
      assert.equal(await answer.innerText(),reason);
    }
    assert.doesNotMatch(reason,/Kapanmış mumlar|Closed candles|TP |SL /);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await page.locator('#trace').textContent(),trace);
    await page.locator('#next').click();
    await send(ask);
    await wait(language==='tr'?/Mum verisi değişti; önceki çizimin kaydı güncel değil/:/Candle data changed; the previous drawing record is out of date/);
    await page.emulateMedia({reducedMotion:'reduce'});
    await send(prompt);await wait(notice);
    await send(ask);await wait(notice);
    await page.locator('#forget').click();
    await send(ask);await wait(unknown);
    await send(prompt);await wait(notice);
    await send(ask);await wait(notice);
    await page.locator('#other').evaluate(el=>{el.dataset.symbol='XAU/USD';el.dataset.provider='biquote';});
    await page.locator('#other').click();
    await send(ask);await wait(unknown);
    assert.doesNotMatch(await answer.innerText(),notice);
    await send(language==='tr'?'Neden animasyon yapmadın ve emir aç?':'Why did you not animate and place an order?');
    assert.equal(await answer.innerText(),'No match');
    await send(language==='tr'?'Analizi neden çizmedin ve FX çiz?':'Why did you not draw the analysis and draw FX?');
    assert.equal(await answer.innerText(),'No match');
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  // Model visibility changes after the tour has already painted a phase.
  const interruptionNotice=/Sekme arka plana geçtiği için grafik animasyonu yarıda kaldı/;
  for(const resumeImmediately of [false,true]){
    await page.emulateMedia({reducedMotion:'no-preference'});
    await page.locator('#clear-history-pan').click();
    const trace=page.locator('#trace'),before=(await trace.textContent()).length;
    await send('Analiz et, grafiğe animasyonlu çiz');
    await page.locator('canvas[data-phases*="context"][data-visible="true"]').waitFor({timeout:7000});
    await page.evaluate(resume=>{
      Object.defineProperty(document,'hidden',{configurable:true,value:true});
      document.dispatchEvent(new Event('visibilitychange'));
      if(resume){delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));}
    },resumeImmediately);
    await wait(/Kapanmış mumlar/);
    const report=await answer.innerText(),receipt=(await trace.textContent()).slice(before);
    assert.deepEqual({
      explained:interruptionNotice.test(report),
      claimedVerified:receipt.includes('Çizim grafikte doğrulandı'),
      overlay:await canvas.getAttribute('data-visible'),
    },{explained:true,claimedVerified:false,overlay:'false'},'Analysis stays readable, but a partial tour is never certified: '+receipt);
    assert.doesNotMatch(report,/TP |SL |sekme arka plandaydı/i);
    await send('Animasyon tamamlandı mı?');await wait(interruptionNotice);
    assert.doesNotMatch(await answer.innerText(),/Animasyon tamamlandı/);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event('visibilitychange'));});
    await page.reload();
  }
  await page.locator('#clear-history-pan').click();
  const beforeMotionStop=(await page.locator('#trace').textContent()).length;
  await send('Analiz et');
  await page.locator('canvas[data-phases*="context"][data-visible="true"]').waitFor({timeout:7000});
  await page.emulateMedia({reducedMotion:'reduce'});
  await wait(/Kapanmış mumlar/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  assert.doesNotMatch((await page.locator('#trace').textContent()).slice(beforeMotionStop),/Çizim grafikte doğrulandı/);
  await send('Animasyon tamamlandı mı?');await wait(/tamamlanmadan hareket ayarı kapatıldı/);
  await page.reload();
  // Model the visibility lifecycle without relying on headless tab focus.
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.locator('#clear-history-pan').click();
  const hiddenDraws=await canvas.getAttribute('data-draws'),hiddenTrace=(await page.locator('#trace').textContent()).length;
  await page.evaluate(()=>Object.defineProperty(document,'hidden',{configurable:true,value:true}));
  await send('Analiz et, grafiğe animasyonlu çiz');
  await page.evaluate(()=>{delete document.hidden;});
  await wait(/Kapanmış mumlar/);
  const hiddenNotice=/Analiz başladığında sekme arka plandaydı/;
  assert.match(await answer.innerText(),hiddenNotice);
  assert.doesNotMatch(await answer.innerText(),/animasyonlar kapalı|TP |SL /);
  assert.equal(await canvas.getAttribute('data-draws'),hiddenDraws);
  assert.doesNotMatch((await page.locator('#trace').textContent()).slice(hiddenTrace),/çiziliyor|grafikte izleniyor/);
  await page.evaluate(()=>Object.defineProperty(document,'hidden',{configurable:true,value:true}));
  await send('Çizmeden analiz et');await wait(/Kapanmış mumlar/);
  assert.doesNotMatch(await answer.innerText(),hiddenNotice);
  await page.emulateMedia({reducedMotion:'reduce'});
  await send('Analiz et, grafiğe animasyonlu çiz');await wait(/animasyonlar kapalı/);
  assert.doesNotMatch(await answer.innerText(),hiddenNotice);
  assert.equal(await canvas.getAttribute('data-draws'),hiddenDraws);
  await page.evaluate(()=>{delete document.hidden;});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await send('Analiz et, grafiğe animasyonlu çiz');await wait(/Kapanmış mumlar/);
  assert.doesNotMatch(await answer.innerText(),hiddenNotice);
  assert.match((await page.locator('#trace').textContent()).slice(hiddenTrace),/SMA20 ve fiyat yapısı çiziliyor/);
  assert.match((await page.locator('#trace').textContent()).slice(hiddenTrace),/Çizim grafikte doğrulandı/);
  assert.doesNotMatch(await answer.innerText(),interruptionNotice);
  await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'});
  await page.reload();
  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    await loadedFixture.evaluate(el=>el.dataset.load='80');
    await loadedFixture.click();
    await shortFixture.evaluate(el=>el.dataset.variant='invalid');
    await shortFixture.click();
    await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
    const prompt=language==='tr'?'Analiz et':'Analyze';
    const offline=language==='tr'?/İnternet bağlantısı yok/:/No internet connection/;
    const noDrawing=language==='tr'?/Yeni çizim yapmadım/:/I did not add a new drawing/;
    const alternative=language==='tr'?/Ekrandaki mumları oku/:/Read the visible candles/;
    const originalDraws=await canvas.getAttribute('data-draws');
    const trace=await page.locator('#trace').textContent();
    await send(prompt);await wait(offline);
    assert.match(await answer.innerText(),noDrawing);
    assert.doesNotMatch(await answer.innerText(),alternative);
    assert.equal(await canvas.getAttribute('data-draws'),originalDraws);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.equal(await page.locator('#trace').textContent(),trace);
    await shortFixture.click();
    await shortFixture.evaluate(el=>delete el.dataset.variant);
    await shortFixture.click();
    await send(prompt);await wait(offline);
    assert.match(await answer.innerText(),alternative);
    const beforeVisibleRead=await canvas.getAttribute('data-draws');
    await send(language==='tr'?'Ekrandaki mumları oku':'Read the visible candles');
    await wait(language==='tr'?/Zaman boşluğu: 1/:/Time gaps: 1/);
    const cached=language==='tr'?/Yalnız ekrandaki yüklü kapanışları okudum; canlı veriyi doğrulamadım ve yeni çizim yapmadım/i:
      /Only the loaded closed candles on screen were read; I did not verify live data or add a drawing/i;
    assert.match(await answer.innerText(),cached);
    assert.doesNotMatch(await answer.innerText(),/RSI14|TP |SL |Giriş koşulu|Entry test/);
    assert.equal(await canvas.getAttribute('data-draws'),beforeVisibleRead);
    assert.equal(await page.locator('#trace').textContent(),trace);
    await page.evaluate(()=>{delete navigator.onLine;});
    await send(language==='tr'?'Ekrandaki mumları oku':'Read the visible candles');
    await wait(language==='tr'?/Zaman boşluğu: 1/:/Time gaps: 1/);
    assert.doesNotMatch(await answer.innerText(),cached);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  // Disconnect on an already loaded chart; hardware preferences stay untouched.
  await page.locator("#clear-history-pan").click();
  await page.evaluate(()=>Object.defineProperty(navigator,'onLine',{configurable:true,value:false}));
  const offlineDraws=await canvas.getAttribute('data-draws'),offlineTrace=await page.locator('#trace').textContent();
  await send('Analiz et, grafiğe animasyonlu çiz');
  await wait(/İnternet bağlantısı yok/);
  assert.match(await answer.innerText(),/Yeni çizim yapmadım/);
  assert.match(await answer.innerText(),/Ekrandaki mumları oku/);
  await send('Analiz et, sadece yazıyla anlat');
  await wait(/İnternet bağlantısı yok/);
  assert.doesNotMatch(await answer.innerText(),/Yeni çizim yapmadım/);
  // Change the requested window without repainting its frame to invalidate the proof.
  const panFixture=page.locator('#pan-history');
  await panFixture.evaluate(el=>el.dataset.capacity='40');
  await send('Analiz et');await wait(/İnternet bağlantısı yok/);
  assert.doesNotMatch(await answer.innerText(),/Ekrandaki mumları oku/);
  await panFixture.evaluate(el=>delete el.dataset.capacity);
  await page.evaluate(()=>document.querySelector('#pair-compare').setAttribute('open',''));
  await send('Analiz et');await wait(/Tek bir mum grafiği aç/);
  await page.evaluate(()=>document.querySelector('#pair-compare').removeAttribute('open'));
  await send('BTC/USD işlem önerisi ver');await wait(/Plan hesaplamadım/);
  await send('Ekrandaki mumları oku');await wait(/Görünen aralık/);
  assert.equal(await canvas.getAttribute('data-draws'),offlineDraws);
  assert.equal(await page.locator('#trace').textContent(),offlineTrace);
  assert.equal(await canvas.getAttribute('data-offset'),'0');
  await page.evaluate(()=>{delete navigator.onLine;});
  await page.emulateMedia({reducedMotion:'no-preference'});
  await send('Analiz et, grafiğe animasyonlu çiz');await wait(/Kapanmış mumlar/);
  assert.match((await page.locator('#trace').textContent()).slice(offlineTrace.length),/SMA20 ve fiyat yapısı çiziliyor/);
  await page.emulateMedia({reducedMotion:width===390?'reduce':'no-preference'});
  await page.reload();
  assert.deepEqual(errors,[]);
  await send('Tam okuma için kaç mum daha lazım?');assert.equal(await answer.innerText(),'No match');
  const refreshFixture=page.locator('#clear-history-pan');
  await refreshFixture.evaluate(el=>el.dataset.refresh='off');
  await refreshFixture.click();
  const blockedAnalysisVisible=await canvas.getAttribute('data-visible');
  const blockedAnalysisTrace=(await page.locator('#trace').textContent()).length;
  await send('Analiz et, grafiğe animasyonlu çiz');
  await wait(/Canlı grafiği doğrulayamadım; yeni çizim yapmadım/);
  assert.match(await answer.innerText(),/Otomatik yenileme duraklatıldı/);
  assert.match(await answer.innerText(),/Ekrandaki mumları oku/);
  assert.doesNotMatch(await answer.innerText(),/Güncel plan|TP |SL |İncelenen kapanmış mum/);
  assert.equal(await canvas.getAttribute('data-visible'),blockedAnalysisVisible);
  assert.equal(await canvas.getAttribute('data-offset'),'0');
  assert.doesNotMatch((await page.locator('#trace').textContent()).slice(blockedAnalysisTrace),/çiziliyor|pencere ·/);
  await send('Analiz et, sadece yazıyla anlat');
  await wait(/Canlı grafiği analiz için doğrulayamadım/);
  assert.doesNotMatch(await answer.innerText(),/yeni çizim yapmadım|Güncel plan/);
  await send('BTC/USD işlem önerisi ver');
  await wait(/Otomatik yenileme duraklatıldı.*Güncel plan çıkarmadım/);
  assert.doesNotMatch(await answer.innerText(),/Ekrandaki mumları oku/);
  await send('Ekrandaki mumları oku');await wait(/Görünen aralık/);
  await page.reload();
  for(const language of ['tr','en']){
    await page.goto('http://127.0.0.1:'+server.address().port+'/?lang='+language);
    await loadedFixture.evaluate(el=>{el.dataset.refresh='off';el.dataset.load='80';});
    await loadedFixture.click();
    const prompt=language==='tr'?'Analiz et':'Analyze';
    const paused=language==='tr'?/Otomatik yenileme duraklatıldı/:/Automatic refresh is paused/;
    const noDrawing=language==='tr'?/yeni çizim yapmadım/:/did not add a drawing/;
    const alternative=language==='tr'?/Ekrandaki mumları oku/:/Read the visible candles/;
    await shortFixture.evaluate(el=>el.dataset.variant='invalid');
    await shortFixture.click();
    const trace=await page.locator('#trace').textContent();
    const visibility=await canvas.getAttribute('data-visible');
    await send(prompt);await wait(paused);
    assert.match(await answer.innerText(),noDrawing);
    assert.doesNotMatch(await answer.innerText(),alternative);
    assert.equal(await canvas.getAttribute('data-visible'),visibility);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.doesNotMatch((await page.locator('#trace').textContent()).slice(trace.length),/çiziliyor|doğrulandı|rendered|Tracing/);
    await shortFixture.click();
    await shortFixture.evaluate(el=>delete el.dataset.variant);
    await shortFixture.click();
    await send(prompt);await wait(paused);
    assert.match(await answer.innerText(),alternative);
    await send(language==='tr'?'Ekrandaki mumları oku':'Read the visible candles');
    await wait(language==='tr'?/Zaman boşluğu: 1/:/Time gaps: 1/);
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  // This selection is separate from the chart-window and replay tests below.
  await page.locator('#clear-history-pan').evaluate(el=>el.dataset.tiny='yes');
  await page.locator('#clear-history-pan').click();
  await canvas.evaluate(el=>el.dataset.sample='2');
  await send('Seçtiğim aralığı oku');await wait(/Seçili aralık · 2 kapanmış mum/);
  assert.match(await answer.innerText(),/144 → 144,000003 \(\+<%0,001\)/);
  assert.match(await answer.innerText(),/Dip 143,999987 · Tepe 144,000025/);
  await send('Emin misin?');await wait(/Aynı seçimi yeniden kontrol ettim/);
  assert.match(await answer.innerText(),/\+<%0,001/);
  await canvas.evaluate(el=>delete el.dataset.sample);
  await send('Ekrandaki mumları oku');await wait(/İlk ve son kapanış: 144,000002 → 144,000003/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  console.log('Small moves stay distinct in selected and visible closed ranges at '+width);
  await page.goto('http://127.0.0.1:'+server.address().port);
  const visibleBounds='Bu özetteki ilk ve son mum ne zaman kapandı?';
  const visibleGaps='Bu özette veri boşluğu var mı?';
  const gapIntervals='Bu özetteki boşluklar nerede?';
  await send(gapIntervals);await wait(/doğrulanmış bir görünür özet yok/);
  await send(visibleGaps);await wait(/doğrulanmış bir görünür özet yok/);
  await send(visibleBounds);await wait(/doğrulanmış bir görünür özet yok/);
  await page.locator('#clear-history-pan').evaluate(el=>el.dataset.forming='true');
  await page.locator('#clear-history-pan').click();
  const edgeFirst=await canvas.getAttribute('data-first-close'),edgeLast=await canvas.getAttribute('data-last-close');
  const formingClose=await canvas.getAttribute('data-next-close'),edgeDraws=await canvas.getAttribute('data-draws');
  const viewportTrace=await page.locator('#trace').textContent();
  assert.notEqual(edgeLast,formingClose);
  await send('Seçtiğim aralığı oku');await wait(/Önce kapanmış mumları seç/);
  await canvas.evaluate(el=>el.dataset.sample='8');
  await send('Seçtiğim aralığı oku');await wait(/Seçili aralık · 8 kapanmış mum/);
  assert.match(await answer.innerText(),/Açılış → kapanış/);
  assert.match(await answer.innerText(),/24 kesintisiz/);
  await send('Emin misin?');await wait(/Aynı seçimi yeniden kontrol ettim/);
  await canvas.evaluate(el=>el.dataset.sample='25');
  await send('Emin misin?');await wait(/Aynı seçimi doğrulayamadım/);
  await send('Read the selected range');await wait(/Seçili aralık · 25 kapanmış mum/);
  assert.match(await answer.innerText(),/Teknik okuma ayrıntılarda/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  await canvas.evaluate(el=>delete el.dataset.sample);
  await send('Hepsini değil, sadece ekrandaki mumları özetle');
  assert.match(await answer.innerText(),/Görünen aralık.*mum kapanışları/);
  assert.match(await answer.innerText(),new RegExp(edgeFirst+'.*'+edgeLast));
  assert.doesNotMatch(await answer.innerText(),new RegExp(formingClose+'|TP |SL |Giriş koşulu'));
  assert.equal(await canvas.getAttribute('data-draws'),edgeDraws);
  assert.equal(await page.locator('#trace').textContent(),viewportTrace);
  await send('Sadece ekrandaki kapanmış mumları oku');
  await wait(/Görünen aralık.*mum kapanışları/);
  assert.match(await answer.innerText(),new RegExp(edgeFirst+'.*'+edgeLast));
  assert.match(await answer.innerText(),/İncelenen kapanmış mum: 50.*Oluşan mum dahil edilmedi/);
  for(const prompt of [visibleBounds,'When did the first and last candles in this summary close?']){
    await send(prompt);await wait(/İlk mum kapanışı:/);
    assert.equal(await answer.innerText(),`İlk mum kapanışı: ${edgeFirst}\nSon mum kapanışı: ${edgeLast}`);
    assert.doesNotMatch(await answer.innerText(),new RegExp(formingClose));
    assert.equal(await canvas.getAttribute('data-draws'),edgeDraws);
    assert.equal(await page.locator('#trace').textContent(),viewportTrace);
  }
  for(const prompt of [visibleGaps,'Were there any gaps in this summary?',gapIntervals]){
    await send(prompt);await wait(/doğrulanmış kapanmış mumlar arasında zaman boşluğu yok/);
    assert.equal(await canvas.getAttribute('data-draws'),edgeDraws);
    assert.equal(await page.locator('#trace').textContent(),viewportTrace);
  }
  await send('Neden RSI göstermedin?');await wait(/RSI14 değerini okuma metninde gösterdim/);
  assert.match(await answer.innerText(),/grafiğe yeni bir gösterge eklemedim/);
  await send('Neden sadece özetledin?');await wait(/Rapor yalnız 50 doğrulanmış görünür kapanışı kullandı/);
  await send('How many more closed candles do I need for a full technical reading?');await wait(/Başka mum gerekmiyor.*50 kesintisiz/);
  await send('Sadece ekrandaki kapanmış mumları oku');await wait(/Görünen aralık/);
  assert.doesNotMatch(await answer.innerText(),new RegExp(formingClose+'|TP |SL |Giriş koşulu'));
  assert.equal(await canvas.getAttribute('data-draws'),edgeDraws);
  await send('Read the visible candles');await wait(/Görünen aralık.*mum kapanışları/);
  await send('Emin misin?');await wait(/Aynı görünür pencereyi yeniden kontrol ettim/);
  assert.equal(await canvas.getAttribute('data-draws'),edgeDraws);
  assert.equal(await page.locator('#trace').textContent(),viewportTrace);
  await page.locator('#next').click();
  await send(visibleBounds);await wait(/görünen mumlar değişti/);
  assert.doesNotMatch(await answer.innerText(),/İlk mum kapanışı:|Son mum kapanışı:/);
  const refreshedDraws=await canvas.getAttribute('data-draws');
  await send('Emin misin?');await wait(/Aynı görünür pencereyi doğrulayamadım.*Ekrandaki mumları oku/);
  assert.equal(await canvas.getAttribute('data-draws'),refreshedDraws);
  await send('Ekrandaki mumları okuma');assert.equal(await answer.innerText(),'No match');
  await send('Ekrandaki mumları oku ve emir aç');assert.equal(await answer.innerText(),'No match');
  assert.equal(await canvas.getAttribute('data-draws'),refreshedDraws);
  assert.equal(await page.locator('#trace').textContent(),viewportTrace);
  await page.locator('#pan-history').evaluate(el=>el.dataset.capacity='1');
  await page.locator('#clear-history-pan').click();
  const oneAt=await canvas.getAttribute('data-last-close'),shortDraws=await canvas.getAttribute('data-draws');
  await send('Ekrandaki mumları oku');
  await wait(/İncelenen kapanmış mum: 1 · Oluşan mum dahil edilmedi/);
  assert.match(await answer.innerText(),new RegExp(oneAt+'.*'+oneAt));
  assert.match(await answer.innerText(),/\nKapanış:/);
  assert.doesNotMatch(await answer.innerText(),/RSI14|TP |SL |Giriş koşulu|İlk ve son kapanış/);
  assert.equal(await canvas.getAttribute('data-draws'),shortDraws);
  await page.reload(); // Restore the pinned clock for the legacy plan tests.
  await send('Grafiği oku');await wait(/Kapanmış mumlar/);
  assert.match(await answer.innerText(),/RSI14/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  await send('Emin misin?');await wait(/Yeniden kontrol ettim.*Aynı kapanış/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  await page.locator('#pan-history').click();
  const firstHistoricalClose=await canvas.getAttribute('data-first-close'),lastHistoricalClose=await canvas.getAttribute('data-last-close');
  const latestClose=await canvas.getAttribute('data-latest-close');
  const pastDraws=await canvas.getAttribute('data-draws');
  assert.notEqual(lastHistoricalClose,latestClose);
  await send('Ekrandaki mumları oku');
  await wait(/Görünen aralık/);
  assert.match(await answer.innerText(),new RegExp(firstHistoricalClose+'.*'+lastHistoricalClose));
  assert.match(await answer.innerText(),/İncelenen kapanmış mum: 50/);
  assert.doesNotMatch(await answer.innerText(),new RegExp(latestClose+'|Oluşan mum dahil edilmedi'));
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  assert.equal(await canvas.getAttribute('data-draws'),pastDraws);
  await send('Ekrandaki grafiği oku');await wait(/50 kapanmış mum/);
  assert.doesNotMatch(await answer.innerText(),new RegExp(latestClose+'|TP |SL '));
  await send('Grafiği baştan sona oku');await wait(/247 kapanmış mum/);
  assert.match(await answer.innerText(),/Yüklü geçmiş/);
  assert.doesNotMatch(await answer.innerText(),new RegExp(latestClose+'|TP |SL '));
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  await send('Not all the loaded candles, summarize only the visible candles');
  assert.match(await answer.innerText(),/Görünen aralık/);
  assert.match(await answer.innerText(),new RegExp(firstHistoricalClose+'.*'+lastHistoricalClose));
  assert.match(await answer.innerText(),/İncelenen kapanmış mum: 50/);
  assert.doesNotMatch(await answer.innerText(),new RegExp(latestClose+'|Yüklü geçmiş|TP |SL '));
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  assert.equal(await canvas.getAttribute('data-draws'),pastDraws);
  for(const negative of ['Hepsini değil, sadece ekrandaki mumları özetleme',
       'Hepsini değil, sadece ekrandaki mumları özetle ve emir aç',
       'Not all the loaded candles, summarize only the visible candles and open an order']){
    await send(negative);assert.equal(await answer.innerText(),'No match',negative);
    assert.equal(await canvas.getAttribute('data-offset'),'33');
  }

  await send('Grafiği oku');
  await wait(/Kapanmış mumlar|Geçmiş pencere/);
  assert.equal(await canvas.getAttribute('data-offset'),'33','A chart read must not jump to the latest candle');
  assert.match(await answer.innerText(),new RegExp(firstHistoricalClose+'.*'+lastHistoricalClose));
  assert.doesNotMatch(await answer.innerText(),new RegExp(latestClose+'|TP |SL |Giriş koşulu'));
  assert.equal(await canvas.getAttribute('data-draws'),pastDraws);
  assert.equal(await canvas.getAttribute('data-hovered'),'18');
  assert.equal(await canvas.getAttribute('data-keyboard'),'22');
  await send('Emin misin?');await wait(/Aynı geçmiş pencereyi yeniden kontrol ettim/);
  await send('Grafiği animasyonlu oku');await wait(/animasyon yerine metinle anlattım/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  assert.equal(await canvas.getAttribute('data-draws'),pastDraws);
  await page.locator('#pan-history').evaluate(el=>el.dataset.capacity='20');
  await page.locator('#pan-history').click();
  const shortFirst=await canvas.getAttribute('data-first-close'),shortLast=await canvas.getAttribute('data-last-close');
  const narrowDraws=await canvas.getAttribute('data-draws'),narrowTrace=await page.locator('#trace').textContent();
  await send('Yalnızca görünen kapanmış mumları inceler misin?');await wait(/İncelenen kapanmış mum: 20/);
  assert.match(await answer.innerText(),new RegExp(shortFirst+'.*'+shortLast));
  assert.match(await answer.innerText(),/Kısa pencere.*[\s\S]*Yükselen \d+ · Düşen \d+ · Yatay \d+[\s\S]*İlk ve son kapanış/);
  assert.doesNotMatch(await answer.innerText(),new RegExp(latestClose+'|RSI14|TP |SL |Giriş koşulu'));
  await send('Neden sadece özetledin?');await wait(/20 doğrulanmış kapanmış mum vardı/);
  assert.match(await answer.innerText(),/en az 24 kesintisiz kapanmış mum gerekiyor/);
  await send("Why didn't you show RSI?");await wait(/bu modda RSI hesaplamadım/);
  await send('Tam okuma için kaç mum daha lazım?');await wait(/Kesintisiz kapanmış mum: 20.*4 kesintisiz kapanmış mum daha gerekiyor/);
  assert.equal(await canvas.getAttribute('data-draws'),narrowDraws);
  await send('Emin misin?');await wait(/Aynı görünür pencereyi yeniden kontrol ettim/);
  assert.equal(await canvas.getAttribute('data-draws'),narrowDraws);
  assert.equal(await page.locator('#trace').textContent(),narrowTrace);
  await page.locator('#revise-history').click();
  await send('Emin misin?');await wait(/Aynı görünür pencereyi doğrulayamadım/);
  await page.locator('#short-fixture').click(); // Gap with otherwise valid visible closes.
  const gapFrom=await canvas.getAttribute('data-gap-from'),gapTo=await canvas.getAttribute('data-gap-to');
  const gapDraws=await canvas.getAttribute('data-draws');
  await send('Ekrandaki mumları oku');await wait(/Zaman boşluğu: 1/);
  assert.match(await answer.innerText(),new RegExp('Boşluk aralıkları: '+gapFrom+' → '+gapTo));
  assert.match(await answer.innerText(),/İncelenen kapanmış mum: 20[\s\S]*Nedeni doğrulanmadı/);
  assert.doesNotMatch(await answer.innerText(),/RSI14|TP |SL |Giriş koşulu|Piyasa kapalı/);
  await send(visibleGaps);await wait(/zaman boşluğu sayısı: 1\. Nedenini doğrulamadım/);
  for(const prompt of [gapIntervals,'Where were the gaps in this summary?']){
    await send(prompt);await wait(/O özetteki boşluk aralıkları:/);
    assert.equal((await answer.innerText()).split('\n')[0],'O özetteki boşluk aralıkları: '+gapFrom+' → '+gapTo);
    assert.match(await answer.innerText(),/önceki mumun kapanışını ve sonraki mumun açılışını.*Nedenini doğrulamadım/);
    assert.doesNotMatch(await answer.innerText(),/eksik mum|Piyasa kapalı/);
  }
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  assert.equal(await canvas.getAttribute('data-draws'),gapDraws);
  assert.equal(await page.locator('#trace').textContent(),narrowTrace);
  await send('Neden RSI göstermedin?');await wait(/Zaman boşluğu: 1\. Nedenini doğrulamadım/);
  assert.match(await answer.innerText(),/yalnız görünen mumları özetledim/);
  await send('Kaç bar daha lazım?');await wait(/En uzun kesintisiz bölüm: 16 kapanmış mum.*8 kapanış daha gerekiyor/);
  assert.match(await answer.innerText(),new RegExp(await canvas.getAttribute('data-first-close')+' – '+gapFrom));
  assert.doesNotMatch(await answer.innerText(),/RSI14|TP |SL |Giriş koşulu|Piyasa kapalı/);
  await send('Emin misin?');await wait(/Aynı görünür pencereyi yeniden kontrol ettim/);
  assert.match(await answer.innerText(),/Zaman boşluğu: 1/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  assert.equal(await canvas.getAttribute('data-draws'),gapDraws);
  assert.equal(await page.locator('#trace').textContent(),narrowTrace);
  await page.locator('#short-fixture').click(); // Restore the missing candle.
  await send(visibleGaps);await wait(/Grafik ya da görünen mumlar değişti/);
  await send(gapIntervals);await wait(/Grafik ya da görünen mumlar değişti/);
  assert.doesNotMatch(await answer.innerText(),/O özetteki boşluk aralıkları:/);
  assert.doesNotMatch(await answer.innerText(),/zaman boşluğu sayısı:/);
  await send('Tam okuma için kaç mum daha lazım?');await wait(/Grafik ya da görünen mumlar değişti/);
  await send('Neden sadece özetledin?');await wait(/Grafik ya da görünen mumlar değişti/);
  assert.match(await answer.innerText(),/yeni analiz çalıştırmadım/);
  assert.doesNotMatch(await answer.innerText(),/Zaman boşluğu: 1/);
  await send('Emin misin?');await wait(/Aynı görünür pencereyi doğrulayamadım/);
  await page.locator('#short-fixture').evaluate(el=>el.dataset.remove='18,14,10,6');
  await page.locator('#short-fixture').click();
  await send('Ekrandaki mumları oku');await wait(/Zaman boşluğu: 4/);
  const savedRecent=(await answer.innerText()).match(/En son boşluklar: (.*)/)[1];
  assert.equal(savedRecent.split(' → ').length,4);
  const manyGapDraws=await canvas.getAttribute('data-draws');
  await send(gapIntervals);await wait(/Toplam 4 boşluktan son 3’ü:/);
  assert.equal((await answer.innerText()).split('\n')[0],'Toplam 4 boşluktan son 3’ü: '+savedRecent);
  assert.equal(await canvas.getAttribute('data-draws'),manyGapDraws);
  assert.equal(await page.locator('#trace').textContent(),narrowTrace);
  await page.locator('#short-fixture').click();
  await page.locator('#short-fixture').evaluate(el=>delete el.dataset.remove);
  await page.locator('#short-fixture').evaluate(el=>el.dataset.variant='invalid');
  await page.locator('#short-fixture').click();
  await send('Ekrandaki mumları oku');await wait(/Görünen kapanmış mumları doğrulayamadım/);
  assert.doesNotMatch(await answer.innerText(),/Zaman boşluğu:|İncelenen kapanmış mum:|İlk ve son kapanış/);
  await send('Neden sadece özetledin?');await wait(/doğrulanmış bir görünür okuma yok/);
  await send('Tam okuma için kaç mum daha lazım?');await wait(/doğrulanmış bir görünür okuma yok/);
  await page.locator('#short-fixture').click();
  await send('Grafiği oku');await wait(/24 kesintisiz kapanmış mum gerekiyor/);
  await page.locator('#pan-history').evaluate(el=>el.dataset.capacity='24');
  await page.locator('#pan-history').click();
  await send('Ekrandaki mumları oku');await wait(/İncelenen kapanmış mum: 24/);
  assert.match(await answer.innerText(),/RSI14/);
  assert.doesNotMatch(await answer.innerText(),/Kısa pencere/);
  await page.locator('#short-fixture').evaluate(el=>el.dataset.variant='gap');
  await page.locator('#short-fixture').click();
  await send('Grafiği oku');await wait(/24 kesintisiz kapanmış mum gerekiyor/);
  await send('Read the visible candles');await wait(/Zaman boşluğu: 1/);
  assert.match(await answer.innerText(),/İncelenen kapanmış mum: 24/);
  assert.doesNotMatch(await answer.innerText(),/Kısa pencere|RSI14|TP |SL |Giriş koşulu/);
  await page.locator('#short-fixture').click();
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  await page.locator('#pan-history').evaluate(el=>delete el.dataset.capacity);
  await page.locator('#clear-history-pan').click();
  const heikinBasis=/Heikin Ashi görünümü; hesap kaynak OHLC mumlarından/;
  const [rawClose,displayedClose]=await page.evaluate(()=>window.setTestPresentation('heikin'));
  assert.notEqual(rawClose,displayedClose);
  await send('Çizmeden analiz et');await wait(heikinBasis);
  const closeUsed=await canvas.getAttribute('data-last-close');
  assert.ok((await answer.innerText()).includes('Son esas alınan kapanış: '+closeUsed+' · '+rawClose));
  assert.match(await answer.innerText(),/Analiz verisi: 280 kapanmış mum · Kraken/);
  assert.match(await answer.innerText(),/RSI14/);
  await page.evaluate(()=>window.setTestPresentation('candles'));
  await send('Çizmeden analiz et');await wait(/RSI14/);
  assert.doesNotMatch(await answer.innerText(),heikinBasis);
  if(width===1440){
    await send('Analiz et');await page.locator('canvas[data-visible="true"]').waitFor({timeout:4000});
    await page.locator('#stop').click();assert.equal(await canvas.getAttribute('data-visible'),'false');
  }
  await send('xausd işlem öbnerisi ver');await wait(/XAU\/USD.*5 dk/);
  assert.match(await answer.innerText(),/Koşullu[\s\S]*SL’ye temas[\s\S]*Kural geçmişi/);
  assert.equal(await canvas.getAttribute('data-visible'),'true');
  assert.match(await answer.innerText(),/2056 kontrol/);
  const phases=await canvas.getAttribute('data-phases');
  if(width===390)assert.equal(phases,'done');else for(const s of ['candles','context','range','rule','levels','done'])assert(phases.includes(s));
  await page.locator('#pan-history').click();
  const historicalClose=await canvas.getAttribute('data-last-close');
  const historyTrace=await page.locator('#trace').textContent();
  await send('Neden sadece özetledin?');assert.equal(await answer.innerText(),'No match');
  await page.locator('#short-fixture').click();
  const existingPlanDraws=await canvas.getAttribute('data-draws');
  await send('Ekrandaki mumları oku');await wait(/Zaman boşluğu: 1/);
  await send('Neden sadece özetledin?');await wait(/Zaman boşluğu: 1\. Nedenini doğrulamadım/);
  await send('Tam teknik okuma için kaç mum gerekiyor?');await wait(/En uzun kesintisiz bölüm: 46 kapanmış mum.*görünümün tamamında boşluk var/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  assert.equal(await canvas.getAttribute('data-draws'),existingPlanDraws);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  assert.equal(await page.locator('#trace').textContent(),historyTrace);
  await page.locator('#short-fixture').click();
  const restoredHistoryDraws=await canvas.getAttribute('data-draws');
  await send('Grafiği oku');await wait(/Geçmiş pencere/);
  await send('Emin misin?');
  assert.equal(await canvas.getAttribute('data-offset'),'33','A historical recheck must not jump to the live chart');
  await wait(/Aynı geçmiş pencereyi yeniden kontrol ettim/);
  assert.match(await answer.innerText(),new RegExp(historicalClose));
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  assert.equal(await canvas.getAttribute('data-draws'),restoredHistoryDraws);
  assert.equal(await page.locator('#trace').textContent(),historyTrace);
  await send('Bu plan hangi kapanışa dayanıyor?');
  await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.doesNotMatch(await answer.innerText(),/Aynı geçmiş pencereyi yeniden kontrol ettim/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  await send('Grafiği oku');await wait(/Geçmiş pencere/);
  await page.locator('#pan-history').click(); // harmless redraw
  await send('Bir daha baştan bakar mısın?');await wait(/Aynı geçmiş pencereyi yeniden kontrol ettim/);
  await page.locator('#revise-history').click();
  await send('Emin misin?');await wait(/Aynı geçmiş pencereyi doğrulayamadım/);
  assert.match(await answer.innerText(),/Grafiği oku/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  await send('Grafiği oku');await wait(/Geçmiş pencere/);
  await page.locator('#pan-history').evaluate(el=>el.dataset.capacity='40');
  await page.locator('#pan-history').click();
  await send('Emin misin?');await wait(/Aynı geçmiş pencereyi doğrulayamadım/);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  await page.locator('#pan-history').evaluate(el=>delete el.dataset.capacity);
  await page.locator('#clear-history-pan').click();
  await send('Emin misin?');await wait(/Aynı geçmiş pencereyi doğrulayamadım/);
  assert.equal(await page.locator('#trace').textContent(),historyTrace);
  const motionNotice=/Bu görünümde animasyonlar kapalı olduğu için analizi yazıyla verdim/;
  const shortAnalysisVisible=await canvas.getAttribute('data-visible');
  const shortAnalysisDraws=Number(await canvas.getAttribute('data-draws'));
  const shortAnalysisTrace=(await page.locator('#trace').textContent()).length;
  await send('Analiz et');
  assert.notEqual(await answer.innerText(),'No match','“Analiz et” must use the active chart.');
  await wait(/Kapanmış mumlar/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  assert.equal(await canvas.getAttribute('data-visible'),shortAnalysisVisible);
  const afterShortAnalysis=Number(await canvas.getAttribute('data-draws'));
  const shortAnalysisReport=(await page.locator('#trace').textContent()).slice(shortAnalysisTrace);
  if(width===1440){assert(afterShortAnalysis>shortAnalysisDraws);assert.match(shortAnalysisReport,/SMA20 ve fiyat yapısı çiziliyor/);}
  else assert.equal(afterShortAnalysis,shortAnalysisDraws);
  assert.equal(motionNotice.test(await answer.innerText()),width===390);
  await send('Çizmeden analiz et');await wait(/Kapanmış mumlar/);
  assert.doesNotMatch(await answer.innerText(),motionNotice);
  assert.equal(Number(await canvas.getAttribute('data-draws')),afterShortAnalysis);
  const textAnalysisTrace=(await page.locator('#trace').textContent()).length;
  const textAnalysisPrefs=await page.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage))));
  for(const prompt of ['Analiz et ama animasyon istemiyorum','Analiz et, sadece yazıyla anlat',
    'Bi analiz etsene ama çizme','Grafiği analiz et ama çizme','Analyze and show only text','Analyze it but don’t animate',
    'Analiz et sadece yaz','İşlem önerme, sadece analiz et','Analiz et, işlem önerme','Sadece analiz et, sakın çizme','Don’t suggest a trade, just analyze']){
    await send(prompt);await wait(/Kapanmış mumlar/);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
    assert.equal(Number(await canvas.getAttribute('data-draws')),afterShortAnalysis,prompt);
    assert.equal(await canvas.getAttribute('data-visible'),shortAnalysisVisible);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.doesNotMatch((await page.locator('#trace').textContent()).slice(textAnalysisTrace),/çiziliyor|Grafiğe işleniyor/);
    assert.equal(await page.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage)))),textAnalysisPrefs);
  }
  const directDrawRequests=['Bi analiz etsene','Grafiği analiz et','Teknik analiz yap','Analiz et ve animasyonlu çiz','Analiz et, grafiğe animasyonlu çiz','Analyze and draw on the chart',animateAnalysis];
  for(const prompt of directDrawRequests){
    const draws=Number(await canvas.getAttribute('data-draws'));
    const traceLength=(await page.locator('#trace').textContent()).length;
    await send(prompt);await wait(/Kapanmış mumlar/);
    assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
    assert.equal(await canvas.getAttribute('data-visible'),shortAnalysisVisible);
    assert.equal(await canvas.getAttribute('data-offset'),'0');
    assert.equal(motionNotice.test(await answer.innerText()),width===390,prompt);
    const nextDraws=Number(await canvas.getAttribute('data-draws'));
    if(width===1440){
      assert(nextDraws>draws,prompt);
      assert.match((await page.locator('#trace').textContent()).slice(traceLength),/SMA20 ve fiyat yapısı çiziliyor/);
    }else assert.equal(nextDraws,draws,prompt);
  }
  const afterDirectDrawRequests=await canvas.getAttribute('data-draws');
  for(const unsafe of ["'Analiz et'","Adam, 'Analiz et'",'’İşlem sun’',"BTC/USD 5 dk 'Grafiği oku'",
    'Analiz etme','Analiz et ve emir aç','Grafiği analiz et ve emir aç','Analyze and place an order',
    'Analiz et ve animasyonlu çizme','Analiz et, grafiğe animasyonlu çiz ve emir aç','Analyze and draw on the chart and place an order',
    'Analiz etme ama sadece yazıyla anlat','Analiz et ama animasyon istemiyorum ve emir aç','Analyze and show only text and place an order']){
    await send(unsafe);assert.equal(await answer.innerText(),'No match',unsafe);
  }
  assert.equal(await canvas.getAttribute('data-draws'),afterDirectDrawRequests);
  await page.locator('#pan-history').click();
  const pannedShortAnalysisDraws=await canvas.getAttribute('data-draws');
  await send('Analiz et');await wait(/Geçmiş pencere.*mum kapanışları/);
  await send('Grafiğe bi bakıp analiz et');await wait(/Geçmiş pencere.*mum kapanışları/);
  assert.match(await answer.innerText(),/Geçmiş grafiği yerinde tuttum/);
  await send('Analiz et, grafiğe dokunma');await wait(/Görünen aralık.*mum kapanışları/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  assert.doesNotMatch(await answer.innerText(),motionNotice);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  assert.equal(await canvas.getAttribute('data-draws'),pannedShortAnalysisDraws);
  await page.locator('#clear-history-pan').click();
  const visibleBefore=await canvas.getAttribute('data-visible');
  const beforeTour=await canvas.getAttribute('data-draws');
  await send('Tüm grafiği adım adım oku');await wait(/280 kapanmış mum/);
  if(width===1440)assert((await canvas.getAttribute('data-phases')).includes('depth'));
  await send('Grafiği adım adım oku');await wait(/Kapanmış mumlar/);
  assert.equal(await canvas.getAttribute('data-visible'),visibleBefore);
  if(width===390)assert.equal(await canvas.getAttribute('data-draws'),beforeTour);
  else assert(Number(await canvas.getAttribute('data-draws'))>Number(beforeTour));
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  await send('Kırılım mı fitil mi?');await wait(/Önceki 20 mum ·/);
  await send('Son mumu yorumla');await wait(/gövde/);
  await send('Zaman dilimleri uyuşuyor mu?');await wait(/Net hareket/);
  assert.equal(await canvas.getAttribute('data-visible'),visibleBefore);
  await page.emulateMedia({reducedMotion:'reduce'});
  await send('Son kontrolde ne değişti?');await wait(/tamamlanmış bir kontrol kaydı yok/);
  await send('Bir daha baştan bakar mısın?');await wait(/Yeniden kontrol ettim.*Aynı kapanış/);
  assert.match(await answer.innerText(),/yeni mum kapanmadı/);
  assert.match(await answer.innerText(),/2056 kontrol/);
  const priorDrawing=await canvas.getAttribute('data-visible');
  const priorTrace=await page.locator('#trace').textContent();
  const receiptDrawCount=await canvas.getAttribute('data-draws');
  await send('Öncekiyle şimdiki plan arasında ne değişti?');
  await wait(/kayıtlı sonuç; yeniden çalıştırmadım[\s\S]*Aynı kapanış/);
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote/);
  assert.match(await answer.innerText(),/yeni mum kapanmadı/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),receiptDrawCount);
  await send('Stopa değdi mi?');
  await wait(/sonucu izlenebilecek koşullu taslak yok|sonraki kapanmış mum henüz yok|Önceki taslak/);
  assert.doesNotMatch(await answer.innerText(),/2056 kontrol|Giriş koşulu/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-visible'),priorDrawing);
  await send('Karar verirken kaç mum inceledin?');
  await wait(/280 kapanmış mum.*257 adet 24 mumluk pencere.*2056 kural kontrolü/);
  assert.match(await answer.innerText(),/2026-12-21 16:00 UTC/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-visible'),priorDrawing);
  const lastDrawCount=await canvas.getAttribute('data-draws');
  await send('Bu plan neden güncel değil?');await wait(/Geçmiş referans olarak etiketlemeyi gerektiren fark bulamadım/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);

  await send('Bu plandan sonra kaç mum kapandı?');
  await wait(/Plandan sonraki yüklü doğrulanmış mum kapanışı: 0[\s\S]*Oluşan mum hariç/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);

  await send('Bu planın kaynak grafiği ne?');
  await wait(/Planın kaynağı: XAU\/USD · 5 dk · biquote[\s\S]*2026-12-21 16:00 UTC[\s\S]*Görüntülenen zaman dilimi: 5 dk[\s\S]*Yeni analiz yapmadım/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);

  await send('Bu planın risk ödül oranı ne?');
  await wait(/Brüt ödül\/risk:|doğrulanmış giriş, stop ve hedef mesafeleri yok/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Tetiğe kaç kaldı?');
  await wait(/Tetiğe kalan fiyat mesafesi:|Kapanış tam tetik eşiğinde|Kapanış tetik eşiğini şu fiyat mesafesiyle aşmış|bekleyen koşullu tetik yok/);
  assert.doesNotMatch(await answer.innerText(),/doğrulayamadım/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Tetik payı kaç?');await wait(/Fitil tek başına teyit sayılmaz|bekleyen koşullu tetik yok/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  for(const q of ['Bu planda iğne yeterli mi?','İğne yetiyor mu?','Does a wick count for this draft?']){
   await send(q);await wait(/Fitil tek başına teyit sayılmaz|bekleyen koşullu tetik yok/);
   assert.equal(await page.locator('#trace').textContent(),priorTrace);
   assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  }
  await send('Stopu neye göre koydun?');await wait(/Stop gerekçesi:|doğrulanmış plan seviyesi yok/);
  assert.doesNotMatch(await answer.innerText(),/Hedef gerekçesi:/);
  await send('Hedefi neye göre belirledin?');await wait(/Hedef gerekçesi:|doğrulanmış plan seviyesi yok/);
  assert.doesNotMatch(await answer.innerText(),/Stop gerekçesi:/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Bu plan hangi koşulda bozulur?');
  await wait(/Teyitten önce fiyat stop seviyesine ulaşırsa|gösterilecek geçersizlik seviyesi yok/);
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Elediğin seçenekler hangileri?');
  await wait(/Son karşılaştırmada filtreden elenenler: [1-8]/);
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Seçilmemiş ama filtreden geçen senaryolar hangileri?');
  await wait(/puan alıp seçilmeyenler|tarama birinci seçmedi|başka puanlı senaryo yok/);
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await send('Bu plan grafiğe çizildi mi?');await wait(/Çizim bu grafikte görünüyor/);
  assert.equal(await canvas.getAttribute('data-draws'),lastDrawCount);
  await page.locator('#clip').click();
  await send('Bu plan niye çizilmedi?');await wait(/görünür bir çizimi doğrulayamadım/);
  await page.locator('#clip').click();
  await send('Giriş için ne eksik?');
  await wait(/Son incelediğim kapanıştaki karar/);
  assert.doesNotMatch(await answer.innerText(),/2056 kontrol|TP |SL |Giriş koşulu/);
  assert.equal(await page.locator('#trace').textContent(),priorTrace);
  assert.equal(await canvas.getAttribute('data-visible'),priorDrawing);
  await send('Neden bu yön?');await wait(/Ters yönde|Ters senaryo/);
  await send('Bu plan FX’e uyuyor mu?');await wait(/FX · Ana/);
  await send('Sadece XAUUSD grafiğini oku, işlem önerme.');await wait(/Kapanmış mumlar/);
  assert.doesNotMatch(await answer.innerText(),/TP |SL |Giriş koşulu/);
  await send('Emin misin?');await wait(/Yeniden kontrol ettim/);
  await canvas.click();
  assert.equal(await canvas.getAttribute('data-reference'),'true');
  assert.equal(await canvas.getAttribute('data-hour'),'true');
  assert.match(await answer.innerText(),/XAU\/USD · 5 dk · biquote[\s\S]*Önceki plan/);
  const sourceTrace=await page.locator('#trace').textContent(),sourceDraws=await canvas.getAttribute('data-draws');
  await send('Bu plan hangi zaman diliminde hazırlanmıştı?');
  await wait(/Planın kaynağı: XAU\/USD · 5 dk · biquote[\s\S]*Görüntülenen zaman dilimi: 60 dk[\s\S]*geçmiş referanstır, yeni sinyal değildir[\s\S]*Yeni analiz yapmadım/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu plan kaç mum önce hazırlanmıştı?');await wait(/kaynak zaman dilimine dön: 5 dk/);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu plan neden geçmiş referans oldu?');
  await wait(/Görüntülenen zaman dilimi farklı: 5 dk → 60 dk[\s\S]*Grafik kapsamı kayıtlı plandan farklı[\s\S]*giriş teyidi veya yeni analiz değildir/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu planda stop mesafesi kaç?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu planın stop ve hedef seviyelerini neden seçtin?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu planın tetiğine kaç ATR kaldı?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Tetik için mum gövdesi ne kadar olmalı?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  assert.equal(await page.locator('#trace').textContent(),sourceTrace);
  assert.equal(await canvas.getAttribute('data-draws'),sourceDraws);
  await send('Bu plan eski çizim mi?');await wait(/geçmiş referans olarak görünüyor/);
  await send('Son kontrolün sonucunu söyle');await wait(/önceki grafik veya veri durumuna ait/);
  await send('Bu plan hangi koşulda bozulur?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('Son planda hangi alternatifleri eledin?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('Hangi seçenekler elenmedi ama seçilmedi?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('Neden bekle dedin?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('Bu plan hangi kapanışa dayanıyor?');await wait(/Önceki karar bu grafikte artık güncel değil/);
  await send('pozisyonu baştan sona kontrol et');await wait(/Yeniden kontrol ettim.*Aynı kapanış/);
  await send('grafikte göster');await wait(/2056 kontrol/);
  await page.locator('#next').click();await wait(/2216 kontrol/);
  await page.locator('#other').click();assert.equal(await canvas.getAttribute('data-visible'),'false');
  await send('grafiğe yansıt');await wait(/Grafik veya veri değişti/);
  await send('Son kontrolde ne değişti?');await wait(/tamamlanmış bir kontrol kaydı yok/);
  await send('Bu planda iğne yeterli mi?');await wait(/Bu grafikte kontrol edilecek bir plan yok/);
  assert.doesNotMatch(await answer.textContent(),/XAU|biquote|Asgari mum/);
  await send('Bu karar hangi grafiğe ait?');await wait(/Bu grafikte kontrol edilecek bir plan yok/);
  await send('Son planı kısaca özetle');await wait(/Bu grafikte özetlenecek tamamlanmış bir plan yok/);
  await send('BTC işlem önerisi ver çizme');await wait(/BTC\/USD.*5 dk/);
  await send('Bu taslak ekranda mı?');await wait(/yalnız metin olarak verildi/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#forget').click();
  await send('Emin misin?');await wait(/Yeniden kontrol ettim.*Aynı kapanış/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await canvas.click();assert.equal(await canvas.getAttribute('data-hour'),'false');
  await page.locator('#outcome').click();
  await send('Son planı kısaca özetle');
  await wait(/Kayıtlı plan özeti: BTC\/USD · 5 dk · Kraken[\s\S]*Koşullu taslak[\s\S]*Giriş: 100\.000 · Stop: 95\.000 · Hedef: 110\.000/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await send('Bu plandan sonra kaç mum kapandı?');await wait(/Plandan sonraki yüklü doğrulanmış mum kapanışı: 2[\s\S]*Oluşan mum hariç/);
  await send('Stopa değdi mi?');await wait(/tetikten sonra SL görüldü/);
  const askCancellation='Teyitten önce stopa hangi mumda değdi?';
  const pastBefore=await canvas.getAttribute('data-visible'),cancelDraws=await canvas.getAttribute('data-draws');
  const cancelTrace=await page.locator('#trace').textContent();
  await send('Teyit gelmeden stop oldu mu?');await wait(/teyitten önce stop teması göstermiyor[\s\S]*tetikten sonra SL görüldü/);
  assert.doesNotMatch(await answer.innerText(),/İptal mumunun kapanış saati|Planlanan stop/);
  await page.locator('#outcome').evaluate(el=>el.dataset.preStop='true');
  await page.locator('#outcome').click();
  await send(askCancellation);
  await wait(/taslak iptal oldu, bu bir çıkış sayılmadı[\s\S]*İptal mumunun kapanış saati: \d+[\s\S]*Mumun en düşüğü: 94\.000 · Planlanan stop: 95\.000/);
  assert.match(await answer.innerText(),/tam temas anını veya gerçekleşen bir emri göstermez/);
  await send('Which candle touched the stop before confirmation?');
  await wait(/İptal mumunun kapanış saati:/);
  await send('Teyit gelmeden stop oldu mu?');await wait(/taslak iptal oldu, bu bir çıkış sayılmadı/);
  await send('Did the stop get touched before confirmation?');await wait(/İptal mumunun kapanış saati:/);
  assert.equal(await canvas.getAttribute('data-visible'),pastBefore);
  assert.equal(await canvas.getAttribute('data-draws'),cancelDraws);
  assert.equal(await page.locator('#trace').textContent(),cancelTrace);
  await page.locator('#outcome').evaluate(el=>delete el.dataset.preStop);
  await page.locator('#outcome').click();
  await send('Bu planın geri testi hangi mumda oldu?');await wait(/ayrı bir geri test koşulu kayıtlı değil/);
  await send('Stopa hangi mumda değdi?');await wait(/Teyitten sonra stop teması · mum kapanış saati: \d+[\s\S]*Mumun en düşüğü: 94\.000 · Planlanan stop: 95\.000/);
  await send('Hedefe ne zaman temas etti?');await wait(/Taslak hedef değil, stop teması kaydetti/);
  assert.doesNotMatch(await answer.innerText(),/Planlanan hedef/);
  const triggerQuestion='Teyit geldi mi, yoksa hâlâ bekliyor mu?';
  const triggerTrace=await page.locator('#trace').textContent();
  const triggerDraws=await canvas.getAttribute('data-draws');
  await send(triggerQuestion);await wait(/Gözlenen tetik kapanışı: 101\.000[\s\S]*gerçekleşen emir veya işlem fiyatı değil/);
  await page.locator('#observation').click();
  await send(triggerQuestion);await wait(/henüz tetiklenmedi/);
  assert.doesNotMatch(await answer.innerText(),/Tetik mumunun kapanış saati/);
  await send('Is the trigger confirmed or still pending?');await wait(/henüz tetiklenmedi/);
  const whyPending='Kapanış geldi ama neden teyit olmadı?';
  await send(whyPending);await wait(/Son incelenen kapanış: 98\.000[\s\S]*Kapanış giriş eşiğini aşmadı/);
  await send('Why didn’t the close confirm this plan?');await wait(/Kapanış giriş eşiğini aşmadı/);
  const bodyOnlyQuestion='Teyit için sadece gövde mi eksikti?';
  await send(bodyOnlyQuestion);await wait(/Gövde dışında da karşılanmayan koşullar[\s\S]*Kapanış giriş eşiğini aşmadı/);
  await page.locator('#observation').evaluate(el=>el.dataset.onlyBody='true');
  await page.locator('#observation').click();
  await send('Was the candle body the only thing missing for confirmation?');
  await wait(/tek koşul gövdeydi[\s\S]*Mum gövdesi plan yönünde kapanmadı/);
  await page.locator('#observation').evaluate(el=>delete el.dataset.onlyBody);
  const clearanceQuestion='Kapanış eşiği geçtiyse payı ne kadar eksikti?';
  await send(clearanceQuestion);await wait(/sayısal kapanış payı alt sınırı kayıtlı değil/);
  await page.locator('#observation').evaluate(el=>el.dataset.clearance='true');
  await page.locator('#observation').click();
  await send(clearanceQuestion);await wait(/Ölçülen yönlü kapanış payı: 1 · Kayıtlı alt sınır: 2[\s\S]*Eksik pay: 1 fiyat birimi/);
  await send('How far short was the close of the required clearance?');await wait(/Eksik pay: 1 fiyat birimi/);
  await page.locator('#observation').evaluate(el=>delete el.dataset.clearance);


  const wickThreshold='İğne eşiği geçti mi, mum nerede kapandı?';
  await page.locator('#observation').evaluate(el=>el.dataset.wick='true');
  await page.locator('#observation').click();
  await send(wickThreshold);await wait(/En yüksek: 103\.000 · Kapanış: 99\.000[\s\S]*Fitil eşiği geçti/);
  await send('Did the wick cross the threshold and where did the candle close?');await wait(/tek başına teyit ya da gerçekleşen emir/);
  await page.locator('#observation').evaluate(el=>delete el.dataset.wick);


  assert.equal(await page.locator('#trace').textContent(),triggerTrace);
  assert.equal(await canvas.getAttribute('data-draws'),triggerDraws);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#outcome').click();
  await send('Bu planı hangi mum tetikledi?');await wait(/Tetik mumunun kapanış saati: \d+[\s\S]*Gözlenen tetik kapanışı: 101\.000 · Planlanan giriş: 100\.000/);
  assert.doesNotMatch(await answer.innerText(),/TP görüldü|Giriş koşulu/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#outcome').evaluate(el=>el.dataset.target='true');
  await page.locator('#outcome').click();
  await send('Hedefe ne zaman temas etti?');await wait(/Teyitten sonra hedef teması[\s\S]*Mumun en yükseği: 112\.000 · Planlanan hedef: 110\.000/);
  const askExitDuration='Tetik teyidinden sonra hedefe kadar kaç mum geçti?';
  const durationDraws=await canvas.getAttribute('data-draws'),durationTrace=await page.locator('#trace').textContent();
  await send(askExitDuration);await wait(/Teyitten hedef temasına: 1 kapanmış mum[\s\S]*Teyit kapanışı: \d+ · Temas mumunun kapanışı: \d+/);
  await send('How many closed candles passed from confirmation to exit?');await wait(/Teyitten hedef temasına: 1 kapanmış mum/);
  await send('Teyitten sonra stopa kadar kaç mum geçti?');await wait(/stop değil, hedef teması kaydetti/);
  assert.doesNotMatch(await answer.innerText(),/Teyitten (?:hedef|stop) temasına:/);
  assert.equal(await canvas.getAttribute('data-draws'),durationDraws);
  assert.equal(await page.locator('#trace').textContent(),durationTrace);
  await page.locator('#outcome').evaluate(el=>el.dataset.target='false');
  await page.locator('#ambiguous').click();
  await send('Çıkış hangi mumda görüldü?');await wait(/sıralama belirsiz, sonuç sayılmadı/);
  await send(askExitDuration);await wait(/sıralama belirsiz, sonuç sayılmadı/);
  assert.doesNotMatch(await answer.innerText(),/Teyitten hedef temasına:/);
  assert.doesNotMatch(await answer.innerText(),/Planlanan hedef|Planlanan stop/);
  await send('Planın sonucu neden belirsiz?');
  await wait(/sıralama belirsiz[\s\S]*aynı mum hem stopa hem hedefe temas etti/i);
  await send('Aynı mumda hedef ve stop görüldü mü?');await wait(/aynı mum hem stopa hem hedefe temas etti/i);
  const orderDraws=await canvas.getAttribute('data-draws'),orderTrace=await page.locator('#trace').textContent();
  for(const q of ['Aynı mumda stop ve hedef görüldüyse hangisi önceydi?','Which came first, stop or target, in the same candle?']){
   await send(q);
   await wait(/sıralama belirsiz, sonuç sayılmadı[\s\S]*hem stopa hem hedefe temas etti[\s\S]*olayların sırası veya gerçekleşen emir doğrulanamaz/i);
   assert.equal(await canvas.getAttribute('data-draws'),orderDraws);
   assert.equal(await page.locator('#trace').textContent(),orderTrace);
  }
  await send('Tetik ve stop aynı mumda mı?');await wait(/Kayıt, sorduğun çakışmayı göstermiyor/);
  await send('Planın tetik kapanışı kaçtı?');await wait(/Gözlenen tetik kapanışı: 101\.000[\s\S]*Sonraki çıkışın sonucu belirsiz/);
  await page.locator('#ambiguous').evaluate(el=>el.dataset.before='true');
  await page.locator('#ambiguous').click();
  await send('Tetik hangi mumda teyit edildi?');await wait(/Tetik adayı mum belirsiz olduğu için teyit sayılmadı/);
  assert.doesNotMatch(await answer.innerText(),/Planlanan giriş|Gözlenen tetik kapanışı/);
  await page.locator('#ambiguous').evaluate(el=>el.dataset.before='false');
  await page.locator('#ambiguous').click();
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  assert.doesNotMatch(await answer.innerText(),/kontrol gerçekleştirdi|Giriş koşulu/);
  await send('Bu taslağın izleme süresi ne zaman doluyor?');await wait(/Doğrulanmış mum: 2\/6[\s\S]*mum sınırı dolmadan sona erdi/);
  const windowDraws=await canvas.getAttribute('data-draws');
  const windowTrace=await page.locator('#trace').textContent();
  for(const question of ['Bu taslak kaç mum geçerliydi?','How many candles was this draft monitored for?']){
   await send(question);
   await wait(/Kayıtlı izleme süresi: 6 kapanmış mum[\s\S]*Doğrulanmış mum: 2\/6[\s\S]*mum sınırı dolmadan sona erdi/);
   assert.equal(await canvas.getAttribute('data-draws'),windowDraws);
   assert.equal(await page.locator('#trace').textContent(),windowTrace);
  }
  await page.locator('#observation').click();
  await send('Planı kaç mum daha izliyorsun?');await wait(/Doğrulanmış mum: 2\/6[\s\S]*kalan mum: 4/);
  const completionQuestion='Bu taslak iptal mi oldu, yoksa süresi mi doldu?';
  await send(completionQuestion);await wait(/henüz tetiklenmedi[\s\S]*kalan mum: 4/);
  assert.doesNotMatch(await answer.innerText(),/taslak iptal|süresi doldu/);
  await page.locator('#outcome').evaluate(el=>el.dataset.preStop='true');
  await page.locator('#outcome').click();
  await send(completionQuestion);await wait(/teyitten önce stop görüldü, taslak iptal[\s\S]*1\/6[\s\S]*mum sınırı dolmadan/);
  assert.doesNotMatch(await answer.innerText(),/tetiklenmeden süresi doldu/);
  await page.locator('#outcome').evaluate(el=>delete el.dataset.preStop);

  assert.doesNotMatch(await answer.innerText(),/süresi doldu|tetik kapanışı var|çıkış görüldü/);
  await page.locator('#observation').evaluate(el=>el.dataset.ending='true');
  await page.locator('#observation').click();
  await send('Bu planın izleme süresi doldu mu?');await wait(/Doğrulanmış mum: 6\/6[\s\S]*kapanışlarıyla doldu/);
  await send('Was this draft cancelled or did it expire?');
  await wait(/tetiklenmeden süresi doldu[\s\S]*Doğrulanmış mum: 6\/6/);
  assert.doesNotMatch(await answer.innerText(),/taslak iptal|gerçekleşti/);
  assert.equal(await canvas.getAttribute('data-draws'),windowDraws);
  assert.equal(await page.locator('#trace').textContent(),windowTrace);

  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#retest').click();
  await send('Bu planın geri testi hangi mumda oldu?');
  await wait(/Geri test mumunun kapanışı: \d+[\s\S]*giriş eşiğine temas etti: 100\.000[\s\S]*Ayrı teyit mumu daha sonra kapandı/);
  const retestDraws=await canvas.getAttribute('data-draws'),retestTrace=await page.locator('#trace').textContent();
  await send('Geri test girişi onayladı mı?');
  await wait(/giriş eşiğine temas etti[\s\S]*Ayrı teyit mumu daha sonra kapandı/);
  assert.equal(await canvas.getAttribute('data-draws'),retestDraws);
  assert.equal(await page.locator('#trace').textContent(),retestTrace);
  await page.locator('#retest').evaluate(el=>el.dataset.pending='true');
  await page.locator('#retest').click();
  await send('Teyitten önce geri test var mıydı?');await wait(/Bu temas tek başına girişi teyit etmedi/);
  await send('Did the retest confirm the entry for this draft?');
  await wait(/Bu temas tek başına girişi teyit etmedi/);
  assert.equal(await canvas.getAttribute('data-draws'),retestDraws);
  assert.equal(await page.locator('#trace').textContent(),retestTrace);
  assert.doesNotMatch(await answer.innerText(),/Ayrı teyit mumu daha sonra kapandı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#data-gap').click();
  await send('Bu planın kaynak mumları değişti mi?');await wait(/Kaynak pencere kayıtlı mumlarla eşleşiyor/);
  const dataDraws=await canvas.getAttribute('data-draws'),dataTrace=await page.locator('#trace').textContent();
  await send('Sonuca karar vermek için veri yeterli mi?');
  await wait(/Kontrol edilen sonuç mumlarında veri boşluğu bulunmadı[\s\S]*Kaynak pencere kayıtlı mumlarla eşleşiyor/);
  assert.equal(await canvas.getAttribute('data-draws'),dataDraws);
  assert.equal(await page.locator('#trace').textContent(),dataTrace);
  await page.locator('#data-gap').evaluate(el=>el.dataset.mode='missing');
  await page.locator('#data-gap').click();
  await send('Planın sonucunu kontrol ederken hangi mum eksik?');await wait(/eksik ilk mum kapanışı: \d+[\s\S]*Sonraki yüklü kapanış: \d+/);
  await send("Is there enough verified data to check this draft's outcome?");
  await wait(/eksik ilk mum kapanışı: \d+[\s\S]*Sonraki yüklü kapanış/);
  await page.locator('#data-gap').evaluate(el=>el.dataset.mode='changed');
  await page.locator('#data-gap').click();
  await send('Bu planın kaynak mumları değişti mi?');await wait(/kaynak mumun yüklü değerleri kayıttan farklı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await page.locator('#data-gap').evaluate(el=>el.dataset.mode='source-missing');
  await page.locator('#data-gap').click();
  await send('Stopa değdi mi?');await wait(/eşleştirilemedi[\s\S]*değiştiği doğrulanmadı[\s\S]*Sonuç doğrulanamadı/);
  await send('Bu planın kaynak mumları değişti mi?');await wait(/eşleştirilemedi[\s\S]*değiştiği doğrulanmadı/);
  await page.locator('#data-gap').evaluate(el=>el.dataset.mode='source-changed');
  await page.locator('#data-gap').click();
  await send('Stopa değdi mi?');await wait(/yüklü değerleri kayıttan farklı[\s\S]*Sonuç doğrulanamadı/);
  await send('Bu planın kaynak mumları değişti mi?');await wait(/yüklü değerleri kayıttan farklı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await canvas.click();
  await send('Bu taslağın sonuç verisinde boşluk nerede?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Bu taslağın sonucunu doğrulamak için yeterli mum var mı?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Bu taslakta retest kaydı var mı?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Planı kaç mum daha izliyorsun?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Bu planı hangi mum tetikledi?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send(triggerQuestion);await wait(/ilk zaman dilimine dön: 5 dk/);
  await send(whyPending);await wait(/ilk zaman dilimine dön: 5 dk/);
  await send(bodyOnlyQuestion);await wait(/ilk zaman dilimine dön: 5 dk/);
  await send(clearanceQuestion);await wait(/ilk zaman dilimine dön: 5 dk/);
  await send(wickThreshold);await wait(/ilk zaman dilimine dön: 5 dk/);
  await send(completionQuestion);await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Çıkış hangi mumda görüldü?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Planı baştan sona hatırlat');await wait(/Grafiğin zaman dilimi farklı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await send('Planın sonucu neden belirsiz?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await send('Önceki plan hedefe geldi mi?');await wait(/ilk zaman dilimine dön: 5 dk/);
  await page.locator('#readiness').click();
  await send('Bu planı ne zaman tekrar kontrol etmek mantıklı?');await wait(/hâlâ planın dayandığı mum[\s\S]*beklenen sonraki kapanış: \d+/);
  const lastCloseQuestion='Bekliyor diyorsun, son kapanış ne zaman?';
  const readinessTrace=await page.locator('#trace').textContent(),readinessDraws=await canvas.getAttribute('data-draws');
  await send(lastCloseQuestion);await wait(/Son doğrulanmış kapanış: \d+/);
  assert.doesNotMatch(await answer.innerText(),/Son yüklü kapanış/);
  await page.locator('#readiness').evaluate(el=>el.dataset.mode='forming');
  await page.locator('#readiness').click();
  await send('Planı tekrar kontrol etmek için yeni mum bekleyeyim mi?');await wait(/Yeni mum henüz oluşuyor/);
  assert.doesNotMatch(await answer.innerText(),/sonraki kapanış:|Daha yeni doğrulanmış/);
  await send(lastCloseQuestion);await wait(/Son doğrulanmış kapanış: \d+[\s\S]*Yeni mum henüz oluşuyor/);
  assert.doesNotMatch(await answer.innerText(),/Son yüklü kapanış/);
  await page.locator('#readiness').evaluate(el=>el.dataset.mode='new');
  await page.locator('#readiness').click();
  await send('Bu planı tekrar kontrol etmek için hangi kapanışı beklemeliyim?');await wait(/Daha yeni doğrulanmış kapanış yüklü: \d+/);
  await send('When was the last verified close for this plan?');await wait(/Son doğrulanmış kapanış: \d+/);
  await page.locator('#readiness').evaluate(el=>el.dataset.mode='gap');
  await page.locator('#readiness').click();
  await send(lastCloseQuestion);await wait(/kesintili[\s\S]*doğrulayamadım[\s\S]*Son yüklü kapanış \(bu plan için doğrulanmadı\): \d+/);
  assert.doesNotMatch(await answer.innerText(),/Son doğrulanmış kapanış:/);
  assert.equal(await page.locator('#trace').textContent(),readinessTrace);
  assert.equal(await canvas.getAttribute('data-draws'),readinessDraws);
  await page.locator('#readiness').evaluate(el=>el.dataset.mode='closed');
  await page.locator('#readiness').click();
  await send('Bu planı ne zaman tekrar kontrol etmek mantıklı?');await wait(/piyasanın kapalı olduğunu bildiriyor/);
  await page.locator('#readiness').evaluate(el=>el.dataset.mode='paused');
  await page.locator('#readiness').click();
  await send('Bu planı ne zaman tekrar kontrol etmek mantıklı?');await wait(/Otomatik yenileme duraklatıldı/);
  assert.equal(await canvas.getAttribute('data-visible'),'false');
  await canvas.click();
  await send('Bu planı ne zaman tekrar kontrol etmek mantıklı?');await wait(/kaynak zaman dilimine dön: 5 dk/);
  await send(lastCloseQuestion);await wait(/kaynak zaman dilimine dön: 5 dk/);
  await page.reload();
  await page.locator('#clear-history-pan').click();
  await page.locator('#clear-history-pan').evaluate(el=>el.dataset.load='820');
  await page.locator('#clear-history-pan').click();
  await send('Yüklü mumların hepsini okudun mu?');await wait(/No match/);
  await send('Grafiği baştan sona oku');await wait(/720\/820 yüklü mum/);
  const liveRSI=(await answer.innerText()).match(/RSI14 ([0-9,]+)/)[1];
  const closeBounds=async (question,count,first,last)=>{
    await send(question);await wait(/İlk mum kapanışı/);
    assert.equal(await answer.innerText(),['BTC/USD · 5 dk · Kraken',
      'İlk mum kapanışı: '+first,'Son mum kapanışı: '+last,'Okunan kapanmış mum: '+count].join('\n'));
  };
  assert.match(await answer.innerText(),/100 daha eski yüklü mum/);
  assert.doesNotMatch(await answer.innerText(),/kayıt grafik sınırından sonra/);
  const fullDraws=await canvas.getAttribute('data-draws'),fullTrace=await page.locator('#trace').textContent();
  await send('Yüklü mumların hepsini okudun mu?');await wait(/720\/820 yüklü mum.*100 daha eski/);
  await send('Did you read all the loaded candles?');await wait(/720\/820 yüklü mum/);
  await closeBounds('Tam okuma hangi mumdan hangi muma kadar?',720,1797653100,1797868800);
  await send('Tam okumada veri boşluğu nerede?');await wait(/Bu örnekte mumlar arasında zaman boşluğu yok/);
  const rsiDraws=await canvas.getAttribute('data-draws'),rsiTrace=await page.locator('#trace').textContent();
  await send('Tam okumada RSI hesapladın mı?');await wait(/Evet\. O rapordaki RSI14/);
  assert.match(await answer.innerText(),new RegExp('O rapordaki RSI14: '+liveRSI));
  assert.match(await answer.innerText(),/grafiğe gösterge eklemedim/);
  assert.equal(await canvas.getAttribute('data-draws'),rsiDraws);
  assert.equal(await page.locator('#trace').textContent(),rsiTrace);
  await send('Yüklü mumların hepsini okudun mu?');await wait(/720\/820 yüklü mum/);
  assert.equal(await canvas.getAttribute('data-draws'),fullDraws);
  assert.equal(await page.locator('#trace').textContent(),fullTrace);
  await page.locator('#revise-history').click();
  await send('Yüklü mumların hepsini okudun mu?');await wait(/kayıtlı mum aralığı değişti/);
  assert.doesNotMatch(await answer.innerText(),/720\/820/);
  await send('Tam okuma hangi mumdan hangi muma kadar?');await wait(/kayıtlı mum aralığı değişti/);
  assert.doesNotMatch(await answer.innerText(),/1797653100|1797868800/);
  await send('Tam okumada RSI hesapladın mı?');await wait(/kayıtlı mum aralığı değişti/);
  await page.locator('#pan-history').click();
  const pannedDraws=await canvas.getAttribute('data-draws');
  await send('Grafiği baştan sona oku');await wait(/720\/787 yüklü mum/);
  await send('Yüklü mumların kaçı okundu?');await wait(/720\/787 yüklü mum.*67 daha eski.*33 yüklü kayıt/);
  await closeBounds('What were the first and last candle close times in the full read?',720,1797643200,1797858900);
  assert.equal(await canvas.getAttribute('data-offset'),'33');
  assert.equal(await canvas.getAttribute('data-draws'),pannedDraws);
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/Zaman boşluğu: 1/);
  await closeBounds('Tam okumanın ilk ve son mum kapanışı ne?',720,1797642900,1797858900);
  const gapQuestionDraws=await canvas.getAttribute('data-draws');
  await send('Tam okumada veri boşluğu nerede?');await wait(/1797857400 → 1797857700/);
  assert.match(await answer.innerText(),/Zaman boşluğu: 1[\s\S]*Kaydı olmayan mum açılışı: 1[\s\S]*Nedeni doğrulanmadı/);
  assert.equal(await canvas.getAttribute('data-draws'),gapQuestionDraws);
  await send('Did you calculate RSI in the full reading?');await wait(/RSI14 hesaplamadım.*Zaman boşlukları/);
  assert.doesNotMatch(await answer.innerText(),/O rapordaki RSI14:/);
  await page.locator('#short-fixture').click();
  await send('Tam okumada veri boşluğu nerede?');await wait(/kayıtlı mum aralığı değişti/);
  assert.doesNotMatch(await answer.innerText(),/1797857400|1797857700/);
  await page.locator('#short-fixture').evaluate(el=>el.dataset.remove='750,26,20,14,5');
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/Zaman boşluğu: 4/);
  await send('Where are the data gaps in the full reading?');await wait(/Son 3 boşluk/);
  assert.match(await answer.innerText(),/Zaman boşluğu: 4[\s\S]*Kaydı olmayan mum açılışı: 4/);
  assert.match(await answer.innerText(),/1797852900 → 1797853200 · 1797854700 → 1797855000 · 1797857400 → 1797857700/);
  assert.doesNotMatch(await answer.innerText(),/1797851100 → 1797851400|Piyasa kapalı/);
  await page.locator('#short-fixture').click();
  await page.locator('#short-fixture').evaluate(el=>delete el.dataset.remove);
  await page.locator('#clear-history-pan').evaluate(el=>el.dataset.load='280');
  await page.locator('#clear-history-pan').click();
  await send('Yüklü mumların hepsini okudun mu?');await wait(/kayıtlı mum aralığı değişti/);
  await send('Grafiği baştan sona oku');await wait(/280\/280 yüklü mum/);
  await send('Yüklü mumların hepsini okudun mu?');await wait(/280\/280 yüklü mum/);
  await closeBounds('Tam okuma hangi mumdan hangi muma kadar?',280,1797785100,1797868800);
  assert.doesNotMatch(await answer.innerText(),/sınırının dışında|sonra kaldığı/);
  await page.locator('#clear-history-pan').evaluate(el=>{el.dataset.load='820';el.dataset.replay='780';});
  await page.locator('#clear-history-pan').click();
  await send('Grafiği baştan sona oku');await wait(/720\/780 yüklü mum.*60 daha eski.*40 yüklü kayıt/);
  await send('Yüklü mumların hepsini okudun mu?');await wait(/720\/780 yüklü mum/);
  await closeBounds('Tam okuma hangi mumdan hangi muma kadar?',720,1797641100,1797856800);
  await page.locator('#short-fixture').evaluate(el=>el.dataset.remove='45,10');
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/Zaman boşluğu: 1/);
  await send('Tam okumada veri boşluğu nerede?');await wait(/1797855300 → 1797855600/);
  assert.doesNotMatch(await answer.innerText(),/1797865800/);
  await page.locator('#short-fixture').click();
  await page.locator('#short-fixture').evaluate(el=>delete el.dataset.remove);
  await page.locator('#clear-history-pan').evaluate(el=>delete el.dataset.replay);
  await page.locator('#clear-history-pan').click();
  await send('Yüklü mumların hepsini okudun mu?');await wait(/kayıtlı mum aralığı değişti/);
  await send('Grafiği baştan sona oku');await wait(/720\/820 yüklü mum/);
  await canvas.click();
  await send('Yüklü mumların hepsini okudun mu?');await wait(/kayıtlı mum aralığı değişti/);
  await page.reload();
  await page.locator('#clear-history-pan').click();
  await page.locator('#short-fixture').evaluate(el=>{el.dataset.variant='irregular';el.dataset.remove='45';});
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/280\/280 yüklü mum/);
  await send('Tam okumada veri boşluğu nerede?');await wait(/eksik mum adedini doğrulamadım/);
  assert.match(await answer.innerText(),/Zaman boşluğu: 1[\s\S]*1 komşu[\s\S]*1797855300 → 1797855360/);
  assert.doesNotMatch(await answer.innerText(),/Kaydı olmayan mum açılışı:/);
  await page.locator('#short-fixture').click();
  await page.locator('#short-fixture').evaluate(el=>{delete el.dataset.variant;delete el.dataset.remove;});
  await page.locator('#short-fixture').evaluate(el=>el.dataset.remove='45');
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/RSI14 [0-9]/);
  const gappedLiveRSI=(await answer.innerText()).match(/RSI14 ([0-9,]+)/)[1];
  await send('Tam okumada RSI kullandın mı?');await wait(/sondaki 44 kesintisiz kapanmış mum/);
  assert.match(await answer.innerText(),new RegExp('O rapordaki RSI14: '+gappedLiveRSI));
  await page.locator('#short-fixture').click();
  await page.locator('#short-fixture').evaluate(el=>delete el.dataset.remove);
  await page.locator('#clear-history-pan').evaluate(el=>el.dataset.replay='20');
  await page.locator('#clear-history-pan').click();
  await send('Grafiği baştan sona oku');await wait(/Kısa pencere/);
  await send('Tam okumada RSI hesapladın mı?');await wait(/RSI14 hesaplamadım.*20 kapanmış mum.*bu raporun teknik bölümü için 24/);
  await page.locator('#clear-history-pan').evaluate(el=>{delete el.dataset.replay;el.dataset.flat='true';});
  await page.locator('#clear-history-pan').click();
  await send('Grafiği baştan sona oku');await wait(/RSI14 —/);
  await send('Tam okumada RSI hesapladın mı?');await wait(/sayısal bir RSI14 değeri doğrulanmadı/);
  assert.doesNotMatch(await answer.innerText(),/O rapordaki RSI14:/);
  await page.locator('#clear-history-pan').evaluate(el=>delete el.dataset.flat);
  await page.locator('#clear-history-pan').click();
  await send('Ekrandaki mumları oku');await wait(/Görünen aralık/);
  await send('Yüklü mumların hepsini okudun mu?');await wait(/No match/);
  await send('Tam okuma hangi mumdan hangi muma kadar?');await wait(/No match/);
  await send('Tam okumada veri boşluğu nerede?');await wait(/No match/);
  await send('Tam okumada RSI hesapladın mı?');await wait(/No match/);
  const askZones='Tam okumada hangi destek ve dirençleri gördün?';
  await send(askZones);await wait(/No match/);
  await page.locator('#clear-history-pan').evaluate(el=>{el.dataset.load='80';el.dataset.zones='true';});
  await page.locator('#clear-history-pan').click();
  const zoneLines=text=>text.split('\n').filter(line=>/^(Destek|Direnç) /.test(line));
  const checkZones=async(question,pivots)=>{
    await send('Grafiği baştan sona oku');await wait(/Destek 92\.000.*Direnç 108\.000/s);
    const expected=zoneLines(await answer.innerText());
    assert.deepEqual(expected,[
      'Destek 92.000 · '+pivots+' dönüş · uzaklık 8.000',
      'Direnç 108.000 · '+pivots+' dönüş · uzaklık 8.000',
    ]);
    const draws=await canvas.getAttribute('data-draws'),trace=await page.locator('#trace').textContent();
    await send(question);await wait(/Bu tam okumada görülen seviyeler/);
    const followup=await answer.innerText();
    assert.deepEqual(zoneLines(followup),expected);
    assert.match(followup,/BTC\/USD · 5 dk · Kraken/);
    assert.match(followup,/işlem hedefi değil/);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await page.locator('#trace').textContent(),trace);
  };
  await checkZones(askZones,3);
  await page.locator('#revise-history').click();
  await send(askZones);await wait(/kayıtlı mum aralığı değişti/);
  assert.deepEqual(zoneLines(await answer.innerText()),[]);
  await page.locator('#clear-history-pan').evaluate(el=>el.dataset.replay='60');
  await page.locator('#clear-history-pan').click();
  await checkZones('What support and resistance levels did you find in the full reading?',2);
  await page.locator('#clear-history-pan').evaluate(el=>el.dataset.replay='20');
  await page.locator('#clear-history-pan').click();
  await send('Grafiği baştan sona oku');await wait(/Kısa pencere/);
  await send(askZones);await wait(/20 kapanmış mumu özetledim.*destek veya direnç ölçmedim/);
  await page.locator('#clear-history-pan').evaluate(el=>delete el.dataset.replay);
  await page.locator('#clear-history-pan').click();
  await page.locator('#pan-history').click();
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/Zaman boşluğu: 1/);
  await send(askZones);await wait(/Zaman boşlukları nedeniyle.*Destek veya direnç ölçmedim/);
  assert.deepEqual(zoneLines(await answer.innerText()),[]);
  await page.locator('#short-fixture').click();
  await page.locator('#clear-history-pan').evaluate(el=>{delete el.dataset.zones;el.dataset.flat='true';});
  await page.locator('#clear-history-pan').click();
  await send('Grafiği baştan sona oku');await wait(/RSI14 —/);
  await send(askZones);await wait(/tekrarlanan dönüşlerle doğrulanmış destek veya direnç bölgesi bulunmadı/);
  await page.locator('#forget').click();
  await send(askZones);await wait(/No match/);
  const askVolatility='Tam okumada oynaklık arttı mı?';
  await send(askVolatility);await wait(/No match/);
  const volatilityFixture=async(mode,replay=0)=>{
    await page.locator('#clear-history-pan').evaluate((el,[v,end])=>{
      delete el.dataset.flat;el.dataset.load='80';el.dataset.volatility=v;el.dataset.replay=String(end);
    },[mode,replay]);
    await page.locator('#clear-history-pan').click();
  };
  const matchVolatility=async(text,question=askVolatility)=>{
    await send('Grafiği baştan sona oku');await wait(/Okuma kapsamı:/);
    assert((await answer.innerText()).includes(text));
    const draws=await canvas.getAttribute('data-draws'),trace=await page.locator('#trace').textContent();
    await send(question);await wait(/O tam okumada:/);
    const followup=await answer.innerText();
    assert(followup.includes(text));
    assert.match(followup,/aynı kesintisiz bölümdeki ondan önceki 20 mumla/);
    assert.match(followup,/sonraki mumların tahmini değil/);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await page.locator('#trace').textContent(),trace);
  };
  await volatilityFixture('wide');
  await matchVolatility('Genişleme · Son 5 / önceki 20 · 5,00×');
  await page.locator('#revise-history').click();
  await send(askVolatility);await wait(/kayıtlı mum aralığı değişti/);
  assert.doesNotMatch(await answer.innerText(),/5,00×/);
  await volatilityFixture('narrow');
  await matchVolatility('Daralma · Son 5 / önceki 20 · 0,20×','Tam okumada volatilite azaldı mı?');
  await volatilityFixture('wide',60);
  await matchVolatility('Benzer oynaklık · Son 5 / önceki 20 · 1,00×','What was volatility like in the full reading?');
  await volatilityFixture('wide',25);
  await send('Grafiği baştan sona oku');await wait(/25\/25 yüklü mum/);
  await send(askVolatility);await wait(/Kesintisiz bölümde 25 kapanmış mum vardı, en az 26 gerekiyor/);
  await volatilityFixture('wide',20);
  await send('Grafiği baştan sona oku');await wait(/Kısa pencere/);
  await send(askVolatility);await wait(/20 kapanmış mumu özetledim.*en az 26 kesintisiz/);
  await volatilityFixture('zero');
  await send('Grafiği baştan sona oku');await wait(/80\/80 yüklü mum/);
  await send(askVolatility);await wait(/oranı doğrulanmadı.*sıfırdan büyük olmalı/);
  assert.doesNotMatch(await answer.innerText(),/0,00×|Infinity/);
  await volatilityFixture('wide');
  await page.locator('#pan-history').click();
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/Zaman boşluğu: 1/);
  await send(askVolatility);await wait(/Zaman boşlukları nedeniyle.*Oynaklığı karşılaştırmadım/);
  await page.locator('#short-fixture').click();
  await page.locator('#forget').click();
  await send(askVolatility);await wait(/No match/);
  const askCloseChange='Tam okumada kapanış fiyatı ne kadar değişti?';
  await send(askCloseChange);await wait(/No match/);
  const closeFixture=async(mode,replay=0)=>{
    await page.locator('#clear-history-pan').evaluate((el,[v,end])=>{
      delete el.dataset.volatility;el.dataset.load='80';el.dataset.closes=v;el.dataset.replay=String(end);
    },[mode,replay]);
    await page.locator('#clear-history-pan').click();
  };
  const matchCloseChange=async(text,question=askCloseChange)=>{
    await send('Grafiği baştan sona oku');await wait(/Okuma kapsamı:/);
    assert((await answer.innerText()).split('\n').includes(text),'original closing-price evidence: '+await answer.innerText());
    const draws=await canvas.getAttribute('data-draws'),trace=await page.locator('#trace').textContent();
    await send(question);await wait(/O tam okumadaki kapanış değişimleri:/);
    const followup=await answer.innerText();
    assert(followup.split('\n').includes('O tam okumadaki kapanış değişimleri: '+text),followup);
    assert.match(followup,/Anlık fiyat değişimi değil/);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await page.locator('#trace').textContent(),trace);
  };
  await closeFixture('rising');
  await matchCloseChange('5 mum +2,87% · 20 mum +12,58% · 60 mum +50,42%');
  await page.locator('#revise-history').click();
  await send(askCloseChange);await wait(/kayıtlı mum aralığı değişti/);
  assert.doesNotMatch(await answer.innerText(),/50,42%/);
  await closeFixture('mixed');
  await matchCloseChange('5 mum +5,26% · 20 mum -9,09% · 60 mum 0,00%','Tam okumada kapanış yüzde kaç değişti?');
  await closeFixture('rising',60);
  await matchCloseChange('5 mum +3,25% · 20 mum +14,39%','How much did the closing price change in the full reading?');
  assert.match(await answer.innerText(),/60 mumluk kıyas için kesintisiz kapanış sayısı yetmedi/);
  await closeFixture('rising',20);
  await send('Grafiği baştan sona oku');await wait(/Kısa pencere/);
  await send(askCloseChange);await wait(/20 kapanmış mumu özetledim.*kayıtlı dönem değişimi yok/);
  await closeFixture('rising');
  await page.locator('#short-fixture').evaluate(el=>el.dataset.remove='45');
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/79\/79 yüklü mum/);
  await send(askCloseChange);await wait(/sondaki 44 kesintisiz kapanmış mumla/);
  assert.match(await answer.innerText(),/60 mumluk kıyas için kesintisiz kapanış sayısı yetmedi/);
  assert.doesNotMatch(await answer.innerText(),/60 mum \+|50,42%/);
  await page.locator('#short-fixture').click();
  await page.locator('#short-fixture').evaluate(el=>delete el.dataset.remove);
  await page.locator('#pan-history').click();
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/Zaman boşluğu: 1/);
  await send(askCloseChange);await wait(/Zaman boşlukları nedeniyle.*kapanış değişimlerini karşılaştırmadım/);
  await page.locator('#forget').click();
  await send(askCloseChange);await wait(/No match/);
  await page.reload();
  await page.locator('#clear-history-pan').click();
  const askReadingHelp='Bu tam okumadan ne sorabilirim?';
  const suggestions=async()=> (await answer.innerText()).split('\n').filter(line=>line.startsWith('• ')).map(line=>line.slice(2));
  await send(askReadingHelp);await wait(/Henüz tamamlanmış bir tam okuma yok.*Grafiği baştan sona oku/);
  assert.deepEqual(await suggestions(),[]);
  await send('Grafiği baştan sona oku');await wait(/RSI14 [0-9]/);
  const helpDraws=await canvas.getAttribute('data-draws'),helpTrace=await page.locator('#trace').textContent();
  await send(askReadingHelp);await wait(/Bu rapor için şunları sorabilirsin/);
  const allPrompts=await suggestions();
  const expected=[
    /Okuma kapsamı:/,
    /İlk mum kapanışı:/,
    /mumlar arasında zaman boşluğu yok/,
    /En yüksek: [0-9]/,
    /En yüksek fitil: [0-9].*Mum kapanışı:/,
    /Yükselen: [0-9].*Düşen: [0-9].*Yatay: [0-9]/,
    /O rapordaki RSI14:/,
    /Bu tam okumada görülen seviyeler|tekrarlanan dönüşlerle doğrulanmış destek veya direnç bölgesi bulunmadı/,
    /O tam okumada:/,
    /O tam okumadaki kapanış değişimleri:/,
  ];
  assert.equal(allPrompts.length,expected.length);
  for(let i=0;i<allPrompts.length;i++){
    await send(allPrompts[i]);await wait(expected[i]);
  }
  assert.equal(await canvas.getAttribute('data-draws'),helpDraws);
  assert.equal(await page.locator('#trace').textContent(),helpTrace);
  await send('Peki bu tam okumadan neler sorabilirim?');await wait(/Bu rapor için/);
  assert.deepEqual(await suggestions(),allPrompts);
  await page.locator('#revise-history').click();
  await send(askReadingHelp);await wait(/kayıtlı mum aralığı değişti/);
  assert.deepEqual(await suggestions(),[]);
  await page.locator('#clear-history-pan').evaluate(el=>el.dataset.replay='20');
  await page.locator('#clear-history-pan').click();
  await send('Grafiği baştan sona oku');await wait(/Kısa pencere/);
  await send(askReadingHelp);await wait(/Aralık kısa olduğu için/);
  assert.deepEqual(await suggestions(),allPrompts.slice(0,6));
  await page.locator('#clear-history-pan').evaluate(el=>delete el.dataset.replay);
  await page.locator('#clear-history-pan').click();
  await page.locator('#pan-history').click();
  await page.locator('#short-fixture').click();
  await send('Grafiği baştan sona oku');await wait(/Zaman boşluğu: 1/);
  await send(askReadingHelp);await wait(/Zaman boşlukları nedeniyle bu raporda/);
  assert.deepEqual(await suggestions(),allPrompts.slice(0,6));
  await send(allPrompts[2]);await wait(/Boşluk aralıkları/);
  await page.locator('#short-fixture').click();
  await page.locator('#clear-history-pan').evaluate(el=>el.dataset.flat='true');
  await page.locator('#clear-history-pan').click();
  await send('Grafiği baştan sona oku');await wait(/RSI14 —/);
  await send(askReadingHelp);await wait(/Bu rapor için/);
  assert(!((await suggestions()).includes(allPrompts[6])),'do not advertise an unverified RSI value');
  assert((await suggestions()).includes(allPrompts[7]),'empty measured zones remain queryable');
  await page.goto('http://127.0.0.1:'+server.address().port+'/?lang=en');
  await page.locator('#clear-history-pan').click();
  await send('What can I ask about this full reading?');await wait(/no completed full reading yet.*Read the whole chart/);
  await send('Read the whole chart');await wait(/RSI14 [0-9]/);
  await send('What can I ask about the full reading?');await wait(/You can ask about this report/);
  const enPrompts=await suggestions();
  const enExpected=[/Reading coverage:/,/First candle close:/,/no time gaps between/,
    /Highest: [0-9]/,/Highest wick: [0-9].*Candle close:/,/Up: [0-9].*Down: [0-9].*Flat: [0-9]/,/RSI14 in that report:/,/Levels observed in that full reading|No support or resistance zone/,
    /In that full reading:/,/Closing-price changes in that full reading:/];
  assert.equal(enPrompts.length,enExpected.length);
  for(let i=0;i<enPrompts.length;i++){
    await send(enPrompts[i]);await wait(enExpected[i]);
  }
  await page.goto('http://127.0.0.1:'+server.address().port);
  await page.locator('#clear-history-pan').click();
  const askExtremes='Tam okumada en yüksek ve en düşük fiyat neydi?';
  await send(askExtremes);await wait(/No match/);
  const askExtremeCandles='Tam okumada tepe ve dip hangi mumdaydı?';
  await send(askExtremeCandles);await wait(/No match/);
  const extremeFixture=async(mode,cutoff=0,forming=false)=>{
    await page.locator('#clear-history-pan').evaluate((el,[v,end,live])=>{
      el.dataset.load='80';el.dataset.extremes=v;el.dataset.replay=String(end);el.dataset.forming=String(live);
    },[mode,cutoff,forming]);
    await page.locator('#clear-history-pan').click();
  };
  const checkExtremes=async({count,low,high,highIndex,lowIndex,question=askExtremes,hasGaps=false})=>{
    await send('Grafiği baştan sona oku');await wait(/Okuma kapsamı:/);
    const band=low.toFixed(3)+' – '+high.toFixed(3);
    assert((await answer.innerText()).includes(band),'original extrema: '+await answer.innerText());
    const draws=await canvas.getAttribute('data-draws'),trace=await page.locator('#trace').textContent();
    await send(question);await wait(new RegExp('Okunan '+count+' kapanmış mumun fiyat aralığı, fitiller dahil:'));
    const followup=await answer.innerText();
    if(low===high)assert(followup.includes('En yüksek ve en düşük aynı: '+high.toFixed(3)));
    else{
      assert(followup.includes('En yüksek: '+high.toFixed(3)));
      assert(followup.includes('En düşük: '+low.toFixed(3)));
    }
    assert.equal(followup.includes('zaman boşlukları doldurulmadı'),hasGaps);
    await send(askExtremeCandles);await wait(/En yüksek fitil:.*Mum kapanışı:/);
    const timeReply=await answer.innerText();
    const closeAt=i=>Date.UTC(2026,11,21,16)/1000-(79-i)*300;
    assert(timeReply.includes('En yüksek fitil: '+high.toFixed(3)+' · Mum kapanışı: '+closeAt(highIndex)));
    assert(timeReply.includes('En düşük fitil: '+low.toFixed(3)+' · Mum kapanışı: '+closeAt(lowIndex)));
    assert(timeReply.includes('fiyatların görüldüğü an değil'));
    assert(timeReply.includes('son kaydı gösterdim'));
    assert.equal(timeReply.includes('zaman boşlukları doldurulmadı'),hasGaps);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await page.locator('#trace').textContent(),trace);
  };
  await extremeFixture('wicks',0,true);
  await checkExtremes({count:80,low:2,high:201,highIndex:75,lowIndex:70});
  await page.locator('#revise-history').click();
  await send(askExtremes);await wait(/kayıtlı mum aralığı değişti/);
  assert.doesNotMatch(await answer.innerText(),/201\.000/);
  await send(askExtremeCandles);await wait(/kayıtlı mum aralığı değişti/);
  assert.doesNotMatch(await answer.innerText(),/Mum kapanışı:/);
  await extremeFixture('wicks',60);
  await checkExtremes({count:60,low:88,high:115,highIndex:5,lowIndex:10,question:'What were the highest and lowest prices in the full reading?'});
  await extremeFixture('wicks',20);
  await checkExtremes({count:20,low:88,high:115,highIndex:5,lowIndex:10,question:'Tam okumada tepe ve dip kaçtı?'});
  await extremeFixture('wicks');
  await page.locator('#pan-history').click();
  await page.locator('#short-fixture').click();
  await checkExtremes({count:46,low:88,high:115,highIndex:5,lowIndex:10,hasGaps:true});
  await page.locator('#short-fixture').click();
  await extremeFixture('equal');
  await checkExtremes({count:80,low:100,high:100,highIndex:79,lowIndex:79});
  await page.goto('http://127.0.0.1:'+server.address().port);
  const askDirections='Tam okumada kaç mum yükseldi, düştü ve yatay kaldı?';
  await send(askDirections);await wait(/No match/);
  const directionFixture=async(mode,cutoff=0,forming=false)=>{
    await page.locator('#clear-history-pan').evaluate((el,[v,end,live])=>{
      el.dataset.load='80';el.dataset.directions=v;el.dataset.replay=String(end);el.dataset.forming=String(live);
    },[mode,cutoff,forming]);
    await page.locator('#clear-history-pan').click();
  };
  const checkDirections=async({up,down,flat,technical=true,hasGaps=false,question=askDirections})=>{
    await send('Grafiği baştan sona oku');await wait(/Okuma kapsamı:/);
    const original=technical?up+' ↑  '+down+' ↓  '+flat+' →':
      'Yükselen '+up+' · Düşen '+down+' · Yatay '+flat;
    assert((await answer.textContent()).includes(original),'original direction counts: '+await answer.innerText());
    const draws=await canvas.getAttribute('data-draws'),trace=await page.locator('#trace').textContent();
    await send(question);await wait(new RegExp('O tam okumadaki '+(up+down+flat)+' kapanmış mumun yönü:'));
    const followup=await answer.innerText();
    assert(followup.includes('Yükselen: '+up+' · Düşen: '+down+' · Yatay: '+flat));
    assert(followup.includes('kendi açılışıyla karşılaştırıldı'));
    assert.equal(followup.includes('zaman boşlukları doldurulmadı'),hasGaps);
    assert.equal(await canvas.getAttribute('data-draws'),draws);
    assert.equal(await page.locator('#trace').textContent(),trace);
  };
  await directionFixture('mixed',0,true);
  await checkDirections({up:32,down:16,flat:32});
  await page.locator('#revise-history').click();
  await send(askDirections);await wait(/kayıtlı mum aralığı değişti/);
  assert.doesNotMatch(await answer.innerText(),/Yükselen:|Düşen:|Yatay:/);
  await directionFixture('mixed',60);
  await checkDirections({up:24,down:12,flat:24});
  await directionFixture('mixed',20);
  await checkDirections({up:8,down:4,flat:8,technical:false,question:'Tam okumada yükselen, düşen ve yatay mum sayısı kaçtı?'});
  await directionFixture('mixed');
  await page.locator('#pan-history').click();
  await page.locator('#short-fixture').click();
  await checkDirections({up:20,down:8,flat:18,technical:false,hasGaps:true});
  await page.locator('#short-fixture').click();
  await directionFixture('flat');
  await checkDirections({up:0,down:0,flat:80});
  // Help itself never checks prices, changes the viewport or draws.
  for(const en of [false,true]){
   await page.goto('http://127.0.0.1:'+server.address().port+(en?'/?lang=en':''));
   const prompt=en?'Was this draft long or short?':'Bu taslak alış mı satış mı?';
   const missing=en?/No verified draft direction/:/doğrulanabilir bir taslak yönü kayıtlı değil/;
   await send(prompt);await wait(missing);
   for(const direction of [1,-1,0]){
    await page.locator('#outcome').evaluate((el,d)=>el.dataset.direction=String(d),direction);
    await page.locator('#outcome').click();
    const before=await canvas.getAttribute('data-draws'),trace=await page.locator('#trace').textContent();
    await send(prompt);
    if(!direction)await wait(missing);
    else{
     await wait(direction===1?(en?/Long \(buy\)/:/Alış \(long\)/):(en?/Short \(sell\)/:/Satış \(short\)/));
     assert.match(await answer.textContent(),en?/Source interval: 5 min[\s\S]*not a new signal/:/Kaynak zaman dilimi: 5 dk[\s\S]*yeni sinyal, giriş teyidi veya emir değil/);
    }
    assert.equal(await canvas.getAttribute('data-draws'),before);
    assert.equal(await page.locator('#trace').textContent(),trace);
   }
   await page.locator('#outcome').evaluate(el=>delete el.dataset.direction);
   await page.locator('#outcome').click();
   await canvas.click();
   await send(prompt);await wait(en?/past reference/:/geçmiş referans/);
   await page.locator('#other').evaluate(el=>el.dataset.provider='biquote');
   await page.locator('#other').click();
   await send(prompt);await wait(missing);
   assert.doesNotMatch(await answer.textContent(),/5 min|5 dk|\(long\)|\(short\)/);
  }
  for(const en of [false,true]){
   await page.goto('http://127.0.0.1:'+server.address().port+(en?'/?lang=en':''));
   const prompt=en?'What can I ask about this draft?':'Bu taslak hakkında ne sorabilirim?';
   const noPlan=en?/No saved conditional draft/:/kayıtlı koşullu taslak yok/;
   const askSource=en?'Which data provider was used for this plan?':'Bu planı hangi veri sağlayıcıyla hazırladın?';
   const sourceNoPlan=en?/Ask for a plan on this chart first/:/Bu grafikte kontrol edilecek bir plan yok/;
   const sourceDetails=en?/Plan source: BTC\/USD · 5m · Kraken[\s\S]*Last candle close used:/:
     /Planın kaynağı: BTC\/USD · 5 dk · Kraken[\s\S]*Dayandığı son mum kapanışı:/;
   await send(askSource);await wait(sourceNoPlan);
   await send(prompt);await wait(noPlan);
   await page.locator('#outcome').click();
   const drawBefore=await canvas.getAttribute('data-draws'),traceBefore=await page.locator('#trace').textContent();
   await send(askSource);await wait(sourceDetails);
   if(!en){await send('Peki bu taslak hangi kaynaktan?');await wait(sourceDetails);}
   await send(prompt);await wait(en?/You can ask these/:/şunları sorabilirsin/);
   const commands=(await answer.textContent()).split('\n').filter(x=>x.startsWith('• ')).map(x=>x.slice(2));
   assert.equal(commands.length,6);
   assert.doesNotMatch(await answer.textContent(),/\b(?:BTC|Kraken|95\.000|110\.000)\b/);
   const expected=en?[/Saved plan summary/i,/Plan source:/i,
     /Trigger candle close/i,/before confirmation/i,/Stop touched|stop contact/i,/1 closed candle/i]:
     [/Kayıtlı plan özeti/i,/Planın kaynağı:/i,/Tetik mumunun kapanış saati/i,
      /teyitten önce/i,/stop teması/i,/1 kapanmış mum/i];
   for(let j=0;j<commands.length;j++){await send(commands[j]);await wait(expected[j]);}
   assert.equal(await canvas.getAttribute('data-draws'),drawBefore);
   assert.equal(await page.locator('#trace').textContent(),traceBefore);
   await canvas.click();
   await send(prompt);await wait(en?/source interval: 5 min/:/kaynak zaman dilimine dön: 5 dk/);
   assert.equal((await answer.textContent()).split('\n').filter(x=>x.startsWith('• ')).length,2);
   const hourDraws=await canvas.getAttribute('data-draws');
   await send(askSource);await wait(sourceDetails);
   assert.match(await answer.textContent(),en?/Displayed interval: 60m[\s\S]*past reference/:/Görüntülenen zaman dilimi: 60 dk[\s\S]*geçmiş referans/);
   assert.equal(await canvas.getAttribute('data-draws'),hourDraws);
   assert.equal(await page.locator('#trace').textContent(),traceBefore);
   await page.locator('#other').evaluate(el=>el.dataset.provider='biquote');
   await page.locator('#other').click();
   await send(prompt);await wait(noPlan);
   assert.doesNotMatch(await answer.textContent(),/Kraken|5 dk|5 min|•/);
   await send(askSource);await wait(sourceNoPlan);
   assert.doesNotMatch(await answer.textContent(),/Kraken|biquote|5 dk|5m/);
   await page.locator('#outcome').click();
   await page.locator('#other').evaluate(el=>el.dataset.symbol='XAU/USD');
   await page.locator('#other').click();
   await send(prompt);await wait(noPlan);
   await send(askSource);await wait(sourceNoPlan);
   assert.doesNotMatch(await answer.textContent(),/Kraken|biquote|5 dk|5m/);
  }
  assert.deepEqual(errors,[]);await page.close();
 }finally{await browser.close();}
}
try{
 const widths=[390,1440];
 // Never tear down the shared server until both browsers finish, even on failure.
 const results=await Promise.allSettled(widths.map(runViewport));
 const failures=results.flatMap((result,i)=>result.status==='rejected'?
   [new Error('ADAM scenario failed at '+widths[i]+'px',{cause:result.reason})]:[]);
 if(failures.length)throw new AggregateError(failures,'ADAM browser scenarios failed');
 console.log('Loaded-close fallback excludes invalid OHLC rows and forming candles without claiming plan verification.');
 console.log('Recheck readiness shows the last verified close for a paused draft without promising a new close.');
 console.log('Wait questions report a recorded pre-confirmation stop touch instead of an entry threshold.');
 console.log('Natural invalidation questions distinguish the recorded rule from a prior stop touch without drawing.');
 console.log('Natural trigger follow-ups explain the recorded close and candle requirements only on the current chart.');
 console.log('Clear-chart questions and quotations preserve all drawing layers and the plan.');
 console.log('Clearing FX, ICT, manual and plan drawings preserves the plan for rechecks without restoring its overlay.');
 console.log('Invalid visible candles block animation and retain the reason only for the same chart revision.');
 console.log('Quoted or questioned drawing choices never start an animation, and Stop clears the choice.');
 console.log('A same-close recheck preserves the stop pause without issuing a new draft.');
 console.log('An explicit redraw cannot clear a recorded pre-confirmation stop touch.');
 console.log('Questioned plan redraw remains read-only; an explicit command still draws the verified plan.');
 console.log('Show on chart reuses verified visible gap context without showing a trade plan or stale candles.');
 console.log('A candle-range follow-up distinguishes revised data from a missing or interrupted chart animation.');
 console.log('Replay distinguishes a completed partial animation from a missing recording and leaves the chart unchanged.');
 console.log('A completed partial animation reports its exact closed-candle range without drawing or using stale data.');
 console.log('Offline visible gap readings label loaded closes and never claim live analysis or draw.');
 console.log('A direct analysis gap question reports only verified visible intervals, without drawing or diagnosing the cause.');
 console.log('Visible historical chart read preserves the viewport.');
 console.log('Scoped historical chart recheck passed.');
 console.log('Explicit visible closed-candle reading passed.');
 console.log('Bare analysis uses a verified chart tour, never a trade or a viewport jump.');
 console.log('Natural animation requests draw the verified chart tour, with no order or viewport change.');
 console.log('Drawing-first Turkish analysis animates the verified live chart without creating a plan.');
 console.log('Analyze and show in Turkish animates only the verified live chart and preserves historical views.');
 console.log('Explicit Turkish animation wording uses verified chart reading and respects motion settings.');
 console.log('A same-chart candle revision explains a stale animation reason without redrawing.');
 console.log('A completed analysis corrects a missing-drawing question without starting another chart tour.');
 console.log('High and low ATR are explained relative to the same chart history without a live value or a trade signal.');
 console.log('ATR discrepancies explain simple and Wilder methods without claiming the cause or moving the chart.');
 console.log('Natural ATR value questions report only a scope-checked verified sample and reject gaps.');
 console.log('ATR definition questions explain volatility without reading a value or changing the chart.');
 console.log('Why the analysis was not drawn reports only the scoped animation reason without redrawing.');
 console.log('Animation follow-up reports the last same-chart reason without re-running analysis.');
 console.log('Repeated animation questions keep only the matching transient reason and forget it when context changes.');
 console.log('Animation completion requires a verified drawing and never certifies a skipped or interrupted tour.');
 console.log('Chart animation replay preserves the reading scope and rejects stale or text-only requests.');
 console.log('Replay explains changed candles only in the matching live chart and never redraws stale data.');
 console.log('Short interrupted chart sequences explain the verified visible animation minimum without drawing.');
 console.log('Background-interrupted visible animation explains its scoped failure without allowing replay.');
 console.log('Verified visible candle animation completion reports its limited scope and cannot be replayed.');
 console.log('Short visible animation refusals retain a scoped reason for follow-ups without allowing replay.');
 console.log('The short analysis choice uses the verified chart tour and keeps the candle-data guard.');
 console.log('Interrupted NASDAQ candle feeds trace only the verified visible segment without making a live claim.');
 console.log('Undrawn full chart tour explicitly reports no new overlay in both languages.');
 console.log('Natural Turkish full read and animation draws only on verified chart data.');
 console.log('Offline complete chart tours label cached candles and report no drawing in both languages.');
 console.log('Offline full chart animation distinguishes unverifiable cached candles from a short sample.');
 console.log('Full text reading reports unverifiable loaded candles without changing cached or panned charts.');
 console.log('Paused live analysis suggests visible candles only when the on-screen OHLC sample is valid.');
 console.log('Offline short analysis only offers a visible-candle read when cached OHLC is valid.');
 console.log('Full reading distinguishes too few valid closes, a recent time gap, and unverified candle data.');
 console.log('Failed full chart reading offers only a verified visible-candle alternative.');
 console.log('Interrupted visible chart tour cleans its overlay and never certifies a partial drawing.');
 console.log('Background-started animation explains text fallback; a foreground retry draws without preference changes.');
 console.log('Disabled animation explains the text fallback without changing motion preferences.');
 console.log('Offline live analysis explains disconnect, protects chart, and animates after reconnect.');
 console.log('Blocked live chart reading explains the actual blocker without calling it a trade plan.');
 console.log('Explicit text-only analysis reads closed candles without drawing or saving preferences.');
 console.log('Natural visible candle correction stays in the selected viewport.');
 console.log('Short visible-range OHLC reading passed.');
 console.log('Gapped visible-range candle summary passed.');
 console.log('Scoped visible reading explanation passed.');
 console.log('Visible summary gap follow-up reports only the verified window without redrawing.');
 console.log('Visible summary gap intervals come from the unchanged receipt and list at most three.');
 console.log('Visible summary reports exact verified candle close bounds without drawing.');
 console.log('Scoped visible reading readiness passed.');
 console.log('Scoped full reading coverage passed.');
 console.log('Scoped full reading close bounds passed.');
 console.log('Scoped full reading data gaps passed.');
 console.log('Scoped full reading RSI evidence passed.');
 console.log('Scoped full reading reaction zones passed.');
 console.log('Scoped full reading volatility evidence passed.');
 console.log('Scoped full reading close change passed.');
 console.log('Scoped full reading follow-up help passed.');
 console.log('Scoped full reading price extremes passed.');
 console.log('Scoped full reading exact extreme candles passed.');
 console.log('Scoped full reading candle direction counts passed.');
 console.log('Scoped plan recheck readiness passed.');
 console.log('Natural last verified close questions passed.');
 console.log('Scoped source continuity wording passed.');
 console.log('Scoped plan outcome data diagnosis passed.');
 console.log('Natural saved draft outcome data questions passed.');
 console.log('Scoped plan retest receipt passed.');
 console.log('Natural saved retest entry confirmation questions passed.');
 console.log('Scoped plan recap passed.');
 console.log('Scoped plan exit receipt passed.');
 console.log('Scoped pre-confirmation cancellation candle receipt passed.');
 console.log('Natural pre-confirmation stop touch questions passed.');
 console.log('Scoped verified exit candle count passed.');
 console.log('Scoped conditional draft follow-up help passed.');
 console.log('Scoped saved market data provider questions passed.');
 console.log('Scoped saved conditional draft direction passed.');
 console.log('Scoped plan trigger receipt passed.');
 console.log('Natural draft trigger status questions passed.');
 console.log('Natural closing candle without confirmation questions passed.');
 console.log('Natural body-only confirmation questions passed.');
 console.log('Natural measured clearance shortfall questions passed.');
 console.log('Natural wick versus close threshold questions passed.');
 console.log('Scoped plan observation window passed.');
 console.log('Natural saved draft observation length passed.');
 console.log('Natural draft cancellation versus expiry questions passed.');
 console.log('Scoped plan outcome ambiguity passed.');
 console.log('Natural same-candle stop-target sequence questions passed.');
 console.log('Scoped plan trigger quality passed.');
 console.log('Natural saved trigger wick questions passed.');
 console.log('Scoped plan trigger distance passed.');
 console.log('Scoped plan level basis passed.');
 console.log('Scoped plan risk distances passed.');
 console.log('Scoped plan freshness reasons passed.');
 console.log('Scoped plan closed candle age passed.');
 console.log('Scoped plan source provenance passed.');
 console.log('ADAM: 390 and 1440 px, typed XAU, cursor, stop, replot, new close, stale scope, text-only, previous outcome and open-candle exclusion, read-only wait explanation, decision evidence, plot receipt, clipped canvas, stale guard and scoped review receipt read-only invalidation scoped filtered options and scored alternatives passed.');
}finally{server.closeAllConnections?.();await new Promise(resolve=>server.close(resolve));}
