import assert from 'node:assert/strict';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
import {isAdamHistoricalAnalogs,formatAdamHistoricalAnalogs,isAdamAnalogMethod} from '../src/adam-history-summary.js';
const parse=s=>readScenarioRequest(s,()=>null,true);
for(const message of ['Geçmişe bak','eskiden aynı yerlere bak','eskiden böyle olunca ne olmuş?',
  'bunun benzeri olmuş mu?','bunu eski mumlarda dene','şuna bi backtest at','buna bi backtest at',
  'eskiden ne olmuş?','gecmise bk','ADAM geçmişe bakar mısın?']){
  assert(isAdamHistoricalAnalogs(message),message);
}
for(const message of ['Geçmişe bakma','çizme','“Geçmişe bak”','geçmişe bak ne işe yarar?',
  'örneğin geçmişe bak','sadece geçmişe bakma','bana bu planı açıkla, backtest yapma']){
  assert(!isAdamHistoricalAnalogs(message),message);assert.equal(parse(message),null,message);
}

import {createScenarioScan,recordSetup,scenarioHistoricalAnalogs,measureMatch,measureAnalogSplit,netRatio,scenarioReadDataBlock} from '../src/adam-scenario-study.js';
import {scenarioSelection,studyAnswer} from '../src/adam-scenario-view.js';
const t=(en,tr)=>tr;
for(const s of ['Analiz et','grafiğe bak','şunu incele','burada ne görüyorsun?'])assert.equal(parse(s)?.focus,'read',s);
for(const s of ['İşlem önerisi sun','burada bir kurulum var mı?','şuna bir plan çıkar']){
  assert.equal(parse(s)?.kind,'scan',s);assert.equal(parse(s)?.plot,true,s);
}
assert(isAdamAnalogMethod('neden böyle hesapladın?'));
assert.equal(parse('işlem çizimini geri al')?.kind,'remove');
const plan={entry:100,stop:90,target:120,direction:1,mode:'breakout'};
assert.equal(netRatio(plan,400),16/14);
const bar=(i,o,h,l,c)=>[600+i*60,o,h,l,c],inside=i=>bar(i,101,110,100,105);
const trigger=bar(1,99,107,95,105),wick=bar(1,99,107,95,99);
const result=(...tail)=>measureMatch(plan,tail,3,60,600);
const hit=result(trigger,bar(2,103,124,96,119)),loss=result(trigger,bar(2,103,110,88,92));
const timed=result(trigger,inside(2),inside(3)),both=result(trigger,bar(2,103,123,87,101));
const miss=result(wick,bar(2,99,110,98,98),bar(3,98,108,96,98));
assert.deepEqual([hit,loss,timed,both,miss,result(trigger),result(trigger,inside(3)),
  result(trigger,bar(2,125,128,114,122)),result(trigger,inside(2))].map(r=>r.category),
 ['target','stop','timeLimit','ambiguous','noTrigger','incomplete','incomplete','unfilled','incomplete']);
assert(!miss.triggered&&!miss.filled);assert(both.triggered&&both.filled);
const repeat=(v,n)=>Array(n).fill(v);
const summarizeMatches=events=>measureAnalogSplit(events.map(r=>({...r,distance:0})),1);
const tally=summarizeMatches([...repeat(hit,21),...repeat(loss,14),...repeat(timed,5),both,miss,result(trigger)]);
assert.equal(tally.finished,40);
assert.deepEqual(tally.rates,[.525,.35,.125]);
assert.equal(tally.triggered,42);assert.equal(tally.filled,41);
assert.equal(summarizeMatches(repeat(hit,19)).rates,null);
const data=Array.from({length:720},(_,i)=>{
 const o=4000+Math.sin(i*.37)*13+i*.4,c=4000+Math.sin((i+1)*.37)*13+(i+1)*.4;
 return [1800000000+i*300,o,Math.max(o,c)+2,Math.min(o,c)-2,c];
});
const now=data.at(-1)[0]+300;
const run=readOnly=>createScenarioScan(data,{cadence:300,now,readOnly}).advance(1000).result;
const observed=run(true);
assert.equal(observed.tests,0);assert.deepEqual(observed.history,[]);assert.equal(observed.choice,null);
assert.equal(observed.reading.at,now);
const scan=run(false),gate={ready:true,status:'no-match',now},selection=scenarioSelection(scan,gate);
const study={scan,selection,provider:'Kraken',broker:'',period:'5',symbol:'BTC/USD',closeTime:now-300};
const record=recordSetup(study,data,{tab:'one',chartType:'candles',contract:'BTC/USD'});
assert(record&&Object.isFrozen(record.rows[0]));
const compareRecordedSetup=r=>scenarioHistoricalAnalogs(r.rows,r);
assert.equal(compareRecordedSetup({...record,chartType:'heikin'}),null);
assert.equal(scenarioReadDataBlock(data,{cadence:300,now,sessionClosed:true}).kind,'session');
const gap=data.filter((_,i)=>i!==713);
assert.equal(scenarioReadDataBlock(gap,{cadence:300,now}).kind,'gap');
assert.equal(createScenarioScan(gap,{cadence:300,now}),null);
const overlap=data.map((b,i)=>i===110?[b[0]-10,...b.slice(1)]:b);
assert.equal(createScenarioScan(overlap,{cadence:300,now}),null);
const stats=compareRecordedSetup(record);
assert(stats.anchorTimes.length>0);
assert(stats.anchorTimes.length+stats.comparisonAnchorTimes.length>1);
assert(stats.anchorTimes.every((at,i,a)=>at<record.closeTime&&(!i||at-a[i-1]>record.horizon*300)));
const first=stats.anchorTimes[0],at=data.findIndex(b=>b[0]===first);
const revised=data.map((row,i)=>i===at+1?[row[0],4000,6000,2000,5000]:row);
assert.equal(compareRecordedSetup({...record,rows:revised}).anchorTimes[0],first);
data.at(-1)[1]=0;assert.deepEqual(compareRecordedSetup(record),stats);
assert.equal(stats.total,Object.values(stats.counts).reduce((a,b)=>a+b,0));
const env={t,time:String,price:String,symbol:study.symbol,interval:study.period,source:study.provider,gate};
const copyEnv={phrase:t,format:String,time:String,percent:v=>'%'+String(Math.round(v*1000)/10).replace('.',',')};
const describe=s=>formatAdamHistoricalAnalogs(record,{...stats,...s,comparison:stats.comparison,counts:s.similar,total:43,rate:s.rates?.[0]??null},copyEnv);
const copy=describe(tally);
assert.match(copy,/40 sonucu ölçülen giriş/);
assert.match(copy,/Hedef 21.*%52,5.*Stop 14.*%35.*Süre dolumu 5.*%12,5/);
assert(!describe(summarizeMatches(repeat(hit,7))).includes('%'));
assert.match(formatAdamHistoricalAnalogs(record,{...stats,...tally,comparison:stats.comparison,counts:tally.similar},{...copyEnv,method:true}),/21 \+ 14 \+ 5 = 40/);
const answer=studyAnswer(scan,selection,env);
assert.match(answer.text,/^Tetik bekleniyor/);assert.match(answer.text,/Net oran hesaplanamadı/);
assert.doesNotMatch(answer.text,/Net getiri\/risk [\d]/);
const reading=studyAnswer(observed,{kind:'read',levels:null},{...env,focus:'read'});
assert(reading.text.split('\n').length<=3);
assert.doesNotMatch(reading.text,/TP |SL |Net getiri|Tetik bekleniyor/);
console.log('Setup history, closed-only reading, independent replay windows, next-open fills, exact denominator, cost and intent checks passed.');
