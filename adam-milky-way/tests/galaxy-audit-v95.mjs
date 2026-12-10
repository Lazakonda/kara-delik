import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createIdleSceneClock} from '../src/idle-scene.js';

function fixture(options={}){
 let time=0,id=0,opens=0,blocked=false,fail=false;const jobs=new Map();
 const clock=createIdleSceneClock({enabled:options.enabled??true,now:()=>time,delay:90000,
   open:()=>{opens++;return !fail;},blocked:()=>blocked,
   set:(fn,ms)=>{jobs.set(++id,{fn,due:time+ms});return id;},clear:key=>jobs.delete(key)});
 const move=t=>{
  if(t<time)throw Error('time must move forward');
  for(;;){const list=[...jobs.entries()].filter(([,x])=>x.due<=t).sort((a,b)=>a[1].due-b[1].due);
   if(!list.length)break;const [key,x]=list[0];jobs.delete(key);time=x.due;x.fn();
  }time=t;
 };
 return {clock,move,count:()=>jobs.size,show:()=>opens,blocked:x=>{blocked=x;},fail:x=>{fail=x;}};
}
const normal=(label,fn)=>test(label,()=>fn(fixture()));
const opted=(label,fn)=>test(label,()=>fn(fixture({enabled:false})));
normal('G01 active clock has exactly one timer',f=>assert.equal(f.count(),1));
normal('G02 idle never opens before deadline',f=>{f.move(89999);assert.equal(f.show(),0);});
normal('G03 opens once at deadline',f=>{f.move(90000);assert.equal(f.show(),1);});
normal('G04 no polling while theater is showing',f=>{f.move(250000);assert.equal(f.count(),0);assert.equal(f.show(),1);});
opted('G05 initial opt-out starts without a timer',f=>assert.equal(f.count(),0));
opted('G06 long opt-out produces neither timers nor opens',f=>{f.move(900000);assert.equal(f.count(),0);assert.equal(f.show(),0);});
opted('G07 pointer activity does not restart opted-out timer',f=>{f.clock.input();assert.equal(f.count(),0);});
opted('G08 hiding and unhiding do not restart opted-out timer',f=>{f.clock.visibility(false);f.clock.visibility(true);assert.equal(f.count(),0);});
opted('G09 enabling starts a new full countdown',f=>{f.move(400000);f.clock.setEnabled(true);f.move(489999);assert.equal(f.show(),0);f.move(490000);assert.equal(f.show(),1);});
opted('G10 repeated opt-out leaves no duplicate scheduled callbacks',f=>{f.clock.setEnabled(false);f.clock.setEnabled(false);assert.equal(f.count(),0);});
normal('G11 disabling active countdown cancels pending callback',f=>{f.move(18000);f.clock.setEnabled(false);assert.equal(f.count(),0);});
normal('G12 a disabled countdown remains halted past original due time',f=>{f.clock.setEnabled(false);f.move(123000);assert.equal(f.show(),0);});
normal('G13 changing opt-out after open does not reopen on close',f=>{f.move(90000);f.clock.setEnabled(false);f.clock.close();f.move(999999);assert.equal(f.show(),1);});
normal('G14 re-enabling while a scene is open does not start a second scene',f=>{f.move(90000);f.clock.setEnabled(false);f.clock.setEnabled(true);assert.equal(f.count(),0);});
normal('G15 ordinary close starts exactly one new timer',f=>{f.move(90000);f.clock.close();assert.equal(f.count(),1);});
normal('G16 hidden document cancels its current timer',f=>{f.clock.visibility(false);assert.equal(f.count(),0);});
normal('G17 hidden document never opens the scene',f=>{f.clock.visibility(false);f.move(900000);assert.equal(f.show(),0);});
normal('G18 returning to a visible page resets elapsed idle time',f=>{f.clock.visibility(false);f.move(500000);f.clock.visibility(true);f.move(589999);assert.equal(f.show(),0);f.move(590000);assert.equal(f.show(),1);});
normal('G19 enabling in a hidden document still schedules nothing',f=>{f.clock.visibility(false);f.clock.setEnabled(false);f.clock.setEnabled(true);assert.equal(f.count(),0);});
normal('G20 an actual temporary blocker reschedules one callback',f=>{f.blocked(true);f.move(95000);assert.equal(f.show(),0);assert.equal(f.count(),1);});
normal('G21 finishing the temporary blocker permits an idle scene',f=>{f.blocked(true);f.move(90000);f.blocked(false);f.move(95000);assert.equal(f.show(),1);});
normal('G22 opting out also cancels a temporary-blocker retry',f=>{f.blocked(true);f.move(90000);f.clock.setEnabled(false);assert.equal(f.count(),0);});
normal('G23 failed open retries once per interval',f=>{f.fail(true);f.move(95000);assert.equal(f.show(),2);assert.equal(f.count(),1);});
normal('G24 stop survives enable, visibility, close and user input',f=>{f.clock.stop();f.clock.setEnabled(true);f.clock.visibility(true);f.clock.close();f.clock.input();f.move(300000);assert.equal(f.count(),0);assert.equal(f.show(),0);});
normal('G25 idle input extends the deadline but leaves a single timer',f=>{f.move(55000);f.clock.input();f.move(90000);assert.equal(f.count(),1);assert.equal(f.show(),0);f.move(145000);assert.equal(f.show(),1);});
