import assert from 'node:assert/strict';
import {expiredScanMarkets,refreshScanResult,scanRetriableMarkets,scanShortlist} from '../src/trade-desk.js';
const at=1800000000, settings={levelMode:'adaptive',horizon:12};
const samples=[
  {symbol:'BTC/USD',kind:'scenario',source:'Kraken',closedAt:at-300,interval:'5',scanSettings:settings,
    adaptiveRead:{trial:'active',levels:{entry:100,stop:97,target:110},remainingRatio:3}},
  {symbol:'ETH/USD',kind:'none',source:'Kraken',closedAt:at,interval:'5',scanSettings:settings},
  {symbol:'XAU/USD',kind:'closed',source:'biquote',sessionCheckedAt:(at+1)*1000},
  {symbol:'EUR/USD',kind:'unavailable',source:'biquote',issue:'timeout'},
  {symbol:'SOL/USD',kind:'unavailable',source:'Kraken',issue:'limit-deferred'},
];
const refresh=(now,input={})=>samples.map(row=>refreshScanResult(row,{now,...settings,...input}));
const fresh=refresh(at+1);
assert.equal(scanShortlist(fresh).length,1);
assert.deepEqual(expiredScanMarkets(fresh),[]);
const older=refresh(at+120);
assert.equal(scanShortlist(older).length,0);
assert.deepEqual(expiredScanMarkets(older),['BTC/USD']);
assert.deepEqual(scanRetriableMarkets(older),['EUR/USD']);
assert.deepEqual(expiredScanMarkets(older,false),[]);
assert.deepEqual(expiredScanMarkets(refresh(at+120,{levelMode:'standard'})),[]);
assert.deepEqual(expiredScanMarkets(refresh(at+120,{online:false}),false),[]);
assert.deepEqual(expiredScanMarkets([...older,...older]),['BTC/USD']);
console.log('Scan snapshot: outdated, fresh, closed, deferred, and failed rows stay separate.');
