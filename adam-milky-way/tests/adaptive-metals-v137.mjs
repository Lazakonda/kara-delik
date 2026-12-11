import assert from 'node:assert/strict';
import {inspectLiveAdaptiveRegime} from '../src/adaptive-regime-live.js';
import {inspectAdaptiveLiveSearch} from '../src/adaptive-live-search.js';
import {chartLevelDisplay,adaptiveDisplayMessage} from '../src/chart-level-display.js';

const hour=3600, end=1700002800, cutoff=end+3000;
const base=Array.from({length:298},(_,i)=>{
  const p=100+i*.02;
  return [end+(i-288)*300,p-.01,p+.36,p-.34,p];
});
const hourly=Array.from({length:24},(_,i)=>{
  const rows=base.slice(i*12,i*12+12);
  return [rows[0][0],rows[0][1],Math.max(...rows.map(b=>b[2])),Math.min(...rows.map(b=>b[3])),rows.at(-1)[4]];
});
const options={now:cutoff+2,cost:0,horizon:12,mode:'breakout',explicit:true};
const display=(outcome)=>chartLevelDisplay('adaptive',{reason:'no-scenario',levels:null},null,null,outcome.kind,outcome.coverage);
const tr=(_en,tr)=>tr, label=d=>adaptiveDisplayMessage(d,{phrase:tr,price:String});
for(const [symbol,omitted] of [['XAU/USD',[8]],['XCU/USD',[5,6,7,8,9,10]]]){
  const series=hourly.filter((_,i)=>!omitted.includes(i));
  const m5=base.filter((b,i)=>i>=10&&!omitted.some(h=>Math.floor(i/12)===h));
  const scope={symbol,source:'biquote',interval:'5',view:'bars',state:'ready'};
  const attach=series=>({...scope,nativeAdaptive:{symbol,source:'biquote',interval:'60',series}});
  const search=inspectAdaptiveLiveSearch(m5,attach(series),options);
  assert.equal(search.kind,'no-context');
  assert.deepEqual(search.coverage,{issue:'gaps',hours:24-omitted.length,required:24});
  assert.equal(search.plan,null);
  assert.equal(display(search).levels,null);
  assert.match(label(display(search)),new RegExp((24-omitted.length)+'/24 kapanmış saat'));
  const recovered=inspectLiveAdaptiveRegime(base.slice(-288),attach(hourly),cutoff);
  assert.equal(recovered.contextSource,'native-hourly');
  assert.equal(inspectLiveAdaptiveRegime(m5,attach([...series,[end,120,123,119,122]]),cutoff).coverage.hours,24-omitted.length);
  const conflict=hourly.map(row=>[...row]);conflict[15][2]+=1;
  assert.equal(inspectLiveAdaptiveRegime(base.slice(-288),attach(conflict),cutoff).coverage.issue,'conflict');
  assert.match(label(display({kind:'no-context',coverage:{issue:'conflict'}})),/uyuşmuyor/);
  assert.equal(chartLevelDisplay('standard',{reason:'no-scenario',levels:null},null,null,search.kind,search.coverage).reason,'no-scenario');
}
console.log('Metals: report 23/24 and 18/24; recover only from fully closed, exact matching native history; standard mode unchanged.');
