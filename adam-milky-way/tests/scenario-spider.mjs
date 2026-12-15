import assert from 'node:assert/strict';
import {createScenarioSpider,scenarioSpiderLocation,scenarioWeaveFrame,scenarioWeaveRoles} from '../src/scenario-spider.js';
const roles=['entry','stop','target','trigger'];
assert.deepEqual(scenarioWeaveRoles([...roles,'technical','trigger']),['trigger','entry','target','stop']);
assert.deepEqual(scenarioWeaveFrame(['trigger'],155),{amounts:{trigger:.5},head:{role:'trigger',previous:null,progress:.5},done:false});
assert.deepEqual(scenarioWeaveFrame(['trigger'],310),{amounts:{trigger:1},head:null,done:true});
const midway=scenarioWeaveFrame(roles,365);
assert.equal(midway.amounts.trigger,1);
assert.equal(midway.amounts.entry,0);
assert.deepEqual(midway.head,{role:'entry',previous:'trigger',progress:.5});
assert.deepEqual(scenarioSpiderLocation(midway,[
 {role:'trigger',left:20,right:280,y:100},{role:'entry',left:20,right:280,y:80},
]),{x:150,y:90,heading:Math.atan2(-20,-260)*180/Math.PI});
assert.equal(scenarioWeaveFrame(roles,1050).head.role,'target');
assert.equal(scenarioWeaveFrame(roles,1400).head.role,'stop');
assert.equal(scenarioWeaveFrame(roles,1570).done,true);
assert.equal(scenarioWeaveFrame([],0).head,null);
const tasks=new Map(),events=[];
let key=0,enabled=true;
const spider=createScenarioSpider({
 schedule:fn=>{tasks.set(++key,fn);return key;},cancel:id=>tasks.delete(id),canAnimate:()=>enabled,
 onStart:()=>events.push('start'),onStop:()=>events.push('stop'),onPaint:()=>events.push('paint'),
});
function advance(time){
 const [id,fn]=[...tasks.entries()][0];tasks.delete(id);fn(time);
}
const pending={key:'BTC/5|pending',roles:['trigger']},confirmed={key:'BTC/5|confirmed',roles};
assert(spider.present(pending));
assert(spider.present(pending),'live ticks leave current animation alone');
assert.equal(events.filter(x=>x==='start').length,1);
advance(100);advance(255);
assert.equal(spider.frame().amounts.trigger,.5);
assert(spider.present(confirmed));
assert.deepEqual(events.slice(-2),['stop','start']);
advance(300);advance(440);
assert.equal(spider.frame().head.role,'trigger');
spider.present(null);
assert.equal(tasks.size,0);
assert.equal(spider.frame(),null);
assert(!spider.present(confirmed),'the same chart phase is not automatically replayed for every tick');
assert(spider.present(confirmed,{replay:true}),'a manual click can replay');
enabled=false;
advance(500);
assert.equal(spider.frame(),null);
assert(!spider.present(pending,{replay:true}),'no animation in reduced motion or hidden states');
console.log('Örümcek: selected scenario guide order, real endpoints, no quote-triggered restart, replay, cancellation and reduced-motion guard.');

// A verified trigger can coincide with Entry (one mark), then separate again
// while the same confirmed plan and an existing weave are still on screen.
const roleTasks=new Set();
const live=createScenarioSpider({schedule:fn=>(roleTasks.add(fn),fn),
 cancel:fn=>roleTasks.delete(fn),canAnimate:()=>true});
const compact={key:'gold|confirmed',roles:['entry','stop','target']};
const distinct={key:compact.key,roles:['trigger','entry','stop','target']};
assert(live.present(compact));
assert.equal(live.frame().amounts.trigger,undefined);
assert.equal(live.present(distinct),false,'newly distinct guide must appear immediately, without waiting for the old animation');
assert.equal(live.frame(),null);
assert.equal(roleTasks.size,0);
assert(live.present(distinct,{replay:true}));
assert.deepEqual(Object.keys(live.frame().amounts),['trigger','entry','target','stop']);
assert.equal(live.present(compact),false,'a removed guide cannot be part of the active animation');
assert.equal(live.frame(),null);
assert.equal(roleTasks.size,0);
console.log('Changes to drawable guide roles end the obsolete animation; the canvas uses the new levels immediately.');
