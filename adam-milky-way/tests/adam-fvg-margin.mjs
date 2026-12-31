import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {pinAdamFvgFollowup,recheckAdamFvgFollowup} from '../src/adam-fvg-followup.js';
import {pinFvgRow,currentPinnedFvgRow} from '../src/adam-fvg-selection.js';
import {verifiedFvgInventory} from '../src/adam-fvg-inventory.js';

const app=readFileSync('src/observatory.js','utf8');
function take(a,b){
 const i=app.indexOf(a),j=app.indexOf(b,i+1);
 assert(i>=0&&j>i,a);return app.slice(i,j);
}
const fixture=`
 const bars=[[60,1,3,1,3],[120,2,7,2,7],[180,5,8,5,8],[240,5,8,5,8]];
 while(bars.length<size)bars.push([bars.length*60+60,6,8,6,8]);
 const source='biquote',view='bars',state='ready',currentSymbol=()=>['XAU/USD'],loadedInterval=1;
 const replayEnd=null,chartWindow=()=>24,analysis={marks:[['fvg',5,'FVG',0,3]]};
 const revealed=()=>bars,renderChartAnswer=()=>{},candleKeyboardStatus={},restingQuote=()=>'',byId=()=>({}),chart={},document={activeElement:null};
 let tab=1,chartBroker='one',chartOffset=0,chartRightSlots=slots,keyboardCandle=null,hovered={time:600},chartFrame=null;
 let paired=false;
 const adamFxActiveTab=()=>tab,chartTabOwner=()=>1,pairWorkspace={isOpen:()=>paired};
 const oldHover=hovered,nav=[];
 const updateNavigation=()=>nav.push([chartOffset,chartRightSlots]);
 const chartReadingDock={isOpen:()=>true,showChart(){
   if(failure==='draft')return false;
   if(failure==='switch')tab++;
   if(failure!=='blur')document.activeElement=chart;
   return true;
 }};
 ${take('const maximumOffset = ()','const setupMode =')}
 ${take('function currentFvgList(request) {','function focusedBreakProofScope(')}
 ${take('function focusAdamFvgCandle(', 'function adamStatisticScope(')}
 function draw(){
  const data=bars;
  ${take('    const ending = data.length - chartOffset;', '    // Analysis, replay, and storage')}
  chartFrame={first:firstVisible,times:closedBars.map(b=>b[0]),closedCount:closedBars.length,rightSlots};
  if(failure==='frame')chartFrame.times.fill(-1);
  ${take('    const keyboardIndex=document.activeElement===chart','      }else{\n        const bar=closedBars[keyboardIndex]')}
  }}
 }
 const request={count:1,side:null},snapshot=currentFvgList(request),scope=adamFvgFollowupScope(bars);
 const pin=pinAdamFvgFollowup(scope,analysis.marks[0],bars,60);
 const proof=recheckAdamFvgFollowup(pin,scope,bars,60,{timeline:true});
 const contact=adamFvgContactCandle(proof,bars,60);
 const q=kind==='row'?{request,snapshot,scope:snapshot.scope,pin:pinFvgRow(snapshot,1)}:{pin};
 let chartQuestion=kind==='row'?{fvgPick:q}:{fvgFollowup:q};
 if(failure==='edit')bars[kind==='contact'?3:1][2]++;
 if(failure==='pair')paired=true;
 if(failure==='tab')tab++;
 if(failure==='broker')chartBroker='two';
 if(kind==='row')focusAdamFvgCandle(q);
 else focusAdamFvgFollowup(q,kind==='contact'?contact:null);
 ({focused:chartQuestion?.fvgFocus,time:keyboardCandle,from:chartFrame?.first,slots:chartRightSlots,
   offset:chartOffset,preserved:hovered===oldHover,nav});
`;
function run(kind,size,slots,failure=''){
 return runInNewContext(fixture,{pinAdamFvgFollowup,recheckAdamFvgFollowup,pinFvgRow,currentPinnedFvgRow,
   verifiedFvgInventory,kind,size,slots,failure});
}

for(const kind of ['contact','formation','row']){
 const at=kind==='contact'?3:2;
 for(const size of [20,24,40])for(const slots of [0,3,5]){
   const r=run(kind,size,slots);
   assert.equal(r.focused,kind==='contact'?'contact':'focused',[kind,size,slots].join('/'));
   assert.equal(r.time,(at+1)*60);
   assert(r.from<=at&&r.from+24>at);
   assert.equal(r.slots,size>24?slots:Math.min(slots,at),'only reduce the margin when it masks the target');
   if(r.offset||r.slots!==slots)assert.equal(r.nav.length,1);
 }
 for(const failure of ['tab','broker','switch','edit','frame','blur','draft','pair']){
   const r=run(kind,20,5,failure);
   assert.equal(r.time,null,kind+'/'+failure);
   assert.equal(r.slots,5);assert.equal(r.offset,0);assert(r.preserved);
   assert(!['contact','focused'].includes(r.focused));
 }
}
console.log('FVG contact, formation and list focus: 27 viewport and 24 stale/rollback cases passed.');
