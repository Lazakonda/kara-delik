import assert from 'node:assert/strict';
import { buildResearchReport } from '../src/research-review.js';
const rows=Array.from({length:900},(_,i)=>{
  const base=100+[0,1,2,3,4,5,6,7,8,9,9,8][i%12];
  return [60*(i+1),base,base+.5,base-.5,base];
});
const options={symbol:'TEST/USD',source:'fixture',interval:1,mode:'range-up',horizon:12,cost:{total:9}};
const original=buildResearchReport(rows,options);
const changed=rows.map((row,i)=>i<630?row:[row[0],...row.slice(1).map(n=>n+1000)]);
const second=buildResearchReport(changed,options);
assert(original.periods.earlier.cases.length>0 && original.periods.later.cases.length>0);
assert.deepEqual(original.periods.earlier,second.periods.earlier);
for(const period of [original.periods.earlier,original.periods.later]){
 for(const row of period.cases){
  assert(row.anchor>=period.dates[0]);
  assert(row.finish<=period.dates[1]);
 }
}
console.log('Chronological split regression: changing holdout prices cannot change earlier cases, and neither period borrows outcome candles.');
