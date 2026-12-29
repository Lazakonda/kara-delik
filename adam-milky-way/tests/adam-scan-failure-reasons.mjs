import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createScenarioScan,scenarioReadDataBlock} from '../src/adam-scenario-study.js';
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const anchor=app.indexOf('const scan=createScenarioScan(bars,{cadence,now:gate.now,cost,horizon});');
const start=app.indexOf('    if(!scan){',anchor);
const end=app.indexOf('    const closeTime=bars.at(-1)[0];',start);
assert.ok(anchor>=0&&start>anchor&&end>start);
const check=new Function('scenarioReadDataBlock',`
 const scope={symbol:'BTC/USD'},cadence=300,tracked=false,chartFrame={},tourRequested=false;
 const phrase=(_en,tr)=>tr,adamVerifiedClosedChartWindow=()=>null;
 return (bars,now,focus,coverage)=>{
  const gate={now},scan=null;
  let response;
  function fail(text){response=text;}
  function reject(){${app.slice(start,end)}}
  reject();return response;
 };
`)(scenarioReadDataBlock);
const valid=Array.from({length:30},(_,i)=>[300*(1000+i),100,105,98,102]),now=valid.at(-1)[0]+300;
const invalid=valid.map((row,i)=>i===2?[...row.slice(0,2),80,...row.slice(3)]:row);
const gap=valid.filter((_r,i)=>i!==20);
const short=valid.slice(-20);
for(const [rows,time,kind,pattern] of [
 [invalid,now,'unverified',/Mum verilerinden bazılarını doğrulayamadım/],
 [gap,now,'gap',/Son mumlar arasında zaman boşluğu var/],
 [short,now,'short',/20 geçerli kapanmış mum var.*24 kesintisiz/],
 [valid,now+900,'stale',/Son mum kapanışı.*yeterince güncel değil/],
]){
  assert.equal(createScenarioScan(rows,{cadence:300,now:time}),null);
  assert.equal(scenarioReadDataBlock(rows,{cadence:300,now:time}).kind,kind);
  for(const [focus,coverage] of [['read',null],['read',{}],[null,null]]){
    const message=check(rows,time,focus,coverage);
    assert.match(message,pattern,kind+' '+focus);
    if(focus===null)assert.match(message,/Güncel plan çıkarmadım/);
  }
}
assert.match(check(valid,now,'read',null),/Teknik okumayı doğrulayamadım/);
console.log('ADAM distinguishes gaps, invalid rows, stale closes and too few candles in every scan-failure mode.');
