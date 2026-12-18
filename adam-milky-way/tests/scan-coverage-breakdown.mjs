import assert from 'node:assert/strict';
import {scanCoverageBreakdown as split,scanSummary,scanAuditSnapshot,scanRetriableMarkets} from '../src/trade-desk.js';
const rows=[{symbol:'BTC',kind:'scenario'},{symbol:'XAU',kind:'closed'},{symbol:'ETH',kind:'gap'},
  {symbol:'EUR',kind:'unavailable',issue:'limit-deferred'},{symbol:'XAU',kind:'session-expired'}];
assert.deepEqual(split(rows,5),{total:5,checked:3,assessed:1,unavailable:2,pending:2,closed:0,awaitingClose:0,expiredSessions:1,expiredAssessments:0,issues:1,deferred:1,notStarted:1});
assert.deepEqual(split(rows.slice(0,4),5),{total:5,checked:3,assessed:1,unavailable:2,pending:2,closed:1,awaitingClose:0,expiredSessions:0,expiredAssessments:0,issues:1,deferred:1,notStarted:1});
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
assert.deepEqual(split(mixed,167),{total:167,checked:162,assessed:4,unavailable:158,pending:5,closed:3,awaitingClose:2,expiredSessions:0,expiredAssessments:0,issues:153,deferred:2,notStarted:3});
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

// The same visible 4/167 result can mask a mix of short and broken windows.
// Preserve evidence in the downloadable record without exporting raw prices.
const {assessTradeCandidate,refreshScanResult}=await import('../src/trade-desk.js');
const base=1800000000, bars=Array.from({length:24},(_,i)=>[base-(24-i)*300,100,101,99,100]);
const sample=Array.from({length:167},(_,i)=>{
 const series=i<4?bars:i<104?bars.slice(-12):bars.filter((_,j)=>j!==16);
 return {symbol:'S'+i,...assessTradeCandidate({symbol:'S'+i,source:'biquote',series},'fast',base,{evaluate:false}),interval:'5'};
});
const record=scanAuditSnapshot(sample,{total:167,style:'fast',now:base*1000});
assert.equal(record.coverage.assessed,4);
assert.equal(record.coverageDetail.dataIssues,163);
assert.deepEqual(record.items[4].closedWindow,{closedCount:12,consecutiveCount:12,requiredCount:24,breaks:0,missing:0,interruption:null,
 earliestCompleteClose:new Date((base+12*300)*1000).toISOString()});
assert.equal(record.items[104].closedWindow.closedCount,23);
assert.equal(record.items[104].closedWindow.consecutiveCount,7);
assert.equal(record.items[104].closedWindow.interruption,'gap');
assert.equal(record.items[104].closedWindow.missing,1);
const aged=scanAuditSnapshot([refreshScanResult(sample[0],{now:base+430})],{now:(base+430)*1000});
assert.equal(aged.items[0].state,'scan-expired');
assert.equal(aged.items[0].closedWindow.consecutiveCount,24,'last measured window is retained even after it expires');
assert.equal(aged.coverage.assessed,0);
assert.equal(scanAuditSnapshot([{symbol:'NO-CANDLES',kind:'unavailable',issue:'timeout'}]).items[0].closedWindow,undefined);
assert.doesNotMatch(JSON.stringify(record.items),/"(?:candles|series|entry|stop|target|open|high|low|close)"\s*:/);

// Expired session verification is not a failed market data read. The same
// 4/167 headline can be dominated by closed-session observations that aged.
const manyExpired=[
  ...Array.from({length:4},(_,i)=>({symbol:'OK'+i,kind:'none'})),
  ...Array.from({length:147},(_,i)=>refreshScanResult({symbol:'CLOSED'+i,kind:'closed',source:'biquote',
    sessionCheckedAt:(base-180)*1000},{now:base})),
  ...Array.from({length:16},(_,i)=>({symbol:'GAP'+i,kind:'gap',source:'biquote'})),
];
const separated=scanAuditSnapshot(manyExpired,{total:167,style:'fast',now:base*1000});
assert.deepEqual(separated.coverage,{total:167,checked:167,assessed:4,unavailable:163,pending:0});
assert.equal(separated.coverageDetail.dataIssues,16,'old session marks are not candle problems');
assert.equal(separated.coverageDetail.expiredSessions,147);
assert.equal(separated.coverageDetail.closed,0,'old marks must not count as currently closed');
assert.match(scanSummary(manyExpired,tr),/Seansı yeniden doğrulanacak: 147 · Veri sorunu: 16/);

// An aggregate 1/6 cannot tell whether a provider was down, awaiting
// a session, or simply not queried. Attribute the complete frozen scope
// without creating fake observations for unstarted markets.
const coverageCatalog=['COIN','GOLD','COPPER','SILVER','UNMAPPED','FX'];
const auditOptions={style:'fast',total:coverageCatalog.length,catalog:coverageCatalog,
  sourceFor:s=>s==='COIN'?'Kraken':s==='UNMAPPED'?'arbitrary-name':'biquote'};
const providerRows=[
  {symbol:'COIN',source:'Kraken',kind:'none'},
  {symbol:'GOLD',source:'biquote',kind:'closed'},
  {symbol:'SILVER',source:'biquote',kind:'unavailable',issue:'limited'},
  {symbol:'FX',source:'biquote',kind:'gap'},
];
const providerAudit=scanAuditSnapshot(providerRows,auditOptions);
assert.deepEqual(providerAudit.notStartedSymbols,[
  {symbol:'COPPER',expectedSource:'biquote'},{symbol:'UNMAPPED',expectedSource:null}
]);
assert.deepEqual(providerAudit.coverageBySource,{
  Kraken:{total:1,checked:1,assessed:1,unavailable:0,pending:0,closed:0,awaitingClose:0,expiredSessions:0,expiredAssessments:0,issues:0,deferred:0,notStarted:0},
  biquote:{total:4,checked:2,assessed:0,unavailable:2,pending:2,closed:1,awaitingClose:0,expiredSessions:0,expiredAssessments:0,issues:1,deferred:1,notStarted:1},
  unknown:{total:1,checked:0,assessed:0,unavailable:0,pending:1,closed:0,awaitingClose:0,expiredSessions:0,expiredAssessments:0,issues:0,deferred:0,notStarted:1}
});
assert.deepEqual(providerAudit.coverage,scanAuditSnapshot(providerRows,{total:6}).coverage);
assert.equal(providerAudit.items.some(r=>r.symbol==='COPPER'||r.symbol==='UNMAPPED'),false);
assert.equal(scanAuditSnapshot(providerRows,{...auditOptions,catalog:coverageCatalog.slice(0,5)}).coverageBySource,undefined);

const {adamScanCoverageDataReasons}=await import('../src/trade-desk.js');
const directReasons=adamScanCoverageDataReasons([...mixed,{symbol:'issue-0',kind:'none'},{symbol:'last',kind:'scan-expired',scanCheck:{state:'scenario'}},{symbol:'session',kind:'session-expired'}]);
assert.deepEqual(directReasons,{candles:152},'Do not count recorded closure, expiry, deferred, or an old duplicate as actual data failure.');

const {adamScanSymbolStatus}=await import('../src/trade-desk.js');
assert.deepEqual(adamScanSymbolStatus([
 {symbol:'BTC/USD',kind:'gap',source:'Kraken'},
 {symbol:'XAU/USD',kind:'reopened-awaiting',source:'secret'},
 {symbol:'BTC/USD',kind:'none',source:'Kraken'},
 {symbol:'EUR/USD',kind:'adaptive-context',source:'biquote'},
 {symbol:'NZD/USD',kind:'unavailable',issue:'limit-deferred'},
 {symbol:'USD/JPY',kind:'scan-expired',scanCheck:{state:'scenario'}},
],['BTC/USD','XAU/USD','EUR/USD','USD/JPY','NZD/USD','BRN']),[
 {symbol:'BTC/USD',code:'checked',source:'Kraken'},
 {symbol:'XAU/USD',code:'session-open'},
 {symbol:'EUR/USD',code:'context',source:'biquote'},
 {symbol:'USD/JPY',code:'expired'},
 {symbol:'NZD/USD',code:'deferred'},
 {symbol:'BRN',code:'not-started'},
]);

const contextRows=adamScanSymbolStatus([
 {symbol:'EUR/USD',kind:'adaptive-context',source:'biquote',contextIssue:'context-limit-deferred'},
 {symbol:'XAU/USD',kind:'adaptive-context',source:'biquote',adaptiveCoverage:{issue:'overlap'}},
 {symbol:'USD/JPY',kind:'adaptive-context',source:'biquote',adaptiveCoverage:{issue:'conflict'}},
 {symbol:'GBP/USD',kind:'adaptive-context',source:'biquote',contextIssue:'timeout'},
],['EUR/USD','XAU/USD','USD/JPY','GBP/USD']);
assert.deepEqual(contextRows.map(row=>row.contextDetail),['provider-limit','overlap','conflict','connection']);
const contextReceipt=scanAuditSnapshot([{symbol:'EUR/USD',source:'biquote',kind:'adaptive-context',
 contextIssue:'context-limit-deferred', series:[[1,11,12,10,11]],unexpected:'sensitive'}],{style:'fast',catalog:['EUR/USD','XAU/USD'],total:2});
assert.equal(contextReceipt.items[0].contextDetail,'provider-limit');
assert.deepEqual(contextReceipt.notStartedSymbols.map(row=>row.symbol),['XAU/USD']);
assert.doesNotMatch(JSON.stringify(contextReceipt),/sensitive|series|"target"|"entry"/);
