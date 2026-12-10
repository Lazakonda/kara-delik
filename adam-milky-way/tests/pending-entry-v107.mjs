import assert from 'node:assert/strict';
import {pendingEntryExplanation,chartTriggerLabel} from '../src/chart-entry-status.js';

const at=1800000000;
for(const interval of [5,60,240]){
 for(const direction of [-1,1]){
  const step=interval*60, level=direction>0?100:200;
  const plan={entry:level,direction,mode:'pullback',closedAt:at,horizon:12,interval};
  const fmt={phrase:(_,tr)=>tr,time:n=>String(n),price:n=>String(n)};
  const first=pendingEntryExplanation(plan,{observed:0,checkedAt:at+step-1},'waiting',fmt);
  assert.match(first,/Önce fiyatın şu seviyeye geri değmesi/);
  assert.match(first,new RegExp(direction>0?'üstünde kapanması':'altında kapanması'));
  assert(first.includes(String(at+step)));
  assert.match(first,/Açık mum teyit sayılmaz/);
  const later=pendingEntryExplanation(plan,{observed:1,checkedAt:at+step+1},'retested',fmt);
  assert(!later.includes('Önce'));
  assert(later.includes(String(at+2*step)));
  const overdue=pendingEntryExplanation(plan,{observed:0,checkedAt:at+step},'waiting',fmt);
  assert(overdue.includes('henüz veri kaynağından gelmedi'));
  assert.equal(pendingEntryExplanation(plan,{observed:0},'risk',fmt),null);
  assert.equal(chartTriggerLabel('waiting',fmt.phrase,plan),'Geri test bekleniyor');
 }
}
console.log('Pending descriptions distinguish a retest, later directional close and unavailable next candle for 5m/1h/4h, long and short.');
