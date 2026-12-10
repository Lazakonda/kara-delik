import assert from 'node:assert/strict';
import { test } from 'node:test';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { once } from 'node:events';
import { pathToFileURL } from 'node:url';
import { createPersonalServer, readPersonalConfig } from './server.mjs';

const source = process.env.ADAM_TEST_SITE_SRC ? name=>pathToFileURL(path.join(process.env.ADAM_TEST_SITE_SRC,name)).href :
  name=>new URL('../../src/'+name,import.meta.url).href;
const {cleanTradeWatchItems}=await import(source('trade-watch.js'));
const {freezeTradePlan}=await import(source('trade-follow.js'));
const {parseJournalBackup,makeJournalBackup}=await import(source('journal-backup.js'));
const origin='https://example.github.io';
const owner='a'.repeat(64), writer='b'.repeat(64);
const epoch=1740000000;
const config = dir => readPersonalConfig({ADAM_OWNER_TOKEN:owner,ADAM_FEED_WRITER_TOKEN:writer,ADAM_ORIGIN:origin,
  ADAM_RUNTIME_DIR:dir,ADAM_PORT:'0',ADAM_XAU_BROKER_SYMBOL:'XAUUSD.pro', ADAM_XCU_BROKER_SYMBOL:'XCUUSD.pro'});
const plan=freezeTradePlan('BTC/USD','5',{source:'Kraken',closedAt:epoch-300,mode:'breakout',direction:1,
  entry:100,stop:95,target:112},12);
const row={plan,savedAt:epoch,lastOutcome:null};
const watched='/api/v1/watch';
const feed='/api/v1/feed';
const gold=feed+'?symbol=XAU%2FUSD&interval=5';
const requestBody={symbol:'XAU/USD',interval:5,brokerSymbol:'XAUUSD.pro',series:[
  [epoch-600,100,102,98,101], [epoch-300,101,103,99,102],
]};
async function start(settings,now,push,validateJournalBackup) {
  const {server,port,host,readWatch}=await createPersonalServer({config:settings,cleanTradeWatchItems,now,push,validateJournalBackup});
  server.listen(port,host);
  await once(server,'listening');
  return {server,readWatch,url:'http://'+host+':'+server.address().port,close:()=>new Promise(resolve=>server.close(resolve))};
}

test('owner watch, broker writer ingress, stale/error and restart behaviour',async()=>{
  const directory=await fs.mkdtemp(path.join(await fs.realpath(os.tmpdir()),'adam-personal-test-'));
  let now=epoch*1000, app;
  try {
    app=await start(config(directory),()=>now);
    const send=(route,{token=owner,method='GET',body,headers={}}={})=>fetch(app.url+route,{method,headers:{
      ...(token?{Authorization:'Bearer '+token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{}),...headers,
    },body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body)});
    const outcome=async(route,options,status)=>{const result=await send(route,options);assert.equal(result.status,status);return result.json()};
    const cors=await send(watched,{method:'OPTIONS',token:null,headers:{Origin:origin,
      'Access-Control-Request-Method':'PUT','Access-Control-Request-Headers':'authorization,content-type'}});
    assert.equal(cors.status,204);
    assert.equal(cors.headers.get('access-control-allow-origin'),origin);
    assert.equal(cors.headers.get('access-control-allow-credentials'),null);
    assert.equal((await send(watched,{method:'OPTIONS',token:null,headers:{Origin:origin,
      'Access-Control-Request-Method':'PUT','Access-Control-Request-Headers':'authorization,secret'}})).status,403);
    assert.equal((await send(watched,{headers:{Origin:'null'}})).status,403);
    assert.equal((await send(watched,{headers:{Origin:'https://evil.example'}})).headers.get('access-control-allow-origin'),null);
    assert.equal((await send(watched,{headers:{Origin:origin}})).headers.get('cache-control'),'no-store');
    assert.deepEqual(await outcome(watched,{method:'PUT',token:null,body:'not even json'},401),{error:'unauthorized'});
    assert.equal((await send(watched,{token:writer})).status,401);
    assert.deepEqual(await outcome(watched,{},200),{revision:0,items:[]});
    assert.equal((await send(watched,{method:'PUT',body:{revision:0,items:[row],credential:'excluded'}})).status,400);
    assert.equal((await send(watched,{method:'PUT',body:{revision:0,items:[{}]}})).status,400);
    assert.equal((await send(watched,{method:'PUT',body:{revision:0,items:[row]},headers:{'Content-Type':'text/plain'}})).status,415);
    assert.equal((await send(watched,{method:'PUT',body:'x'.repeat(100000)})).status,413);
    const writes=await Promise.all([0,1].map(()=>send(watched,{method:'PUT',body:{revision:0,items:[row]}})));
    assert.deepEqual(writes.map(x=>x.status).sort(),[200,409]);
    assert.equal((await fs.stat(path.join(directory,'watch.json'))).mode&0o777,0o600);
    const latest=await outcome(watched,{},200);
    assert.equal(latest.revision,1);
    assert.deepEqual(await app.readWatch(),latest);
    assert.equal(latest.items[0].plan.symbol,'BTC/USD');
    assert.deepEqual(await outcome(watched,{method:'PUT',body:{revision:1,items:latest.items}},200),latest);

    assert.deepEqual(await outcome(gold,{},404),{error:'feed-unavailable'});
    assert.equal((await send(feed,{method:'POST',token:owner,body:requestBody})).status,401);
    assert.equal((await send(gold,{token:writer})).status,401);
    const submitted=await outcome(feed,{method:'POST',token:writer,body:requestBody},200);
    assert.deepEqual(submitted,{accepted:2,lastClosedAt:epoch,source:'MT5'});
    const snapshot=await outcome(gold,{},200);
    assert.deepEqual(snapshot.series,requestBody.series);
    assert.equal(snapshot.interval,'5');
    assert.equal(snapshot.source,'MT5');
    assert.equal(snapshot.lastClosedAt,epoch);
    assert.equal(snapshot.receivedAt,epoch);
    assert.equal(snapshot.stale,false);
    assert.equal((await send(feed+'?symbol=XAU%2FUSD&interval=H1')).status,404);
    assert.equal((await send(gold+'&interval=5')).status,400);
    for(const body of [
      {...requestBody,symbol:'BTC/USD'},
      {...requestBody,brokerSymbol:'incorrect'},
      {...requestBody,interval:1},
      {...requestBody,login:'do not collect this'},
      {...requestBody,series:[...requestBody.series,[epoch,100,102,99,101]]},
      {...requestBody,series:[requestBody.series[0],requestBody.series[0]]},
      {...requestBody,series:[[epoch-600,100,99,98,101]]},
      {...requestBody,series:Array.from({length:301},(_,i)=>[epoch-(302-i)*300,100,102,98,101])},
    ]) assert.equal((await send(feed,{method:'POST',token:writer,body})).status,400);
    assert.equal((await send(feed,{method:'POST',token:writer,body:{...requestBody,series:requestBody.series.slice(0,1)}})).status,409);
    const copper={symbol:'XCU/USD',interval:'H1',brokerSymbol:'XCUUSD.pro',series:[[epoch-3600,100,102,98,101]]};
    assert.equal((await send(feed,{method:'POST',token:writer,body:copper})).status,200);
    assert.equal((await outcome(feed+'?symbol=XCU%2FUSD&interval=60',{},200)).brokerSymbol,'XCUUSD.pro');

    await app.close(); app=await start(config(directory),()=>now);
    assert.deepEqual(await outcome(watched,{},200),latest);
    assert.equal((await outcome(gold,{},200)).receivedAt,epoch);
    now+=901000;
    assert.deepEqual(await outcome(gold,{},404),{error:'feed-stale'});
    await fs.writeFile(path.join(directory,'watch.json'),'corrupt',{mode:0o600});
    assert.deepEqual(await outcome(watched,{},503),{error:'storage-unavailable'});
    assert.deepEqual(await outcome(watched,{method:'PUT',body:{revision:0,items:[]}},503),{error:'storage-unavailable'});
    assert.equal(await fs.readFile(path.join(directory,'watch.json'),'utf8'),'corrupt');
    assert.deepEqual((await fs.readdir(directory)).filter(name=>name.startsWith('.')),[]);
  } finally {
    await app?.close();
    await fs.rm(directory,{recursive:true,force:true});
  }
});

test('startup is explicit, loopback and outside the repo',async()=>{
  const directory=await fs.mkdtemp(path.join(await fs.realpath(os.tmpdir()),'adam-personal-invalid-'));
  try {
    const valid=config(directory);
    for(const invalid of [
      {...valid,origin:undefined},{...valid,origin:'*'},{...valid,origin:origin+'/'},
      {...valid,ownerToken:'short'},{...valid,feedWriterToken:owner},
      {...valid,host:'0.0.0.0'},{...valid,runtimeDir:'./repo'},{...valid,brokerSymbols:{'XAU/USD':'XAUUSD'}},
    ]) await assert.rejects(createPersonalServer({config:invalid,cleanTradeWatchItems}));
    await assert.rejects(createPersonalServer({config:valid,cleanTradeWatchItems,repoDir:path.dirname(directory)}),/runtime-inside-repo/);
    const site=path.join(directory,'app'), sibling=path.join(directory,'private-data');
    await fs.mkdir(site,{mode:0o700});
    await fs.mkdir(sibling,{mode:0o700});
    await fs.writeFile(path.join(directory,'.git'),'test checkout marker');
    await assert.rejects(createPersonalServer({config:config(sibling),cleanTradeWatchItems,repoDir:site}),/runtime-inside-repo/);
    await fs.chmod(directory,0o755);
    await assert.rejects(createPersonalServer({config:valid,cleanTradeWatchItems}),/runtime-not-private/);
  } finally {await fs.rm(directory,{recursive:true,force:true});}
});


test('push controller only receives authorized validated input and no subscription leaks back',async()=>{
  const directory=await fs.mkdtemp(path.join(await fs.realpath(os.tmpdir()),'adam-personal-push-'));
  let app, calls=[];
  try {
    const call=async(method,body,token=owner)=>fetch(app.url+'/api/v1/push',{
      method,headers:{Authorization:'Bearer '+token,...(body===undefined?{}:{'Content-Type':'application/json'})},
      body:body===undefined?undefined:JSON.stringify(body),
    });
    const fixture={endpoint:'https://fcm.googleapis.com/push-synthetic',expirationTime:null,keys:{p256dh:'abc',auth:'def'}};
    const key='A'.repeat(87);
    app=await start(config(directory),()=>epoch*1000);
    assert.deepEqual(await (await call('GET')).json(),{enabled:false,publicKey:null});
    assert.equal((await call('POST',fixture)).status,404);
    await app.close();
    app=await start(config(directory),()=>epoch*1000,{
      status:()=>({enabled:true,publicKey:key,state:'private'}),
      subscribe(subscription,options){
        if(subscription.endpoint==='https://denied.invalid')throw Object.assign(Error('private'),{status:400});
        if(subscription.endpoint==='https://failed.invalid')throw Error('private storage fault');
        calls.push(['subscribe',subscription,options]);
      },
      unsubscribe(endpoint){calls.push(['unsubscribe',endpoint]);},
    });
    assert.deepEqual(await (await call('GET')).json(),{enabled:true,publicKey:key});
    assert.equal((await call('POST',fixture,writer)).status,401);
    assert.equal((await call('POST',{...fixture,token:'exclude'})).status,400);
    assert.equal((await call('POST',{...fixture,keys:{...fixture.keys,extra:'exclude'}})).status,400);
    assert.equal((await call('POST',{...fixture,locale:'invalid'})).status,400);
    const denied=await call('POST',{...fixture,endpoint:'https://denied.invalid'});
    assert.equal(denied.status,400);
    assert.deepEqual(await denied.json(),{error:'invalid-push'});
    const failed=await call('POST',{...fixture,endpoint:'https://failed.invalid'});
    assert.equal(failed.status,503);
    assert.deepEqual(await failed.json(),{error:'push-unavailable'});
    assert.equal(calls.length,0);
    assert.deepEqual(await (await call('POST',{...fixture,locale:'tr'})).json(),{subscribed:true});
    assert.deepEqual(calls[0],['subscribe',fixture,{locale:'tr'}]);
    assert.equal((await call('DELETE',{endpoint:fixture.endpoint,locale:'tr'})).status,400);
    assert.deepEqual(await (await call('DELETE',{endpoint:fixture.endpoint})).json(),{subscribed:false});
    assert.deepEqual(calls[1],['unsubscribe',fixture.endpoint]);
  } finally {
    await app?.close();
    await fs.rm(directory,{recursive:true,force:true});
  }
});


test('optional personal journal is separately revisioned and canonicalized',async()=>{
  const directory=await fs.mkdtemp(path.join(await fs.realpath(os.tmpdir()),'adam-personal-journal-'));
  let app;
  try {
    const route='/api/v1/journal';
    const call=(method,journal,revision=0,token=owner)=>fetch(app.url+route,{method,
      headers:{Authorization:'Bearer '+token,...(method==='PUT'?{'Content-Type':'application/json'}:{})},
      body:method==='PUT'?JSON.stringify({revision,journal}):undefined});
    app=await start(config(directory),()=>epoch*1000);
    assert.equal((await call('GET')).status,404);
    await app.close();
    const canonical=input=>{
      const clean=parseJournalBackup(JSON.stringify(input));
      return makeJournalBackup(clean.entries,clean.results,'2025-02-19T00:00:00.000Z',clean.paper,clean.paperResults);
    };
    app=await start(config(directory),()=>epoch*1000,undefined,canonical);
    assert.deepEqual(await (await call('GET')).json(),{revision:0,journal:null});
    const snapshot=makeJournalBackup([{id:'sample',symbol:'XAU/USD',interval:'5m',source:'CSV',time:epoch,note:'Synthetic note'}],{});
    const injected={...snapshot,entries:snapshot.entries.map(entry=>({...entry,imageBytes:'not stored',secret:'not stored'}))};
    assert.equal((await call('PUT',null)).status,400);
    assert.equal((await call('PUT',{...snapshot,archives:[]})).status,400);
    assert.equal((await call('PUT',snapshot,0,writer)).status,401);
    assert.equal((await call('PUT',{...snapshot,exportedAt:'0'.repeat(1024*1024)})).status,413);
    const outcomes=await Promise.all([call('PUT',injected),call('PUT',injected)]);
    assert.deepEqual(outcomes.map(x=>x.status).sort(),[200,409]);
    const saved=await (await call('GET')).json();
    assert.equal(saved.revision,1);
    assert.equal(saved.journal.entries[0].note,'Synthetic note');
    assert.equal(saved.journal.entries[0].imageBytes,undefined);
    assert.equal(saved.journal.entries[0].secret,undefined);
    assert.deepEqual(await (await call('PUT',saved.journal,1)).json(),saved);
    assert.equal((await fs.stat(path.join(directory,'journal.json'))).mode&0o777,0o600);
    assert.deepEqual(await app.readWatch(),{revision:0,items:[]});
  } finally {
    await app?.close();
    await fs.rm(directory,{recursive:true,force:true});
  }
});
