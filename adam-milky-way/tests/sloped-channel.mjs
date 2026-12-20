import assert from 'node:assert/strict';
import {readSlopedChannel,readSlopedChannelDrawing,readPreviousSlopedChannelDrawing,slopedChannelPlotItems} from '../src/sloped-channel.js';
for(const interval of [5,60,240]){
 const t=1800000000,step=interval*60;
 for(const side of [1,-1]){
  const row=(i,d=0,wick=0)=>{
    const p=100+side*i*.5;const c=p+side*d;
    return [t+i*step,p,Math.max(p,c)+1+wick,Math.min(p,c)-1-wick,c];
  };
  const seed=Array.from({length:20},(_,i)=>row(i));
  const outside=row(20,3),inside=row(21,0), opposite=row(21,-3);
  const inspect=(a,c=22)=>readSlopedChannel(a,interval,t+c*step);
  const first={slope:side===1?'up':'down',side:side===1?'up':'down',state:'outside',breakAt:t+21*step,outcomeAt:null};
  assert.equal(inspect([...seed,row(20,0,9)]),null,'wick alone is not a break');
  assert.equal(inspect([...seed,outside],20),null,'never read an open breakout');
  assert.deepEqual(inspect([...seed,outside,inside],21),first);
  assert.deepEqual(inspect([...seed,outside,inside]),{...first,state:'returned',outcomeAt:t+22*step});
  assert.equal(inspect([...seed,outside,opposite]).state,'opposite');
  assert.equal(inspect([...seed,outside,row(22)],23),null,'gap invalidates tracking');
  assert.equal(inspect([...seed.slice(0,3),...seed.slice(4),outside]),null,'do not fit through gaps');
 }
}
console.log('Sloped channel distinguishes closed break, return and opposite edge for 5m, 1h and 4h.');
const {mountStructureContext}=await import('../src/structure-context-view.js');
class El{constructor(){this.children=[];}append(...a){this.children.push(...a);}after(a){this.panel=a;}}
const anchor=new El();anchor.ownerDocument={createElement:()=>new El()};
const update=mountStructureContext(anchor,{phrase:(_,tr)=>tr});
const t=1800000000;
const bars=Array.from({length:22},(_,i)=>{const p=100+i*.5,c=i===20?p+3:p;return [t+i*300,p,Math.max(p,c)+1,p-1,c];});
update(bars,{verified:true,now:t+22*300,source:'Kraken',intervalMinutes:5});
assert.equal(anchor.panel.children.length,5,'one structure disclosure and one contextual text line; no extra control');
assert.match(anchor.panel.children[2].textContent,/Yükselen kanal: kırılım sonrası tekrar içinde kapandı/);
update(bars,{verified:false,now:t+22*300,source:'Kraken',intervalMinutes:5});
assert.equal(anchor.panel.hidden,true);

const {readAdamWatchLevelIntent}=await import('../src/adam-watch-level-intent.js');
const {paintGuidedPlot}=await import('../src/adam-guided-plot.js');
for(const request of ['Grafiğe eğimli kanal çiz','Sedat Kişial gibi kanal çizgilerini çiz',
 'Sedat kişisal tarzında çatı ve zemini çiz','FxMatik gibi kanalı göster','Yükselen kanal çiz','Düşen kanal çiz']){
 assert.equal(readAdamWatchLevelIntent(request)?.kind,'slopedChannel',request);
}
for(const request of ['“Sedat Kişial gibi çatı ve zemini çiz”','eğimli kanalı çizme',
 'Sedat Kişial gibi çatı ve zemini çiz ve emir ver','Eğimli kanal çiz ve FVG aç','Eğimli kanal nerede?']){
 assert.equal(readAdamWatchLevelIntent(request),null,request);
}
assert.equal(readAdamWatchLevelIntent('Yükselen kanal çiz').direction,'up');
assert.equal(readAdamWatchLevelIntent('Düşen kanal çiz').direction,'down');
assert.equal(readAdamWatchLevelIntent('kanalın çizgilerini çiz').kind,undefined);
for(const direction of [1,-1]){
 const make=(i,extra=0)=>{const p=100+i*.5*direction;return [t+i*300,p,Math.max(p,p+extra)+1,p-1,p+extra];};
 const rows=Array.from({length:22},(_,i)=>make(i));
 const cutoff=t+21*300;
 const proof=readSlopedChannelDrawing(rows,5,cutoff);
 assert.equal(proof.direction,direction===1?'up':'down');
 assert.equal(proof.cutoff,cutoff);
 assert.deepEqual(proof.levels.map(l=>[l.start,l.end,l.touches,l.price-l.startPrice]),
  [[t,t+20*300,20,10*direction],[t,t+20*300,20,10*direction]]);
 assert.deepEqual(readSlopedChannelDrawing([...rows.slice(0,20),make(20,30),make(21,1000)],5,cutoff),proof);
 assert.equal(readSlopedChannelDrawing(rows,5,cutoff-1),null);
 assert.equal(readSlopedChannelDrawing(rows.filter((_,i)=>i!==7),5,cutoff),null);
 assert.equal(readSlopedChannelDrawing(rows.map(row=>[row[0],100,101,99,100]),5,cutoff),null);
 const screen={position:i=>20+i*9,priceY:value=>200-(value-100)*5,title:role=>role};
 const items=slopedChannelPlotItems(proof.levels,rows.slice(8,21),screen);
 assert.equal(items.length,2);
 assert(items.every(x=>x.diagonal&&x.x===20&&x.end===128&&x.y!==x.base));
 assert.equal(Math.abs(items[0].y-items[0].base),Math.abs(items[1].y-items[1].base));
 assert.deepEqual(slopedChannelPlotItems(proof.levels,rows.slice(8,20),screen),[]);
 const path=[],calls=[];
 const c=new Proxy({measureText:x=>({width:x.length*6}),moveTo:(...a)=>path.push(a),
   lineTo:(...a)=>path.push(a),stroke:()=>calls.push(path.splice(0)),fillRect:()=>{}},
   {get:(x,k)=>x[k]??(()=>{})});
 assert.equal(paintGuidedPlot(c,{frame:{amountAt:()=>1},items,box:[10,70,250,280],phrase:x=>x}),true);
 assert(calls.some(([a,b])=>a[0]===20&&b[0]===128&&a[1]!==b[1]));
 assert.equal(paintGuidedPlot(c,{frame:{amountAt:()=>1},items,box:[10,70,250,95],phrase:x=>x}),false);
}
console.log('Both parallel boundaries use verified closed anchors; clipping, intent, no-lookahead and sloped canvas lines pass.');

for(const command of ['Eski kanalları çiz','Önceki eğimli kanal çizgilerini göster','Son kırılan kanalı çiz'])
 assert.equal(readAdamWatchLevelIntent(command)?.history,true,command);
assert.equal(readAdamWatchLevelIntent('Eski eğimli kanalı çiz ve alarm kur'),null);
for(const direction of [1,-1]){
 const candles=Array.from({length:20},(_,i)=>{const p=100+i*.5*direction;return [t+i*300,p,p+1,p-1,p];});
 const i=20,p=100+i*.5*direction,c=p+4*direction;
 const closedBreak=[t+i*300,p,Math.max(p,c)+1,Math.min(p,c)-1,c];
 const wick=[t+i*300,p,p+8,p-8,p];
 const probe=(rows,closed)=>readPreviousSlopedChannelDrawing(rows,5,t+closed*300);
 assert.equal(probe([...candles,wick],21),null);
 assert.equal(probe([...candles,closedBreak],20),null);
 const old=probe([...candles,closedBreak],21);
 assert.equal(old.history,true);assert.equal(old.cutoff,t+21*300);
 assert.deepEqual(old.levels.map(x=>[x.start,x.end]),[[t,t+20*300],[t,t+20*300]]);
 const farLater=Array.from({length:14},(_,k)=>[t+(22+k)*300,104,105,103,104]);
 assert.deepEqual(probe([...candles,closedBreak,...farLater],40).levels,old.levels);
 assert.equal(probe([...candles.filter((_,i)=>i!==4),closedBreak],21),null);
}
console.log('Previous-channel lines freeze at the confirmed close; no wick, open candle or future redraw.');

for(const command of ['Eski kanal','eski kanallar','son kırılan kanal','grafiğe önceki kanal','eski kanal çiz'])
 assert.deepEqual(readAdamWatchLevelIntent(command),readAdamWatchLevelIntent('Son kırılan kanalı çiz'),command);
for(const command of ['Eğimli çiz','egimli kanal','paralel kanal','fx kanal','FX Matik kanal','ADAM grafiğe eğimli çiz'])
 assert.deepEqual(readAdamWatchLevelIntent(command),readAdamWatchLevelIntent('Eğimli kanal çiz'),command);
assert.equal(readAdamWatchLevelIntent('yükselen kanal').direction,'up');
assert.equal(readAdamWatchLevelIntent('düşen çiz').direction,'down');
assert.deepEqual(readAdamWatchLevelIntent('çiz kanal'),readAdamWatchLevelIntent('kanalı çiz'));
for(const command of ['kanal','çiz','eski kanal?','“eski kanal”','eski kanalı çizme','eski kanal ve alarm kur',
 'XAUUSD eski kanal','fx kanal nedir','eğimli çiz; fvg aç','son kırılan kanal fiyatı ne','önceki kanalı sil'])
 assert.equal(readAdamWatchLevelIntent(command),null,command);

const {readFxChannelDrawing,fxChannelPlotItems}=await import('../src/sloped-channel.js');
for(const input of ['FX çiz','fxmatİk çiz','Lütfen FX Matik kanalları çiz','Grafikte fx çiz'])
 assert.equal(readAdamWatchLevelIntent(input)?.fx,true,input);
for(const input of ['Fx çizme','FX çiz?','FX çiz ve alarm kur','BTC FX çiz','“FX çiz”'])
 assert.equal(readAdamWatchLevelIntent(input)?.fx,undefined,input);
{
 const start=1800000000, step=300, length=252;
 const make=(i,extra=0,wick=0)=>{
   const p=100+i*.1;
   return [start+i*step,p,Math.max(p,p+extra)+1+wick,Math.min(p,p+extra)-1,p+extra];
 };
 const prior=Array.from({length},(_,i)=>make(i));
 const inspect=(add=[],drop=-1)=>readFxChannelDrawing([...prior,...add].filter((_,i)=>i!==drop),5,start+(length+add.length)*step);
 const initial=inspect();
 assert.equal(initial.higher,60);
 assert.equal(initial.levels.length,4);
 assert.deepEqual(initial.levels.map(l=>l.scope),['main','main','sub','sub']);
 assert.equal(initial.phase,'inside');
 assert.equal(inspect([make(length,0,15)]).phase,'inside','wick alone never breaks');
 const broke=make(length,1.8);
 assert.equal(inspect([broke]).phase,'broken');
 assert.equal(inspect([broke,make(length+1,1.8)]).phase,'held','outside close and boundary retest');
 assert.equal(inspect([broke,make(length+1)]).phase,'returned');
 assert.equal(inspect([],110),null,'missing child invalidates higher interval');
 assert.equal(readFxChannelDrawing(prior,15,start+length*step),null);
 const closed=start+length*step;
 assert.deepEqual(readFxChannelDrawing([...prior,broke],5,closed),initial,'forming candle is excluded');
 const second=inspect([broke]);
 assert.equal(second.levels[0].startPrice,initial.levels[0].startPrice,'boundary fit stays on earlier bars');
 const projection={position:i=>i*5+16,priceY:p=>200-p,title:(a,b,c)=>a+c};
 const x=fxChannelPlotItems(initial.levels,prior.slice(-50),projection);
 assert.equal(x.length,4);
 assert.equal(fxChannelPlotItems(initial.levels,prior.slice(-50,-1),projection).length,0,'missing endpoint never partially renders');
 const exercise=await import('node:fs/promises');
 const app=await exercise.readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
 assert.match(app,/request\.fx\?readFxChannelDrawing/);
 assert.match(app,/request\?\.fx\?fxChannelPlotItems/);
}
console.log('FX dual-channel intent, closed-only aggregation, wick rejection, breakout/retest/return and four-line render passed.');
for(const [minutes,higher] of [[60,240],[240,1440]]){
 const step=minutes*60,start=1800057600, len=21*higher/minutes;
 const bars=Array.from({length:len},(_,i)=>[start+i*step,100,101,99,100]);
 const r=readFxChannelDrawing(bars,minutes,start+len*step);
 assert.equal(r?.higher,higher,'works with a supported flat channel too');
 assert.deepEqual(r.levels.map(l=>l.price),[99,101,99,101]);
}
