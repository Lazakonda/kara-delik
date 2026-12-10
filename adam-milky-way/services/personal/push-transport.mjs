import { ECDH, createECDH } from 'node:crypto';

// Exact hosts and known path prefixes only: never forward arbitrary URLs,
// accept regional wildcards, redirects, credentials, encoded path escapes,
// alternate ports or an operator-supplied proxy.
const patterns = new Map([
  ['fcm.googleapis.com',/^\/fcm\/send\/[A-Za-z0-9_:-]{16,1024}$/],
  ['updates.push.services.mozilla.com',/^\/wpush\/v[12]\/[A-Za-z0-9_-]{16,1024}$/],
  ['web.push.apple.com',/^\/[A-Za-z0-9_-]{16,1024}$/],
]);
export function validatePushEndpoint(raw) {
  if(typeof raw!=='string'||raw.length>1200||!/^[\x21-\x7e]+$/.test(raw))return null;
  let url;
  try{url=new URL(raw);}catch{return null;}
  if(url.protocol!=='https:'||url.username||url.password||url.port||url.search||url.hash||
    raw!==url.origin+url.pathname||!patterns.get(url.hostname)?.test(url.pathname))return null;
  return url.href;
}
function decoded(raw,size) {
  if(typeof raw!=='string'||!/^[\w-]+$/.test(raw)||raw.length!==Math.ceil(size*4/3))return null;
  const value=Buffer.from(raw,'base64url');
  return value.length===size&&value.toString('base64url')===raw?value:null;
}
function publicCurveKey(raw) {
  const key=decoded(raw,65);
  if(!key||key[0]!==4)return false;
  try{return ECDH.convertKey(key,'prime256v1').equals(key);}catch{return false;}
}
export function validatePushSubscription(raw,{now=Date.now()}={}) {
  const endpoint=validatePushEndpoint(raw?.endpoint);
  const expirationTime=raw?.expirationTime??null;
  if(!endpoint||!publicCurveKey(raw?.keys?.p256dh)||!decoded(raw?.keys?.auth,16)||
    (expirationTime!==null&&(!Number.isSafeInteger(expirationTime)||expirationTime<=now)))return null;
  return {endpoint,expirationTime,keys:{p256dh:raw.keys.p256dh,auth:raw.keys.auth}};
}
function validSubject(raw) {
  if(typeof raw!=='string'||raw.length>256||!/^[\x21-\x7e]+$/.test(raw))return false;
  if(/^mailto:[^@?]+@[^@?]+\.[^@?]+$/i.test(raw))return true;
  try{
    const url=new URL(raw);
    return url.protocol==='https:'&&url.hostname.includes('.')&&!url.username&&!url.password&&!url.hash;
  }catch{return false;}
}
export function createPushTransport({webPush,subject,publicKey,privateKey}={}) {
  const scalar=decoded(privateKey,32);
  if(typeof webPush?.sendNotification!=='function'||!validSubject(subject)||!publicCurveKey(publicKey)||!scalar)throw Error('push-config');
  try{
    const pair=createECDH('prime256v1');
    pair.setPrivateKey(scalar);
    if(pair.getPublicKey().toString('base64url')!==publicKey)throw Error('key-mismatch');
  }catch{throw Error('push-config');}
  return async function send({title,body,tag},raw){
    const subscription=validatePushSubscription(raw);
    if(!subscription)return {status:'gone'};
    if(typeof title!=='string'||title.length>100||typeof body!=='string'||body.length>200||!(/^[\w-]{1,32}$/).test(tag))return {status:'failed'};
    try{
      const response=await webPush.sendNotification(subscription,JSON.stringify({title,body,tag}),{
        vapidDetails:{subject,publicKey,privateKey},TTL:120,urgency:'normal',contentEncoding:'aes128gcm',timeout:8000,
      });
      return {status:response.statusCode>=200&&response.statusCode<300?'sent':'failed'};
    }catch(error){return {status:[404,410].includes(error?.statusCode)?'gone':'failed'};}
  };
}
