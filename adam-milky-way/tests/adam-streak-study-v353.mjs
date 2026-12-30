import {readFileSync} from 'node:fs';
import {formatAdamStatEvidence} from '../src/adam-stat-evidence.js';
import assert from 'node:assert/strict';
import {readAdamStreakQuestion,studyClosedStreak,wilsonCountRange,formatClosedStreak} from '../src/adam-streak-study.js';
assert.deepEqual(readAdamStreakQuestion('3 kırmızı günden sonra ne sıklıkla yeşil kapanıyor?'),{unit:'days',length:3});
assert.deepEqual(readAdamStreakQuestion('3 kırmızı mumdan sonra yeşil kapanıyor mu?'),{unit:'candles',length:3});
assert.deepEqual(readAdamStreakQuestion('How often does it close green after 3 red days?'),{unit:'days',length:3});
assert.equal(readAdamStreakQuestion('3 kırmızı günden sonra al'),null);
const bar=(i,d)=>[i*60,10,12,8,10+d];
const data=[bar(1,1),bar(2,-1),bar(3,-1),bar(4,-1),bar(5,1),bar(6,-1),bar(7,-1),bar(8,-1),bar(9,-1),bar(10,1),
  bar(11,-1),bar(12,-1),bar(13,-1),bar(15,1),bar(16,-1),bar(17,-1),bar(18,-1)];
const s=studyClosedStreak(data,{cadence:60,length:3,now:1140});
assert.equal(s.resolved,2);assert.equal(s.green,1);assert.equal(s.unresolved,2);assert.equal(s.breaks,1);
assert.equal(s.rate,0.5);assert.equal(s.interval,null);
assert.equal(studyClosedStreak([bar(1,-1),bar(2,-1),bar(3,-1),bar(4,1)],{cadence:60,length:3,now:300}).resolved,0);
assert.equal(studyClosedStreak([bar(1,1),bar(1,-1)],{cadence:60,length:3,now:300}),null);
const range=wilsonCountRange(5,10);assert(range[0]<0.5&&range[1]>0.5);assert.equal(wilsonCountRange(8,5),null);
console.log('Bounded red-streak study: no duplicate windows, gaps or replay look-ahead.');

const pending=[bar(1,1),bar(2,-1),bar(3,-1),bar(4,1),bar(5,-1),bar(6,-1)];
const open=bar(7,1);
const opts={cadence:60,length:2,now:440};
const run=(rows,extra={})=>studyClosedStreak(rows,{...opts,...extra});
const noOpen=run(pending);
const inRows=run([...pending,open]), sidecar=run(pending,{forming:open});
const statsKey=({resolved,green,unresolved,awaiting,breaks,rate})=>[resolved,green,unresolved,awaiting,breaks,rate];
assert.deepEqual(statsKey(noOpen),[1,1,1,0,0,1]);
assert.deepEqual(statsKey(inRows),[1,1,1,1,0,1]);
assert.deepEqual(sidecar,inRows);
assert.deepEqual(statsKey(run([...pending,open],{now:480})),[2,2,0,0,0,1]);
assert.deepEqual(statsKey(run([...pending,bar(7,0)],{now:480})),[2,1,0,0,0,.5]);
assert.deepEqual(statsKey(run([...pending,bar(8,1)],{now:540})),[1,1,1,0,1,1]);
assert.deepEqual(statsKey(run([...pending,[420,10,9,8,11]],{now:480})),[1,1,1,0,1,1]);
assert.deepEqual(statsKey(run([...pending,bar(8,1)])),[1,1,1,0,1,1]);
assert.equal(run([...pending,open,bar(7,1)]),null);
const tr=(_,text)=>text,req={unit:'candles',length:2};
const report=formatClosedStreak(inRows,req,{phrase:tr}).join(' ');
assert.match(report,/henüz açık .*orana katılmadı/);
assert.doesNotMatch(report,/kesinti|geçersiz satır|doğrulanamayan dizi/);
assert.match(formatAdamStatEvidence({kind:'streak',length:2,measure:sidecar},{phrase:tr}).join(' '),/hâlâ oluşan .*orana katılmadı/);
const max=Array.from({length:500},(_,i)=>bar(i+1,1));
const cappedOpts={cadence:60,length:2,now:30_070};
assert.equal(studyClosedStreak([...max,bar(501,1)],cappedOpts).valid,500);
// Test the actual chat dispatch: only a current, unpanned, non-replay
// chart may provide an open candle, and it is never mixed into history.
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=source.indexOf('  const streakRequest=scopedStatistic?.streak;'),end=source.indexOf('  const countRequest=scopedStatistic?.count;',start);
assert(start>=0&&end>start);
const helperStart=source.indexOf('function adamStatisticSample('),helperEnd=source.indexOf('function adamStatisticSampleCurrent(',helperStart);
assert(helperStart>=0&&helperEnd>helperStart);
const dispatch=new Function('env',`with(env){${source.slice(helperStart,helperEnd)}${source.slice(start,end)}}`);
for(const mode of [{kind:'latest',open:true},{kind:'latest',replayEnd:6},{kind:'latest',chartOffset:1},{kind:'latest',source:'CSV'},{kind:'stale'}]){
 let calls=0;
 const env={statisticScope:'fixture',scopedStatistic:{streak:req},currentSymbol:()=>['BTC/USD'],loadedInterval:'1',visibleCandleEnd:()=>6,
   chartReadinessEvidence:()=>({lastClosed:420,headline:'Fixture',kind:mode.kind}),
   bars:pending,replayEnd:mode.replayEnd??null,chartOffset:mode.chartOffset??0,source:mode.source??'Kraken',
   phrase:tr,studyClosedStreak,formatClosedStreak,Date:{now:()=>440000},currentOpenCandle:()=>{calls++;return open;},
   chartQuestion:null,view:'bars',input:'2 kırmızı mumdan sonra yeşil kapanıyor mu?',timeLabel:String,renderChartAnswer:()=>{}};
 dispatch(env);
 assert.equal(calls,mode.open?1:0);
 assert.equal(env.chartQuestion.streakStudy.measure.awaiting,mode.open?1:0);
 assert.equal(env.chartQuestion.streakStudy.measure.resolved,1);
}
console.log('ADAM streak: live open is pending, not a break or a result; replay, count cap and invalid rows stay fenced.');
