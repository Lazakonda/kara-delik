import assert from 'node:assert/strict';
import vm from 'node:vm';
import {ocrCancellation} from '../src/ocr-cancellation.js';
import {readFileSync} from 'node:fs';
const src=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const from=src.indexOf('function sameAutomaticPlan(');
const to=src.indexOf('function currentChartCandidates(',from);
const candle={symbol:'BTC/USD',source:'Kraken',interval:'5',mode:'breakout',direction:1,closedAt:1700000000,atr:5,entry:105,stop:100,target:120,horizon:12,ruleVersion:2};
const state={frozenKey:p=>p?[p.symbol,p.source,p.interval,p.mode,p.direction,p.closedAt].join('|'):'',
 frozenTradePlan:candle,recent:{...candle},frozenReport:{verified:true},autoPin:true,frozenAutoMode:'standard',currentChartLevelMode:()=> 'standard',automaticChartReady:()=>true,view:'bars',state:'ready',chartOffset:0,replayEnd:null,dismissedConfirmation:'',
 recentChartPlan:()=>state.recent};
vm.createContext(state);
vm.runInContext(src.slice(from,to),state);
const sync=()=>vm.runInContext('syncRecentChartPlan()',state);
sync();
assert.equal(state.frozenTradePlan,candle);
assert(state.frozenReport);
state.recent={...candle,entry:106};
sync();
assert.equal(state.frozenTradePlan.entry,106);
assert.equal(state.frozenReport,null);
state.autoPin=false;state.recent={...candle,entry:108};sync();
assert.equal(state.frozenTradePlan.entry,106,'manual plan must stay frozen');

const axis=src.slice(src.indexOf('async function readScreenshotAxis()'),src.indexOf('let analysis = null;'));
const receipt={upper:220,lower:180,side:'right',preference:'auto'};
const ui={view:'image',capture:{naturalWidth:380},uploadState:'',axisState:'ready',automaticAxis:receipt,imageUrl:'one',
 screenshotMarket:'old',imageMatch:'match',axisReason:null,imageAxisRequest:null,ocrCancellation,AbortSignal,AbortController,imageAxisTimeoutMs:1000,
 preference:'auto',instruments:[],renderAxisStatus(){},renderImageScenarios(){},draw(){},
 byId:()=>({value:ui.preference}),clearImageMatch(){ui.imageMatch=null;},
 detectImageAxis:async()=>{throw Error('offline')},readImageIdentity:(heading)=>heading};
vm.createContext(ui);
vm.runInContext(axis,ui);
const read=()=>vm.runInContext('readScreenshotAxis()',ui);
await read();
assert.equal(ui.axisState,'retained');
assert.equal(ui.automaticAxis,receipt);
assert.equal(ui.imageMatch,'match');
ui.preference='left';await read();
assert.equal(ui.axisState,'error');
assert.equal(ui.automaticAxis,null,'do not carry an estimate over to a different scale');
assert.equal(ui.imageMatch,null);
ui.preference='auto';ui.automaticAxis=receipt;
ui.detectImageAxis=async()=>({axis:null,heading:'new',axisReason:'conflicting-scales'});
await read();
assert.equal(ui.axisState,'unclear');
assert.equal(ui.automaticAxis,null,'a newly observed contradiction invalidates the earlier estimate');
assert.equal(ui.axisReason,'conflicting-scales');
console.log('Continuity: corrected automatic levels follow the same-time OHLC revision; manual anchors stay frozen; failed image OCR retry preserves only compatible evidence.');
