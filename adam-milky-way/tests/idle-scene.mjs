import assert from 'node:assert/strict';
import {createIdleSceneClock,idleSceneDelay} from '../src/idle-scene.js';
let tick=0,seq=0,opened=0,busy=false;
const timers=new Map();
function advance(ms) {
  const end=tick+ms;
  while(true){
    const next=[...timers].sort((a,b)=>a[1].at-b[1].at)[0];
    if(!next||next[1].at>end)break;
    tick=next[1].at;timers.delete(next[0]);next[1].fn();
  }
  tick=end;
}
assert.equal(idleSceneDelay,90000);
const clock=createIdleSceneClock({now:()=>tick,set:(fn,ms)=>{timers.set(++seq,{fn,at:tick+ms});return seq;},
  clear:id=>timers.delete(id),open:()=>{opened++;return true;},blocked:()=>busy});
advance(89000);assert.equal(opened,0);
for(let k=0;k<20;k++)clock.input();
assert.equal(timers.size,1);
advance(89999);assert.equal(opened,0);advance(1);assert.equal(opened,1);
clock.input();advance(150000);assert.equal(opened,1);
clock.close();clock.visibility(false);advance(180000);assert.equal(opened,1);
clock.visibility(true);advance(89999);assert.equal(opened,1);
busy=true;advance(1);assert.equal(opened,1);
advance(4000);busy=false;advance(999);assert.equal(opened,1);advance(1);assert.equal(opened,2);
clock.close();clock.stop();advance(200000);assert.equal(opened,2);assert.equal(timers.size,0);
console.log('Idle scene: 90-second elapsed clock, input, hidden page, active operation, single mount, wake, and teardown passed.');
