import assert from 'node:assert/strict';
import {entranceStars,projectEntranceStar,mountFlightFilm,flightMedia} from '../src/galaxy-motion.js';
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

assert.equal(flightMedia({width:430,pixelRatio:3}).deep,null);
assert.equal(flightMedia({width:3840,saveData:true}).deep,null);
assert.equal(flightMedia({width:3840,effectiveType:'3g'}).deep,null);
assert(flightMedia({width:1920}).deep.url.endsWith('_1080.mp4'));
assert(flightMedia({width:3840}).deep.url.endsWith('_4k.mp4'));
assert(flightMedia({width:1920,pixelRatio:2}).deep.fallback.endsWith('_1080.mp4'));
doc.defaultView.innerWidth=3840;delete fake.removed;
let phase;
const staged=mountFlightFilm(shell,{onPlaying(show,chapter){if(show)phase=chapter?.phase;}});
staged.setActive(true);
listeners.get('loadedmetadata')();listeners.get('seeked')();listeners.get('playing')();
assert.equal(phase,'milky');
fake.currentTime=49;listeners.get('timeupdate')();
assert(fake.src.endsWith('_4k.mp4'));
listeners.get('error')();assert(fake.src.endsWith('_1080.mp4'));
listeners.get('error')();assert(fake.src.endsWith('.m4v'));
listeners.get('loadedmetadata')();listeners.get('seeked')();listeners.get('playing')();
fake.currentTime=49.5;listeners.get('timeupdate')();
assert(fake.src.endsWith('.m4v')&&fake.currentTime===28.5,'do not retry the unavailable second chapter');
staged.destroy();
assert(projectEntranceStar(near,1,.7).x<projectEntranceStar(near,1).x);
console.log('Native UHD chosen on large output; bounded HD fallback and cinematic sequence; pointer depth projection verified.');
assert(flightMedia({width:1920,effectiveType:'3g'}).milky.url.includes('medium_podcast'));
let activeTimer,clears=0;
doc.defaultView.setTimeout=(fn)=>{activeTimer=fn;return 1;};
doc.defaultView.clearTimeout=()=>{clears++;};
const bounded=mountFlightFilm(shell);
bounded.setActive(true);
assert(fake.src.includes('hd_and_apple'));
const expired=activeTimer;
expired();
assert(fake.src.includes('medium_podcast'),'startup timeout tries the small clip once');
expired();
assert(fake.src.includes('medium_podcast'),'expired callback cannot cancel the new attempt');
activeTimer();
assert(!fake.src&&fake.preload==='none');
assert(clears>=2);
bounded.destroy();
