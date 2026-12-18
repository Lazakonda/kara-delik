import assert from 'node:assert/strict';
import {fetchCalendarDay,mountCalendarRequest} from '../src/calendar-data-client.js';
const at=Date.parse('2026-12-18T12:00:00Z');
const result=await fetchCalendarDay('2026-12-18',{
 request:async(url,opts)=>{
  const u=new URL(url);assert.equal(u.host,'biquote.io');assert.equal(u.pathname,'/api/calendar');
  assert.equal(u.searchParams.get('from'),'2026-12-17T21:00:00.000Z');
  assert.equal(u.searchParams.get('to'),'2026-12-18T21:00:00.000Z');
  assert.equal(opts.signal,undefined);
  return {ok:true,json:async()=>[
   {id:'a',name:'First',countryCode:'TR',time:'2026-12-18T11:30:00Z',timeMode:'exact',actual:0,unit:'%'},
   {id:'b',name:'Second',countryCode:'US',time:'2026-12-18T13:30:00Z',timeMode:'tentative',actual:9,forecast:0},
   {id:'c',name:'Wrong date',countryCode:'US',time:'2026-12-18T21:00:00Z',timeMode:'exact'}
  ]};
 },now:()=>at
});
assert.equal(result.rows.length,2);
assert.equal(result.rows[0].actual,0);
assert.equal(result.rows[1].actual,null);
assert.equal(result.rows[1].forecast,0);
assert.equal(result.rows[1].clock,null);
const jobs=[],painted=[];
const flow=mountCalendarRequest({load:(day,signal)=>new Promise((resolve,reject)=>jobs.push({day,signal,resolve,reject})),paint:x=>painted.push(x),now:()=>at,timeout:20});
const a=flow.show('2026-12-18'),b=flow.show('2026-12-19');assert(jobs[0].signal.aborted);
jobs[0].resolve(result);await a;
jobs[1].resolve({rows:[]});await b;
assert.equal(painted.at(-1).day,'2026-12-19');
const c=flow.show('2026-12-19');
await new Promise(resolve=>setTimeout(resolve,35));
assert(jobs[2].signal.aborted);
assert.equal(painted.at(-1).status,'failed');assert.equal(painted.at(-1).previous.day,'2026-12-19');
const count=painted.length;jobs[2].resolve(result);await c;assert.equal(painted.length,count);
console.log('Calendar fixed route, day identity, null versus 0, expiry and late responses verified.');
