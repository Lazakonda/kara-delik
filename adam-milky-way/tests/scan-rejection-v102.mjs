import assert from 'node:assert/strict';
import {assessTradeCandidate,nextScannedClose,scanRejection,splitTradeCandidates} from '../src/trade-desk.js';
const p={atr:2,setup:false,direction:1,distance:1,ratio:2};
for(const [mode,plan,reason] of [
 ['breakout',{...p,atr:0},'volatility'],['breakout',{...p,direction:0},'trend'],
 ['range-up',{...p,rangeReady:false},'range'],['range-down',{...p,rangeReady:true,distance:0},'at-level'],
 ['breakout',{...p,distance:-1},'trigger-side'],['pullback',{...p,distance:-1},'retest-side'],
 ['pullback',{...p,ratio:1.2},'room'],['pullback',p,'distance']
]) assert.deepEqual(scanRejection(plan,mode),{mode,reason});
assert.equal(scanRejection({...p,setup:true},'pullback'),null);
const t=1800010000;
assert.equal(nextScannedClose(t,5,t+299),t+300);
assert.equal(nextScannedClose(t,5,t+300),null);
assert.equal(nextScannedClose(t,60,t+299),t+3600);
assert.equal(nextScannedClose(t,5,t-1),null);
assert.equal(nextScannedClose(t,1,t),null);
const candles=Array.from({length:24},(_,i)=>[t+(i-24)*300,100,100,100,100]);
const r=assessTradeCandidate({source:'Kraken',series:candles},'fast',t+1);
assert.equal(r.kind,'none');assert.equal(r.rejections.length,4);assert(r.rejections.every(x=>x.reason==='volatility'&&Object.keys(x).length===2));
assert.equal(assessTradeCandidate({source:'Kraken',series:candles},'fast',t+421).kind,'stale');
const shortlist=splitTradeCandidates([
 {kind:'scenario',symbol:'blocked',confirmation:{status:'unproven',reason:'risk'}},
 {kind:'scenario',symbol:'pending',distanceAtr:.1},
 {kind:'scenario',symbol:'smaller',confirmation:{status:'eligible',execution:{ratio:1.2}}},
 {kind:'scenario',symbol:'larger',confirmation:{status:'eligible',execution:{ratio:2.3}}},
]).candidates.map(x=>x.symbol);
assert.deepEqual(shortlist,['larger','smaller','pending','blocked']);
console.log('Scanner: model diagnostics, no rejected levels, stale feed, cadence, and net-ratio candidate ordering.');
