import assert from 'node:assert/strict';
import { createECDH } from 'node:crypto';
import { createAlertEngine } from '../services/personal/alerts.mjs';
import { createPushTransport, validatePushEndpoint, validatePushSubscription } from '../services/personal/push-transport.mjs';
import { freezeTradePlan } from '../src/trade-follow.js';

const at=1796820000, step=300;
const plan=freezeTradePlan('BTC/USD','5',{source:'Kraken',mode:'breakout',entry:100,stop:90,target:120,direction:1,closedAt:at},6);
const items=[{plan,savedAt:at+1,lastOutcome:null}];
const anchor=[at-step,99,100,98,99], wick=[at,99,101,98,99], confirms=[at,99,104,98,103];
const target=[at+step,103,120,102,119];
let clock=at+step+1, response={source:'Kraken',series:[anchor,wick]}, persisted, sent=[], failure, writesAllowed=true;
const deps={
  load:async()=>response, now:()=>clock,
  persist:async snapshot=>{if(!writesAllowed)return false;persisted=structuredClone(snapshot);},
  send:async (payload,sub)=>{
    assert.equal(sub.name,'fake');
    assert(!JSON.stringify(payload).includes('BTC'));
    assert.equal(persisted.rows.length,1,'persist first');
    sent.push(payload);
    if(failure)throw Object.assign(Error('provider'),{statusCode:failure});
  },
};
const sub={name:'fake'};
const fresh=()=>createAlertEngine(deps);
const poll=(engine=fresh(),p={})=>engine.poll({items,subscription:sub,snapshot:persisted,...p});

assert.equal((await poll()).sent,0);
response={source:'Kraken',series:[anchor,confirms]};clock++;
assert.equal((await poll()).sent,1);
assert.match(sent.at(-1).body,/takip kaydı/);
clock++;
assert.equal((await poll()).sent,0,'new process dedupes persisted activation');
response={source:'Kraken',series:[anchor,confirms,target]};clock=at+2*step+1;
assert.equal((await poll(fresh(),{locale:'en'})).sent,1);
assert.match(sent.at(-1).title,/Scenario watch/);
assert.notEqual(sent[0].tag,sent[1].tag);
clock++;
assert.equal((await poll()).sent,0,'terminal deduped');
assert.equal((await poll(fresh(),{subscription:null})).skipped,'unsubscribed');
assert.equal((await poll(fresh(),{items:[]})).snapshot.rows.length,0,'removed records pruned');
assert.equal((await poll()).sent,0,'already-settled cold baseline does not alert');
clock=at+step+1;persisted=undefined;
response={source:'Wrong',series:[anchor]};
assert.equal((await poll()).snapshot.rows.length,0);
response={source:'Kraken',series:[anchor],offline:true};
assert.equal((await poll()).snapshot.rows.length,0);
response={source:'Kraken',series:[anchor],providerState:{kind:'closed'}};
assert.equal((await poll()).snapshot.rows.length,0);
response={source:'Kraken',series:[anchor,wick]};
await poll();
response={source:'Kraken',series:[anchor,target]};clock=at+2*step+1;
assert.equal((await poll()).sent,0,'gap before observed result');
response={source:'Kraken',series:[anchor,confirms]};clock=at+step+1000;
assert.equal((await poll()).sent,0,'stale candle prevents delivery');
persisted=undefined; clock=at+step+1;
response={source:'Kraken',series:[anchor,wick]};
await poll();
response={source:'Kraken',series:[anchor,confirms]};clock++;
writesAllowed=false;
assert.equal((await poll()).skipped,'revoked');
writesAllowed=true;failure=503;
assert.equal((await poll()).failed,1);
clock++;
assert.equal((await poll()).failed,0,'failed or ambiguous submission is not retried');
failure=410;clock=at+2*step+1;response={source:'Kraken',series:[anchor,confirms,target]};
assert.equal((await poll()).gone,true);
assert.equal((await poll(fresh(),{signal:AbortSignal.abort()})).skipped,'aborted');

// The unsubscriber aborts an outstanding load; it cannot enqueue a send
// or overwrite the now-deleted subscription's snapshot.
let release;
const controller=new AbortController();
const interrupted=createAlertEngine({...deps,
  load:()=>new Promise(resolve=>{release=resolve;}),
  persist:()=>assert.fail('must not persist after unsubscribe'),
  send:()=>assert.fail('must not send after unsubscribe'),
});
const running=poll(interrupted,{signal:controller.signal});
assert.equal((await poll(interrupted)).skipped,'busy');
controller.abort();release({source:'Kraken',series:[anchor,confirms,target]});
assert.equal((await running).skipped,'aborted');

const token='A'.repeat(27), endpoint='https://fcm.googleapis.com/fcm/send/'+token;
const ec=createECDH('prime256v1');ec.generateKeys();
const publicKey=ec.getPublicKey().toString('base64url');
const privateKey=Buffer.concat([Buffer.alloc(32-ec.getPrivateKey().length),ec.getPrivateKey()]).toString('base64url');
const sub2={endpoint,expirationTime:null,keys:{p256dh:publicKey,auth:Buffer.alloc(16,5).toString('base64url')}};
assert.deepEqual(validatePushSubscription(sub2),sub2);
assert.equal(validatePushSubscription({...sub2,expirationTime:10}),null);
assert.equal(validatePushSubscription({...sub2,keys:{...sub2.keys,p256dh:Buffer.alloc(65).toString('base64url')}}),null);
for(const bad of ['https://127.0.0.1/'+token,endpoint+'?redirect=x',endpoint+'#x',
  endpoint.replace('googleapis.com','googleapis.com.evil.example'),endpoint.replace('https://','https://user@'),
  endpoint.replace('googleapis.com','googleapis.com:443'),endpoint.replace('/fcm/','/foo/../fcm/'),
  endpoint.replace('/fcm/','/%66cm/'),'https://wrong.push.apple.com/'+token])assert.equal(validatePushEndpoint(bad),null);
assert(validatePushEndpoint('https://updates.push.services.mozilla.com/wpush/v2/'+token));
assert(validatePushEndpoint('https://web.push.apple.com/'+token));
let calls=0;
const sendPush=createPushTransport({webPush:{sendNotification:async(s,p,o)=>{
  calls++;assert.deepEqual(s,sub2);assert.equal(JSON.parse(p).tag,'safe');assert.equal(o.TTL,120);assert.equal(o.proxy,undefined);
  if(calls===2)throw Object.assign(Error('gone'),{statusCode:410});
  return {statusCode:201};
}},subject:'mailto:push@owner.example',publicKey,privateKey});
assert.deepEqual(await sendPush({title:'ADAM',body:'Generic',tag:'safe'},sub2),{status:'sent'});
assert.deepEqual(await sendPush({title:'ADAM',body:'Generic',tag:'safe'},sub2),{status:'gone'});
assert.deepEqual(await sendPush({title:'ADAM',body:'Generic',tag:'safe'},{...sub2,endpoint:'https://127.0.0.1/'+token}),{status:'gone'});
assert.equal(calls,2);
assert.throws(()=>createPushTransport({webPush:{sendNotification(){}},subject:'mailto:push@owner.example',
  publicKey,privateKey:Buffer.alloc(32).toString('base64url')}),/push-config/);
console.log('Personal alerts: original-source, closed transitions, stale/gap guards, restart dedupe, revoke, generic payload and strict push transport passed.');
