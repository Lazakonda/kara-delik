import assert from 'node:assert/strict';
import {parseOpenMarketCandle} from '../src/market.js';
const start = 1_704_067_200;
const current = {openTime:start,open:100,high:102,low:99,close:101,isOpen:true};
const expired = {...current,openTime:start-300};
const future = {...current,openTime:start+300};
const malformed = {...current,high:98};
const conflict = {...current,close:100};
const normalized = [start,100,102,99,101];
const read = bars=>parseOpenMarketCandle({bars},5,false,start+12);
for(const rows of [[expired,current],[current,expired],[future,current],[malformed,current],[current,{...current}],[{...current,isOpen:false},current]]){
  assert.deepEqual(read(rows),normalized);
}
for(const rows of [[current,conflict],[conflict,current],[expired,future],[malformed]]){
  assert.equal(read(rows),null);
}
console.log('Biquote open-candle ordering, duplicate integrity and current interval verified.');
