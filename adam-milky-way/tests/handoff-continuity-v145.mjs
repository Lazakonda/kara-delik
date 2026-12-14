import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {sameWatchCandidate,refreshScanResult} from '../src/trade-desk.js';

const bar=1700002800;
const rescue={mode:'pullback',direction:-1,entry:102,stop:105,target:95};
const row={kind:'scenario',symbol:'BTC/USD',source:'Kraken',interval:'5',closedAt:bar,
  mode:'breakout',direction:1,entry:104,stop:100,target:114,alternatives:[rescue]};
const fresh=refreshScanResult(row,{now:bar+30});
assert(sameWatchCandidate(fresh,row,row));
assert(sameWatchCandidate(fresh,row,rescue));
assert(!sameWatchCandidate({...fresh,alternatives:[{...rescue,stop:106}]},row,rescue));
assert(!sameWatchCandidate({...fresh,source:'biquote'},row,row));
assert(!sameWatchCandidate({...fresh,closedAt:bar+300},row,row));
assert(!sameWatchCandidate(refreshScanResult(row,{now:bar+420}),row,row));
assert(!sameWatchCandidate(refreshScanResult(row,{now:bar+30,online:false}),row,row));

const js=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const slice=js.slice(js.indexOf('let chartLevelOrigin='),js.indexOf('function liveCandidateContext('));
const context=vm.createContext({chartLevelMode:'adaptive',frozenTradePlan:row,old:row});
vm.runInContext(slice,context);
const evalMode=expr=>vm.runInContext(expr+';currentChartLevelMode()',context);
assert.equal(evalMode(''), 'adaptive');
assert.equal(evalMode("chartLevelOrigin={plan:old,mode:'standard'}"),'standard');
assert.equal(context.chartLevelMode,'adaptive','temporary handoff cannot change user preference');
assert.equal(evalMode('frozenTradePlan={...old}'),'adaptive','different plan cannot inherit the display override');
assert.equal(evalMode('frozenTradePlan=null'),'adaptive');
console.log('Handoff: user display preference survives standard watch opening, with stale/offline/changed candidates blocked before saving.');
const {scanCardChartDestination}=await import('../src/trade-desk.js');
assert.equal(scanCardChartDestination(fresh,row,row).plan.entry,104);
assert.equal(scanCardChartDestination(fresh,row,rescue).plan.entry,102);
assert.equal(scanCardChartDestination({...fresh,closedAt:bar+300},row,row),null);
assert.equal(scanCardChartDestination({...fresh,entry:105},row,row),null);
assert.equal(scanCardChartDestination({...fresh,alternatives:[{...rescue,target:94}]},row,rescue),null);
assert.equal(scanCardChartDestination({...fresh,pattern:'changed'},row,row),null);
assert.equal(scanCardChartDestination(refreshScanResult(row,{now:bar+30,online:false}),row,row),null);
assert.deepEqual(scanCardChartDestination(fresh,{...row,kind:'none'},row),{mode:undefined,plan:null});
console.log('Scan chart routes carry only the exact clicked scenario; diagnostic cards never pick up a new setup silently.');

const desk=readFileSync(new URL('../src/trade-desk.js',import.meta.url),'utf8');
const returnLogic=desk.slice(desk.indexOf('  function focusDeskReturn('),desk.indexOf("  scanButton.addEventListener"));
const finish=new Function(`
 const hits=[];
 const dial={open:true,scrollTop:0,getBoundingClientRect:()=>({bottom:330})};
 const chrome={getBoundingClientRect:()=>({bottom:150})},deskTab=()=> 'scan',scrollByTab={scan:40};
 const filterBar={hidden:false},handoffNote={},phrase=(_,tr)=>tr;
 const target=(name,top,bottom)=>({focus:()=>hits.push(name),getBoundingClientRect:()=>({top,bottom})});
 const filter=target('filter',130,154),profileLabel=target('profile',188,221);
 const scanHost={querySelectorAll:()=>visible?[card]:[]};
 const group={tagName:'DETAILS',open:false,parentElement:scanHost};
 const card={...target('card',301,347),dataset:{scanControl:'x'},getClientRects:()=>group.open?[1]:[],closest:()=>null,parentElement:group};
 let returningTo=null,visible=false,showingWatch=false,returningWatchKey=null;
 ${returnLogic}
 return {restoreDeskPosition,group,dial,handoffNote,hits,open:show=>{returningTo='x';visible=show;}};
`)();
finish.open(true);finish.restoreDeskPosition();
assert.equal(finish.group.open,true);
assert.equal(finish.hits.at(-1),'card');
assert.equal(finish.dial.scrollTop,179);
finish.open(false);finish.restoreDeskPosition();
assert.equal(finish.hits.at(-1),'filter');
assert.match(finish.handoffNote.textContent,/liste.*görünmüyor/);
console.log('Mobile desk return expands the matching result group or restores a visible filter without changing selection.');
