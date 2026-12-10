import assert from 'node:assert/strict';
import {assessTradeCandidate,scanTradeDesk,tradeProfiles} from '../src/trade-desk.js';
const NOW=1782509200;
const sample=Array.from({length:27},(_,i)=>{
 const c=100+.25*i;
 return [NOW-(27-i)*3600,c-.12,c+.9,c-.35,c];
});
const result={series:sample,source:'Kraken'};
const ready=assessTradeCandidate(result,'intraday',NOW+20);
assert.equal(ready.kind,'scenario');
assert.equal(ready.direction,1);
assert(ready.stop<ready.entry&&ready.entry<ready.target);
const gap=sample.filter((_,i)=>i!==22);
assert.equal(assessTradeCandidate({...result,series:gap},'intraday',NOW+20).kind,'gap');
assert.equal(assessTradeCandidate(result,'intraday',NOW+11000).kind,'stale');
assert.equal(assessTradeCandidate(result,'intraday',NOW-1).kind,'insufficient','no open candle');
assert.equal(assessTradeCandidate({...result,source:'CSV'},'intraday',NOW+20).kind,'unavailable');
const flat=sample.map(([t])=>[t,5,5.1,4.9,5]);
assert.equal(assessTradeCandidate({series:flat,source:'Kraken'},'intraday',NOW+10).kind,'none');
assert.equal(assessTradeCandidate(result,'constructor',NOW+20).kind,'unavailable');
assert.deepEqual(Object.values(tradeProfiles).map(p=>p.interval),['5','60','240']);
const request=[];
const rows=await scanTradeDesk('intraday',['STALE','BTC','BTC','GOLD','FX','NOT SCANNED'],async (name,interval,signal)=>{
  request.push([name,interval]);assert(!signal.aborted);
  if(name==='GOLD')throw Error('offline');
  if(name==='STALE')return {...result,series:sample.slice(0,24)};
  return result;
},undefined,{now:()=>NOW+20});
assert.equal(request.length,4);
assert.equal(rows[0].kind,'scenario');
assert(rows.some(row=>row.symbol==='GOLD'&&row.kind==='unavailable'));
assert(rows.some(row=>row.symbol==='STALE'&&row.kind==='stale'));
const abort=new AbortController();abort.abort();
await assert.rejects(scanTradeDesk('fast',['BTC'],async()=>result,abort.signal),{name:'AbortError'});
const partial=await scanTradeDesk('intraday',['FAST','SLOW'],async (name,_min,signal)=>{
 if(name==='FAST')return result;
 return await new Promise((_,reject)=>{const ref=setTimeout(()=>reject(new Error('late')),100);
  signal.addEventListener('abort',()=>{clearTimeout(ref);reject(signal.reason);},{once:true});});
},undefined,{now:()=>NOW+20,timeout:10});
assert.equal(partial[0].kind,'scenario');assert.equal(partial[1].kind,'unavailable');
console.log('Trade desk: 5m/1h/4h profiles, distinct public sources, scenario levels, gaps, stale/open bars, cancellation, and partial results passed.');

const {splitTradeCandidates,tradeScanPageSize}=await import('../src/trade-desk.js');
assert.equal(tradeScanPageSize,24);
assert(tradeProfiles.fast.modes.includes('pullback'));
const fiveMinute=sample.map(([_,...ohlc],i)=>[NOW-(sample.length-i)*300,...ohlc]);
assert.equal(assessTradeCandidate({series:fiveMinute,source:'biquote'},'fast',NOW+20).kind,'scenario');
const flatCopper=fiveMinute.map(([t])=>[t,5,5.1,4.9,5]);
assert.equal(assessTradeCandidate({series:flatCopper,source:'biquote'},'fast',NOW+20).kind,'none');
let concurrent=0,maxConcurrent=0;
const updates=[];
const expanded=await scanTradeDesk('fast',Array.from({length:30},(_,i)=>'symbol-'+i),async name=>{
  concurrent++;maxConcurrent=Math.max(maxConcurrent,concurrent);
  await Promise.resolve();
  concurrent--;
  return {series:name==='symbol-15'?fiveMinute:flatCopper,source:'biquote'};
},undefined,{now:()=>NOW+10,limit:30,pace:0,onProgress:(done,total)=>updates.push([done,total])});
assert.equal(expanded.length,24);
assert.equal(maxConcurrent,2,"limit concurrent feed requests on mobile");
assert.deepEqual(updates.at(-1),[24,24]);
const groups=splitTradeCandidates(expanded);
assert.deepEqual(groups.candidates.map(x=>x.symbol),['symbol-15']);
assert.equal(groups.other.length,23);
const cancelRun=new AbortController();let started=0;
await assert.rejects(scanTradeDesk('fast',Array.from({length:10},(_,i)=>'C'+i),async()=>{
  if(++started===4)cancelRun.abort();return {series:fiveMinute,source:'biquote'};
},cancelRun.signal,{limit:24,pace:10}),{name:'AbortError'});
assert.equal(started,4,'not another batch after cancel');
console.log('Broader scan: bounded batches, dynamic progress, evidence-only candidate grouping, Copper no-setup and cancel passed.');

const {scenarioEvidence,scenarioRail}=await import('../src/trade-desk.js');
const short=scenarioEvidence({direction:-1,mode:'breakout',entry:92,stop:95,target:86,atr:2},94);
assert.equal(short.ratio,2);assert.equal(short.distanceAtr,1);
assert(Math.abs(short.distancePct-100*2/94)<1e-9);
const projected=scenarioRail(short);assert(projected.target<projected.entry&&projected.entry<projected.close&&projected.close<projected.stop);
assert.equal(scenarioRail({entry:2,stop:2,target:2,close:2}),null);
const band=Array.from({length:27},(_,i)=>[NOW-(27-i)*300,100,i%5===0?102:100.5,i%5===0?98:99.5,100]);
const bandPlan=assessTradeCandidate({series:band,source:'Kraken'},'fast',NOW+2);
assert.equal(bandPlan.kind,'scenario');
assert.equal(bandPlan.alternatives.length,1);
assert.equal(bandPlan.direction,-bandPlan.alternatives[0].direction);
const ranked=splitTradeCandidates([{kind:'scenario',distanceAtr:2,symbol:'A'},{kind:'scenario',distanceAtr:.3,symbol:'B'},{kind:'none',symbol:'C'}]);
assert.deepEqual(ranked.candidates.map(r=>r.symbol),['B','A']);
console.log('Scenario presentation: measured levels, short axis direction, hypothetical ratio, balanced alternate and proximity order passed.');

const {classifyScanResults}=await import('../src/trade-desk.js');
const quality={
  candidates:[{symbol:'A',kind:'scenario',distanceAtr:1}],
  noSetup:[{symbol:'B',kind:'none'}],
  feedIssues:[{symbol:'C',kind:'closed'},{symbol:'D',kind:'gap'},{symbol:'E',kind:'unavailable'}],
};
assert.deepEqual(classifyScanResults([...quality.feedIssues,...quality.noSetup,...quality.candidates]),quality);
assert.deepEqual(classifyScanResults([]),{candidates:[],noSetup:[],feedIssues:[]});
