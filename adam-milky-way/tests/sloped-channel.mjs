import assert from 'node:assert/strict';
import {readSlopedChannel} from '../src/sloped-channel.js';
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
