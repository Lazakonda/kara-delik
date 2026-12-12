// Input is a collection directory of Kraken OHLC payloads named SYMBOL-INTERVAL.json.
import {readFileSync,readdirSync} from 'node:fs';
import {join} from 'node:path';
import {collectResearchCases} from '../src/research-review.js';
import {scenarioFor,scenarioRuleVersion,structuralBaselineRuleVersion} from '../src/market.js';
const root=process.argv[2];
if(!root)throw Error('usage: node scripts/scenario-side-by-side.mjs <directory>');
const rules=[structuralBaselineRuleVersion,scenarioRuleVersion];
const modes=['breakout','pullback','range-up','range-down'];
const summary=Object.fromEntries(rules.map(rule=>[rule,{candidates:0,confirmed:0,target:0,stop:0,other:0}]));
const patterns={};
let datasets=0,closedBars=0,heldOut=0;
for(const file of readdirSync(root).filter(x=>/-(5|60|240)\.json$/.test(x))){
 const cadence=Number(file.match(/-(\d+)\.json$/)[1])*60;
 const data=JSON.parse(readFileSync(join(root,file),'utf8'));
 if(data.error?.length)throw Error(file+': '+data.error.join(', '));
 const candles=Object.entries(data.result).find(([key,value])=>key!=='last'&&Array.isArray(value))[1]
   .slice(0,-1).map(row=>row.slice(0,5).map(Number)); // Kraken's last row is unfinished.
 datasets++;closedBars+=candles.length;
 const holdout=candles.slice(Math.floor(candles.length*.7));heldOut+=holdout.length;
 for(const rule of rules)for(const mode of modes){
  for(let end=24;end<=holdout.length;end++){
   const model=scenarioFor(holdout.slice(end-24,end),mode,{ruleVersion:rule,cadence});
   if(!model?.setup)continue;
   summary[rule].candidates++;
   if(model.pattern)patterns[model.pattern]=(patterns[model.pattern]??0)+1;
  }
  const {cases}=collectResearchCases(holdout,{cadence,mode,ruleVersion:rule,horizon:12});
  for(const row of cases){
   if(Number.isFinite(row.triggerPrice))summary[rule].confirmed++;
   summary[rule][['target','stop'].includes(row.outcome)?row.outcome:'other']++;
  }
 }
}
if(!datasets)throw Error('no inputs');
console.log(JSON.stringify({datasets,closedBars,heldOut,summary,patterns,
 note:'Detection and simulated outcomes, not a profitability or execution test. Modes can overlap.'},null,2));
