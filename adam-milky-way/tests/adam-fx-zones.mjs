import assert from 'node:assert/strict';
import {readFxChannelDrawing,fxChannelPlotItems,fxBreakoutCandles} from '../src/sloped-channel.js';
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

import {fxSelection,fxReport} from '../src/adam-fx-reading.js';
import {adamChatPhrase} from '../src/adam-chat-phrases.js';
import {readContext} from '../src/adam-scenario-context.js';
for(const [input,mode] of [['FX geri test var mı?','FX geri test'],['FX retest geldi mi?','FX geri test'],
  ['FX mesafe','FX mesafe'],['FX sınırlarına ne kadar kaldı?','FX mesafe'],['FX oku','FX kontrol'],
  ['FX kırılım var mı?','FX kontrol'],['FX fitil mi kırılım mı?','FX kontrol']]){
  assert.equal(adamChatPhrase(input),mode,input);
  assert.equal(readAdamWatchLevelIntent(adamChatPhrase(input)),null);
}
for(const [cmd,part] of [['Sadece FX ana kanalı çiz','main'],['FX ara kanalı çiz','sub'],
  ['Lütfen FX ana kanalını gösterir misin?','main'],['Draw local FX channel','sub']]){
  const action=readAdamWatchLevelIntent(adamChatPhrase(cmd));
  assert.equal(action?.fxPart,part,cmd);
  const selected=fxSelection(both,part);
  assert.equal(selected.levels.length,2);
  assert(selected.levels.every(z=>z.scope===part));
}
for(const cmd of ['FX ana kanal çizme','FX ara kanal çiz ve al','FX ara kanalı çiz?','“FX ana kanal çiz”',
  'FX mesafe ve alarm kur','FX geri test varsa emir ver'])assert(!readAdamWatchLevelIntent(adamChatPhrase(cmd))?.fx,cmd);
assert.equal(fxSelection(study(candles(20)),'main'),null);
assert.equal(fxSelection(study(candles(253)),'sub').levels[0].scope,'sub');
const flatTop=candles(23).map(([t],i)=>[t,101.99,102-(i%4?.01:0),98,101.99]);
assert.equal(study(flatTop).levels.at(-1).confirmed,false,'a flat plateau is not a sequence of independent tests');
const fixtureBreak=candles(100);
fixtureBreak.push([start+100*300,103,105,102,104],[start+101*300,103,105,99,101]);
assert.deepEqual(fxBreakoutCandles(fixtureBreak,300,start+102*300).map(e=>e.label),['100-bar High Breakout','Failed Breakout']);
assert.deepEqual(fxBreakoutCandles(fixtureBreak,300,start+101*300),[],'forming close does not count');
assert.deepEqual(fxBreakoutCandles(fixtureBreak.filter((_,i)=>i!==20),300,start+102*300),[],'no 100-bar label across a gap');
const bothReached=fixtureBreak.map((b,i)=>i===101?[b[0],103,108,99,101]:b);
assert.equal(fxBreakoutCandles(bothReached,300,start+102*300).at(-1)?.label,'Both Levels Touched');
const canvasProjection={...projection,step:300};
const explain=(proof,t,mode)=>fxReport(proof,mode,{t,time:String,price:n=>n.toFixed(2),source:'fixture',symbol:'TEST'});
for(const sign of [1,-1]){
  const reflect=b=>sign===1?b:[b[0],200-b[1],200-b[3],200-b[2],200-b[4]];
  const seed=candles(33).map(reflect);
  const probe=(p,lo,hi)=>seed.push(reflect([start+seed.length*300,p,hi,lo,p]));
  probe(101,100,104);
  const wick=study(seed).channels.sub;
  assert.equal(wick.phase,'inside');
  assert(sign===1?wick.wickUp:wick.wickDown);
  probe(104,102,105);
  const initial=study(seed);
  assert.equal(initial.channels.sub.phase,'broken');
  assert(initial.channels.sub.frozen);
  for(let i=0;i<6;i++)probe(105,104,106);
  probe(104,101,105);
  const delayed=study(seed),event=delayed.channels.sub;
  assert.equal(event.phase,'held');
  assert.equal(event.age,7);
  assert.equal(event.breakAt,start+35*300);
  assert.equal(event.retestAt,start+42*300);
  assert.deepEqual(delayed.levels.filter(z=>z.scope==='sub').map(z=>z.price),initial.levels.map(z=>z.price));
  assert.deepEqual(readContext(seed,300,delayed.cutoff).fx,delayed);
  const points=fxChannelPlotItems(delayed.levels,seed,{...canvasProjection,channels:delayed.channels})
    .filter(i=>i.channelScope==='sub').flatMap(i=>i.events);
  assert.deepEqual(points.map(m=>m.kind),['break','retest']);
  assert.equal(points[0].x,projection.position(34));
  assert.equal(points[1].y,projection.priceY(seed[41][4]));
  const current=fxSelection(delayed,'sub');
  for(const t of [(_,tr)=>tr,en=>en])for(const mode of ['method','review','draw','distance','retest']){
    const {text,details}=explain(current,t,mode);
    assert.doesNotMatch(text+details,/undefined|NaN|Infinity|\bTP\b|\bSL\b/);
    assert(details.includes(String(event.retestAt)));
  }
  assert.match(explain(current,(_,tr)=>tr,'distance').text,/2\.00/);
  const now=delayed.cutoff;
  probe(100,99,102);
  assert.deepEqual(study(seed,5,now+299),delayed,'open candle cannot end a frozen retest');
  const returned=study(seed).channels.sub;
  assert.equal(returned.phase,'returned');
  assert.equal(returned.returnAt,now+300);
  assert(!study(seed.filter((_,i)=>i!==37)),'do not reconstruct a break across a data gap');
}
// A higher candle may straddle the left edge. Never move its touch to a
// different wick when the real touch is no longer visible.
const range=candles(300);
for(const i of [5,10,16])range[i*12+2][2]=110-i/100;
const higherStudy=study(range),high=higherStudy.levels.find(z=>z.scope==='main'&&z.role==='roof');
assert.equal(high.touches,3);
const partial=range.slice(5*12+3);
const roof=fxChannelPlotItems(higherStudy.levels,partial,canvasProjection).find(i=>i.channelScope==='main'&&i.channelRole==='roof');
assert.equal(roof.points.length,2);
assert.deepEqual(roof.points.map(d=>d.y),[projection.priceY(109.9),projection.priceY(109.84)]);
console.log('FX closed-candle evidence, separate channels, exact wick coordinates, scoped language and late retests passed.');

import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {readScenarioRequest} from '../src/adam-scenario-request.js';
import {readAdamH4Command,isAdamH4Auto} from '../src/h4-breakout-gann.js';
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const route=app.slice(app.indexOf('  // Route exact FX questions'),app.indexOf('  const sloped=chartReadingDock'));
assert(route.includes('const tradeStudyRequest='));
const ask=runInNewContext(`(rawMessage,history=false)=>{
  let result;
  const chartReadingDock={isOpen:()=>true},submitted=adamChatPhrase(rawMessage);
  const chartQuestion=history?{watchLevel:{fxReceipt:{key:'fx'}}}:null;
  const studyRequest=q=>readScenarioRequest(q,()=>null,true),readIndicatorDialogue=()=>null;
  const answerAdamFx=(mode,prior)=>result=prior?.key==='fx'?'rechecked':mode;
  const runScenarioRequest=q=>result='study';
  const askAdamH4=q=>result=q.kind;
  (()=>{${route}})();
  return result;
}`,{adamChatPhrase,readScenarioRequest,readAdamH4Command,isAdamH4Auto});
assert.equal(ask('FX geri test var mı?'),'retest');
assert.equal(ask('FX kırılım var mı?'),'review');
assert.equal(ask('FX mesafe'),'distance');
assert.equal(ask('Emin misin?',true),'rechecked');
assert.equal(ask('Emin misin?'),'study');
assert.equal(ask('FX ile işlem öner',true),'study');
assert.equal(ask('Geri test var mı?'),'study');

const frozen=readFxChannelDrawing(fixtureBreak,5,start+102*300,{zones:true,events:true});
const marketEvents=frozen.fxEvents.filter(e=>e.scope==='market');
assert.deepEqual(marketEvents.map(e=>[e.time,e.price,e.label]),[
  [start+100*300,104,'100-bar High Breakout'],[start+101*300,101,'Failed Breakout'],
]);
const stablePlot=(visible,width=6)=>fxChannelPlotItems(frozen.levels,visible,{
  ...projection,position:i=>20+i*width,channels:frozen.channels,step:300,cutoff:frozen.cutoff,
  annotated:true,fxEvents:frozen.fxEvents,clipEndpoint:true,
});
const observed=items=>items.flatMap(i=>i.marketEvents??[]).map(({time,price,kind})=>({time,price,kind}));
assert.deepEqual(observed(stablePlot(fixtureBreak.slice(-40))),observed(stablePlot(fixtureBreak.slice(-16),12)));
const panned=stablePlot(fixtureBreak.slice(-40,-1));
assert(panned.length,'an overlapping channel stays visible, clipped to the last visible candle');
assert.deepEqual(observed(panned).map(e=>e.kind),['break-high'],'offscreen return is hidden, not recalculated');
assert.deepEqual(observed(stablePlot(fixtureBreak.slice(-40,-2))),[],'no substitute from a panned viewport');
const corrected=fixtureBreak.map((row,i)=>i===100?[row[0],103,105,102,103]:row);
assert.deepEqual(observed(stablePlot(corrected.slice(-40))).map(e=>e.kind),['return'],'a revised source candle cannot inherit its old event');
assert.equal(frozen.fxEvents.find(e=>e.kind==='break-high').sourceCandle[4],104,'projection never mutates stored proof');

const detailed=explain(frozen,(_,tr)=>tr,'draw').details;
assert.match(detailed,/Teyitli mum olayları · kapanış[\s\S]*100-bar High Breakout[\s\S]*Failed Breakout/);
assert.doesNotMatch(explain(fxSelection(frozen,'sub'),(_,tr)=>tr,'draw').details,/100-bar High Breakout/);

const drawnLabels=[];
const sameMark={scope:'sub',role:'roof',side:1,time:fixtureBreak[100][0],price:104,x:160,y:150};
const compareMarkers={...panned.find(i=>i.channelScope==='sub'),x:20,end:270,y:190,inside:191,base:190,
  events:[{...sameMark,kind:'break',label:'Confirmed Breakout'},
    {...sameMark,kind:'retest',label:'Resistance Tested'}],
  marketEvents:[{...sameMark,kind:'break-high',label:'100-bar High Breakout'}]};
const labelCtx=new Proxy({measureText:t=>({width:t.length*5}),fillText:t=>drawnLabels.push(t)},
  {get:(obj,k)=>obj[k]??(()=>{})});
assert(paintGuidedPlot(labelCtx,{items:[compareMarkers],box:[10,4,340,370],frame:{amountAt:()=>1,done:true}}));
assert(drawnLabels.includes('100-bar High Breakout'));
assert(drawnLabels.includes('Resistance Tested'),'same coordinate does not make different events duplicates');
assert(!drawnLabels.includes('Confirmed Breakout'),'the same plotted break uses the more specific label');
console.log('FX verified event identity survives clipping and zoom; corrected evidence is not silently reused.');
