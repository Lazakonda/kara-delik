import assert from 'node:assert/strict';
import { ageState, alignClosedContext, planArchiveImport, sameSeries } from '../src/data-audit.js';
import { matchImageSources } from '../src/screenshot-match.js';
import { loadArchive, replaceArchiveIfUnchanged } from '../src/archive-store.js';
const bar = (t, p=100) => [t,p,p+2,p-1,p+1];
const prior = [bar(60),bar(120)];
const proposed = planArchiveImport(prior, [
  {series:[bar(60),bar(120,200),bar(240),bar(240)],quality:{duplicate:2,openRows:1}},
  {series:[bar(300)]},
], 1);
assert.deepEqual(proposed.incomingExtent, [60,300]);
assert.deepEqual(proposed.extent, [60,300]);
assert.equal(proposed.newBars,2);
assert.equal(proposed.changed,1);
assert.equal(proposed.unchanged,1);
assert.equal(proposed.duplicates,3);
assert.equal(proposed.gaps,1);
assert.equal(proposed.openRows,1);
assert.deepEqual(proposed.conflicts,[120]);
assert.equal(prior[1][1],100);
assert.equal(sameSeries(proposed.series,prior),false);
assert.equal(planArchiveImport([], [{series:[bar(60)]},{series:[bar(60,5)]}],1).batchConflicts,1);
assert.throws(()=>planArchiveImport([], [{series:[bar(60),bar(120)]}],1,1), /size/);
assert.equal(ageState({source:'CSV',interval:1,lastOpen:60,now:99_000}).kind,'archive');
assert.equal(ageState({source:'feed',interval:1,lastOpen:60,now:8200}).kind,'stale');
assert.equal(ageState({source:'feed',interval:1,lastOpen:60,now:200,refreshFailed:true}).kind,'stale');
assert.equal(ageState({source:'feed',interval:1,lastOpen:60,now:200,replay:true}).kind,'replay');
const intervals = new Map([[240,[bar(0,1),bar(14400,2)]],[60,[bar(10800,6),bar(14400,7)]],[1,[bar(14340,11),bar(14400,12)]]]);
let context = alignClosedContext(intervals, 14400);
assert.deepEqual(context.map(item=>[item.minutes,item.kind,item.close]),[[240,'aligned',2],[60,'aligned',7],[1,'aligned',12]]);
assert.equal(alignClosedContext(intervals,14520).at(-1).kind,'gap');
assert.equal(alignClosedContext(new Map(),14400).every(item => item.kind==='missing'),true);
const data = Array.from({length:16},(_,i)=>bar(1800+i*60,40+i*2));
const second = data.map(([time,...p])=>[time+86400,...p]);
const comparison=matchImageSources(data.map(x=>x.slice(1)),[
  { label:'selected broker', candles:[...data,...second], sameSource:true },
  { label:'secondary', candles:data, sameSource:false },
],60);
assert.equal(comparison.provenance,'same-source');
assert.equal(comparison.state,'ambiguous');
assert.equal(comparison.search.matches,2);
assert.equal(comparison.candidates[0].agreement,16);
assert.equal(comparison.candidates[0].error,0);
// Simulate an IndexedDB transaction that shares the same arrays as the legacy store.
const key = 'XAU/USD|1|broker:demo';
const disk = new Map([[key,prior]]);
globalThis.indexedDB = {open() {
  const request = {};
  request.result = {transaction() {
    let aborted = false;
    const tx = {objectStore() {return {
      get(k) {
        const query={result:disk.get(k)};
        queueMicrotask(()=>{query.onsuccess();if(!aborted)tx.oncomplete?.();});
        return query;
      },
      put(value,k) {disk.set(k,value);},
      delete(k) {disk.delete(k);}
    };},abort(){aborted=true;tx.onabort();}};
    return tx;
  }};
  queueMicrotask(()=>request.onsuccess());
  return request;
}};
await replaceArchiveIfUnchanged(key,prior,proposed.series);
assert.equal(sameSeries(disk.get(key),proposed.series),true);
await assert.rejects(replaceArchiveIfUnchanged(key,prior,[]),/archive-changed/);
assert.equal(sameSeries(disk.get(key),proposed.series),true);
await replaceArchiveIfUnchanged(key,proposed.series,prior);
assert.equal(sameSeries(disk.get(key),prior),true);
assert.deepEqual(await loadArchive(key),prior);
const bad=prior.map((row,index)=>index===1?[row[0]+1,...row.slice(1)]:row);
disk.set(key,bad);
await assert.rejects(loadArchive(key),error=>error.message==='archive-invalid'&&error.cause?.reason==='interval-grid');
assert.equal(disk.get(key),bad,'reading invalid archive must not alter it');
disk.set(key,{bad:true});
await assert.rejects(loadArchive(key),/archive-invalid/);
disk.set(key,prior);
assert.deepEqual(await loadArchive(key),prior,'a bad archive read does not break later valid reads');
console.log('Archive review, guarded replace/undo, freshness, UTC alignment and candidates passed.');

// Verify the app's injected UI reads those exact values at the legacy mount points.
const { mountDataAudit, updateImportAudit, updateProvenance, updateMatchAudit } = await import('../src/data-audit-view.js');
class Node {
  constructor() { this.children=[]; this.events={}; }
  append(...nodes) { this.children.push(...nodes); }
  after(other) { this.next=other; }
  replaceChildren(...nodes) { this.children=nodes; }
  addEventListener(kind, handler) { this.events[kind]=handler; }
  setAttribute(key,value) { this[key]=value; }
  closest() { return null; }
}
globalThis.document={createElement:()=>new Node()};
const mounts=Object.fromEntries(['csv','history-file','chart-context','image-match-status'].map(id=>[id,new Node()]));
const actions=[];
const ui=mountDataAudit(id=>mounts[id],{accept:l=>actions.push(l)});
const tr=(_en,value)=>value;
const stamp=number=>String(number)+' UTC';
updateImportAudit(ui.preview.archive,{symbol:'XAU/USD',label:'selected broker',interval:1,zone:'+03:00',plan:proposed,before:prior},null,tr,stamp);
assert.equal(ui.preview.archive.region.hidden,false);
assert.match(ui.preview.archive.body.textContent,/XAU\/USD.*\+03:00/);
assert.match(ui.preview.archive.details.children[4].textContent,/120 UTC/);
assert.match(ui.preview.archive.items.accept.textContent,/değiştir/);
ui.preview.archive.items.accept.events.click();
assert.deepEqual(actions,['archive']);
ui.details.open=true;
updateProvenance(ui,{source:'selected broker',kind:'archive',closedAt:14400},context,tr,stamp,String);
assert.match(ui.provenance.textContent,/canlı değil.*14400 UTC/);
assert.equal(ui.context.children.length,3);
updateMatchAudit(ui,comparison,tr,stamp);
assert.match(ui.matchRows.children[0].textContent,/selected broker.*16\/16/);
console.log('TR import-preview, provenance and candidate rendering fixtures passed.');


// A blocked or timed-out open must not poison later archive reads.
const {readFileSync}=await import('node:fs'),{default:vm}=await import('node:vm');
const archiveSource=readFileSync(new URL('../src/archive-store.js',import.meta.url),'utf8');
const calls=[], clocks=new Map();
const archiveOpenContext=vm.createContext({
  DOMException,indexedDB:{open(){const req={};calls.push(req);return req;}},
  setTimeout(fn,delay){assert.equal(delay,10000);const key=Symbol();clocks.set(key,fn);return key;},
  clearTimeout(key){clocks.delete(key);}
});
vm.runInContext(archiveSource.slice(archiveSource.indexOf('let archiveDatabase'),archiveSource.indexOf('export async function loadArchive')),archiveOpenContext);
let opening=archiveOpenContext.openArchiveDatabase();
assert.equal(archiveOpenContext.openArchiveDatabase(),opening);
calls[0].onblocked();
await assert.rejects(opening,/archive-database-blocked/);
assert.equal(clocks.size,0);
opening=archiveOpenContext.openArchiveDatabase();
assert.equal(calls.length,2);
let closed=0;
calls[0].result={close:()=>closed++};
calls[0].onsuccess();
assert.equal(closed,1,'a late connection should not stay open or replace the active connection');
const db={close:()=>closed++};calls[1].result=db;calls[1].onsuccess();
assert.equal(await opening,db);assert.equal(clocks.size,0);
db.onversionchange();assert.equal(closed,2);
opening=archiveOpenContext.openArchiveDatabase();
[...clocks.values()][0]();
await assert.rejects(opening,{name:'TimeoutError'});
assert.equal(clocks.size,0);
opening=archiveOpenContext.openArchiveDatabase();
assert.equal(calls.length,4);
calls[3].result={close:()=>{}};calls[3].onsuccess();await opening;

// Chart context must not label a failed storage read as a verified absence.
updateProvenance(ui,{source:'selected broker',kind:'archive',closedAt:14400},[
  {minutes:240,kind:'pending'},{minutes:60,kind:'unavailable'},{minutes:1,kind:'missing'}
],tr,stamp,String);
assert.match(ui.context.children[0].textContent,/H4.*kontrol ediliyor/);
assert.match(ui.context.children[1].textContent,/H1.*okunamadı.*kapatıp aç/);
assert.match(ui.context.children[2].textContent,/M1.*mum yok/);
assert.doesNotMatch(ui.context.children.map(row=>row.textContent).join(' '),/undefined/);
