import assert from 'node:assert/strict';
import {inspectAdaptiveLiveSearch} from '../src/adaptive-live-search.js';
import {chartLevelDisplay,adaptiveDisplayMessage} from '../src/chart-level-display.js';
import {scenarioExecutionMath} from '../src/scenario-execution-math.js';
import {adaptResearchLevels} from '../src/adaptive-research-levels.js';
import {inspectLiveAdaptiveRegime} from '../src/adaptive-regime-live.js';
import {scenarioFor} from '../src/market.js';

const step=300,start=1700002800;
const bars=Array.from({length:288},(_,i)=>{
  const p=100+i*.03;
  return [start+i*step,p-.02,p+.42,p-.58,p];
});
const cutoff=start+bars.length*step;
const context={symbol:'BTC/USD',source:'Kraken',interval:'5',state:'ready',view:'bars'};
for(const direction of [1,-1]){
  const series=direction===1?bars:bars.map(([t,o,h,l,c])=>[t,220-o,220-l,220-h,220-c]);
  const options={now:cutoff+2,mode:'breakout',horizon:12,explicit:true};
  const inspect=(cost)=>inspectAdaptiveLiveSearch(series,context,{...options,cost});
  assert.equal(inspect(0).plan.direction,direction);
  const regime=inspectLiveAdaptiveRegime(series,context,cutoff).regime;
  const adjusted=adaptResearchLevels(scenarioFor(series.slice(-24),'breakout',{cadence:step}),regime);
  const boundary=(direction*(adjusted.target+adjusted.stop-2*adjusted.entry))/Math.abs(adjusted.entry)*5000;
  assert(boundary>0&&boundary<3000);
  assert.equal(inspect(boundary-0.001).kind,'found');
  assert.deepEqual(inspect(boundary+0.001),{kind:'cost-impossible',plan:null});
  for(const k of [.000001,.0001,.01]){
    assert.equal(scenarioExecutionMath(adjusted,adjusted.entry*(1+direction*k),boundary+0.001)?.passes??false,false);
  }
  assert.equal(inspect(NaN).kind,'no-match','invalid costs must not be passed off as a known result');
}
const base={reason:'no-scenario',levels:null};
const adaptive=chartLevelDisplay('adaptive',base,null,null,'cost-impossible');
assert.equal(adaptive.trigger,null);
assert.match(adaptiveDisplayMessage(adaptive,{phrase:(_en,tr)=>tr,price:String}),/tetik fiyatında bile/);
assert.equal(chartLevelDisplay('standard',base,null,null,'cost-impossible').reason,'no-scenario');
assert.equal(chartLevelDisplay('adaptive',{reason:'offline',levels:null},null,null,'cost-impossible').reason,'offline');
console.log('Adaptive preview: long/short hard cost boundary, no fabricated trigger, standard/offline preserved.');
