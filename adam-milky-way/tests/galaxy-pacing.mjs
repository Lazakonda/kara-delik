import assert from 'node:assert/strict';
import { mountGalaxyScene } from '../src/galaxy-scene.js';

function fixture() {
  let measurements=0, id=0, observeResize;
  const events=new Map();
  const pending=new Map(), painted=[];
  const ctx=new Proxy({createRadialGradient:()=>({addColorStop(){}})}, {get:(obj,key)=>obj[key]??(()=>{})});
  const win={
    ResizeObserver:class {constructor(fn){observeResize=fn;}observe(){}disconnect(){}},
    IntersectionObserver:class {observe(){}disconnect(){}},
    requestAnimationFrame(fn){pending.set(++id,fn);return id;},cancelAnimationFrame(key){pending.delete(key);},
    addEventListener(name,callback){events.set(name,callback);}, removeEventListener(name){events.delete(name);},
  };
  const doc={defaultView:win,hidden:false,createElement:()=>({getContext:()=>ctx}),addEventListener(){},removeEventListener(){}};
  let width=390;
  const canvas={ownerDocument:doc,getContext:()=>ctx,getBoundingClientRect(){measurements++;return {width,height:700};}};
  const scene=mountGalaxyScene(canvas,{onFrame:t=>painted.push(t)});
  return {canvas,scene,painted,get measurements(){return measurements;},
    get queued(){return pending.size;},
    setWidth(value){width=value;observeResize();events.get('resize')();},
    tick(time){const [key,fn]=pending.entries().next().value;pending.delete(key);fn(time);}};
}

for(const hz of [60,75,90,120,144]){
  const f=fixture();
  for(let i=0;i<=hz;i++)f.tick(i*1000/hz+(i>0&&i<hz?(i%3-1)*1.2:0));
  assert.equal(f.painted.length,32,'30 Hz art on '+hz+' Hz display, inclusive endpoints + initial paint');
  assert(Math.abs(f.painted.at(-1)-1)<.001,'one second of motion starting from RAF timestamp zero');
  assert.equal(f.measurements,1,'no layout reads on stable frames');
  f.setWidth(480);f.setWidth(512);
  assert.equal(f.measurements,1,'viewport and observer events do not synchronously measure');
  assert.equal(f.queued,1,'resize shares the running animation callback');
  f.tick(1035);
  assert.equal(f.measurements,2);
  assert.equal(f.canvas.width,512);
  f.scene.destroy();
}

const f=fixture();
f.tick(0);f.tick(1000);
assert.equal(f.painted.length,3,'long stall generates at most one catch-up frame');
assert.equal(f.painted.at(-1),.08,'reject visible time jump after long stall');
f.scene.pause();
assert.equal(f.queued,0);
const staticDraws=f.painted.length, staticTime=f.painted.at(-1);
f.setWidth(540);f.setWidth(560);
assert.equal(f.queued,1,'paused size changes share a single callback');
assert.equal(f.painted.length,staticDraws);
f.tick(1100);
assert.equal(f.painted.length,staticDraws+1);
assert.equal(f.painted.at(-1),staticTime,'no time progression during static resize');
assert.equal(f.canvas.width,560);
assert.equal(f.queued,0,'paused scenes do not kickstart the animation');
f.setWidth(560);f.tick(1133);
assert.equal(f.painted.length,staticDraws+1,'unchanged observer size does not paint again');
f.setWidth(620);f.scene.destroy();
assert.equal(f.queued,0,'destroy cancels a pending static resize');
console.log('Galaxy pacing: 60–144 Hz refresh cadence, coalesced resize, frozen static frame, bounded stalls.');

const {idleFlightBudget,renderScale}=await import('../src/galaxy-flight.js');
const touch=idleFlightBudget({width:844,coarse:true});
const saver=idleFlightBudget({width:1440,saveData:true});
assert.deepEqual(touch,{maxDpr:1.5,maxPixels:1100000,maxFps:60,lowPower:true});
assert.equal(renderScale(390,844,3,1,touch),1.5);
assert.deepEqual(idleFlightBudget({width:390,effectiveType:'2g'}),saver);
assert(renderScale(1440,900,2,1,saver)<=Math.sqrt(720000/(1440*900)));
assert.equal(idleFlightBudget({width:1440}),null,'desktop can still use the device resolution and adaptive refresh rate');
