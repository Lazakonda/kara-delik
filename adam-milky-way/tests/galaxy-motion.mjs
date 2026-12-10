import assert from 'node:assert/strict';
import {entranceStars,projectEntranceStar,mountFlightFilm} from '../src/galaxy-motion.js';
const points=entranceStars(71);
assert.deepEqual(points,entranceStars(71),'stable world geometry');
assert.equal(points.length,192);
const near={x:.3,y:.18,z:1.4,glow:1},far={...near,z:5.1};
const movement=(star)=>Math.abs(projectEntranceStar(star,1).x-projectEntranceStar(star,0).x);
assert(movement(near)>movement(far)*2);
assert(points.every(star=>[0,1,5,14,30].every(t=>{const p=projectEntranceStar(star,t);return p.a>=0&&p.a<=1&&p.size<=2.4})));
const listeners=new Map();
let playCount=0,pauseCount=0,retries=0;
const fake={
 duration:113.76,currentTime:0,seeking:false,
 hasAttribute:k=>Boolean(fake[k]),removeAttribute:k=>{delete fake[k];},
 addEventListener:(k,fn)=>listeners.set(k,fn),setAttribute(){},
 play(){playCount++;return Promise.resolve();},pause(){pauseCount++;},
 load(){retries++;},remove(){this.removed=true;},
};
let visible;
const doc={defaultView:{innerWidth:1440,navigator:{}},createElement:()=>fake};
const shell={ownerDocument:doc,classList:{toggle(_,x){visible=x;}},append(){}};
const flight=mountFlightFilm(shell);
assert(!fake.src&&fake.preload==='none','no transfer before theater opens');
flight.setActive(true);
assert(fake.src.endsWith('.m4v')&&fake.preload==='auto');
listeners.get('loadedmetadata')();assert.equal(fake.currentTime,28.5);
assert.equal(playCount,0,'wait for first seek');
listeners.get('seeked')();listeners.get('playing')();assert.equal(playCount,1);assert.equal(visible,true);
fake.currentTime=50;listeners.get('timeupdate')();assert.equal(fake.currentTime,28.5);
listeners.get('error')();assert.equal(visible,false);
const old=retries;flight.setActive(true);assert.equal(retries,old,'do not retry a failed source in a tight loop');
flight.setActive(false);flight.setActive(true);assert(fake.src);
flight.setActive(false);assert(!fake.src&&pauseCount>=2&&fake.preload==='none');
flight.destroy();assert(fake.removed);
console.log('Film: plays only in theater, first seek, bounded segment, stops and unloads, no loop after failure. Entrance: independent perspective motion.');
