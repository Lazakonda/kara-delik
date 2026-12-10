import assert from 'node:assert/strict';
import {createECDH} from 'node:crypto';
import {mkdtemp,rm,stat} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {createPersonalPush} from '../services/personal/push-service.mjs';
import {freezeTradePlan} from '../src/trade-follow.js';
const runtimeDir=await mkdtemp(path.join(tmpdir(),'adam-push-test-'));
const at=1800000000,step=300;
const row={savedAt:at+2,plan:freezeTradePlan('BTC/USD','5',{source:'Kraken',closedAt:at,
  mode:'breakout',direction:1,entry:100,stop:95,target:112},12)};
let now=at+step+1, series=[[at,99,101,98,99]], delivered=0;
const pair=createECDH('prime256v1');pair.generateKeys();
const subscription={endpoint:'https://fcm.googleapis.com/fcm/send/valid_test_abcdefgh123456789',
  expirationTime:null,keys:{p256dh:pair.getPublicKey().toString('base64url'),auth:Buffer.alloc(16).toString('base64url')}};
const dependencies={runtimeDir,publicKey:'test-key', now:()=>now,
  load:async()=>({source:'Kraken',series}),send:async (payload,sub)=>{
    assert.equal(sub.endpoint,subscription.endpoint);assert(!JSON.stringify(payload).includes('BTC'));
    delivered++;return {status:'sent'};
  }};
const tick=async app=>app.tick(async()=>({revision:1,items:[row]}));
try {
  const app=createPersonalPush(dependencies);
  await assert.rejects(app.controller.subscribe({...subscription,endpoint:'https://private.invalid/arbitrary'}),/unrecognized/);
  await app.controller.subscribe(subscription);
  assert.equal((await stat(path.join(runtimeDir,'push.json'))).mode&0o777,0o600);
  await tick(app);assert.equal(delivered,0);
  now++;
  series=[[at,99,103,98,102]];
  await tick(app);assert.equal(delivered,1);
  const restarted=createPersonalPush(dependencies);now++;
  await tick(restarted);assert.equal(delivered,1);
  await restarted.controller.unsubscribe(subscription.endpoint);
  series=[...series,[at+step,102,114,101,113]];now=at+2*step+1;
  await tick(restarted);assert.equal(delivered,1);
}finally{await rm(runtimeDir,{recursive:true,force:true});}
console.log('Private push controller: private snapshot, no initial flood, restart dedupe, generic text, allowlist and unsubscribe verified.');
