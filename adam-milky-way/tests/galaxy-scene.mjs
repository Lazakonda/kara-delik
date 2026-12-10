import assert from 'node:assert/strict';
import {galaxyAngle,galaxyCamera,galaxyParticles,galaxyClouds,galaxyFlythrough,projectGalaxyFlythrough,mountGalaxyScene} from '../src/galaxy-scene.js';
assert.deepEqual(galaxyParticles(7),galaxyParticles(7));
assert.notDeepEqual(galaxyParticles(7,3),galaxyParticles(8,3));
assert(galaxyAngle(.1,0,10)>galaxyAngle(.8,0,10));
assert.equal(galaxyCamera(0,true).zoom,1);
assert(galaxyCamera(11,true).zoom>3);
assert.equal(galaxyCamera(27,true).zoom,1);
assert(galaxyCamera(11).zoom<1.10);
assert.deepEqual(galaxyClouds(9,5),galaxyClouds(9,5));
assert.notDeepEqual(galaxyClouds(9,5),galaxyClouds(10,5));
assert(galaxyClouds().every(p=>p.r>=0.075 && p.r<=1.005 && p.size>0 && p.color>=0 && p.color<=5));
const nearby=galaxyFlythrough(17);
assert.deepEqual(nearby,galaxyFlythrough(17));
assert.equal(nearby.length,57);
assert(nearby.every(k=>projectGalaxyFlythrough(k,0,0).opacity===0));
const close=nearby.map(k=>projectGalaxyFlythrough(k,10,1));
assert(close.filter(p=>p.opacity>.07).length>=5);
assert(nearby.some((k,i)=>projectGalaxyFlythrough(k,12,.7).x!==close[i].x));
assert(close.every(p=>Number.isFinite(p.x)&&p.scale>0&&p.opacity>=0&&p.opacity<=1));
let draws=0,id=0,sz=0;
const raf=new Map(), docEvents=new Map(), mediaEvents=new Map();
const media={matches:false,addEventListener:(k,f)=>mediaEvents.set(k,f),removeEventListener:k=>mediaEvents.delete(k)};
const gradient={addColorStop(){}};
const ctx=new Proxy({createRadialGradient:()=>gradient,fillRect:()=>draws++},{get:(x,k)=>x[k]??(()=>{})});
const win={requestAnimationFrame:f=>{raf.set(++id,f);return id;},cancelAnimationFrame:key=>raf.delete(key),
matchMedia:()=>media,devicePixelRatio:3,addEventListener(){},removeEventListener(){}};
const doc={hidden:false,defaultView:win,createElement:()=>({getContext:()=>ctx}),
addEventListener:(k,f)=>docEvents.set(k,f),removeEventListener:k=>docEvents.delete(k)};
const canvas={ownerDocument:doc,getContext:()=>ctx,getBoundingClientRect:()=>({width:420,height:360}),set width(a){sz=a;}};
const ticks=[];
const scene=mountGalaxyScene(canvas,{onFrame:t=>ticks.push(t)});
assert(draws>1000,'The fallback sky draws the stars');
assert.equal(sz,840,'Phone canvas is capped at 2x device scale');
assert.equal(raf.size,1);
function frame(time){const [key,fn]=raf.entries().next().value;raf.delete(key);fn(time);}
frame(100);frame(140);assert(ticks.at(-1)>0);
doc.hidden=true;docEvents.get('visibilitychange')();assert.equal(raf.size,0);
doc.hidden=false;docEvents.get('visibilitychange')();assert.equal(raf.size,1);
scene.pause();assert.equal(raf.size,0);scene.resume();assert.equal(raf.size,1);
media.matches=true;mediaEvents.get('change')();assert.equal(raf.size,0);
media.matches=false;mediaEvents.get('change')();assert.equal(raf.size,1);
scene.destroy();assert.equal(raf.size,0);assert.equal(docEvents.size+mediaEvents.size,0);
console.log('Galaxy scene: predictable particles and rotation, device-pixel cap, animation clock, hidden/reduced motion and cleanup.');

