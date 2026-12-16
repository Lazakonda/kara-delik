import assert from 'node:assert/strict';
import {scanCoverageBreakdown as split,scanSummary,scanAuditSnapshot,scanRetriableMarkets} from '../src/trade-desk.js';
const rows=[{symbol:'BTC',kind:'scenario'},{symbol:'XAU',kind:'closed'},{symbol:'ETH',kind:'gap'},
  {symbol:'EUR',kind:'unavailable',issue:'limit-deferred'},{symbol:'XAU',kind:'session-expired'}];
assert.deepEqual(split(rows,5),{total:5,checked:3,assessed:1,unavailable:2,pending:2,closed:0,awaitingClose:0,expiredAssessments:0,issues:2,deferred:1,notStarted:1});
assert.deepEqual(split(rows.slice(0,4),5),{total:5,checked:3,assessed:1,unavailable:2,pending:2,closed:1,awaitingClose:0,expiredAssessments:0,issues:1,deferred:1,notStarted:1});
assert.equal(split([{symbol:'A',kind:'closed',issue:'connection-deferred'}],1).closed,0);
console.log('Scanner totals separate verified current closures, data issues, assessed markets and pending work.');

const mixed=[
  ...Array.from({length:4},(_,i)=>({symbol:'assessed-'+i,kind:'none'})),
  ...Array.from({length:3},(_,i)=>({symbol:'closed-'+i,kind:'closed'})),
  ...Array.from({length:2},(_,i)=>({symbol:'waiting-'+i,kind:'reopened-awaiting'})),
  ...Array.from({length:2},(_,i)=>({symbol:'deferred-'+i,kind:'reopened-awaiting',issue:'limit-deferred'})),
  ...Array.from({length:153},(_,i)=>({symbol:'issue-'+i,kind:'gap'})),
];
const tr=(_,s)=>s;
assert.deepEqual(split(mixed,167),{total:167,checked:162,assessed:4,unavailable:158,pending:5,closed:3,awaitingClose:2,expiredAssessments:0,issues:153,deferred:2,notStarted:3});
assert.match(scanSummary(mixed,tr),/Piyasa kapalı: 3 · Seans açıldı, mum kapanışı bekliyor: 2 · Veri sorunu: 153 · Tarama bekliyor: 2/);
const snapshot=scanAuditSnapshot(mixed,{total:167,style:'fast'});
assert.deepEqual(snapshot.coverageDetail,{closed:3,awaitingClose:2,dataIssues:153,deferred:2,notStarted:3});
assert.equal(snapshot.reasons['session-open'],2);
assert.equal(snapshot.coverage.pending,snapshot.coverageDetail.deferred+snapshot.coverageDetail.notStarted);
assert.equal(split([{symbol:'XAU',kind:'unavailable',issue:'cancelled'},{symbol:'XAU',kind:'none'}],2).deferred,0);
assert.equal(split([],167).notStarted,167);
assert.equal(snapshot.coverage.unavailable,3+2+153);
assert.doesNotMatch(scanSummary([{symbol:'XAU',kind:'reopened-awaiting'}],tr),/Veri sorunu/);

const retryRows=[
  {symbol:'XAU/USD',kind:'reopened-awaiting'},
  {symbol:'ETH/USD',kind:'closed'},
  {symbol:'BTC/USD',kind:'unavailable',issue:'timeout'},
];
assert.deepEqual(scanRetriableMarkets(retryRows),['BTC/USD']);
assert.deepEqual(scanRetriableMarkets(retryRows,false),[]);
assert.deepEqual(scanRetriableMarkets([{...retryRows[0],kind:'unavailable',issue:'timeout'}]),['XAU/USD']);
