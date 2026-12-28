import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {describeTradeFeedContext} from '../src/trade-feed-context.js';
const program=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=program.indexOf('function studyMissingCandleNote(');
const gate=program.slice(start>=0?start:program.indexOf('function studyGate(){'),program.indexOf('function studyLevels('));
const now=1_767_000_000;
const deps=['chartDecisionInput','describeChartDecision','liveCandidateContext','isExtraChartPeriod','loadedInterval','bars','currentBiquoteSession','canUseChartTabs','tracked','chartOffset','feedWarning','autoFollow','byId','navigator','phrase','Date','state','source','replayEnd','timeLabel'];
const evaluate=new Function(...deps,gate+';return studyGate();');
function check({m=60,size=18,gap=true,delay=0,session='open',source='biquote',online=true,tr=true,
    auto=true,ready=true,pan=0,extra=false,replay=false,warning=false}={}){
  const span=m*60;
  const bars=Array.from({length:size},(_,i)=>[now-delay-span*(size-i),100,105,95,102]);
  if(gap&&bars.length)bars.unshift([bars[0][0]-2*span,100,105,95,102]);
  const state=session&&source==='biquote'?{kind:session,checkedAt:now*1000,quoteAt:now*1000}:null;
  const phrase=(en,tx)=>tr?tx:en;
  const feed=describeTradeFeedContext({bars:bars.slice(-24),source,providerState:state,replay,online,interval:m,now},phrase);
  return evaluate(()=>({}),()=>({data:'ready',text:'Ready chart'}),()=>feed,()=>extra,m,bars,()=>state,()=>true,
    false,pan,warning,auto,()=>null,{onLine:online},phrase,{now:()=>now*1000},ready?'ready':'loading',source,
    replay?3:null,sec=>new Date(sec*1000).toISOString());
}
const hour=check(),four=check({m:240,size:5});
assert.equal(hour.ready,false);
assert.match(hour.note,/18 \/ 24 ardışık kapanış/);
assert.match(four.note,/5 \/ 24 ardışık kapanış/);
assert.match(hour.note,/Son doğrulanmış kapanış güncel/);
assert.match(hour.note,/Sağlayıcı piyasayı açık bildiriyor/);
assert.match(check({delay:7200}).note,/Son doğrulanmış kapanış güncel değil/);
assert.match(check({gap:false,size:7}).note,/7 \/ 24/);
assert.match(check({session:null}).note,/Piyasa durumu doğrulanmadı/);
assert.doesNotMatch(check({session:null}).note,/açık bildiriyor|kapalı/);
assert.doesNotMatch(check({source:'Kraken'}).note,/Piyasa durumu|açık bildiriyor/);
assert.match(check({tr:false}).note,/18 \/ 24 consecutive closed candles/);
assert.equal(check({session:'closed'}).note,'Piyasa kapalı.');
assert.doesNotMatch(check({online:false}).note,/18 \/ 24|açık/);
for(const state of [{replay:true},{ready:false},{pan:7},{warning:true},{auto:false},{extra:true},{source:'CSV'}])
  assert.doesNotMatch(check(state).note,/18 \/ 24|açık bildiriyor/);
assert.equal(check({size:24,gap:false}).ready,true);
assert.equal(check({size:24,gap:false,session:'closed'}).ready,false);
assert.equal(check({size:24,gap:false,online:false}).ready,false);
assert.equal(check({size:24,gap:false,pan:1}).ready,false);
console.log('ADAM analysis/plan gate: count and freshness separate, provider, locale and scope, no gate changes.');
