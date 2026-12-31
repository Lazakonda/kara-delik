import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const app=readFileSync('src/observatory.js','utf8');
function take(start,end){
  const i=app.indexOf(start),j=app.indexOf(end,i+1);
  assert(i>=0&&j>i,start);return app.slice(i,j);
}
// Use the renderer's real first-visible calculation, native handlers, and ADAM's
// action snapshot. No synthetic empty candles or provider requests.
const fixture=`
 const view='bars',state='ready',source='CSV',loadedInterval=5,replayTimer=null,pairWorkspace=null;
 const ink=Object.freeze([{kind:'ray'}]),marketDrawings={get:()=>({mode:false,items:ink})};
 const bars=Array.from({length:size},(_,i)=>[(i+1)*300]),chartWindow=()=>capacity;
 let tab=1,chartBroker='sample',chartOffset=0,chartRightSlots=slots,chartFrame=null,keyboardCandle=null,hovered=null;
 const chartTabOwner=()=>1,adamFxActiveTab=()=>tab,chartType='candles',request=1,range={min:100,max:120};
 let manualPriceRange=range;
 const chartReadingDock={showChart:()=>{onChange('show');draw();return true;}},phrase=(_,tr)=>tr,timeLabel=String;
 const document={activeElement:null},controls={lens:{value:5},'chart-period':{},validation:{},quote:{}},byId=id=>controls[id];
 for(const name of ['older','newer','edge'])controls['chart-'+name]={addEventListener(_,cb){this.click=cb;}};
 const noop=()=>{},renderSpiderDecision=noop,renderMarketBrief=noop,analysis={},refreshFrozenTradePanel=noop,
  resetTrace=noop,restingQuote=noop,renderChartScenarioPlan=noop,updateBrokerPriceCompare=noop,
  currentSymbol=()=>['sample'],renderFeedControl=noop,renderPairView=noop;
 const syncLiveMarketView=noop,renderQuoteReadiness=()=>true,updateProvenance=noop,importUI={},priceText=String,candleKeyboardStatus={};
 ${take('function adamPriceScaleScope(', 'function adamVisibleCandleCount(')}
 ${take('const maximumOffset = ()','const setupMode =')}
 ${take('function visibleCandleEnd() {','\n')}
 ${take('function updateNavigation(', "chart.addEventListener('pointerdown', (event) => {")}
 ${take("byId('chart-older').addEventListener", 'const historyLabels')}
 ${take('function adamLoadedEdgeScope(', 'function adamRelativePanScope(')}
 function draw(){
  const data=bars.slice(0,replayEnd??bars.length);
  ${take('    const ending = data.length - chartOffset;', '    // Analysis, replay, and storage')}
  const scale=manualPriceRange,candleRight=500,plotRight=600,bottom=300,visibleBars=closedBars,priceBars=visibleBars,adamVisibleCandleCount=noop;
  ${take('    chartFrame={first:firstVisible,closedCount:closedBars.length,count:visibleBars.length,','    const savedAnalysis=')}
 }
 function onChange(when){
  if(change===when+'-tab')tab++;
  if(change===when+'-pad')chartRightSlots=1;
  if(change===when+'-provider')chartBroker='other';
  if(change===when+'-stale')chartFrame.times[1]++;
 }
 draw();updateNavigation();
 const first=chartFrame.first,older=controls['chart-older'],disabled=older.disabled;
 const loadedEdgeActions=['chart-oldest-loaded','chart-newest-loaded'],scopedAction={id:newest?loadedEdgeActions[1]:loadedEdgeActions[0]};
 ${take('  const loadedEdgeScope=loadedEdgeActions.', '  const relativePanScope=')}
 onChange('before');
 let result;
 if(native){if(!disabled)older.click();}else result=runAdamLoadedEdge(loadedEdgeScope,newest);
 assert.equal(manualPriceRange,range);assert.equal(marketDrawings.get().items,ink);
 ({first,disabled,result,from:chartFrame.first,offset:chartOffset,slots:chartRightSlots,nowDisabled:older.disabled});
`;
function check(opts){
  return runInNewContext(fixture,{assert,capacity:60,size:36,slots:12,change:'',native:false,newest:false,replayEnd:null,...opts});
}

for(const size of [36,60,120])for(const slots of [0,1,12]){
  const offset=Math.max(0,size-60),first=offset+slots;
  for(const native of [true,false]){
    const r=check({native,size,slots});
    assert.equal(r.first,first);
    assert.equal(r.disabled,first===0,'older button vs first rendered candle: '+size+'/'+slots);
    assert.equal(r.from,native?Math.max(0,offset-30):0);
    assert.equal(r.nowDisabled,r.from===0);
    assert.equal(r.slots,0);
    if(!native)assert.match(r.result,first?/en eski yüklü muma kaydırdım/:/zaten en eski/);
  }
  const latest=check({size,slots,newest:true});
  assert.match(latest.result,/zaten en son/);
  assert.equal(latest.slots,slots);assert.equal(latest.from,first);
}
for(const change of ['before-tab','before-pad','before-provider','before-stale','show-tab','show-pad','show-provider']){
  const stale=check({change,size:120});
  assert.match(stale.result,/Grafiği kaydırmadım/,change);assert.equal(stale.offset,0,change);
}
assert.equal(check({size:2,slots:1}).disabled,true);
assert.equal(check({replayEnd:24}).disabled,true);
assert.match(check({replayEnd:24}).result,/Grafiği kaydırmadım/);
for(const slots of [-1,1.5,NaN])assert.match(check({slots}).result,/Grafiği kaydırmadım/);
console.log('Chart history: right margin, native and chat edges, tab/provider changes, scale and replay passed.');
