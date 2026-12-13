import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {inspectAdaptiveLiveSearch} from '../src/adaptive-live-search.js';
import {chartLevelDisplay,adaptiveDisplayMessage} from '../src/chart-level-display.js';
import {chartEntryStatus} from '../src/chart-entry-status.js';
import {describeChartDecision} from '../src/chart-decision-summary.js';
const hour=1700002800,step=300;
assert.equal(hour%3600,0);
const data=(minute,cap=720)=>{
  const n=288+minute/5;
  return Array.from({length:n},(_,i)=>{
    const p=100+i*.03;
    return [hour+(i-288)*step,p-.02,p+.42,p-.58,p];
  }).slice(-cap);
};
const context={symbol:'EUR/USD',interval:'5',source:'biquote',view:'bars',state:'ready'};
const options={cost:0,horizon:12,mode:'breakout',explicit:true};
const diagnose=(bars,minute,overrides={},opts={})=>inspectAdaptiveLiveSearch(bars,{...context,...overrides},
  {...options,now:hour+minute*60+2,...opts});
assert.equal(diagnose(data(0,288),0).kind,'found');
for(const min of [5,15,30,55]){
  assert.deepEqual(diagnose(data(min,288),min),{kind:'no-context',plan:null});
  assert.equal(diagnose(data(min),min).kind,'found','retained real bars restore context');
}
const gapped=data(30).filter((_,i)=>i!==120);
assert.equal(diagnose(gapped,30).kind,'no-context');
assert.equal(diagnose(data(30,288).slice(0,15),30).kind,'unavailable','not a fresh lower-timeframe window');
assert.equal(diagnose(data(30,288),30,{replay:true}).kind,'unavailable');
assert.equal(diagnose(data(30,288),30,{source:'CSV'}).kind,'unavailable');
assert.equal(diagnose(data(30,288),30,{}, {now:hour+3600+900}).kind,'unavailable');
assert.equal(diagnose(data(0).map(([t])=>[t,100,100,100,100]),0).kind,'no-match','flat OHLC is not missing');
assert.equal(diagnose(data(0),0,{}, {omit:()=>true}).kind,'no-match');
assert.equal(diagnose(data(55),55,{symbol:'BTC/USD',source:'Kraken'}).kind,'found');
for (const [symbol,interval,span,end] of [['XAU/USD','5',300,hour+1800],
    ['XCU/USD','5',300,hour+1800],['EUR/USD','240',14400,Math.floor(hour/86400)*86400]]) {
  const sequence=Array.from({length:180},(_,i)=>[end-(180-i)*span,100,101,99,100]).filter((_,i)=>i!==58);
  const decision=inspectAdaptiveLiveSearch(sequence,{...context,symbol,interval},{...options,now:end+2});
  assert.equal(decision.kind,'no-context');
}

// Verify the actual chart wiring for both modes, not just the message formatter.
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const chart=app.slice(app.indexOf('function displayedChartExpiry('),app.indexOf('function inspectCurrentScenario('));
assert(chart.startsWith('function displayedChartExpiry('));
const phrase=(_en,tr)=>tr;
const makeNode=()=>({dataset:{},textContent:'',addEventListener(name,callback){this[name]=callback;}});
const placed=[];
let summary;
const env=vm.createContext({chartQuestion:null,chartLevelMode:'adaptive',adaptiveSearchKind:null,frozenTradePlan:null,latestAdaptiveRead:null,
  view:'bars',chartOffset:0,replayEnd:null,state:'ready',tracked:false,autoFollow:true,feedWarning:false,
  request:1,marketRevision:1,feedIssue:null,byId:()=>({}),mountChartDecision:()=>data=>{summary=describeChartDecision(data,phrase);},
  navigator:{onLine:true},source:'biquote',loadedInterval:'5',bars:data(30,288),levelStorage:{},
  document:{createElement:makeNode},stage:{after:(...items)=>placed.push(...items)},phrase,priceText:String,
  Date:{now:()=>(hour+1802)*1000},currentSymbol:()=>['EUR/USD'],
  setupMode:()=>options.mode,setupLabels:{breakout:'Breakout'},historicalSettings:()=>({total:0,horizon:12}),
  supportsNativeAdaptive:()=>false,nativeAdaptiveInterval:()=>null,liveState:null,visibleBiquoteMarketStatus:()=>null,describeTradeFeedContext:()=>({kind:env.navigator.onLine?'ready':'offline'}),inspectAdaptiveLiveSearch,chartLevelDisplay,adaptiveDisplayMessage,
  matchingTradePlan:()=>false,chartEntryStatus,latestFrozenRead:null,frozenReport:null,
  chartEntryLine:d=>d.reason,recentScanConfirmation:()=>null,selectRecentChartPlan:()=>null,
  saveChartLevelMode:()=>{},renderScenarioComparison:()=>{},draw:()=>{},standardPendingChartPlan:()=>null});
vm.runInContext(chart+'\nfunction refreshFrozenTradePanel(){renderChartLevelStatus(chartLevelStatus());}\nchartDiagnosisMarket={kind:"latest"};syncRecentChartPlan();refreshFrozenTradePanel();',env);
const [note,toggle]=placed;
assert.equal(toggle.hidden,false);
assert.match(note.textContent,/üst zaman dilimi verisi eksik/);
assert.equal(note.dataset.entryState,'no-context');
assert.equal(summary.entry,'no-context');
assert.equal(vm.runInContext('displayedChartLevels(null).levels',env),null);
toggle.click();
assert.equal(note.textContent,'no-scenario');
assert.equal(summary.entry,'no-scenario');
assert.equal(toggle.textContent,'Uyarlamalı seviyeleri göster');
toggle.click();
assert.equal(note.dataset.entryState,'no-context');
vm.runInContext('navigator.onLine=false; syncRecentChartPlan();refreshFrozenTradePanel()',env);
assert.equal(note.dataset.entryState,'offline');
assert.equal(summary.data,'offline');
assert.equal(summary.entry,'no');
console.log('Adaptive chart: missing higher context is distinct from no setup, flat data, and stale/offline; standard toggle preserved.');
