import assert from 'node:assert/strict';
import {freezeTradePlan} from '../src/trade-follow.js';
import {cleanTradeWatchItems,createTradeWatchStore,tradeWatchBucket,readTradeWatch,readTradeWatchStatuses,tradeWatchKey,tradeWatchMax,tradeWatchHistoryMax} from '../src/trade-watch.js';
const at=1740000000;
const make=(symbol='BTC/USD',entry=100,interval='5',opts={})=>freezeTradePlan(symbol,interval,{
  source:'Kraken',closedAt:at,mode:'breakout',direction:1,entry,stop:entry-5,target:entry+12,...opts},12);
const disk=()=>{const mem=new Map();return {mem,getItem:k=>mem.get(k)??null,setItem:(k,v)=>mem.set(k,v)};};
const storage=disk(),store=createTradeWatchStore(()=>storage);
const a=store.add(make(),at+10);assert.equal(a.kind,'saved');
const changed=make('BTC/USD',101,'5',{closedAt:at+300,mode:'pullback'});
const b=store.add(changed,at+310);
assert.deepEqual(b,{kind:'exists',key:a.key},'Same market and period remains one live plan even after rescanning');
assert.equal(store.state(changed,at+310),'watching');
assert.equal(createTradeWatchStore(()=>storage).read().length,1);
assert.equal(store.read()[0].plan.entry,100,'The levels first followed stay fixed');
assert.deepEqual(readTradeWatch('not json'),[]);
const asRow=(plan,savedAt=at+10)=>({plan,savedAt});
const asRaw=items=>JSON.stringify({version:1,items});
assert.deepEqual(readTradeWatch(asRaw([asRow({...make(),source:'unverified'})])),[]);
const oldRows=[asRow(changed,at+310),asRow(make()),asRow(make('BTC/USD',101,'60'))];
assert.equal(cleanTradeWatchItems(oldRows).length,3,'Old backups still parse before merging');
const migrated=readTradeWatch(asRaw(oldRows));
assert.equal(migrated.length,2);
assert.equal(migrated.find(r=>r.plan.interval==='5').plan.entry,100,'Legacy duplicates retain first followed');
const rows=store.read();
const baseline=Array.from({length:24},(_,i)=>[at+(i-24)*300,98,100,97,99]);
const data={source:'Kraken',series:[...baseline,[at,98,100.5,97,99],[at+300,99,103,98,102],[at+600,102,114,101,113]]};
let calls=0;
const read=await readTradeWatchStatuses(rows,async()=>{calls++;return data;},undefined,{now:()=>at+900});
assert.equal(calls,1);assert.equal(read.get(a.key).status,'target');assert.equal(read.get(a.key).triggerPrice,102);
const active=await readTradeWatchStatuses(rows,async()=>data,undefined,{now:()=>at+601});
assert.equal(tradeWatchBucket(active.get(a.key)),'confirmed','Still-open target candle cannot finish a plan');
const costly=await readTradeWatchStatuses(rows,async()=>data,undefined,{now:()=>at+601,costBps:400});
assert.equal(tradeWatchBucket(costly.get(a.key)),'review');
assert.equal(costly.get(a.key).entryReason,'risk');
const lateBar=(close)=>[at+600,102,Math.max(102,close)+.2,Math.min(102,close)-.2,close];
for(const [last,reason] of [[99.5,'reverted'],[110,'risk']]){
 const shifted=await readTradeWatchStatuses(rows,async()=>({...data,series:[...data.series.slice(0,-1),lateBar(last)]}),undefined,{now:()=>at+901});
 assert.equal(shifted.get(a.key).status,'active','Original confirmation remains in history');
 assert.equal(tradeWatchBucket(shifted.get(a.key)),'review');
 assert.equal(shifted.get(a.key).entryReason,reason);
}
const expiredEntry=await readTradeWatchStatuses(rows,async()=>({...data,series:[...data.series.slice(0,-1),lateBar(102)]}),undefined,{now:()=>at+1021});
assert.equal(expiredEntry.get(a.key).status,'active');
assert.equal(expiredEntry.get(a.key).entryReason,'window');
const shortFeed=await readTradeWatchStatuses(rows,async()=>({...data,series:data.series.slice(-3)}),undefined,{now:()=>at+601});
assert.equal(shortFeed.get(a.key).entryReason,'feed');
const providerRows=[{key:'provider',plan:make('XAU/USD',100,'5',{source:'biquote'})}];
const providerCheck=async(providerState,now=at+601)=>readTradeWatchStatuses(providerRows,
 async()=>({...data,source:'biquote',providerState}),undefined,{now:()=>now});
const providerEnd=(at+601)*1000;
const verifiedClose=await providerCheck({kind:'closed',checkedAt:providerEnd-119999});
assert.equal(tradeWatchBucket(verifiedClose.get('provider')),'review','Known closed market is not presented as actionable');
const closedWithinSecond=await providerCheck({kind:'closed',checkedAt:providerEnd+250},at+601.5);
assert.equal(tradeWatchBucket(closedWithinSecond.get('provider')),'review','Millisecond timestamps are not rounded before checking closure');
for(const checkedAt of [providerEnd+1,providerEnd-120000,providerEnd-120001,undefined]){
 const stale=await providerCheck({kind:'closed',checkedAt});
 assert.equal(stale.get('provider').marketClosed,false,'Unverified closure is not a market-close signal');
 assert.equal(tradeWatchBucket(stale.get('provider')),'confirmed','A stale closure cannot suppress a fresh valid confirmation');
}
const wrongProvider=await readTradeWatchStatuses(rows,async()=>({...data,providerState:{kind:'closed',checkedAt:providerEnd}}),
 undefined,{now:()=>at+601});
assert.equal(tradeWatchBucket(wrongProvider.get(a.key)),'confirmed','Do not apply a biquote closure to Kraken');
assert(store.record(read));
assert.equal(store.read()[0].lastOutcome.status,'target');
assert.equal(store.state(make(),at+1000),'finished');
assert.equal(store.add(make(),at+1000).kind,'finished','Identical completed scenario cannot reappear as active');
assert.equal(store.state(changed,at+1000),null);
let blockedCalls=0;
await readTradeWatchStatuses(store.read(),async()=>{blockedCalls++;return data;});
assert.equal(blockedCalls,0,'Archived outcomes are not re-fetched');
assert.equal(store.add(changed,at+1001).kind,'saved','An actually new plan is allowed after old one finishes');
assert.equal(store.read().length,2,'Archive and new watch can coexist');
const foreign=await readTradeWatchStatuses(rows,async()=>({...data,source:'biquote'}),undefined,{now:()=>at+900});
assert.equal(foreign.get(a.key).status,'unavailable');
assert.equal(foreign.get(a.key).issue,'wrong-source');
assert.equal(foreign.get(a.key).checkedAt,at+900);
for(const [error,issue] of [[new DOMException('fixture','TimeoutError'),'timeout'],[Error('HTTP 429'),'limited'],
 [Error('No closed candles'),'no-candles'],[Error('Conflicting closed candles'),'conflicting-candles']]){
 let limitEvents=0;
 const failed=await readTradeWatchStatuses(rows,async()=>{throw error;},undefined,
  {now:()=>at+900,onLimited:()=>limitEvents++});
 assert.equal(limitEvents,issue==='limited'?1:0,'only a provider limit suppresses new immediate lane checks');
 const result=failed.get(a.key);
 assert.equal(result.issue,issue);assert.equal(result.checkedAt,at+900);assert.equal(result.entryReady,undefined);
 assert.equal(tradeWatchBucket(result),'review');
}

const gaps=await readTradeWatchStatuses(rows,async()=>({...data,series:data.series.filter(x=>x[0]!==at)}),undefined,{now:()=>at+900});
assert.equal(gaps.get(a.key).status,'gap');
const old=await readTradeWatchStatuses(rows,async()=>({...data,series:data.series.slice(0,1)}),undefined,{now:()=>at+1000});
assert.equal(old.get(a.key).feedStale,true);
const unavailable=createTradeWatchStore(()=>{throw Error('blocked');});
assert.equal(unavailable.add(make(),at+11).kind,'session');
assert.deepEqual(unavailable.restore(cleanTradeWatchItems([asRow(make('EUR/USD'))])),{added:0,kept:0,full:0,session:1});
const restoreDisk=disk(),restore=createTradeWatchStore(()=>restoreDisk);
assert.equal(restore.add(make(),at+90).kind,'saved');
assert.deepEqual(restore.restore(oldRows),{added:1,kept:2,full:0,session:0});
assert.equal(restore.read().find(r=>r.plan.interval==='5').savedAt,at+90);
assert.equal(restore.add(make('BTC/USD',101,'5',{source:'biquote'}),at+95).kind,'saved');
for(let i=0;i<tradeWatchMax-1;i++)assert.equal(store.add(make('S'+i),at+1100+i).kind,'saved');
assert.equal(store.add(make('FULL'),at+1200).kind,'full');
assert.equal(store.read().filter(row=>!row.lastOutcome).length,tradeWatchMax);
assert.equal(store.read().filter(row=>row.lastOutcome).length,1,'History does not use live slots');
const historyDisk=disk(),history=createTradeWatchStore(()=>historyDisk);
for(let i=0;i<tradeWatchHistoryMax+2;i++){
 const plan=make('H'+i);const {key}=history.add(plan,at+10+i);
 assert(history.record(new Map([[key,{...read.get(a.key),outcomeTime:at+900+i,checkedAt:at+1000+i}]])));
}
assert.equal(history.read().filter(row=>row.lastOutcome).length,tradeWatchHistoryMax);
assert.equal(history.read()[0].plan.symbol,'H13');
const ac=new AbortController();ac.abort();
await assert.rejects(readTradeWatchStatuses(rows,async()=>data,ac.signal),{name:'AbortError'});
assert.equal(tradeWatchBucket(null),'pending');
assert.equal(tradeWatchBucket({status:'active',feedStale:true}),'review');
assert.equal(tradeWatchBucket({status:'gap'}),'review');
assert.equal(tradeWatchBucket({status:'target'}),'finished');

const end=at+12*300;
const later=Array.from({length:30},(_,i)=>[at+i*300,99,99.5,97,99]);
const missing={...data,series:[...baseline,...later.slice(1)]};
const uncertain={...data,series:[...baseline,[at,99,115,94,102],...later.slice(1)]};
for(const [supply,before] of [
 [async()=>missing,'gap'],[async()=>uncertain,'ambiguous'],
 [async()=>({...data,series:[]}),'waiting'],[async()=>{throw Error('offline');},'unavailable'],
 [async()=>({...data,source:'biquote'}),'unavailable'],
]){
 const cache=disk(), tracking=createTradeWatchStore(()=>cache),{key}=tracking.add(make(),at);
 const tracked=tracking.read();
 const early=await readTradeWatchStatuses(tracked,supply,undefined,{now:()=>end-1});
 assert.equal(early.get(key).status,before);
 assert(tracking.record(early));
 assert.equal(tracking.read()[0].lastOutcome,null,'An uncertain result stays active until the window ends');
 const ended=await readTradeWatchStatuses(tracked,supply,undefined,{now:()=>end});
 const report=ended.get(key);
 assert.equal(tradeWatchBucket(report),'finished');
 assert.equal(report.status,'ended-unknown');
 assert.equal(report.outcomeTime,end);
 assert.equal(report.triggerTime,null);
 assert.equal(report.triggerPrice,null);
 assert(tracking.record(ended));
 const reopened=createTradeWatchStore(()=>cache);
 assert.equal(reopened.read()[0].lastOutcome.status,'ended-unknown','The status survives storage and backup validation');
 assert.equal(cleanTradeWatchItems(reopened.read()).length,1);
 assert.equal(reopened.add(make('BTC/USD',101,'5',{closedAt:end}),end).kind,'saved','A new scenario can reuse the market slot');
}
const lastAtEnd={...data,series:[...baseline,...later]};
const outcomes=await readTradeWatchStatuses(rows,async()=>lastAtEnd,undefined,{now:()=>end});
assert.equal(outcomes.get(a.key).status,'expired','Complete historical evidence is not replaced with an unknown outcome');
const knownTarget=await readTradeWatchStatuses(rows,async()=>data,undefined,{now:()=>end});
assert.equal(knownTarget.get(a.key).status,'target','A verified early target remains known after the deadline');
const supersededDisk=disk(),superseded=createTradeWatchStore(()=>supersededDisk);
superseded.add(make(),at);
const newer=make('BTC/USD',101,'5',{closedAt:end});
assert.equal(superseded.state(newer,end),null,'An elapsed plan cannot disable the Watch button for a new scan');
assert.equal(superseded.add(newer,end).kind,'saved','The lane can be reused without opening the watch drawer or refreshing data first');
assert.equal(superseded.read().find(row=>row.plan.closedAt===at).lastOutcome.status,'ended-unknown');
console.log('Trade watch: rescan deduplication and migration, fresh confirms, closed-market gate, expiry lifecycle, separate history cap, and non-destructive restore passed.');

const shared=disk(), tabA=createTradeWatchStore(()=>shared);
let deny=false;
const tabB=createTradeWatchStore(()=>({
  getItem:shared.getItem,setItem:(key,value)=>{if(deny)throw Error('blocked temporarily');shared.setItem(key,value);}
}));
assert.equal(tabA.add(make('BTC/USD'),at+10).kind,'saved');
deny=true;
assert.equal(tabB.add(make('ETH/USD'),at+11).kind,'session');
assert.equal(tabA.add(make('SOL/USD'),at+12).kind,'saved');
deny=false;
assert.equal(tabB.add(make('XRP/USD'),at+13).kind,'session');
assert.deepEqual(tabA.read().map(r=>r.plan.symbol).sort(),['BTC/USD','SOL/USD']);
const reloaded=createTradeWatchStore(()=>shared);
assert.deepEqual(reloaded.restore(tabB.read()),{added:2,kept:1,full:0,session:0});
assert.deepEqual(reloaded.read().map(r=>r.plan.symbol).sort(),['BTC/USD','ETH/USD','SOL/USD','XRP/USD']);

const fastRow={key:'fast-progress',plan:make('BTC/USD')};
const delayedRow={key:'slow-progress',plan:make('ETH/USD')};
let releaseSlow, reportFast;
const slowFeed=new Promise(resolve=>{releaseSlow=resolve;});
const firstLane=new Promise(resolve=>{reportFast=resolve;});
const progress=[];
const poll=readTradeWatchStatuses([fastRow,delayedRow],
  async symbol=>symbol==='BTC/USD'?data:slowFeed,undefined,{
    now:()=>at+601,onLane:lane=>{
      progress.push([...lane.keys()]);
      if(lane.has(fastRow.key))reportFast(lane);
    }
  });
let timer;
const early=await Promise.race([firstLane,new Promise((_,reject)=>{
  timer=setTimeout(()=>reject(Error('Ready BTC watch must publish while independent ETH is still pending')),250);
})]).finally(()=>clearTimeout(timer));
assert.deepEqual(progress,[[fastRow.key]]);
assert.equal(tradeWatchBucket(early.get(fastRow.key)),'confirmed');
releaseSlow({...data,source:'biquote'});
const all=await poll;
assert.equal(all.get(delayedRow.key).issue,'wrong-source');
assert.equal(all.get(delayedRow.key).levels,undefined);
assert.deepEqual(progress,[[fastRow.key],[delayedRow.key]]);
const abortPoll=new AbortController(),abortedProgress=[];
const cancelledPoll=readTradeWatchStatuses([fastRow],async()=>{
  abortPoll.abort();
  return data;
},abortPoll.signal,{now:()=>at+601,onLane:lane=>abortedProgress.push(lane)});
await assert.rejects(cancelledPoll,{name:'AbortError'});
assert.deepEqual(abortedProgress,[],'Cancelled provider replies cannot publish a lane');

// A failed local write leaves session rows visible, but the workspace export
// must not silently skip records added in another tab or the session changes.
const sharedBackupDisk=disk();
let backupUnavailable=false;
const backupTab=createTradeWatchStore(()=>({
  getItem(key){if(backupUnavailable)throw Error('fixture read failure');return sharedBackupDisk.getItem(key);},
  setItem(key,value){
    sharedBackupDisk.setItem(key,value);
  },
}));
const backupPeer=createTradeWatchStore(()=>sharedBackupDisk);
const snapshot=tab=>tab.backupSnapshot?.()??tab.read();
const watchedSymbols=rows=>rows.map(row=>row.plan.symbol);
assert.equal(backupTab.add(make('BTC/USD'),at+10).kind,'saved');
assert.deepEqual(watchedSymbols(snapshot(backupTab)),['BTC/USD']);
assert.equal(backupPeer.add(make('EUR/USD'),at+11).kind,'saved');
assert.deepEqual(watchedSymbols(snapshot(backupTab)),['EUR/USD','BTC/USD'],'Export reads the latest saved rows');
backupUnavailable=true;
assert.throws(()=>snapshot(backupTab),{message:'watch-backup-unavailable'});
backupUnavailable=false;
assert.deepEqual(watchedSymbols(snapshot(backupTab)),['EUR/USD','BTC/USD']);
const blockedBackupTab=createTradeWatchStore(()=>({
  getItem:sharedBackupDisk.getItem,
  setItem(){throw Error('fixture quota');},
}));
assert.equal(blockedBackupTab.add(make('XAU/USD'),at+12).kind,'session');
assert.equal(backupPeer.add(make('GBP/USD'),at+13).kind,'saved');
assert.ok(watchedSymbols(blockedBackupTab.read()).includes('XAU/USD'));
assert.ok(!watchedSymbols(blockedBackupTab.read()).includes('GBP/USD'));
assert.throws(()=>snapshot(blockedBackupTab),{message:'watch-backup-session'});
assert.ok(watchedSymbols(snapshot(backupPeer)).includes('GBP/USD'));
assert.ok(watchedSymbols(blockedBackupTab.read()).includes('XAU/USD'),'A blocked export preserves session changes');

// A confirmed workspace preview must never create a session-only substitute.
const guardedDisk=disk();
let restoreBlocked=false,checkedStorage=false;
const guarded=createTradeWatchStore(()=>({
  getItem(key){if(checkedStorage)throw Error('fixture read failure');return guardedDisk.getItem(key);},
  setItem(key,value){if(restoreBlocked)throw Error('fixture quota');guardedDisk.setItem(key,value);},
}));
assert.equal(guarded.add(make(),at+10).kind,'saved');
const beforeRestore=guarded.backupSnapshot(),expectedRestore=JSON.stringify(beforeRestore);
const incomingGuarded=cleanTradeWatchItems([asRow(make('EUR/USD'))]);
restoreBlocked=true;
assert.deepEqual(guarded.restore(incomingGuarded,expectedRestore),{added:0,session:0,kept:0,full:0,changed:true});
assert.deepEqual(guarded.read(),beforeRestore);
assert.deepEqual(guarded.backupSnapshot(),beforeRestore);
restoreBlocked=false;checkedStorage=true;
assert.equal(guarded.restore(incomingGuarded,expectedRestore).changed,true);
assert.deepEqual(guarded.read(),beforeRestore);
checkedStorage=false;
assert.deepEqual(guarded.restore(incomingGuarded,expectedRestore),{added:1,session:0,kept:0,full:0});
console.log('Guarded watch restore preserves durable rows and never publishes a session fallback.');
