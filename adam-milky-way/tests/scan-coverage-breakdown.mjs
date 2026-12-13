import assert from 'node:assert/strict';
import {scanCoverageBreakdown as split} from '../src/trade-desk.js';
const rows=[{symbol:'BTC',kind:'scenario'},{symbol:'XAU',kind:'closed'},{symbol:'ETH',kind:'gap'},
  {symbol:'EUR',kind:'unavailable',issue:'limit-deferred'},{symbol:'XAU',kind:'session-expired'}];
assert.deepEqual(split(rows,5),{total:5,checked:3,assessed:1,unavailable:2,pending:2,closed:0,issues:2});
assert.deepEqual(split(rows.slice(0,4),5),{total:5,checked:3,assessed:1,unavailable:2,pending:2,closed:1,issues:1});
assert.equal(split([{symbol:'A',kind:'closed',issue:'connection-deferred'}],1).closed,0);
console.log('Scanner totals separate verified current closures, data issues, assessed markets and pending work.');
