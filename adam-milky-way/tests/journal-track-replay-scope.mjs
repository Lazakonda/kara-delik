import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const js=readFileSync(new URL('../src/observatory.js',import.meta.url),'utf8');
const section=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)));
const candles=Array.from({length:16},(_,i)=>[1700000000+i*300,100+i,105+i,97+i,101+i]);
const entry=i=>({id:'saved',symbol:'XAU/USD',source:'CSV',broker:'Demo',interval:'5m',time:candles[i][0],anchor:candles[i].slice(1),side:1,levels:[130,110,155]});
const changed=[],replay={};
const env=vm.createContext({view:'bars',source:'CSV',loadedInterval:'5',chartBroker:'Demo',bars:candles,enabled:new Set(),journal:[entry(11)],
 currentSymbol:()=>['XAU/USD'],normalizeBroker:s=>s.toLowerCase(),moveReplay:position=>changed.push(position),
 byId:()=>replay,closeChartDrawer:()=>changed.push('closed'),focusArchiveChart:()=>changed.push('focus')});
vm.runInContext(section('function hasTrackableLevels(','function trackStatus(')+section('function journalReplayAvailability(','function recordedJournalOutcome('),env);
for(const [idx,kind] of [[0,'short-history'],[10,'short-history'],[11,'ready'],[14,'ready'],[15,'no-later-bar']])
 assert.equal(env.journalReplayAvailability(entry(idx)).kind,kind);
const initial=env.journal[0];
env.bars=candles.slice(1);env.openTrack(initial);assert.deepEqual(changed,[],'an evicted prefix must not make replay jump forward');
env.bars=candles;env.source='Kraken';env.openTrack(initial);assert.deepEqual(changed,[]);
env.source='CSV';env.journal=[];env.openTrack(initial);assert.deepEqual(changed,[],'removed record is not replayable');
env.journal=[initial];env.openTrack(initial);assert.deepEqual(changed,[12,'closed','focus']);
assert.equal(replay.open,true);
console.log('Replay launches only at the exact active journal candle with enough context and a later closed candle.');
