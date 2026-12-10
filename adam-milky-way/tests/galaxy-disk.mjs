import assert from 'node:assert/strict';
import {buildGalaxyDisk} from '../src/galaxy-disk.js';
const size=128, atlas=buildGalaxyDisk(size,70211);
assert.deepEqual(atlas,buildGalaxyDisk(size,70211),'A fixed seed renders the same galactic structures');
assert.notDeepEqual(atlas,buildGalaxyDisk(size,70212),'The variation is generated from its seed');
const pixel=(x,y)=>atlas.slice((y*size+x)*4,(y*size+x)*4+4);
const center=pixel(63,63);
assert(center[0]>center[2] && center[3]>150,'The center must be warm and luminous');
for(const [x,y] of [[0,0],[127,0],[0,127],[127,127],[0,64],[64,0]])assert.equal(pixel(x,y)[3],0,'No visible square edge');
let cool=0, deepLanes=0;
for(let y=16;y<112;y++)for(let x=16;x<110;x++){
  const p=pixel(x,y);
  if(p[3]>25&&p[2]>p[0]+20)cool++;
  if(p[3]>15&&p[3]+24<pixel(x+1,y)[3])deepLanes++;
}
assert(cool>size*4,'A substantial cool outer stellar disk');
assert(deepLanes>size,'Absorbing dust shows local structure instead of a smooth glow');
