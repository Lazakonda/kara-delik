import assert from 'node:assert/strict';
import {flightPose,diskSlice,createFlightStars,projectFlightStar,renderScale,renderInterval} from '../src/galaxy-flight.js';
import {galaxyRandom} from '../src/galaxy-scene.js';
const open=flightPose(0), near=flightPose(10);
assert(near.zoom>open.zoom*3);
assert(near.pitch>open.pitch+.65);
assert.deepEqual(flightPose(27),open);
assert(Math.abs(flightPose(27-1e-6).lean-open.lean)<1e-6);
const ds=Array.from({length:32},(_,i)=>diskSlice((i-16)/16,(i-15)/16,near.pitch,near.perspective));
assert(ds.every((x,i)=>x.bottom>x.top&&(!i||x.top===ds[i-1].bottom)));
assert(ds.at(-1).scale>ds[0].scale*2);
const p={x:.17,y:.083,z:2,intensity:.6};
const close=projectFlightStar(p,near), far=projectFlightStar(p,open);
assert(close.depth<far.depth && Math.abs(close.x)>Math.abs(far.x));
assert.equal(projectFlightStar({...p,z:.2},near),null);
const stars=createFlightStars(galaxyRandom(19));
assert(stars.every((v,i)=>!i||stars[i-1].z>=v.z));
assert.equal(renderScale(3840,2160,1),1);
assert.equal(renderScale(1920,1080,2),2);
assert(renderScale(390,844,3)**2*390*844<=1500000);
assert.equal(renderInterval(250),4);
assert.equal(renderInterval(1000),4);
assert.equal(renderInterval(250)*250,1000);
console.log('Flight perspective, star depth and camera continuity; 4K canvas and bounded 250 Hz scheduler.');

// Run the real textured branch for a full fly-through on a virtual clock.
const raf=new Map();let clock=0,seq=0,firstFrame=0,lastFrame=0;
const ctx=new Proxy({
  createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),
  createRadialGradient:()=>({addColorStop(){}}),
  drawImage(){},
},{get:(object,key)=>object[key]??(()=>{})});
const win={requestAnimationFrame:fn=>{raf.set(++seq,fn);return seq;},cancelAnimationFrame:k=>raf.delete(k),addEventListener(){},removeEventListener(){}};
const doc={defaultView:win,hidden:false,createElement:()=>({getContext:()=>ctx}),addEventListener(){},removeEventListener(){}};
const {mountGalaxyScene}=await import('../src/galaxy-scene.js');
const scene=mountGalaxyScene({ownerDocument:doc,getContext:()=>ctx,getBoundingClientRect:()=>({width:390,height:760})},{speed:4,onFrame:t=>{lastFrame=t;firstFrame++;}});
scene.setCinematic(true);
for(;clock<=7000;clock+=34){const [key,fn]=raf.entries().next().value;raf.delete(key);fn(clock);}
assert(lastFrame>=27 && firstFrame>100,'The textured animated flight reaches every stage and completes');
scene.destroy();
assert.equal(raf.size,0);
