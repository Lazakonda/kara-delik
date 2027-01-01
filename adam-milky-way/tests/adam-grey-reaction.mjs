import assert from 'node:assert/strict';
import {reactionZones,paintReactionZones} from '../src/reaction-zones.js';
import {reactionZones as packedReactionZones,paintReactionZones as packedPaint} from '../src/chart-core-pack.js';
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
  const ctx=new Proxy({createLinearGradient(...args){
    calls.push(['gradient',...args]);
    return {addColorStop:(at,color)=>calls.push(['stop',at,color])};
  }},{get:(o,k)=>o[k]??((...args)=>calls.push([k,...args]))});
  const axes={first:0,position:i=>10+i*15,y:p=>1150-p*10,left:10,right:320,step:15,top:10,bottom:250};
  assert.equal(paintReactionZones(ctx,[area],axes),1);
  assert.equal(calls.find(t=>t[0]==='fillRect')[1],axes.position(area.formed));
  assert.equal(paintReactionZones(ctx,[area],axes,true),0);
  assert.equal(paintReactionZones(ctx,[test],axes,true),1);
  assert.deepEqual(calls.find(t=>t[0]==='arc').slice(1,3),[axes.position(14),axes.y(test.tip)]);
  assert.equal(paintReactionZones(ctx,[test],{...axes,first:15},true),0);
  assert.equal(paintReactionZones(ctx,[test],{...axes,bottom:25},true),0);
  // Manual scale can leave a confirmed wick visible without space for
  // a full arrow. The point stays exactly on its wick, never on the axis.
  for(const paint of [paintReactionZones,packedPaint])for(const width of [320,390,1440]){
    const edgeAxes={...axes,right:width-55,y:p=>(lower?axes.bottom-12:axes.top+12)+(test.tip-p)*10};
    calls.length=0;
    assert.equal(paint(ctx,[test],edgeAxes,true),1,'visible wick without room for arrow');
    assert.deepEqual(calls.find(c=>c[0]==='arc').slice(1,3),[axes.position(14),edgeAxes.y(test.tip)]);
    assert(!calls.some(c=>c[0]==='lineTo'),'no partial arrow');
    for(const edge of [axes.top-1,axes.bottom+1]){
      calls.length=0;
      assert.equal(paint(ctx,[test],{...edgeAxes,y:()=>edge},true),0);
      assert(!calls.some(c=>c[0]==='arc'));
    }
    calls.length=0;
    assert.equal(paint(ctx,[area],axes),1);
    const gradient=calls.find(c=>c[0]==='gradient');
    assert.equal(gradient[2],axes.y(area.top));
    assert.equal(gradient[4],axes.y(area.bottom));
    const stops=calls.filter(c=>c[0]==='stop');
    assert.deepEqual([stops[0][1],stops.at(-1)[1]],[0,1]);
    assert.equal(stops[0][2],stops.at(-1)[2]);
    assert.notEqual(stops.find(c=>c[1]===.5)[2],stops[0][2]);
  }
  assert.deepEqual(bars,before);
}
// A close can retire one side and confirm a replacement on the other.
// Inverting all prices must mirror every closed prefix, not just the last one.
const rollover=[...Array(9).fill([107,108,106,107]),[109,110,108,109],[108,108.5,107,108],
 [107,108,106,107],[108,110,107,109.5],[109.5,110,109,109.75],[109.5,110,109,109.75],
 [109.75,110,108.75,109.75],[109.75,110.25,109.5,110],[110,113,109.75,112],[112,113,109,111]];
function checkMirror(prices,sec,start=1){
 const series=[prices,prices.map(([o,h,l,c])=>[220-o,220-l,220-h,220-c])]
  .map(list=>Object.freeze(list.map((b,i)=>Object.freeze([(i+1)*sec,...b]))));
 for(let end=start;end<=prices.length;end++){
  const now=(end+1)*sec;
  const [a,b]=series.map(rows=>{
   const closed=rows.slice(0,end);
   const out=reactionZones(closed,end,sec,now);
   assert.equal(out.count,end);
   assert.deepEqual(reactionZones(rows,end,sec,now),out);
   assert.deepEqual(packedReactionZones(rows,end,sec,now),out);
   return out.zones;
  });
  assert.equal(a.length,b.length);
  for(const z of a){
   const opposite=b.find(r=>r.lower!==z.lower);
   assert(opposite);
   for(const k of ['formed','origin','tests','inside','touch','ambiguous','arrow'])
    assert.equal(z[k],opposite[k],k+' at prefix '+end);
   for(const [u,v] of [[z.bottom,opposite.top],[z.top,opposite.bottom],[z.mid,opposite.mid]])
    assert(Math.abs(u+v-220)<1e-10);
   if(z.arrow!==null)assert.equal(z.tip+opposite.tip,220);
  }
 }
 return series;
}
for(const sec of [60,300,900,1800,3600,7200,14400,86400]){
 const series=checkMirror(rollover,sec);
 for(const [side,rows] of series.entries()){
  const read=n=>reactionZones(rows,n,sec,(n+1)*sec).zones;
  assert.equal(read(17).length,2);
  const [z]=read(18);
  assert.deepEqual([z.lower,z.formed,z.origin,z.mid,z.touch,z.arrow],[!side,17,15,side?110.75:109.25,null,null]);
  const [hit]=read(19);
  assert.deepEqual([hit.bottom,hit.top,hit.touch,hit.arrow,hit.tip],[z.bottom,z.top,18,18,side?111:109]);
  assert.equal(reactionZones(rows,19,sec,20*sec-1).zones.length,0);
  const calls=[],ctx=new Proxy({},{get:(_,k)=>(...args)=>calls.push([k,...args])});
  const axes={first:10,position:i=>20+i*12,y:p=>1200-p*10,left:10,right:320,step:12,top:10,bottom:200};
  assert.equal(paintReactionZones(ctx,[z],axes,true),0);
  assert.equal(paintReactionZones(ctx,[hit],axes,true),1);
  assert.deepEqual(calls.find(t=>t[0]==='arc').slice(1,3),[axes.position(8),axes.y(hit.tip)]);
 }
}
// Seeded whole-price paths, with mixed overlapping wicks and multiple breaks.
let seed=310;
const roll=n=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)>>>8)%n;
for(let trial=0;trial<32;trial++){
 let close=110;
 const path=Array.from({length:80},()=>{
  const open=close;
  close=Math.max(70,Math.min(150,open+roll(13)-6));
  return [open,Math.max(open,close)+1+roll(5),Math.min(open,close)-1-roll(5),close];
 });
 checkMirror(path,300,12);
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
