import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {collectResearchCases,summarizeResearchCases} from '../../src/research-review.js';
import {scenarioRuleVersion,validBar} from '../../src/market.js';

const dates=[
  ['comparison','2026-11-21T00:00:00Z','2026-12-01T00:00:00Z'],
  ['forward','2026-12-01T00:00:00Z','2026-12-11T00:00:00Z'],
];
const modes=['breakout','pullback','range-up','range-down'];
const cadence=300,horizon=12,costs=[0,10,20];
const read=(file,period)=>{
  const from=Date.parse(period[1])/1000,to=Date.parse(period[2])/1000;
  const raw=readFileSync(file,'utf8');
  const candles=raw.trimEnd().split('\n').map(line=>{
    const [t,o,h,l,c,,last]=line.split(',').map(Number);
    assert(Number.isSafeInteger(t)&&t>=1e15&&t%1e6===0&&last-t===299999999,'expected Binance UTC microsecond 5m record');
    const bar=[t/1e6,o,h,l,c];
    assert(validBar(bar),'invalid provider bar');
    return bar;
  }).filter(r=>r[0]>=from&&r[0]+cadence<=to);
  assert.equal(candles.length,(to-from)/cadence,'incomplete sample');
  assert(candles.every((b,i)=>b[0]===from+i*cadence),'gap/duplicate in provider sample');
  return {candles,digest:createHash('sha256').update(JSON.stringify(candles)).digest('hex')};
};
const [priorBTC,nextBTC,priorETH,nextETH,nextSOL]=process.argv.slice(2);
assert(priorBTC&&nextBTC&&priorETH&&nextETH,'pass earlier/later BTC then earlier/later ETH CSV; optional SOL forward CSV');
const subjects=[['BTCUSDT',[priorBTC,nextBTC]],['ETHUSDT',[priorETH,nextETH]]];
if(nextSOL)subjects.push(['SOLUSDT',[null,nextSOL]]);
const results=subjects.flatMap(([symbol,files])=>files.flatMap((file,i)=>{
  if(!file)return [];
  const {candles,digest}=read(file,dates[i]);
  return [{symbol,period:dates[i],digest,candles:candles.length,modes:Object.fromEntries(modes.map(mode=>{
    const {cases,skippedLookbacks}=collectResearchCases(candles,{cadence,horizon,mode});
    const main=summarizeResearchCases(cases,10);
    return [mode,{...main,skippedLookbacks,netByBps:Object.fromEntries(costs.map(cost=>[cost,summarizeResearchCases(cases,cost).meanNet]))}];
  }))}];
}));
console.log(JSON.stringify({source:'Binance Spot USDT public archive',scenarioRuleVersion,cadence,horizon,costs,results},null,2));
