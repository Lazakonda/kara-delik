import {selectScenarioEvidence} from '../src/scenario-selection.js';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {scenarioFor,closedScenarioTrigger,structuralBaselineRuleVersion} from '../src/market.js';
import {freezeTradePlan,pinnedTradeView} from '../src/trade-follow.js';
import {confirmedChartDecision} from '../src/confirmed-chart-levels.js';
import {readScenarioEvidence} from '../src/scenario-evidence.js';
import {assessTradeCandidate,tradeProfiles} from '../src/trade-desk.js';
import {standardPendingChartPlan,retainStandardChartPlan} from '../src/chart-automatic-scenario.js';

const fixtures=JSON.parse(readFileSync(new URL('./fixtures/scenario-structures.json',import.meta.url)));
const opposite={'double-bottom':'double-top','double-top':'double-bottom'};
const mirror=(b)=>[b[0],200-b[1],200-b[3],200-b[2],200-b[4]];
const intervalStyles={'5':'fast','60':'intraday','240':'swing'};
const modeMirror={'range-up':'range-down','range-down':'range-up'};
const prices=(time,open,close,pad)=>[time,open,Math.max(open,close)+pad,Math.min(open,close)-pad,close];
let cases=0;
for(const [pattern,{mode,direction,bars:source}] of Object.entries(fixtures)){
 for(const [interval,style] of Object.entries(intervalStyles)){
  for(const reverse of [false,true]){
   const step=+interval*60, start=1700000100;
   const bars=source.map((bar,i)=>[start+i*step,...(reverse?mirror(bar):bar).slice(1)]);
   const now=start+24*step;
   const wantedMode=reverse?(modeMirror[mode]??mode):mode, expected=reverse?(opposite[pattern]??pattern):pattern;
   const plan=scenarioFor(bars,wantedMode,{cadence:step});
   assert.equal(plan?.pattern,expected,expected+' '+wantedMode);
   assert.equal(plan.direction,reverse?-direction:direction);
   assert.equal(scenarioFor(bars,wantedMode,{cadence:step,ruleVersion:structuralBaselineRuleVersion}).pattern,undefined);
   const gap=bars.filter((_,i)=>i!==3);
   assert.equal(scenarioFor(gap,wantedMode,{cadence:step}).setup,false);
   assert(tradeProfiles[style].modes.includes(wantedMode));
   const context={symbol:'TEST/USD',source:'Kraken',interval,state:'ready',view:'bars'};
   const assessment=assessTradeCandidate({...context,series:bars},style,now);
   assert.equal(assessment.kind,'scenario');
   assert([assessment,...assessment.alternatives].some(p=>p.pattern===expected&&p.entry===plan.entry&&p.minBody===plan.minBody));
   const frozen=standardPendingChartPlan(bars,context,{mode:wantedMode,horizon:12,cost:0,now});
   assert.equal(frozen.pattern,expected);
   assert.equal(freezeTradePlan(context.symbol,interval,{...frozen,minBody:null},12),null);
   assert.equal(closedScenarioTrigger({...frozen,minClearance:null},[]).status,'invalid');
   const {entry,direction:dir,minBody,minClearance}=frozen;
   const a=plan.atr;
   const wick=prices(now,entry-dir*.14*a,entry-dir*.06*a,.12*a);
   let forward=[wick];
   const thin=prices(now+step,entry+dir*minClearance,entry+dir*(minClearance+minBody*.05),a*.02);
   forward.push(thin);
   const reading=()=>pinnedTradeView(frozen,context,[...bars,...forward],{now:now+forward.length*step});
   assert.equal(reading().status,wantedMode==='pullback'?'retested':'waiting');
   assert.equal(confirmedChartDecision(frozen,reading(),null,0).levels,null);
   const scrape=prices(now+2*step,entry-dir*(minBody+.02*a),entry+dir*minClearance*.25,a*.01);
   forward.push(scrape);
   assert.equal(confirmedChartDecision(frozen,reading(),null,0).levels,null);
   const strong=prices(now+3*step,entry-dir*minBody,entry+dir*(minClearance+.03*a),.015*a);
   forward.push(strong);
   const good=reading();
   assert.equal(good.status,'active');
   assert.equal(good.triggerPrice,strong[4]);
   assert.equal(confirmedChartDecision(frozen,good,null,0).levels?.entry,strong[4]);
   assert.equal(confirmedChartDecision(frozen,good,null,3000).levels,null);
   assert.equal(retainStandardChartPlan(frozen,[...bars,...forward],context,{now:now+4*step,horizon:12,cost:0}),true);
   assert.equal(retainStandardChartPlan(frozen,[...bars,...forward],{...context,source:'biquote'},{now:now+4*step,horizon:12,cost:0}),false);
   // Same confirmation candle already touched the projection: OHLC can't establish order.
   forward[3]=strong.slice();forward[3][dir===1?2:3]=frozen.target;
   assert.equal(reading().status,'ambiguous');
   cases++;
  }
 }
}
const native=fixtures['double-bottom'];
const opts={verified:true,symbol:'TEST/USD',source:'Kraken',interval:5,mode:native.mode,direction:1,cutoff:native.bars.at(-1)[0]+300};
const model=scenarioFor(native.bars,native.mode,{cadence:300});
const report=selectScenarioEvidence(native.bars,[model],opts);
assert.equal(report.rows[0].pattern,'double-bottom');
const restored=freezeTradePlan(opts.symbol,opts.interval,{...report.rows[0],source:opts.source,closedAt:opts.cutoff},12);
assert.equal(restored.minBody,model.minBody);
assert.equal(restored.minClearance,model.minClearance);
assert(readScenarioEvidence(native.bars,{...opts,pattern:'double-bottom'}).limitations.includes('same-pattern-only'));
assert.equal(readScenarioEvidence(native.bars,{...opts,pattern:'unsupported'}).state,'invalid');
assert.equal(readScenarioEvidence(native.bars,{...opts,pattern:'double-bottom',ruleVersion:structuralBaselineRuleVersion}).state,'invalid');
console.log(cases+' mirrored/interval structural fixtures: six patterns, scanner/chart parity, weak/body/clearance gates, retest order, cost, gaps, wrong source, and historical rule isolation.');
