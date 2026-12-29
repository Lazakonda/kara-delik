import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const grab=(a,b)=>{
  const start=source.indexOf(a),end=source.indexOf(b,start+a.length);
  assert.ok(start>=0&&end>start);
  return source.slice(start,end);
};
const setup=new Function(`
  let nativeTab='A',loadedInterval='5',owner='same-market-request',state='ready';
  const source='Kraken',chartBroker='',view='bars',replayEnd=null,tracked=null,chartOffset=0;
  const currentSymbol=()=>['BTC/USD'],chartTabOwner=()=>owner,adamFxActiveTab=()=>nativeTab;
  const studyRevision=()=>1,studyGate=()=>({ready:true}),studyDecisionKey=()=>'trigger',studyStopTouched=()=>false;
  const canUseChartTabs=()=>state==='ready',byId=()=>null;
  let adamScenarioLayer=null;
  ${grab('function studyScope(){','function studyRevision(){')}
  ${grab('function sameStudyMarket(plan){','function isAdamAnimationRangeQuestion(')}
  ${grab('function studyProjection(){','function studyDecisionKey(')}
  return {
    draft(tab){nativeTab=tab;return adamScenarioLayer={tab,scope:studyScope(),revision:1,key:'trigger',
      plot:true,frame:{},symbol:'BTC/USD',provider:source,broker:chartBroker,period:'5',selection:{levels:{entry:100}}};},
    select(tab,interval,nextOwner=owner){nativeTab=tab;loadedInterval=interval;owner=nextOwner;},
    projection:studyProjection,recall:sameStudyMarket,
  };
`);
const app=setup(),plan=app.draft('A');
assert.equal(app.projection(),plan);
app.select('B','5');
assert.equal(app.projection(),null,'Another native tab must not paint the original plan even with identical chart metadata');
assert.equal(app.recall(plan),false);
app.select('B','60','reloaded');
assert.equal(app.projection(),null,'The second tab must not inherit the plan as a historical reference');
assert.equal(app.recall(plan),false);
app.select('A','60','original-reloaded');
assert.ok(app.projection()?.reference,'A timeframe change on the original tab can retain a labeled reference');
assert.equal(app.recall(plan),true);
app.select('A','5','same-market-request');
assert.equal(app.projection(),plan);
const plain=setup(),withoutTabs=plain.draft(null);
assert.equal(plain.projection(),withoutTabs);
console.log('ADAM plan and historical reference are restricted to their originating native chart tab.');
