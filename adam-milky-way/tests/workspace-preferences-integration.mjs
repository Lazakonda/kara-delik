import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {planWorkspacePreferencesRestore} from '../src/workspace-backup.js';
const source=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const implementation=source.slice(source.indexOf('var workspacePreferenceWriteFailures;'),source.indexOf('function installWorkspaceBackup('));
const items=new Map();
const env={
  watchKey:'favorites',chartDisplayKey:'display',reviewSettingsKey:'review',applyReviewPreferences(){},knownWorkspaceSymbol:name=>['XAU/USD','BTC/USD'].includes(name),
  planWorkspacePreferencesRestore,watchlist:[],language:0,chartHeight:null,wideChart:false,
  refreshLabels(){},renderChartDisplay(){},
  localStorage:{getItem:key=>items.get(key)??null,setItem:(key,value)=>items.set(key,value)}
};
const context=vm.createContext(env);
vm.runInContext(implementation,context);
const run=preferences=>{context.input=preferences;return JSON.parse(JSON.stringify(vm.runInContext('restoreWorkspacePreferences(input)',context)));};
assert.deepEqual(run({favorites:['XAU/USD','unrecognized'],language:'tr',chartDisplay:{height:430,wide:true}}),{applied:3,kept:0,failed:0});
assert.equal(items.get('adam-language'),'tr');
assert.equal(env.language,1);
assert.equal(env.chartHeight,430);
assert.equal(env.wideChart,true);
assert.deepEqual(env.watchlist,['XAU/USD']);
assert.deepEqual(run({favorites:['BTC/USD'],language:'en',chartDisplay:{height:null,wide:false}}),{applied:1,kept:2,failed:0});
assert.deepEqual(env.watchlist,['XAU/USD','BTC/USD']);
assert.equal(env.language,1);
assert.equal(env.chartHeight,430);
items.delete('display');
env.localStorage.setItem=()=>{throw Error('no storage');};
assert.deepEqual(run({chartDisplay:{height:500,wide:false}}),{applied:0,kept:0,failed:1});
assert.equal(env.chartHeight,430);
assert.match(source,/applyJournalRestore\(plan\);[\s\S]*?const settings=restoreWorkspacePreferences\(preferences,favoritePreview\);/);
console.log('Workspace restore keeps existing browser selections, merges known favorites, and reports a failed optional write.');
