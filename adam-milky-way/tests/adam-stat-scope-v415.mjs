import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {readScopedAdamStatistic} from '../src/adam-scoped-statistics.js';
import {candleDirectionStats,formatCandleDirectionStats} from '../src/adam-candle-statistics.js';
import {studyClosedStreak,formatClosedStreak} from '../src/adam-streak-study.js';
import {isAdamStatEvidence,formatAdamStatEvidence} from '../src/adam-stat-evidence.js';
const src=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const take=(a,b)=>src.slice(src.indexOf(a),src.indexOf(b,src.indexOf(a)+a.length));
let paired=false,compare=false,owner='first',lens='5',saved=0,callback=null;
const bars=Array.from({length:20},(_,i)=>[300*(i+1),10,12,8,i%5===0||i%5===4?11:9]);
const env={bars,visibleCandleEnd:()=>(env.replayEnd??bars.length)-env.chartOffset,loadedInterval:'5',source:'Kraken',chartBroker:'',view:'bars',state:'ready',replayEnd:null,chartOffset:0,
 currentSymbol:()=>['BTC/USD'],chartTabOwner:()=>owner,pairWorkspace:{isOpen:()=>paired},
 byId:id=>id==='lens'?{value:lens}:{open:compare},chartQuestion:null,chartReadingDock:{isOpen:()=>true,showResearchAction:fn=>{callback=fn;},refreshReports(){}},
 adamStatReports:{save(){saved++;return {kind:'saved'};}},renderChartAnswer(){},currentOpenCandle:()=>null,
 chartReadinessEvidence:({last,minutes})=>({kind:'latest',lastClosed:last+minutes*60}),Date:{now:()=>1e9},
 instruments:[{name:'BTC/USD',code:'BTCUSD'}],phrase:en=>en,timeLabel:String,
 readScopedAdamStatistic,candleDirectionStats,formatCandleDirectionStats,studyClosedStreak,formatClosedStreak,isAdamStatEvidence,formatAdamStatEvidence};
const ctx=vm.createContext(env);
const helperStart=src.includes('function adamStatisticScope(')?'function adamStatisticScope(':'function currentAdamStatEvidence(';
vm.runInContext(take(helperStart,'function adamIndicatorDialogueOwner(')+
 '\nfunction ask(input){'+take('  if(chartReadingDock?.isOpen()&&isAdamStatEvidence(input)){','  const smaPeriods=')+'\n}',ctx);
const ask=input=>{ctx.input=input;vm.runInContext('ask(input)',ctx);return env.chartQuestion;};
const query='BTC/USD: Son 3 mumun kaçı yeşil?';
const count=ask(query).candleStats;
assert.equal(count.measure.checked,3);
paired=true;
assert.equal(ask(query).candleStats?.measure??null,null,'paired graph must not measure primary chart candles');
paired=false;
const first=ask(query).candleStats;
ctx.first=first;vm.runInContext("offerAdamStatSave(first,'candleStats')",ctx);
assert(callback);const pendingSave=callback;
compare=true;pendingSave();assert.equal(saved,0,'stale report must not be saved after comparison opens');compare=false;
const fresh=ask(query).candleStats;ctx.first=fresh;
assert(vm.runInContext('currentAdamStatEvidence(reportEvidenceFor(first))',ctx));
owner='second';
assert.equal(vm.runInContext('currentAdamStatEvidence(reportEvidenceFor(first))',ctx),null);
owner='first';
bars.at(-1)[4]=8;
assert.equal(vm.runInContext('currentAdamStatEvidence(reportEvidenceFor(first))',ctx),null,'in-place correction invalidates saved statistical evidence');
lens='60';assert.equal(ask(query).candleStats?.measure??null,null);lens='5';
const streak='3 kırmızı mumdan sonra yeşil kapanıyor mu?';
const report=ask(streak).streakStudy;assert(report.measure?.resolved>0);
ctx.first=report;
assert(vm.runInContext('currentAdamStatEvidence(reportEvidenceFor(first))',ctx));
bars.at(-2)[4]=11;
assert.equal(vm.runInContext('currentAdamStatEvidence(reportEvidenceFor(first))',ctx),null);
env.chartOffset=2;env.replayEnd=18;const replay=ask(query).candleStats.measure;assert.equal(replay.checked,3);assert.equal(replay.lastClose,bars[15][0]+300);
console.log('Scoped count, streak and report evidence reject paired, stale lens, native owner and revised samples; replay still works.');
