import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {collectResearchCases,summarizeResearchCases} from '../../src/research-review.js';
import {scenarioRuleVersion,validBar} from '../../src/market.js';
const months=['2026-07','2026-08','2026-09','2026-10','2026-11','2026-12'];
const modes=['breakout','pullback','range-up','range-down'],costs=[0,10,20];
const cadence=300,horizon=12;
const [btc,eth]=process.argv.slice(2);
assert(btc&&eth,'Pass BTCUSDT and ETHUSDT combined July–November 5-minute CSVs');
const results=[];
for(const [symbol,file] of [['BTCUSDT',btc],['ETHUSDT',eth]]){
  const series=readFileSync(file,'utf8').trimEnd().split('\n').map(line=>{
    const [micros,o,h,l,c,,last]=line.split(',').map(Number);
    const row=[micros/1e6,o,h,l,c];
    assert(Number.isSafeInteger(micros)&&micros>=1e15&&micros%1e6===0&&last-micros===299999999&&validBar(row));
    return row;
  });
  let position=0;
  for(let i=0;i<months.length-1;i++){
    const month=months[i],from=Date.parse(month+'-01T00:00:00Z')/1e3,to=Date.parse(months[i+1]+'-01T00:00:00Z')/1e3;
    const candles=series.slice(position,position+(to-from)/cadence);position+=candles.length;
    assert.equal(candles.length,(to-from)/cadence);
    assert(candles.every((row,index)=>row[0]===from+index*cadence),symbol+' '+month+' has missing or duplicate rows');
    const rows=modes.map(mode=>{
      const {cases}=collectResearchCases(candles,{cadence,horizon,mode,ruleVersion:scenarioRuleVersion});
      const base=summarizeResearchCases(cases,10);
      return {mode,resolved:base.counts.target+base.counts.stop,open:base.counts.open,ambiguous:base.counts.ambiguous,target:base.counts.target,stop:base.counts.stop,
        netR:Object.fromEntries(costs.map(bp=>[bp,summarizeResearchCases(cases,bp).meanNet]))};
    });
    results.push({symbol,month,candles:candles.length,sha256:createHash('sha256').update(JSON.stringify(candles)).digest('hex'),rows});
  }
  assert.equal(position,series.length,'Unexpected data outside the selected period');
}
console.log(JSON.stringify({source:'Binance public spot 5m USDT',rules:scenarioRuleVersion,cadence,horizon,costs,results},null,2));
