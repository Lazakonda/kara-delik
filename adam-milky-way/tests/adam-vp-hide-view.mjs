import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {readAdamVolumeProfile} from '../src/adam-volume-profile.js';
const app=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const start=app.indexOf('async function runAdamVolumeProfile(command){');
const end=app.indexOf('function runAdamClearChart(',start);
assert.ok(start>=0&&end>start);
const setup=new Function('parse',`
  let pairWorkspace,comparisonOpen,volumeProfiles,text,draws;
  const volumeProfileKey=()=>'chart:A',byId=name=>name==='pair-compare'?{open:comparisonOpen}:null;
  const draw=()=>draws++,replyAdam=t=>{text=t;},phrase=(en,tr)=>tr;
  ${app.slice(start,end)}
  return async ({pair=false,compare=false}={})=>{
    pairWorkspace={isOpen:()=>pair};
    comparisonOpen=compare;
    volumeProfiles=new Map([['chart:A',{profile:'A'}],['chart:B',{profile:'B'}]]);
    text='';draws=0;
    await runAdamVolumeProfile(parse('VP gizle'));
    return {keys:[...volumeProfiles.keys()],draws,text};
  };
`)(readAdamVolumeProfile);
assert.deepEqual((await setup()).keys,['chart:B']);
for(const view of [{pair:true},{compare:true}]){
  const result=await setup(view);
  assert.deepEqual(result.keys,['chart:A','chart:B'],'Comparison cannot hide the underlying chart profile');
  assert.equal(result.draws,0);
  assert.match(result.text,/karşılaştırma grafiğini kapat/);
}
console.log('VP hide preserves native profiles in the two comparison views.');
