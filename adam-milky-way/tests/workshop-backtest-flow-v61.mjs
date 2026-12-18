import {chartHistoryPrefix} from '../src/chart-viewport.js';
import {mountWorkshopContextCard} from "../src/workshop-context-card.js";
import {compareWorkshopReports,mountWorkshopPairControls,optionalWorkshopMode,renderWorkshopPair} from '../src/workshop-comparison.js';
import {makePortableResearch,readPortableResearch,maxPortableBytes} from '../src/research-portable.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { mountWorkshopLab } from '../src/workshop-lab.js';
import { makePaperDecision, matchesPaperAnchor, paperOutcome, paperReplayKey, readPaperDecisions, storePaperDecision } from '../src/paper-replay.js';
import { followScenario } from '../src/market.js';
import * as research from '../src/research-review.js';
import {minimumStabilityCases} from '../src/research-practice.js';
import {rankContextualScenarios,scenarioOrderingCopy} from '../src/scenario-ordering.js';
import { historicalComparisonBasis } from '../src/workshop-evidence.js';

class Node {
  constructor(tag) {this.tag=tag;this.children=[];this.dataset={};this.listeners={};this.textContent='';this.value='';this.open=false;}
  setAttribute(key,value) { (this.attributes ||= {})[key]=value; }
  append(...items) {this.children.push(...items);}
  after(n) {this.next=n;}
  before(n) {this.prev??=n; (this.preceding??=[]).push(n);}
  addEventListener(type,fn) {this.listeners[type]=fn;}
  replaceChildren(...nodes) {this.children=nodes;}
  contains(node) {return this.children.includes(node);}
}
globalThis.document={createElement:tag=>new Node(tag)};
const anchor=new Node('main');
let language='tr', loads=0, attempts=0;
let finishComparison;
const refresh=mountWorkshopLab(anchor,(en,tr)=>language==='tr'?tr:en, async()=>{
  loads++;
  return {
    mountExperiments(parent, options) {
      assert(options.embedded);
      parent.append(new Node(loads===1?'bad-tile':'good-tile'));
      if(loads===1) throw Error('blocked after partial mount');
    },
    mountComparison(parent) {
      ++attempts;
      parent.append(new Node(attempts===1?'bad-control':'good-control'));
      if(attempts===1)throw Error('blocked after partial comparison mount');
      return new Promise(resolve=>{finishComparison=resolve;});
    },
  };
});
const lab=anchor.next;
const [,,status,comparison,tools]=lab.children;
const [label,compareUI,compareStatus]=comparison.children;
assert.equal(loads,0);
lab.open=true; await lab.listeners.toggle();
assert.match(status.textContent,/açılamadı/);
assert.equal(tools.children.length,0);
assert.equal(comparison.hidden,true);
language='en';refresh();assert.match(status.textContent,/Could not open the tools/);
lab.open=false;await lab.listeners.toggle();
lab.open=true;await lab.listeners.toggle();
assert.deepEqual(tools.children.map(n=>n.tag),['good-tile']);
assert.equal(comparison.hidden,false);
assert.equal(status.textContent,'');
assert.equal(attempts,0);
comparison.open=true;await comparison.listeners.toggle();
assert.match(compareStatus.textContent,/Could not open the comparison/);
assert.equal(compareUI.children.length,0);
comparison.open=false;await comparison.listeners.toggle();
comparison.open=true;const pending=comparison.listeners.toggle();
assert.match(compareStatus.textContent,/Opening comparison/);
await comparison.listeners.toggle();assert.equal(attempts,2);
finishComparison();await pending;
assert.deepEqual(compareUI.children.map(n=>n.tag),['good-control']);
assert.equal(compareStatus.textContent,'');
language='tr';refresh();
assert.equal(label.textContent,'Grafik okuyucularını karşılaştır');
await comparison.listeners.toggle();assert.equal(attempts,2);

const records=new Map();
const storage={getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v)};
const bar=[1380,99,100,98,99];
const context={bar,symbol:'XAU/USD',interval:'1',source:'CSV',broker:'My Broker',horizon:6,ruleVersion:'fixture',mode:'breakout',
  plan:{setup:true,mode:'breakout',direction:1,entry:100,stop:98,target:104}};
const draft=makePaperDecision(context,{decision:'accept',note:'ok'},'decision-1',1200);
assert.equal(storePaperDecision(storage,{...draft,untrusted:{payload:'do not store'}}),'saved');
const serialized=JSON.parse(storage.getItem(paperReplayKey));
assert.equal(Object.hasOwn(serialized[0],'untrusted'),false);
assert.equal(storePaperDecision(storage,{...draft,time:1440,note:'overwrite by id'}),'duplicate');
assert.equal(storePaperDecision(storage,{...draft,id:'decision-2',broker:'my  broker'}),'duplicate');
assert.equal(readPaperDecisions(storage)[0].note,'ok');
assert.equal(storePaperDecision(storage,{...draft,id:'decision-zero',interval:'0'}),'invalid');
const next=[1440,99,101,99,100.5];
const exit=[1500,100,104,100,103];
const run=(plan,visible,horizon)=>followScenario(plan,visible,horizon,{conservativeGaps:true});
assert.equal(paperOutcome(draft,[bar],context,run).status,'waiting');
assert.equal(paperOutcome(draft,[bar,next],context,run).status,'active');
assert.equal(paperOutcome(draft,[bar,next,exit],context,run).status,'target');
assert.equal(paperOutcome(draft,[bar,exit],context,run).status,'gap');
assert.equal(paperOutcome(draft,[bar,next,exit],{...context,broker:'Other broker'},run),null);
assert.equal(paperOutcome({...draft,horizon:500},[bar,next,exit],context,run),null);
assert.equal(paperOutcome({...draft,levels:[100,105,104]},[bar,next,exit],context,run),null);
assert(matchesPaperAnchor(draft,{...context,broker:'MY Broker'}));

const source = fs.readFileSync(process.env.ADAM_V61_TEST_APP || new URL('../src/observatory.js',import.meta.url),'utf8');
const ui = source.slice(source.indexOf('let researchControls = null;'),source.indexOf('function imageBounds(width, height)'));
const map=new Map(['validation','benchmark-periods','benchmark-status','benchmark-archive','lens'].map(id=>[id,new Node('div')]));
map.get('validation').open=true;
map.get('lens').value='1';
const candles=Array.from({length:720},(_,i)=>{
  const p=100+[0,1,2,3,4,5,6,7,8,9,9,8][i%12];
  return [60*(i+1),p,p+.5,p-.5,p];
});
const controls={horizon:12,total:2},archives=new Map();
let reports=0, waitForReport=null;
map.get('benchmark-periods').ownerDocument=globalThis.document;
const env={chartHistoryPrefix,chartOffset:0,chartQuestion:null,renderChartAnswer(){},...research,mountWorkshopContextCard,timeLabel:String,compareWorkshopReports,mountWorkshopPairControls,optionalWorkshopMode,renderWorkshopPair, minimumStabilityCases, byId:id=>map.get(id), archives, archiveLookups:new Map(), archiveKey:()=> 'broker/1', archiveBroker:()=> 'broker',
  state:'ready', view:'bars', replayEnd:null, bars:candles, revealed:()=>candles, source:'CSV',chartBroker:'chart-broker',
  loadedInterval:'1',currentSymbol:()=>['XAU/USD'],setupMode:()=> 'range-up', setupName:x=>x,historicalSettings:()=>controls,
  document:globalThis.document, renderReviewControls(){},language:1,phrase:(_,tr)=>tr,reviewCostSummary:x=>x.total+' bp',
  makePortableResearch,readPortableResearch,maxPortableBytes,runResearchReport:async(...args)=>{reports++;if(waitForReport)await waitForReport;return research.buildResearchReport(...args);}, Date, AbortController,
};
const isolated=vm.createContext(env);
vm.runInContext(ui.replace(/function renderResearchReport\(target, report\) \{[\s\S]*?(?=\nfunction renderBenchmark)/,
  'function renderResearchReport(target, report) { target.append(researchElement("p", report.source.provider)); }\n'),isolated);
const go=()=>vm.runInContext('runResearchFromChart()',isolated);
const prepare=()=>vm.runInContext('prepareResearch(revealed())',isolated);
assert.equal(prepare().valid,true);
let resume;
waitForReport=new Promise(resolve=>{resume=resolve;});
const running=go();
const runningContext=()=>map.get('benchmark-periods').preceding[1];
assert.equal(runningContext().dataset.kind,'running');
assert.match(runningContext().children[1].children[0].children[1].textContent,/XAU\/USD.*chart-broker/);
env.currentSymbol=()=>['BTC/USD'];
vm.runInContext('renderBenchmark(revealed())',isolated);
assert.match(runningContext().children[1].children[0].children[1].textContent,/XAU\/USD/);
assert.match(runningContext().children[1].children[1].children[1].textContent,/BTC\/USD/);
resume();waitForReport=null;await running;
assert.equal(runningContext().dataset.kind,'previous');
env.currentSymbol=()=>['XAU/USD'];
assert.equal(reports,1);
const archive=map.get('benchmark-archive');archive.checked=true;
assert.equal(prepare().valid,false);
assert.equal(archive.disabled,false);
await go();assert.equal(reports,1);
vm.runInContext('renderBenchmark(revealed())',isolated);
assert.match(map.get('benchmark-periods').prev.children[0].textContent,/Seçili arşiv kullanılamıyor/);
assert.equal(map.get('benchmark-periods').preceding[1].dataset.kind,'previous');

archives.set('broker/1',{series:candles});assert.equal(prepare().valid,true);
await go();assert.equal(reports,2);
assert.match(map.get('benchmark-periods').children[0].textContent,/CSV archive/);
archives.delete('broker/1');archive.checked=false;
assert.equal(prepare().valid,true);
assert.equal(archive.disabled,true);
await go();assert.equal(reports,3);

const noisy={total:30,resolved:2,counts:{target:1,stop:1,open:12,ambiguous:11,untriggered:5}};
assert.deepEqual(historicalComparisonBasis(noisy),{judged:25,resolved:2,target:1,unsettled:23,rate:null});
const mature={total:30,resolved:20,counts:{target:10,stop:10,open:2,ambiguous:3,untriggered:5}};
assert.equal(historicalComparisonBasis(mature).rate,.4);
assert.equal(historicalComparisonBasis({...mature,total:34,counts:{...mature.counts,open:6}}).rate,null);
assert.equal(historicalComparisonBasis({...mature,total:31}).rate,null); // malformed denominator
assert.equal(historicalComparisonBasis({...mature,counts:{...mature.counts,target:0,stop:20}}).rate,0);

const comparisonMap=new Map(['scenario-compare','scenario-ready','chart-drawer','scenario-list'].map(id=>[id,new Node('div')]));
comparisonMap.get('scenario-compare').open=true;
comparisonMap.get('chart-drawer').open=true;
let review=noisy;
const comparisonContext=vm.createContext({revealed:()=>candles,byId:id=>comparisonMap.get(id), view:'bars', replayEnd:null, source:'CSV', activeDrawer:'analysis-panel',state:'ready',autoFollow:true,feedWarning:false,
  chartOffset:0,navigator:{onLine:true},chartLevelMode:'standard', currentChartLevelMode:()=>comparisonContext.chartLevelMode,
  liveCandidateContext:()=>({kind:'ready'}),scenarioRegime:()=>null,rankContextualScenarios,scenarioOrderingCopy,
  setupMode:()=> 'pullback', setupLabels:{breakout:['',''],pullback:['',''],'range-up':['',''],'range-down':['','']},
  setupName:m=>m,loadedInterval:1,language:1,phrase:(_,tr)=>tr,historicalSettings:()=>controls,
  scenarioFor:(_,mode)=>({setup:mode==='breakout',mode,direction:1,entry:4,stop:3,target:6,ratio:2}),
  frozenTradePlan:null,scenarioPreview:()=>new Node('figure'),historicalComparisonBasis,reviewScenarios:()=>review,priceText:String,format:String, document:globalThis.document});
const cmp=source.slice(source.indexOf('function scenarioReason(info)'),source.indexOf('function report(info)'));
vm.runInContext(cmp+'\nrenderScenarioComparison();',comparisonContext);
const articles=comparisonMap.get('scenario-list').children;
assert.equal(articles.length,4);
assert.equal(articles[0].children[3].tagName?.toLowerCase()??'figure','figure');
assert.equal(articles.find(x=>x.children[0].dataset.mode==='pullback').children[0].attributes['aria-pressed'],'true');
assert.equal(articles[0].children[0].dataset.mode,'breakout');
assert.match(articles[0].children.at(-1).textContent,/23 açık veya belirsiz/);
assert.doesNotMatch(articles[0].children.at(-1).textContent,/%/);
review=mature;
vm.runInContext('renderScenarioComparison()',comparisonContext);
assert.match(comparisonMap.get('scenario-list').children[0].children.at(-1).textContent,/%40.*tetiklenen/);
console.log('Workshop/backtest interaction checks: rollback/retry, paper identity and staged outcomes, archive selection, percentage evidence.');


comparisonContext.source='biquote';
vm.runInContext('renderScenarioComparison()',comparisonContext);
const liveArticles=comparisonMap.get('scenario-list').children;
assert.match(liveArticles[0].children.at(-1).textContent,/grafikte yönleri kıyasla/);
assert(!liveArticles[0].children.some(x=>/Stop |Hedef \d/.test(x.textContent)));

const end=1700002800, step=300;
const full=Array.from({length:294},(_,i)=>{
  const p=100+i*.03;
  return [end+(i-288)*step,p-.02,p+.42,p-.58,p];
});
const roll=full.slice(-288);
const hourly=Array.from({length:24},(_,i)=>{
  const b=full.slice(i*12,i*12+12);
  return [b[0][0],b[0][1],Math.max(...b.map(x=>x[2])),Math.min(...b.map(x=>x[3])),b.at(-1)[4]];
});
const {inspectLiveAdaptiveRegime}=await import('../src/adaptive-regime-live.js');
const {scenarioRegime}=await import('../src/scenario-regime.js');
const {adaptiveDisplayMessage,chartLevelDisplay}=await import('../src/chart-level-display.js');
const {chartEntryLine}=await import('../src/chart-entry-status.js');
const pin={mode:'breakout',entry:110};
const baseline={reason:'reference',levels:{entry:105,stop:104,target:107}};
let captures=[],requests=0,native={symbol:'EUR/USD',source:'biquote',interval:'60',series:hourly};
let observation={kind:'observed',trial:'managed',contextSource:'native-hourly',trigger:107.5,levels:{entry:108,stop:107,target:111}};
Object.defineProperty(comparisonContext,'latestAdaptiveRead',{get:()=>({plan:pin,obs:observation})});
Object.assign(comparisonContext,{revealed:()=>roll,loadedInterval:'5',chartLevelMode:'adaptive',scenarioRegime,inspectLiveAdaptiveRegime,
  currentSymbol:()=>['EUR/USD'],adaptiveContextInput:scope=>({...scope,nativeAdaptive:native}),
  requestAdaptiveHourly:()=>requests++,matchingTradePlan:()=>true,frozenTradePlan:pin,
  displayedChartLevels:plan=>chartLevelDisplay(comparisonContext.chartLevelMode,baseline,observation,plan),
  adaptiveDisplayMessage,chartEntryLine,
  scenarioPreview:(_doc,_series,options)=>{captures.push(options);return new Node('figure');}});
const renderCards=()=>{captures=[];vm.runInContext('renderScenarioComparison()',comparisonContext);return comparisonMap.get('scenario-list').children[0];};
const order=()=>comparisonMap.get('scenario-list').prev.textContent;
let card=renderCards();
assert.match(order(),/doğrulanmış saatlik veri/);
assert.equal(captures[0].levels.entry,108,'the adaptive card uses the same actual levels as the live chart');
assert.equal(captures[0].trigger,107.5,'retains the actual adaptive model trigger alongside the confirmed levels');
assert(card.children.some(x=>/108 · TP 111 · SL 107/.test(x.textContent)));
assert(!card.children.some(x=>/Tetiği izle/.test(x.textContent)));
assert.equal(requests,0);
observation={kind:'no-context'};
card=renderCards();
assert.equal(captures[0].levels,null,'missing context cannot paint standard confirmed lines');
assert.equal(captures[0].trigger,null,'missing context cannot paint a fixed trigger for the pinned card');
assert(card.children.some(x=>/üst zaman dilimi verisi eksik/.test(x.textContent)));
observation={kind:'observed',trial:'waiting',trigger:109};
card=renderCards();
assert.equal(captures[0].trigger,109);
assert(card.children.some(x=>/Deneme tetiği 109/.test(x.textContent)));
comparisonContext.chartLevelMode='standard';
renderCards();
assert.doesNotMatch(order(),/doğrulanmış saatlik veri/);
assert.equal(captures[0].levels.entry,105);
comparisonContext.chartLevelMode='adaptive';
native=undefined;
renderCards();
assert.match(order(),/Doğrulanmış üst zaman dilimi/);
assert.equal(requests,1);
native={symbol:'XAU/USD',source:'biquote',interval:'60',series:hourly};
renderCards();
assert.doesNotMatch(order(),/doğrulanmış saatlik veri/);
for(const state of [{chartOffset:3},{replayEnd:10},{autoFollow:false},{feedWarning:true},{source:'CSV'}]){
  Object.assign(comparisonContext,state);
  renderCards();
  assert.doesNotMatch(order(),/doğrulanmış saatlik veri/);
  assert.equal(captures[0].levels,null);
  assert.equal(requests,1);
  Object.assign(comparisonContext,{chartOffset:0,replayEnd:null,autoFollow:true,feedWarning:false,source:'biquote'});
}
console.log('Scenario panel: verified live context, same chart levels, explicit fallback boundaries and historical isolation.');
