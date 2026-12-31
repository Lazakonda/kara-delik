import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {verifiedAdamBreakInventory} from '../src/adam-break-inventory.js';
import {describeBreakEvidence} from '../src/adam-break-evidence.js';
import {pinAdamBreakRow,currentPinnedAdamBreak,recheckAdamFocusedBreak} from '../src/adam-break-selection.js';
const app=readFileSync('src/observatory.js','utf8');
function take(a,b){
 const i=app.indexOf(a),j=app.indexOf(b,i+1);
 assert(i>=0&&j>i,a);return app.slice(i,j);
}
const fixture=`
 const source='Kraken',view='bars',state='ready',currentSymbol=()=>['BTC/USD'],loadedInterval=1;
 const bars=[[60,10,12,9,10],[120,10,11,9,11],[180,11,14,10,13]];
 while(bars.length<size)bars.push([bars.length*60+60,13,14,12,13]);
 if(down)for(const b of bars)b.splice(1,4,30-b[1],30-b[3],30-b[2],30-b[4]);
 const analysis={marks:[['breaks',down?18:12,down?'CHoCH ↓':'BOS ↑',0,null,2]]};
 let tab=1,chartBroker='a',chartOffset=0,chartRightSlots=slots,keyboardCandle=null,hovered={time:420},chartFrame=null;
 const chart={},document={activeElement:null},byId=()=>({}),renderChartAnswer=()=>{};
 const chartWindow=()=>24,replayEnd=replay?20:null,revealed=()=>replay?bars.slice(0,replayEnd):bars;
 const oldHover=hovered,nav=[],updateNavigation=()=>nav.push([chartOffset,chartRightSlots]);
 const chartReadinessEvidence=({last})=>({lastClosed:last+60,kind:'latest'});
 let paired=false;
 const pairWorkspace={isOpen:()=>paired},chartTabOwner=()=>1,adamFxActiveTab=()=>tab;
 const chartReadingDock={isOpen:()=>true,showChart(){
   if(failure==='draft')return false;
   if(failure==='switch')tab++;
   if(failure==='correction')bars[2][4]=down?16:14;
   if(failure!=='blur')document.activeElement=chart;
   return true;
 }};
 ${take('const maximumOffset = ()','const setupMode =')}
 ${take('function visibleCandleEnd() {','\n')}
 ${take('function currentAdamBreakInventory(', 'function adamStatisticScope(')}
 function draw(){
  const data=revealed();
  ${take('    const ending = data.length - chartOffset;', '    // Analysis, replay, and storage')}
  chartFrame={first:firstVisible,times:closedBars.map(b=>b[0]),closedCount:closedBars.length,rightSlots};
  if(keyboardCandle!==null&&document.activeElement===chart&&!chartFrame.times.includes(keyboardCandle))keyboardCandle=null;
  if(failure==='frame')chartFrame.times.fill(-1);
 }
 draw();
 const request={count:3,kind:null},snapshot=currentAdamBreakInventory(request);
 const pin=pinAdamBreakRow(snapshot,{index:1});
 assert(pin);
 const q={request,snapshot,pin};let chartQuestion={breakPick:q};
 if(failure==='tab')tab++;
 if(failure==='broker')chartBroker='b';
 if(failure==='paired')paired=true;
 if(failure==='revise')bars[2][4]=down?16:14;
 if(failure==='duplicate')analysis.marks.push([...analysis.marks[0]]);
 focusAdamBreakCandle(q);
 const proof=chartQuestion.focusedBreakProof,row=currentFocusedBreakProof(proof);
 tab++;
 const stale=currentFocusedBreakProof(proof);
 ({focus:chartQuestion.breakFocus,time:keyboardCandle,slots:chartRightSlots,offset:chartOffset,
   hover:hovered===oldHover,from:chartFrame.first,kind:row?.kind,stale,nav});
`;
function run({down=false,size=20,slots=5,failure='',replay=false}={}){
 return runInNewContext(fixture,{assert,verifiedAdamBreakInventory,describeBreakEvidence,pinAdamBreakRow,
  currentPinnedAdamBreak,recheckAdamFocusedBreak,down,size,slots,failure,replay});
}

for(const down of [true,false]){
 for(const size of [20,24,40])for(const slots of [0,2,3,5]){
   const r=run({down,size,slots});
   assert.equal(r.focus,'focused',[down,size,slots].join('/'));
   assert.equal(r.time,180);assert.equal(r.from<=2,true);
   assert.equal(r.kind,down?'CHoCH':'BOS');
   assert.equal(r.slots,size>24?slots:Math.min(slots,2));
   assert.equal(r.stale,null,'other tab cannot reuse break proof');
   if(r.slots!==slots||r.offset)assert.equal(r.nav.length,1);
 }
 for(const failure of ['tab','broker','paired','revise','switch','frame','blur','draft','correction','duplicate']){
   const r=run({down,failure});
   assert.notEqual(r.focus,'focused',failure);
   assert.equal(r.time,null);assert.equal(r.kind,undefined);
   assert.equal(r.slots,5);assert.equal(r.offset,0);assert(r.hover);
 }
 const replay=run({down,size:40,slots:5,replay:true});
 assert.equal(replay.time,180);assert.equal(replay.slots,5);
}
console.log('BOS / CHoCH: 24 positions, 20 stale and rollback cases, 2 replay cutoffs passed.');
