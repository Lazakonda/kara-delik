import assert from 'node:assert/strict';
import {refreshScanResult,scanOverview,scanResultStage,scanRowExpiry} from '../src/trade-desk.js';
const at=1800010000;
const clean={symbol:'BTC/USD',interval:'5',source:'Kraken',closedAt:at,kind:'scenario',mode:'breakout',entry:100,stop:98,target:108};
const proof={status:'eligible',cost:5,expiresAt:at+250,execution:{ratio:2}};
const rows=[{...clean,confirmation:proof},{...clean,confirmation:{...proof,status:'unproven'}},clean,
 {...clean,confirmation:{...proof,status:'unproven',execution:undefined}},{...clean,kind:'none'},{kind:'gap'}];
const all=scanOverview(rows);
assert.deepEqual(all.counts,{all:6,confirmed:1,technical:1,waiting:1,blocked:1,none:1,data:1});
for(const key of ['confirmed','technical','waiting','blocked','none','data']){
 const part=scanOverview(rows,key);
 assert.equal(part.visible.length,1);assert.equal(scanResultStage(part.visible[0]),key);assert.deepEqual(part.counts,all.counts);
}
assert.equal(scanRowExpiry(clean),at+420);
assert.equal(scanResultStage(refreshScanResult(rows[0],{now:at+249,cost:5})),'confirmed');
const past=refreshScanResult({...rows[0],mode:undefined},{now:at+250,cost:5});
assert.equal(scanResultStage(past),'blocked');assert.equal(past.confirmation.reason,'window');assert.equal(past.confirmation.execution,undefined);
assert.equal(scanResultStage(refreshScanResult(rows[0],{now:at+249,cost:8})),'blocked');
const old=refreshScanResult(rows[0],{now:at+420,online:true});
assert.equal(old.kind,'scan-expired');assert(!('confirmation' in old));assert(!('entry' in old));assert(!('mode' in old));
const offline=refreshScanResult(rows[0],{now:at+5,online:false});
assert.equal(offline.kind,'offline');assert(!('entry' in offline));
assert.equal(refreshScanResult(rows[5],{now:at+1000}).kind,'gap');
console.log('Scanner filters retain full counts; stale and offline rows lose execution levels; expired evidence cannot promote an entry.');
