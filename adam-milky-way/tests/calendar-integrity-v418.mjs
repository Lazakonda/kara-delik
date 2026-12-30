import assert from 'node:assert/strict';
import {economicRows} from '../src/economic-calendar.js';
import {fetchCalendarDay,mountCalendarRequest} from '../src/calendar-data-client.js';
const now=Date.parse('2026-12-30T16:00:00Z'), cap=512*1024, encoder=new TextEncoder();
const row={id:'valid',name:'Market report',countryCode:'US',time:'2026-12-30T12:00:00Z',timeMode:'exact',actual:0,forecast:1};
const invalid={...row,time:'2026-02-30T12:00:00Z'};
assert.deepEqual(economicRows([invalid],{dayKey:'2026-03-02',now}),[],'impossible date must not appear as another day');
for(const [time,dayKey] of [
 ['2025-02-29T08:00:00+03:00','2025-03-01'],
 ['2026-04-31T09:00:00Z','2026-05-01'],
 ['2026-12-29T24:00:00Z','2026-12-30'],
 ['2026-12-30T22:00:00+15:00','2026-12-30'],
 ['2026-12-30T22:00:00+14:30','2026-12-30']
])assert.deepEqual(economicRows([{...row,time}],{dayKey,now}),[],time);
const leap=[{...row,time:'2024-02-29T23:59:59.123456789+03:00'}];
assert.equal(economicRows(leap,{dayKey:'2024-02-29',now})[0].clock,'23:59');
assert.equal(economicRows([{...row,time:'2026-12-29T23:30:00-02:00'}],{dayKey:'2026-12-30',now})[0].clock,'04:30');
assert.equal(economicRows([row],{dayKey:'2026-12-30',now})[0].actual,0);
const load=(request,signal)=>fetchCalendarDay('2026-12-30',{request,signal,now:()=>now});
let cancelled=false;
const big=JSON.stringify([{...row,name:'x'.repeat(600*1024)}]);
await assert.rejects(load(async()=>new Response(new ReadableStream({
 start(c){c.enqueue(encoder.encode(big));c.close();},cancel(){cancelled=true;}
}),{headers:{'Content-Length':String(cap+1)}})),/Calendar response too large/);
assert(cancelled);
cancelled=false;
await assert.rejects(load(async()=>new Response(new ReadableStream({
 start(c){c.enqueue(new Uint8Array(cap));c.enqueue(Uint8Array.of(32));},cancel(){cancelled=true;}
}),{headers:{'Content-Length':'12'}})),/Calendar response too large/);
assert(cancelled);
await assert.rejects(load(async()=>new Response(Uint8Array.of(91,34,0xc3,0x28,34,93))),TypeError);
const controller=new AbortController();cancelled=false;
const ongoing=load(async()=>new Response(new ReadableStream({start(c){c.enqueue(encoder.encode('[{'));},cancel(){cancelled=true;}})),controller.signal);
const rejected=assert.rejects(ongoing,{name:'AbortError'});
await new Promise(r=>setTimeout(r,0));controller.abort();await rejected;assert(cancelled);
const full=Array.from({length:500},(_,i)=>({...row,id:String(i),name:'Event '+i+' '+ 'a'.repeat(140),unit:'%'}));
const result=await load(async()=>Response.json(full));
assert.equal(result.rows.length,200);assert(result.capped);
assert.equal((await load(async()=>Response.json([row]))).rows[0].actual,0);
const rendered=[];
const flow=mountCalendarRequest({load:(_day,signal)=>load(async()=>Response.json([row]),signal),paint:x=>rendered.push(x),now:()=>now});
await flow.show('2026-12-30');assert.equal(rendered.at(-1).status,'ready');
console.log('Calendar rejects impossible civil times and oversized/malformed bodies, supports cancellation, valid offsets, 500 rows and retry.');
