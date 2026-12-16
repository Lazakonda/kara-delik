import assert from 'node:assert/strict';
import {refreshScanResult,scanOverview,scanSummary,scanAuditSnapshot,scanResultStage,scanRowExpiry} from '../src/trade-desk.js';
const at=1800010000;
const clean={symbol:'BTC/USD',interval:'5',source:'Kraken',closedAt:at,kind:'scenario',mode:'breakout',entry:100,stop:98,target:108};
const proof={status:'eligible',cost:5,expiresAt:at+250,execution:{ratio:2}};
const rows=[{...clean,confirmation:proof},{...clean,confirmation:{...proof,status:'unproven'}},clean,
 {...clean,confirmation:{...proof,status:'unproven',execution:undefined}},{...clean,kind:'none'},{kind:'gap'},{...clean,kind:'none',adaptiveReason:'cost-impossible'}];
const all=scanOverview(rows);
assert.deepEqual(all.counts,{all:7,confirmed:1,technical:1,waiting:1,blocked:1,none:1,data:1,cost:1});
for(const key of ['confirmed','technical','waiting','blocked','none','data','cost']){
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

const tr=(_en,t)=>t;
assert.equal(scanSummary([{kind:'closed'},{kind:'closed'},{kind:'unavailable',issue:'limit-deferred'},{kind:'stale'},{kind:'none'}],tr),
  'Değerlendirilen: 1/5 · Kurulum yok: 1 · Piyasa kapalı: 2 · Veri sorunu: 1 · Tarama bekliyor: 1');
assert.equal(scanSummary([{kind:'closed'}],tr),'Değerlendirilen: 0/1 · Piyasa kapalı: 1');
assert.match(scanSummary(rows,(en,tr)=>tr),/Kurulum yok: 1.*Masraf nedeniyle elendi: 1/);
const configured={...rows[0],scanSettings:{horizon:12,levelMode:'adaptive'}};
assert.equal(refreshScanResult(configured,{now:at+100,horizon:24,levelMode:'adaptive'}).kind,'scan-settings-changed');
assert.equal(refreshScanResult(configured,{now:at+100,horizon:12,levelMode:'standard'}).kind,'scan-settings-changed');
assert.equal(refreshScanResult(configured,{now:at+100,horizon:12,levelMode:'adaptive',cost:5}).confirmation,proof);

const receipt=scanAuditSnapshot([
  {symbol:'BTC/USD',source:'Kraken',kind:'scenario',closedAt:1800000000,entry:100,stop:99,candles:[[1]]},
  {symbol:'XAU/USD',source:'biquote',kind:'closed',sessionCheckedAt:1800000060000},
  {symbol:'EUR/USD',kind:'unavailable',issue:'timeout'},
],{style:'fast',total:4,now:1800000060000});
assert.deepEqual(receipt.coverage,{total:4,checked:3,assessed:1,unavailable:2,pending:1});
assert.equal(receipt.items[0].lastCandleClose,'2027-01-15T08:00:00.000Z');
assert.equal(receipt.items[1].sessionCheckedAt,receipt.exportedAt);
assert.equal(receipt.items[2].issue,'timeout');
assert.equal(receipt.intervalMinutes,5);
assert.deepEqual(receipt.reasons,{closed:1,connection:1});
assert.doesNotMatch(JSON.stringify(receipt),/"entry"|"stop"|"candles"/);

const partial=scanAuditSnapshot([
  {symbol:'XAU/USD',kind:'closed'},
  {symbol:'XAU/USD',kind:'session-expired'},
  {symbol:'XAG/USD',kind:'closed'},
  {symbol:'EUR/USD',kind:'unavailable',issue:'limit-deferred'},
  {symbol:'BTC/USD',kind:'none'},
],{style:'fast',total:5});
assert.equal(partial.schema,receipt.schema,'The diagnostic change is additive');
assert.deepEqual(partial.coverage,{total:5,checked:3,assessed:1,unavailable:2,pending:2});
assert.deepEqual(partial.coverageDetail,{closed:1,awaitingClose:0,dataIssues:0,deferred:1,notStarted:1,expiredSessions:1});
assert.deepEqual(partial.reasons,{closed:1,pending:1,refresh:1});
assert.equal(partial.items.length,4);
assert.equal(partial.items.find(item=>item.symbol==='XAU/USD').reason,'refresh');
