import assert from 'node:assert/strict';
import {galaxyTexturePixels,makeGalaxyTexture} from '../src/galaxy-texture.js';
const o={kind:'cloud',color:'#d6a078',seed:102,size:64};
const {size,data}=galaxyTexturePixels(o);
assert.deepEqual(galaxyTexturePixels(o).data,data);
const diff=compare=>data.reduce((n,v,i)=>n+(i%4===3&&v!==compare[i]),0);
assert(diff(galaxyTexturePixels({...o,seed:103}).data)>1500);
assert(diff(galaxyTexturePixels({...o,kind:'dust'}).data)>1500);
assert.equal(diff(galaxyTexturePixels({...o,color:'#4098d6'}).data),0);
const alpha=(x,y)=>data[(y*size+x)*4+3];
assert(Array.from({length:size},(_,i)=>[alpha(i,0),alpha(i,63),alpha(0,i),alpha(63,i)]).flat().every(v=>v===0));
assert(alpha(32,32)>40);
assert(new Set(Array.from({length:24},(_,i)=>alpha(20+i,32))).size>16);
assert.equal(galaxyTexturePixels({size:50000}).size,96);
let creates=0, writes=0;
const create=()=>{creates++;return {getContext:()=>({
  createImageData:(x,y)=>({data:new Uint8ClampedArray(x*y*4)}),
  putImageData(frame){assert(frame.data.some(x=>x));writes++;},
})};};
const doc={createElement:create}, stamp=makeGalaxyTexture(doc,o);
assert.equal(makeGalaxyTexture(doc,o),stamp);
assert.notEqual(makeGalaxyTexture({createElement:create},o),stamp);
assert.equal(creates,2);assert.equal(writes,2);
console.log('Galaxy texture: seeded and color-aware, fine alpha detail, transparent edges, size cap and per-document cache.');

