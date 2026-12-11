import assert from 'node:assert/strict';
import {readAdaptiveScan} from '../src/trade-desk.js';
import {createTradeWatchStore,tradeWatchKey,legacyTradeWatchKey,readTradeWatch,readTradeWatchStatuses,cleanTradeWatchItems,currentWatchResult,tradeWatchBucket} from '../src/trade-watch.js';
const start=1700002800,step=300,now=start+314*step+1;
const scope={symbol:'BTC/USD',interval:'5',source:'Kraken',view:'bars',state:'ready'};
const series=Array.from({length:282},(_,i)=>{const p=100+i*.03;return [start+i*step,p-.02,p+.42,p-.58,p];});
let seed=463175608,p=series.at(-1)[4];
const random=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/2**32;
for(let i=282;i<314;i++){
  const open=p;p+=(random()-.4)*.85;
  series.push([start+i*step,open,Math.max(open,p)+.03+random()*.24,Math.min(open,p)-.03-random()*.24,p]);
}
const opts={now,cost:4,horizon:12,modes:['breakout','pullback']};
const scan=readAdaptiveScan(series,scope,opts),{plan,observation}=scan;
assert(observation.levels);
let raw=null, legacy=null;
const storage={getItem:key=>key===tradeWatchKey?raw:legacy,setItem:(key,value)=>{assert.equal(key,tradeWatchKey);raw=value;}};
const store=createTradeWatchStore(()=>storage);
assert.equal(store.add(plan,now,'adaptive').kind,'saved');
assert.equal(store.state(plan,now,'adaptive'),'watching');
assert.equal(store.state(plan,now,'standard'),'other-mode');
assert.equal(store.add(plan,now,'standard').kind,'other-mode');
const [row]=readTradeWatch(raw);
assert.deepEqual(cleanTradeWatchItems([row]),[row],'workspace backup normalization preserves mode');
assert.equal(row.displayMode,'adaptive');
assert.equal(row.plan.entry,plan.entry);
assert.equal(row.plan.target,plan.target);
assert.equal(row.plan.stop,plan.stop);
const source=async()=>({source:scope.source,series});
const read=async (from=source,at=now,costBps=4)=>(await readTradeWatchStatuses([row],from,undefined,{now:()=>at,costBps})).get(row.key);
const seen=await read();
assert.deepEqual(seen.levels,observation.levels,'watch and scan have exact adaptive levels from the same candles');
assert.equal(tradeWatchBucket(seen),'confirmed');
assert.equal(tradeWatchBucket({...seen,levels:{...seen.levels,management:true}}),'review');
assert.equal(currentWatchResult(row,seen,8,now).levels,null);
assert.equal(currentWatchResult(row,seen,4,now+720).levels,null);
assert.equal((await read(async()=>({series,source:'biquote'}))).status,'unavailable');
assert.equal((await read(async()=>({source:scope.source,series:series.filter((_,i)=>i!==100)}))).levels,null);
const expiry=plan.closedAt+plan.horizon*step;
const ended=await read(source,expiry);
assert.equal(ended.status,'ended-unknown','adaptive watch never archives a standard stop or target');
assert.equal(store.record(new Map([[row.key,ended]])),true);
assert.equal(store.read()[0].lastOutcome.status,'ended-unknown');
assert.equal(createTradeWatchStore(()=>storage).read()[0].displayMode,'adaptive');
assert.equal(JSON.parse(raw).version,2);
let migratedV2=null;
const older=JSON.stringify({version:1,items:[{plan,savedAt:now,lastOutcome:null}]});
const oldTab=new Map([[legacyTradeWatchKey,older]]);
const migration=createTradeWatchStore(()=>({
  getItem:key=>key===tradeWatchKey?migratedV2:oldTab.get(key)??null,
  setItem:(key,value)=>{assert.equal(key,tradeWatchKey);migratedV2=value;}
}));
assert.equal(migration.read().length,1,'legacy standard watches appear automatically');
assert.equal(migration.read()[0].displayMode,undefined);
assert.equal(migration.remove(migration.read()[0].key),true);
oldTab.set(legacyTradeWatchKey,older);
assert.equal(migration.read().length,0,'v1 tabs cannot replace the active list after migration');
console.log('Adaptive watch: original anchor, same closed-candle levels, no duplicate standard lane, backup, cost/freshness/source gates and honest expiry.');
