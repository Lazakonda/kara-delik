import assert from 'node:assert/strict';
import {buildResearchReport,fingerprintCandles} from '../src/research-review.js';
import {compareWorkshopReports,optionalWorkshopMode,renderWorkshopPair} from '../src/workshop-comparison.js';
let seed=3452,price=100;
const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const fixture=Array.from({length:1200},(_,i)=>{
  const open=price;price+=(random()-.5)*.8+Math.sin(i*.047)*.12;
  return [1700002800+i*300,open,Math.max(open,price)+random()*.15,Math.min(open,price)-random()*.15,price];
});
const options={symbol:'XAU/USD',source:'CSV archive',broker:'Synthetic',interval:'5',horizon:12,cap:30000,cutoff:null,
  createdAt:'2026-12-12T18:00:00.000Z',cost:{total:8,split:true,spread:4,fee:2,slippage:2},fingerprint:await fingerprintCandles(fixture)};
const first=buildResearchReport(fixture,{...options,mode:'range-up'});
const second=buildResearchReport(fixture,{...options,mode:'range-down'});
const result=compareWorkshopReports(first,second);
assert(result);assert.equal(result.input.sha256,options.fingerprint);
assert.equal(result.settings.cost.total,8);assert.equal(result.settings.horizon,12);
assert.equal(result.first.mode,'range-up');assert.equal(result.second.mode,'range-down');
assert.equal(result.first.later.candles,360);assert.equal(result.second.later.candles,360);
assert(result.sharedResolvedLater<=Math.min(result.first.later.resolved,result.second.later.resolved));
assert.equal(result.smallLaterSample,true);
assert(result.first.later.resolved>0&&result.second.later.resolved>0);
assert.notEqual(result.first.later.meanNet,result.second.later.meanNet);
assert(Object.isFrozen(result.first.later.counts));
assert.equal(optionalWorkshopMode('range-up','range-up'),'');
assert.equal(optionalWorkshopMode('missing','range-up'),'');
assert.equal(optionalWorkshopMode('breakout','range-up'),'breakout');
assert.equal(compareWorkshopReports(first,first),null);
for(const alt of [{cost:{total:9}},{horizon:24},{fingerprint:null},{fingerprint:'1'.repeat(64)},{broker:'Other'},{cutoff:123},{interval:'60'}]){
 assert.equal(compareWorkshopReports(first,buildResearchReport(fixture,{...options,mode:'range-down',...alt})),null);
}
assert.equal(compareWorkshopReports(first,{...second,periods:{...second.periods,later:{...second.periods.later,dates:[1,2]}}}),null);
// Count only same scheduled windows with resolved numerical results.
const la={...first.periods.later,cases:[{start:1,finish:2,netR:0},{start:4,finish:5,netR:null},{start:6,finish:7,netR:2}]};
const lb={...second.periods.later,cases:[{start:1,finish:2,netR:-1},{start:1,finish:2,netR:1},{start:4,finish:5,netR:2},{start:6,finish:8,netR:0}]};
const pair=compareWorkshopReports({...first,periods:{...first.periods,later:la}},{...second,periods:{...second.periods,later:lb}});
assert.equal(pair.sharedResolvedLater,1);
class N{
 constructor(tag,text=''){this.tag=tag;this.text=text;this.nodes=[];}
 append(...nodes){this.nodes.push(...nodes);}
 prepend(...nodes){this.nodes.unshift(...nodes);}
 setAttribute(){}
 get textContent(){return [this.text,...this.nodes.map(x=>x.textContent)].join(' ');}
}
const target=new N('main');
renderWorkshopPair(target,result,{phrase:(_,tr)=>tr,setupName:x=>x,element:(tag,text)=>new N(tag,text),time:String,format:String});
assert.match(target.textContent,/İki senaryo, aynı mumlar.*8 bp.*20’den az.*üstün kural seçilmez/);
assert.doesNotMatch(JSON.stringify(result),/"cases"|"winner"|"entry"/);
console.log('Workshop pairs identical candle hashes and settings only, counts actual matched resolved windows and does not rank.');
const {makePortableResearch,readPortableResearch}=await import('../src/research-portable.js');
const packaged=makePortableResearch(first,fixture,{secondMode:second.settings.mode});
assert.equal(packaged.version,2);
const repeated=await readPortableResearch(JSON.stringify(packaged));
assert.equal(repeated.secondMode,second.settings.mode);
assert.deepEqual(repeated.candles,fixture);
const settingsAgain={...repeated.settings,createdAt:options.createdAt,fingerprint:repeated.sha256};
assert.deepEqual(compareWorkshopReports(buildResearchReport(repeated.candles,settingsAgain),
  buildResearchReport(repeated.candles,{...settingsAgain,mode:repeated.secondMode})),result);
await assert.rejects(readPortableResearch(JSON.stringify({...packaged,secondMode:first.settings.mode})),/research-settings/);
const single=makePortableResearch(first,fixture);
assert.equal(single.version,1);
assert.equal((await readPortableResearch(JSON.stringify(single))).secondMode,undefined);
