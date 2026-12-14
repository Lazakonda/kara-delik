import assert from 'node:assert/strict';
import {planArchiveImport} from '../src/data-audit.js';
import {findHistory} from '../src/history.js';
import {buildResearchReport,netResearchR} from '../src/research-review.js';
import {scenarioFor} from '../src/market.js';

const stamp=Date.UTC(2025,0,1)/1000;
const mk=(t,p=100)=>[t,p,p+1,p-1,p];
const h4=Array.from({length:36},(_,i)=>mk(stamp+i*14400));
const shifted=h4.map(([t,...bar])=>[t+3600,...bar]);
assert.throws(()=>planArchiveImport(h4,[{series:shifted}],240),/interval-grid/);
assert.throws(()=>planArchiveImport([],[{series:h4},{series:shifted}],240),/interval-grid/);
assert.throws(()=>planArchiveImport(h4,[{series:[[stamp+14400*36,100,98,99,100]]}],240),/row/);
assert.equal(planArchiveImport(shifted,[{series:shifted.map(([t,...bar])=>[t+14400*36,...bar])}],240).series.length,72,
  'a consistent non-UTC-midnight phase remains valid');
assert.equal(planArchiveImport(h4,[{series:[mk(stamp+14400*40)]}],240).newBars,1,'ordinary whole-candle gaps remain valid');

const ref=Array.from({length:24},(_,i)=>mk(stamp+40000+i*300));
const opts={interval:5,season:'any',mode:'pattern'};
const history=(gapAt,hitAt=24)=>Array.from({length:36},(_,i)=>{
  const t=stamp+i*300+(i>=gapAt?1800:0);
  return i===hitAt?[t,100,104,99,103]:mk(t);
});
const early=findHistory(history(24),ref,opts);
assert.equal(early.counts.gap,1,'a first touch after a gap is not a known touch');
assert.equal(early.counts.up,0);
assert.equal(early.matches[0].observed,0);
assert.equal(early.matches[0].window.length,24,'outcome chart does not silently include post-gap candles');
assert.equal(early.matches[0].change,null);
const late=findHistory(history(25),ref,opts);
assert.equal(late.counts.up,1,'a known touch before a gap remains known');
assert.equal(late.matches[0].observed,1);
assert.equal(late.matches[0].change,null,'twelve-candle return unavailable despite a known first touch');
const full=findHistory(history(Infinity),ref,opts);
assert.equal(full.counts.up,1);
assert.equal(full.matches[0].observed,12);
assert(Number.isFinite(full.matches[0].change));
assert.equal(findHistory(history(4),ref,opts).counts.up,0,'gappy lookback cannot seed the analog');
assert.equal(findHistory(history(Infinity),ref.map(([t,...b],i)=>[t+(i>=10?300:0),...b]),opts).referenceGap,true);

const wave=[100,101,102,103,104,105,106,107,108,109,109,108];
const warm=Array.from({length:24},(_,i)=>[stamp+60*i,wave[i%12],wave[i%12]+.5,wave[i%12]-.5,wave[i%12]]);
const p=scenarioFor(warm,'range-up');
const forward=Array.from({length:12},(_,i)=>{
  const close=i===0?p.entry+.5:p.target;
  const open=i===0?p.entry-.01:i===1?p.entry+.5:close;
  return [stamp+60*(24+i),open,Math.max(open,close)+.02,Math.min(open,close)-.02,close];
});
const dataset=Array.from({length:10},(_,i)=>warm.concat(forward).map(([t,...b])=>[t+3600*i,...b])).flat();
const cost=35;
const report=buildResearchReport(dataset,{symbol:'TEST',source:'CSV',interval:1,mode:'range-up',horizon:12,cost:{total:cost},createdAt:'dummy'});
for(const period of [report.periods.earlier,report.periods.later]){
  const cases=period.cases.filter(row=>row.netR!==null);
  assert(cases.length>0);
  assert.equal(cases.length,period.resolved);
  const first=cases[0];
  assert.equal(first.netR,netResearchR(first.grossR,first.triggerPrice,first.initialRisk,cost));
  assert.notEqual(first.netR,netResearchR(first.grossR,first.entry,first.initialRisk,cost));
  assert.equal(period.meanNet,cases.reduce((sum,item)=>sum+item.netR,0)/cases.length);
}
console.log('Archive/model integrity: H4 phase validation, causal gap-first-touch handling, and consistent JSON versus aggregate R passed.');

const {readFileSync}=await import('node:fs');
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const refHelpers=app.slice(app.indexOf('const historyMinimumBars'),app.indexOf('let journeyFrame'));
assert(refHelpers.length>0);
const chart=new Function(`
const mk=(i,p)=>[300*i,p,p+1,p-1,p];
const bars=Array.from({length:48},(_,i)=>mk(i+25,100));
let replayEnd=12,chartOffset=0,source='CSV',chartBroker='A',selectedBroker='A';
const archiveBroker=()=>selectedBroker,normalizeBroker=String;
const archiveKey=()=>archiveBroker();
const archives=new Map([['A',{series:Array.from({length:90},(_,i)=>mk(i+1,200))}],
 ['B',{series:Array.from({length:90},(_,i)=>mk(i+1,300))}]]);
const revealed=()=>replayEnd===null?bars:bars.slice(0,replayEnd);
const visibleCandleEnd=()=>(replayEnd??bars.length)-chartOffset;
const mergeCandles=(a,b)=>Array.from(new Map([...a,...b].map(c=>[c[0],c])).values()).sort((a,b)=>a[0]-b[0]);
${refHelpers}
return {historyReferenceBars,historySearchSeries,historyReference,
 replay:(n,p=0)=>{replayEnd=n;chartOffset=p;},broker:b=>selectedBroker=b};
`)();
assert.equal(chart.historyReferenceBars().length,12,'do not fill short replay with future or off-screen rows');
assert.equal(chart.historyReferenceBars().at(-1)[0],10800);
chart.replay(48,12);
const cut=chart.historyReferenceBars();
assert.equal(cut.length,36);
const combined=chart.historySearchSeries(cut);
assert(combined.length>cut.length);
assert.equal(combined.at(-1)[0],cut.at(-1)[0]);
assert.equal(combined.at(-1)[4],100,'displayed reference wins overlaps');
chart.broker('B');
assert.equal(chart.historySearchSeries(cut),cut,'different broker cannot augment a historical cutoff');
chart.broker('A');
chart.replay(48);
const key=chart.historyReference();
chart.replay(null);
assert.notEqual(chart.historyReference(),key,'same timestamp does not share live and historical result');
assert.equal(chart.historySearchSeries(chart.historyReferenceBars()).length,90,'latest-view search rules unchanged');
