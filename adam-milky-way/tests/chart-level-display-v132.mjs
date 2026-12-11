import assert from 'node:assert/strict';
import {readChartLevelMode,saveChartLevelMode,chartLevelDisplay as select,adaptiveDisplayMessage as label} from '../src/chart-level-display.js';
const store=new Map();const storage={getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)};
assert.equal(readChartLevelMode(storage),'adaptive');
assert.equal(readChartLevelMode({getItem(){throw Error();}}),'adaptive');
saveChartLevelMode(storage,'standard');assert.equal(readChartLevelMode(storage),'standard');
saveChartLevelMode(storage,'adaptive');assert.equal(readChartLevelMode(storage),'adaptive');
const plan={entry:100};
const base={reason:'supported',levels:{entry:100,stop:98,target:105,supported:true}};
const active={kind:'observed',trial:'active',levels:{entry:101,stop:97,target:109,supported:false},trigger:100.3};
const waiting={...active,trial:'waiting',reason:'not-confirmed',levels:null};
const tr=(_en,tr)=>tr;
const opts={phrase:tr,price:String};
assert.equal(select('adaptive',base,active,plan).levels,active.levels);
assert.equal(select('standard',base,active,plan).levels,base.levels);
assert.equal(select('standard',base,active,plan).trigger,100);
assert.equal(select('adaptive',base,waiting,plan).levels,null,'do not quietly replace pending adaptive levels with baseline');
assert.equal(select('adaptive',base,waiting,plan).trigger,100.3);
assert.equal(select('adaptive',base,{kind:'skipped'},plan).trigger,null);
assert.equal(select('adaptive',base,{...active,trial:'active',reason:'risk',levels:null},plan).trigger,null);
assert.match(label(select('adaptive',base,active,plan),opts),/Uyarlamalı · deneme: teyit kapanışı 101 · TP 109 · SL 97 · emir değil/);
assert.match(label(select('adaptive',base,waiting,plan),opts),/kapanışı bekleniyor/);
for(const reason of ['history','loading','no-data','offline','paused','feed','source-mismatch','checking']){
  const blocked=select('adaptive',{reason,levels:null},active,plan);
  assert.equal(blocked.levels,null);assert.equal(blocked.trigger,null);assert.equal(blocked.reason,reason);
}
assert.equal(select('adaptive',{reason:'finished',levels:null},active,plan).levels,active.levels,'trial can still be valid independently');
console.log('Chart display mode: adaptive default; local fallback, gated distinct levels and no silent fallback.');
