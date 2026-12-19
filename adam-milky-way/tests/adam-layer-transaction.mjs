import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createLayerHistory} from '../src/adam-conversation.js';
import {adamLayerTransaction} from '../src/adam-layer-transaction.js';

const text=await readFile(new URL('../src/observatory.js',import.meta.url),'utf8');
const begin=text.indexOf('function guardedLayerCommit('),end=text.indexOf('function suggestLayerUndo(',begin);
assert(begin>=0&&end>begin);
const mount=new Function('createLayerHistory','adamLayerTransaction',`
  const phrase=(_,tr)=>tr,layerHistory=createLayerHistory(),layerNames={levels:['','Seviyeler'],fvg:['','FVG'],fib:['','Fibonacci']};
  let enabled=new Set(['levels']),adamAverage=null,spotlight='',loadedInterval='5',activePreset='start',key='XAU/USD:5';
  let badControl=false,paint=true,throwOnce=false,switchChart=false,stale=false,track=0,verify=0,restores=0;
  const byId=()=>({value:'5'}),chartReadingDock={recordVerified(){verify++}};
  let layerMostRecent=false,lastAdamEdit=null;
  const layerSnapshot=()=>({key,ids:[...enabled].sort(),preset:activePreset,
    custom:adamAverage?{type:adamAverage.type,periods:adamAverage.periods.slice()}:null});
  const trackIndicatorEdit=before=>{track++;layerHistory.record(before,layerSnapshot());};
  const activeAdamLayerControl=id=>({button:{},ready:true,before:enabled.has(id),actual:(stale&&id==='fib')?!enabled.has(id):enabled.has(id)});
  function syncAdamLayers(ids,preset){
    if(preset==='start')restores++;
    enabled=new Set(ids);activePreset=preset;
    stale=badControl&&enabled.has('fib');
    if(adamAverage)adamAverage.painted=adamAverage.periods.map(()=>paint);
    if(switchChart){key='EUR/USD:5';switchChart=false;}
    if(throwOnce){throwOnce=false;throw Error('paint failed');}
  }
  ${text.slice(begin,end)}
  return {change:changeIndicators,history:layerHistory,snap:layerSnapshot,
    status:()=>({track,verify,restores}),bad:()=>badControl=true,throw:()=>throwOnce=true,
    switch:()=>switchChart=true,canPaint:value=>paint=value,removeCustom:()=>{
      adamAverage={type:'EMA',periods:[9],painted:[true],key};
      const before=layerSnapshot();adamAverage=null;layerHistory.record(before,layerSnapshot());
    }};
`);
const make=()=>mount(createLayerHistory,adamLayerTransaction);
const group={kind:'group',ids:['fvg','fib'],enabled:true};
{
  const f=make();assert(f.change(group).changed);
  assert.deepEqual(f.snap().ids,['fib','fvg','levels']);
  assert.deepEqual(f.status(),{track:1,verify:1,restores:0});
  assert(f.change({kind:'undo'}).changed);assert.deepEqual(f.snap().ids,['levels']);
  assert(f.change({kind:'redo'}).changed);assert.deepEqual(f.snap().ids,['fib','fvg','levels']);
}
for(const fail of ['bad','throw']){
  const f=make(),before=f.snap();f[fail]();
  assert.match(f.change(group).text,/Önceki katmanları geri yükledim/);
  assert.deepEqual(f.snap(),before);
  assert.deepEqual(f.status(),{track:0,verify:0,restores:1});
  assert.equal(f.history.peek('undo',before),null);
}
{
  const f=make();f.switch();
  assert.match(f.change(group).text,/Yeni grafiğe dokunmadan durdum/);
  assert.deepEqual(f.status(),{track:0,verify:0,restores:0});
}
{
  const f=make();f.removeCustom();const before=f.snap(),target=f.history.peek('undo',before);
  f.canPaint(false);
  assert.match(f.change({kind:'undo'}).text,/Önceki katmanları geri yükledim/);
  assert.deepEqual(f.snap(),before);assert.deepEqual(f.history.peek('undo',before),target);
  assert.equal(f.history.peek('redo',before),null);
  f.canPaint(true);
  assert.equal(f.change({kind:'undo'}).changed,true);
  assert.deepEqual(f.snap(),target);
  assert.equal(f.change({kind:'redo'}).changed,true);
  assert.deepEqual(f.snap(),before);
}
console.log('Layer transactions: verify groups, revert partial updates, preserve undo/redo on a failed repaint, never restore into a different chart.');
