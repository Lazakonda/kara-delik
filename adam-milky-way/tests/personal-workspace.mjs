import assert from 'node:assert/strict';
import {createPersonalClient,mergePersonalWatches,syncPersonalWatches,validatePersonalFeed} from '../src/personal-workspace.js';
import {freezeTradePlan} from '../src/trade-follow.js';
const at=1800000000;
const row=(symbol,entry=100)=>({savedAt:at+10,plan:freezeTradePlan(symbol,'5',{source:'Kraken',closedAt:at,
  mode:'breakout',direction:1,entry,stop:entry-5,target:entry+10},12)});
const secret='owner-test-'.padEnd(40,'x'), calls=[];
const remote=[row('BTC/USD'),row('ETH/USD')];
const local=[row('BTC/USD',102),row('SOL/USD')];
const fixtures={
 '/api/v1/watch':{revision:8,items:remote},
 '/api/v1/feed':{source:'MT5',symbol:'XAU/USD',interval:5,brokerSymbol:'XAUUSDm',
   series:[[at,100,102,99,101],[at+300,101,102,100,101.5]]},
};
const compare=new Map(mergePersonalWatches(remote,local).items.map(x=>[x.plan.symbol,x.plan.entry]));
assert.deepEqual([...compare],[['BTC/USD',100],['ETH/USD',100],['SOL/USD',100]]);
assert.equal(mergePersonalWatches(remote,local).skipped,1);
for(const url of ['http://example.com','https://user:password@example.com','https://example.com/app','https://example.com/?key=a']){
  assert.throws(()=>createPersonalClient(url,secret),/setup/);
}
assert.throws(()=>createPersonalClient('https://example.com','short'),/setup/);
const client=createPersonalClient('https://owner.test',secret,async (url,opts)=>{
  calls.push({url:String(url),opts});
  if(opts.method==='PUT')return new Response(null,{status:204});
  return Response.json(fixtures[url.pathname]);
});
const result=await syncPersonalWatches(client,local);
assert.equal(result.uploaded,1);assert.equal(result.incoming.length,2);
assert.equal(calls[0].opts.redirect,'error');assert.equal(calls[0].opts.credentials,'omit');
assert.equal(calls[0].opts.headers.Authorization,'Bearer '+secret);
assert.equal(JSON.parse(calls[1].opts.body).revision,8);
assert(!calls.some(c=>c.url.includes(secret)));
assert.equal(validatePersonalFeed(await client.feed('XAU/USD','5'),'XAU/USD','5',at+600).brokerSymbol,'XAUUSDm');
const feed=fixtures['/api/v1/feed'];
assert.throws(()=>validatePersonalFeed(feed,'XCU/USD','5',at+600),/feed/);
assert.throws(()=>validatePersonalFeed(feed,'XAU/USD','5',at+599),/feed/);
assert.throws(()=>validatePersonalFeed(feed,'XAU/USD','5',at+4000),/404/);
assert.throws(()=>validatePersonalFeed({...feed,series:[...feed.series].reverse()},'XAU/USD','5',at+600),/feed/);
const conflict=createPersonalClient('https://owner.test',secret,async (url,opts)=>opts.method==='PUT'?
  new Response(null,{status:409}):Response.json(fixtures[url.pathname]));
await assert.rejects(syncPersonalWatches(conflict,local),/409/);
console.log('Private workspace: HTTPS and in-tab key, isolated no-redirect requests, additive watch sync, revision conflict, exact MT5 identity and closed fresh UTC candles passed.');

const {syncPersonalJournal}=await import('../src/personal-workspace.js');
const {makeJournalBackup}=await import('../src/journal-backup.js');
const note=(id,content)=>({id,source:'CSV',symbol:'XAU/USD',time:at,interval:'5m',note:content});
const journalRemote=makeJournalBackup([note('j1','Server note')],{});
const journalLocal=makeJournalBackup([note('j1','Local conflicting note'),note('j2','Second device note')],{});
let synced;
const j=await syncPersonalJournal({
  journal:async()=>({revision:4,journal:journalRemote}),
  saveJournal:async payload=>{synced=payload;},
},journalLocal);
assert.equal(j.uploaded,1);assert.equal(j.conflicts,1);assert.equal(synced.revision,4);
assert.equal(synced.journal.entries.find(x=>x.id==='j1').note,'Server note');
assert.equal(synced.journal.entries.find(x=>x.id==='j2').note,'Second device note');
assert.throws(()=>validatePersonalFeed({...feed,brokerSymbol:'COPPERUSDT'},'XAU/USD','5',at+600),/feed/);

const byteLimit=1_500_000, encode=value=>new TextEncoder().encode(value);
const localReply=response=>createPersonalClient('https://fixture.invalid',secret,async()=>response).watch();
const declaration=new Response('{"revision":0,"items":[]}',{headers:{'Content-Length':String(byteLimit+1)}});
await assert.rejects(localReply(declaration),/service/,'an over-limit declaration is rejected before decoding');
const good=encode(JSON.stringify({revision:0,items:[],note:'çağrı'}));
const split=good.indexOf(0xc3)+1;
assert(split>0);
const utf8Stream=new ReadableStream({start(controller){
  controller.enqueue(good.subarray(0,split));
  controller.enqueue(good.subarray(split));
  controller.close();
}});
assert.equal((await localReply(new Response(utf8Stream))).note,'çağrı');
const envelope='{"note":""}';
const noteSize=(byteLimit-encode(envelope).length);
const atLimit=new Response(JSON.stringify({note:'a'.repeat(noteSize)}));
assert.equal((await localReply(atLimit)).note.length,noteSize);
let cancelled=false;
const beyond=new ReadableStream({
  start(controller){
    controller.enqueue(encode(JSON.stringify({note:'ş'.repeat(Math.ceil(noteSize/2))+'a'})));
  },
  cancel(){cancelled=true;},
});
await assert.rejects(localReply(new Response(beyond,{headers:{'Content-Length':'100'}})),/service/);
assert(cancelled,'the stream is cancelled immediately if decoded bytes cross the limit');
console.log('Private workspace response limit is enforced before decoding and cancels the stream at the byte boundary.');
