import assert from 'node:assert/strict';
import {chartDepth,depthCopy} from '../src/adam-chart-depth.js';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
import {createScenarioScan,measureVisibleHistoricalReading} from '../src/adam-scenario-study.js';
import {scenarioFrame,studyAnswer,paintScenario} from '../src/adam-scenario-view.js';
const start=1800000000,step=300;
function fixture(n=80){
  return Array.from({length:n},(_,i)=>[start+i*step,100,[5,32,65].includes(i)?108:101,
    [15,45,70].includes(i)?92:99,100]);
}
const depth=a=>chartDepth(a,step,a.at(-1)[0]+step);
const a=fixture(),result=depth(a);
assert.equal(result.n,80);assert.equal(result.run,80);assert.equal(result.position,.5);
assert.equal(result.high,108);assert.equal(result.low,92);
assert.equal(result.highAt,start+65*step);assert.equal(result.lowAt,start+70*step);
assert.equal(result.zones.length,2);
for(const z of result.zones){
  assert.equal(z.hits.length,3);assert.equal(z.event,'near');
  const v=structuredClone(a);
  const i=z.side===1?2:3;
  v.at(-1)[i]=100+z.side*9;
  assert.equal(depth(v).zones.find(x=>x.side===z.side).event,'rejection');
  v.at(-1)[4]=v.at(-1)[i];
  assert.equal(depth(v).zones.find(x=>x.side===z.side).event,'through');
  v.push([start+80*step,100,101,99,100]);
  assert(!depth(v).zones.some(x=>x.side===z.side));
}
const isolated=a.slice(-24);
assert.deepEqual(depth(isolated).zones,[]);
const unconfirmed=fixture(35);
assert(!depth(unconfirmed).zones.some(z=>z.side===1)); // pivot 32 lacks two prior confirmations
assert(depth(fixture(36)).zones.some(z=>z.side===1));
const wide=fixture(720);wide[0][2]=150;
assert.equal(depth(wide).high,150);
const split=[...a.slice(0,40),...a.slice(60)];
assert.equal(depth(split).gaps,1);assert.equal(depth(split).run,20);
assert.deepEqual(depth(split).moves.map(m=>m.count),[5]);
assert.deepEqual(depth(split).zones,[]);
assert.equal(depth(split).expansion,null);
assert.equal(chartDepth(a,step,a.at(-1)[0]+step-1),null);
for(const v of [[],[a[0],a[0]],[a[0],[start+1,100,102,97,98]],[[start,98,80,81,97]],[[start,98,100,91,NaN]],fixture(721)])
 assert.equal(chartDepth(v,step,start+1000*step),null);
const activity=Array.from({length:26},(_,i)=>[start+i*step,100,i>20?102:101,i>20?98:99,100]);
assert.equal(depth(activity).expansion,2);
const flat=activity.map(([t])=>[t,99,99,99,99]);
assert.equal(depth(flat).expansion,null);assert.equal(depth(flat).position,null);
const tr=(_,s)=>s,price=x=>x.toFixed(2),env={t:tr,price,time:String,symbol:'TEST',source:'fixture',interval:5,now:start+80*step};
const change=fixture();change[19][4]=101;change[74][4]=99;
assert.match(depthCopy(depth(change),env).split,/5 mum yukarı, 60 mum aşağı/);
const parse=q=>readScenarioRequest(q,w=>({xauusd:'XAU/USD',btc:'BTC/USD'})[w],true);
for(const [str,lens] of [['Grafiği tam oku','full'],['Tüm grafiği adım adım oku','full'],['Grafiğin tamamını analiz et','full'],
 ['Ekrandaki grafiği oku','visible'],['Görünen mumları incele','visible'],['Destek ve direnç nerede','reactions'],
 ['Fiyat sıkışıyor mu?','pace'],['XAUUSD 5 dk grafiği baştan sona oku','full'],['Read the whole chart','full']]){
  const intent=parse(str);assert.equal(intent?.lens,lens,str);assert.equal(intent.focus,'read');assert.equal(intent.plot,false);
}
assert(parse('Tüm grafiği adım adım oku').tour);
for(const q of ['görünen mumları okuma','tüm grafiği oku ve emir aç','grafiği tam oku alarm kur',
 'destek ve direnç nerede satış yap','btc xauusd tüm grafiği oku','grafiği baştan sona oku ve pozisyon aç']){
 assert.notEqual(parse(q)?.kind,'scan',q);
}
const scan=createScenarioScan(a,{cadence:step,now:env.now}).advance(720).result;
assert.deepEqual(scan.depth,result);
for(const t of [tr,s=>s]){
 for(const lens of ['full','visible','trend','candle','break','levels','zones','pace','reactions']){
  const opt={...env,t,lens,focus:'read',gate:{}};
  const current=studyAnswer(scan,{kind:'read',levels:null},opt);
  const past=rows=>studyAnswer(measureVisibleHistoricalReading(rows,{cadence:step,now:env.now}),{kind:'read',levels:null},opt);
  for(const msg of [current,past(a),past(flat)]){
    assert.doesNotMatch(msg.text+msg.details,/undefined|NaN|Infinity|\bTP\b|\bSL\b|Giriş koşulu/);
    assert(msg.details.includes(String(start+80*step))||msg.details.includes(String(start+26*step)));
  }
 }
}
for(const rows of [split,isolated.slice(-8),a])assert.equal(measureVisibleHistoricalReading(rows,{cadence:step,now:env.now-1}),null);
const frame=scenarioFrame(4100,true,scan,true,true);
assert.equal(frame.phase,'depth');assert.equal(scenarioFrame(4100,false,scan,true,true).phase,'done');
const labels=[],ctx=new Proxy({fillText:s=>labels.push(s),measureText:s=>({width:6*s.length})},{get:(o,k)=>o[k]??(()=>{})});
const opts={box:[0,0,340,260],bars:a,x:i=>i*4,y:p=>130-(p-100)*9,price,t:tr};
const view={scan,selection:{kind:'read'},frame,tour:true};
assert(paintScenario(ctx,view,opts));
assert.match(labels[0],/Destek.*3 dönüş/);
assert(!paintScenario(ctx,view,{...opts,bars:a.slice(0,-1)}));
console.log('Chart depth: pivots, invalidation, volatility, 720 bars, panned/replay cuts, read-only replies and scoped animation passed.');
