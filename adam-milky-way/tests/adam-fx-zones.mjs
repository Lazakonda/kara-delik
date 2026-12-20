import assert from 'node:assert/strict';
import {readFxChannelDrawing,fxChannelPlotItems} from '../src/sloped-channel.js';
import {readAdamWatchLevelIntent} from '../src/adam-watch-level-intent.js';
import {paintGuidedPlot,readAdamOverlayRemoval,adamOverlayRemovalResult} from '../src/adam-guided-plot.js';

const start=1800057600;
const candles=(n,minutes=5)=>Array.from({length:n},(_,i)=>{
  const p=100+[0,1,0,-1][i%4];
  return [start+i*minutes*60,p,p+1,p-1,p];
});
const study=(bars,minutes=5,until=bars.at(-1)?.[0]+minutes*60)=>
  readFxChannelDrawing(bars,minutes,until,{zones:true});
for(const cmd of ['FX çiz','Buna fx çiz','sedat kişial gibi çiz','Sedat Kişisal gibi çiz',
  'Lütfen FxMatik gibi kanalı göster','Grafikte FX bölgeleri çiz','Draw FX']){
  assert.equal(readAdamWatchLevelIntent(cmd)?.fx,true,cmd);
}
for(const cmd of ['FX çizme','FX çiz ve alarm kur','FX çiz?','FX çiz sonra sat','“FX çiz”']){
  assert.notEqual(readAdamWatchLevelIntent(cmd)?.fx,true,cmd);
}
for(const m of [1,5,15,30,60,120,240,480,720,1440]){
  assert.equal(study(candles(12,m),m),null);
  const local=study(candles(13,m),m);
  assert.equal(local.levels.length,2);
  assert(local.levels.every(l=>l.scope==='sub'&&l.confirmed&&l.touches>=2&&l.startPrice===l.price));
  assert.deepEqual(local.levels.map(l=>l.price),[98,102]);
}
const identity=JSON.stringify(['TEST',5,'fixture','bars',null,'ready',start]);
const fx={identity,watch:{channel:{request:{fx:true}}}};
for(const cmd of ['FX sil','FX çizimini kaldır','Grafikteki FX bölgelerini sil','fx grafikten kaldır']){
  const action=readAdamOverlayRemoval(cmd);
  assert.equal(action,'fx');
  assert.equal(adamOverlayRemovalResult(action,fx,identity),'removed');
  assert.equal(adamOverlayRemovalResult(action,{identity,examples:[{}]},identity),'absent');
  assert.equal(adamOverlayRemovalResult(action,fx,identity.replace('TEST','SECOND')),'absent');
}
assert.equal(readAdamOverlayRemoval('FX silme'),null);
const data=candles(253);
data[10][2]=110;
const drift=data.map(([t],i)=>[t,100+i,101+i,99+i,100+i]);
const both=study(drift);
assert.equal(both.higher,60);
assert.deepEqual(both.levels.map(l=>l.scope),['main','main','sub','sub']);
assert(both.levels.every(l=>!l.confirmed));
assert.equal(study(drift.slice(-42)).higher,5,'uses broader chart window when no complete upper frame');
assert.equal(study(candles(253)).coincident,true);
const broken=drift.filter((b,i)=>i!==230);
assert.equal(study(broken).runLength,22);
assert.equal(study(broken).levels.length,2);
assert.equal(study(drift.filter((b,i)=>i!==243)),null);
assert.equal(study([...data,data.at(-1)]),null);
assert.equal(study([...data,null]),null);
assert.equal(study(data.map(([t])=>[t,100,100,100,100])),null);
const cutoff=data.at(-1)[0]+300;
assert.deepEqual(study([...data,[cutoff,100,5000,10,300]],5,cutoff+299),study(data));
const close=(i,c,lo=99,hi=106)=>[start+i*300,101,hi,lo,c];
const history=candles(96);
assert.equal(study([...history,close(96,101)]).phase,'inside','wick is not a break');
const breakUp=[...history,close(96,104)];
assert.equal(study(breakUp).phase,'broken');
const held=study([...breakUp,close(97,103)]);
assert.equal(held.phase,'held');
assert.equal(study([...breakUp,close(97,103)].slice(-22)).phase,'held');
assert.equal(held.retestAt,start+98*300);
assert.equal(study([...breakUp,close(97,103),close(98,100)]).phase,'returned');
assert.equal(study([...history,close(96,96,94)]).side,'down');
const view=drift.slice(-50),projection={position:i=>20+6*i,priceY:y=>380-y,title:(r,p,s)=>s+' '+r};
const items=fxChannelPlotItems(both.levels,view,projection);
assert.equal(items.length,4);
assert(items.every(item=>item.y===item.base&&Number.isFinite(item.inside)));
assert.equal(fxChannelPlotItems(both.levels,view.slice(0,-1),projection).length,0);
const fills=[],labels=[],ctx=new Proxy({
  fillRect(...v){fills.push([this.fillStyle,...v]);},measureText:t=>({width:t.length*5}),
  fillText:text=>labels.push(text)
},{get:(obj,k)=>obj[k]??(()=>{})});
assert(paintGuidedPlot(ctx,{items,box:[10,4,340,370],frame:{amountAt:()=>1,done:true}}));
assert(fills.some(([c,x,y,w,h])=>c.includes('66,193,220')&&w>0&&h>0));
assert(fills.some(([c,x,y,w,h])=>c.includes('245,104,132')&&w>0&&Math.abs(h)>0));
assert.equal(labels.length,4);
console.log('FX price zones passed: intent, partial data, closed bars, breaks, retests, labels and canvas shading.');
