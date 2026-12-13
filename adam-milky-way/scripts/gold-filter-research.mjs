// Read only the public M5 CSV, not ticks, orders, accounts or credentials.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {collectResearchCases,summarizeResearchCases} from '../src/research-review.js';
import {auditBreakoutFilters} from '../src/breakout-filter-audit.js';
import {validBar,scenarioRuleVersion} from '../src/market.js';

const filename=process.argv[2];
if(!filename)throw Error('Usage: node scripts/gold-filter-research.mjs xauusd_m5.csv');
const body=readFileSync(filename),sha256=createHash('sha256').update(body).digest('hex');
const [header,...lines]=body.toString('utf8').trim().split(/\r?\n/);
assert.equal(header,'time,open,high,low,close,tick_volume,spread,real_volume');
const bars=[];
for(const line of lines){
 const [date,o,h,l,c]=line.split(',');
 if(!date?.match(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/))throw Error('UTC schema');
 const t=Date.parse(date.replace(' ','T')+'Z')/1000;
 const bar=[t,+o,+h,+l,+c];
 if(!Number.isSafeInteger(t)||t%300||t<=(bars.at(-1)?.[0]??0)||!validBar(bar))throw Error('Non-ordered, duplicate, off-grid or invalid bar: '+line);
 bars.push(bar);
}
const config={mode:'breakout',cadence:300,horizon:12,ruleVersion:scenarioRuleVersion};
const compact=p=>({total:p.total,resolved:p.resolved,unknown:p.unresolvable,triggered:p.triggered,
  mean:p.meanNet,drawdown:p.maxDrawdown,counts:p.counts});
const periods=[['reference','2025-01-01','2025-04-01'],['holdout','2026-01-01','2026-04-01']];
const result=periods.map(([period,start,end])=>{
  const first=Date.parse(start+'T00:00:00Z')/1000,last=Date.parse(end+'T00:00:00Z')/1000;
  const data=bars.filter(b=>b[0]>=first&&b[0]+config.cadence<=last);
  assert(data.length>12000);
  const {cases,skippedLookbacks}=collectResearchCases(data,config);
  const costRuns=Object.fromEntries([5,10,20].map(cost=>{
    const filters=auditBreakoutFilters(data,cases,5,cost);
    return [cost,{all:compact(summarizeResearchCases(cases,cost)),filters:Object.fromEntries(Object.entries(filters).map(([k,x])=>[k,
      {unavailable:x.unavailable,skipped:x.skipped,reference:compact(x.reference),filtered:compact(x.filtered)}]))}];
  }));
  return {period,start,endExclusive:end,candles:data.length,skippedLookbacks,costRuns};
});
console.log(JSON.stringify({source:'Sepaul Research, broker-anonymized XAU/USD CFD M5 bid OHLC',
  upstream:'https://github.com/sepaulresearch/market-datasets',
  upstreamCommit:'8a133f5bf704babc4633ed76afb4e9a85aa184ae',rawCsvSha256:sha256,archiveBars:bars.length,
  assumptions:{...config,costsBps:[5,10,20],holding:'fixed original windows; filters evaluated at anchor close; no replacements',
    outcome:'bid-only closed-candle model; no broker fills or spread reconstruction'},result},null,2));
