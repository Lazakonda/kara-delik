import assert from 'node:assert/strict';
import {reactionZones,paintReactionZones} from '../src/reaction-zones.js';
import {reactionZones as packedReactionZones} from '../src/chart-core-pack.js';
import {readAdamLayerCommand,readAdamLayerStatus,readGreyZoneQuestion,canApplyAdamLayer} from '../src/adam-layer-command.js';
import {readFileSync} from 'node:fs';

const input=[...Array.from({length:9},()=>[103,104,102,103]),[101,102,100,101],[102,104,101.5,103],[104,106,103,105],
   [105,106,104,105],[104,105,102,103],[103,103.2,100.1,102],[102,105,101.5,104]];
const mirror=([o,h,l,c])=>[206-o,206-l,206-h,206-c];
for(const sec of [60,300,900,1800,3600,7200,14400,86400])for(const lower of [true,false]){
  const bars=input.map((b,i)=>[(i+1)*sec,...lower?b:mirror(b)]);
  const read=(end,series=bars,now=1.8e9)=>reactionZones(series,end,sec,now);
  const before=structuredClone(bars);
  for(let end=0;end<=bars.length;end++){
    const bounded=new Proxy(bars,{get(a,k){
      if(typeof k==='string'&&/^\d+$/.test(k))assert(+k<end,'future candle');
      return a[k];
    }});
    assert.deepEqual(read(end,bounded),read(end,bars.slice(0,end)));
  }
  assert.deepEqual(read(11).zones,[]);
  const [area]=read(12).zones;
  assert.deepEqual([area.lower,area.formed,area.origin,area.mid,area.tests,area.arrow],[lower,11,9,lower?100.5:105.5,0,null]);
  assert.equal(read(14).zones[0].arrow,null);
  assert.equal(read(15,bars,16*sec-1).zones.length,0);
  const [test]=read(15,bars,16*sec).zones;
  assert.deepEqual([test.mid,test.bottom,test.top,test.arrow,test.tests],[area.mid,area.bottom,area.top,14,1]);
  assert.equal(test.tip,bars[14][lower?3:2]);
  assert.equal(read(16).zones[0].arrow,14);
  const change=c=>{const rows=structuredClone(bars);rows[14]=[15*sec,...lower?c:mirror(c)];return read(15,rows).zones[0];};
  assert.equal(change([102,103,100.8,102]).arrow,null,'shallow hit');
  assert.equal(change([102,103,100,100.1]).arrow,null,'no reclaim');
  assert.equal(change([100.1,104,100,103]).arrow,null,'no rejection wick');
  assert.equal(change([102,103,99,99.5]),undefined,'invalidated');
  for(const alter of [b=>b[0]+=sec,b=>b[0]-=sec,b=>b[2]=NaN,b=>b[3]=-1,b=>b.fill(1,1)]){
    const broken=structuredClone(bars);alter(broken[13]);assert.equal(read(15,broken).zones.length,0);
  }
  const calls=[];
  const ctx=new Proxy({},{get:(_,k)=>(...args)=>calls.push([k,...args])});
  const axes={first:0,position:i=>10+i*15,y:p=>1150-p*10,left:10,right:320,step:15,top:10,bottom:250};
  assert.equal(paintReactionZones(ctx,[area],axes),1);
  assert.equal(calls.find(t=>t[0]==='fillRect')[1],axes.position(area.formed));
  assert.equal(paintReactionZones(ctx,[area],axes,true),0);
  assert.equal(paintReactionZones(ctx,[test],axes,true),1);
  assert.deepEqual(calls.find(t=>t[0]==='arc').slice(1,3),[axes.position(14),axes.y(test.tip)]);
  assert.equal(paintReactionZones(ctx,[test],{...axes,first:15},true),0);
  assert.equal(paintReactionZones(ctx,[test],{...axes,bottom:25},true),0);
  assert.deepEqual(bars,before);
}
// Simultaneous tests cannot assign an intrabar order.
const dual=[...input.slice(0,12),[106,109,105,107],[106,107,104,105],[105,106,103,104],[104,110,99,104]]
 .map((r,i)=>[(i+1)*60,...r]);
const both=reactionZones(dual,dual.length,60);
assert.equal(both.zones.length,2);
assert(both.zones.every(z=>z.ambiguous&&z.arrow===null));
// Both active areas count even if the close breaks one. A time-expired
// area is already absent before the candle, so cannot block the other.
const pair=dual.slice(0,15).map(b=>b.slice(1));
for(const sec of [60,300,900,1800,3600,7200,14400,86400])for(const reverse of [false,true]){
 for(const oldArrow of [false,true]){
  const seed=oldArrow?[...pair,[103,104,100.1,102]]:pair;
  const last=oldArrow?15+48:11+144;
  for(const i of [last,last+1,last+2])for(const [low,close] of [[99,104],[99,99.5],[102,104]]){
   const rows=[...seed,...Array.from({length:i-seed.length},()=>[104,105,103,104]),[104,110,low,close]]
    .map((r,j)=>[(j+1)*sec,...(reverse?mirror(r):r)]);
   const now=(i+2)*sec,ambiguous=i===last&&low===99;
   const result=reactionZones(rows,i+1,sec,now);
   assert.deepEqual(packedReactionZones(rows,i+1,sec,now),result);
   const area=result.zones.find(z=>z.formed===14);
   assert.equal(area.lower,reverse);
   assert.equal(area.touch,i);
   assert.equal(Boolean(area.ambiguous),ambiguous);
   assert.equal(area.arrow,ambiguous?null:i);
   if(!ambiguous)assert.equal(area.tip,reverse?96:110);
   if(i>last)assert.equal(result.zones.length,1);
   const before=reactionZones(rows,i,sec,now);
   assert.deepEqual(before,reactionZones(rows.slice(0,i),i,sec,now));
   assert.equal(before.zones.find(z=>z.formed===14).touch,null);
   assert.deepEqual(reactionZones(rows,i+1,sec,now-1).zones,[]);
   rows[i-1][0]-=sec;
   assert.deepEqual(reactionZones(rows,i+1,sec,now).zones,[]);
  }
 }
}
for(const q of ['gri','gri alan','ADAM gri çiz','Grey zones','snipe','snipe çiz'])
  assert.deepEqual(readAdamLayerCommand(q),{id:'reaction',enabled:true});
for(const q of ['likidite aç','EQH/EQL çiz','Show liquidity zones'])
  assert.deepEqual(readAdamLayerCommand(q),{id:'liquidity',enabled:true});
for(const q of ['gri çizme','snipe alma','“gri”','snipe?','snipe ve FX çiz','gri gir','gri long aç','gri al','gri sat'])
 assert.equal(readAdamLayerCommand(q),null);
assert.equal(readGreyZoneQuestion('gri detay'),'detail');
assert.equal(readGreyZoneQuestion('EQH/EQL detay'),'detail');
assert.equal(readAdamLayerStatus('gri açık mı?'),'reaction');
const plan={id:'reaction',before:false,enabled:true,scope:'chart'};
assert(!canApplyAdamLayer(plan,{before:false,actual:false,scope:'other',ready:true}));
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const cut=(a,b)=>app.slice(app.indexOf(a),app.indexOf(b,app.indexOf(a)+1));
const scope=new Function('reactionZones',`
  let id=1,chartBroker='A',source='CSV',loadedInterval='5',replayEnd=null,symbol='BTC',marketRevision=0,bars=[];
  const chartTabs={list:()=>[{id,active:true}]},currentSymbol=()=>[symbol];
  ${cut('const reactionLayers=new Set();','function runAdamClearChart(')}
  const key=reactionKey();
  reactionLayers.add(key);
  const check=()=>reactionLayers.has(reactionKey());
  const values=[check()];id++;values.push(check());id--;loadedInterval='1';values.push(check());loadedInterval='5';
  source='Kraken';values.push(check());source='CSV';symbol='ETH';values.push(check());symbol='BTC';
  replayEnd=15;values.push(check());replayEnd=null;chartBroker='B';values.push(check());chartBroker='A';
  values.push(check());let profileCleared=false;
  ${cut('  if(reactionLayers.size&&reactionLayers.delete(reactionKey()))','  const h4Owned=')}
  values.push(check(),profileCleared);return values;
`)(reactionZones);
assert.deepEqual(scope,[true,false,false,false,false,false,false,true,false,true]);
console.log('Independent grey reaction boxes: before-touch availability, closed rejection, both sides, scoped clear, 8 intervals, pan safety and clipping passed.');
