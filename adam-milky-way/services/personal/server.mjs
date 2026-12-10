import http from 'node:http';
import { createHash, randomUUID, timingSafeEqual } from 'node:crypto';
import { constants as fsFlags } from 'node:fs';
import * as fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MAX_JOURNAL = 1024 * 1024;
const MAX_WATCH = 96 * 1024, MAX_FEED = 128 * 1024, MAX_PUSH = 8 * 1024, BODY_TIMEOUT = 4000;
const tokenPattern = /^[a-zA-Z0-9_-]{32,512}$/;
const brokerPattern = /^[a-zA-Z0-9][a-zA-Z0-9._+\-]{0,47}$/;
const intervalKeys = new Map([['5','5'],['60','60'],['240','240'],['M5','5'],['H1','60'],['H4','240']]);
const symbols = ['XAU/USD','XCU/USD'];
const millis = () => Date.now();
const defaultRepo = fileURLToPath(new URL('../../',import.meta.url));
const validRevision = v => Number.isSafeInteger(v) && v >= 0;
const sameRows = (a,b) => JSON.stringify(a) === JSON.stringify(b);
const hydrateHash = value => createHash('sha256').update(value).digest();

function fail(code, status) {
  const error = new Error(code);
  error.status=status;
  return error;
}
function exact(object, keys) {
  return object && typeof object === 'object' && !Array.isArray(object) &&
    Object.keys(object).length === keys.length && keys.every(key => Object.hasOwn(object,key));
}
function tokenValid(value,expected) {
  if (typeof value !== 'string' || !value.startsWith('Bearer ')) return false;
  const token=value.slice(7);
  return tokenPattern.test(token) && timingSafeEqual(hydrateHash(token),expected);
}
function canonicalInterval(value) {
  return typeof value === 'number' || typeof value === 'string' ? intervalKeys.get(String(value)) : undefined;
}
function canonicalOrigin(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && url.origin === value && !url.username && !url.password ? url.origin : null;
  } catch { return null; }
}

export function readPersonalConfig(env = process.env) {
  return {
    ownerToken:env.ADAM_OWNER_TOKEN,
    feedWriterToken:env.ADAM_FEED_WRITER_TOKEN,
    origin:env.ADAM_ORIGIN,
    runtimeDir:env.ADAM_RUNTIME_DIR,
    host:env.ADAM_HOST || '127.0.0.1',
    port:env.ADAM_PORT === undefined ? 8787 : Number(env.ADAM_PORT),
    brokerSymbols:{'XAU/USD':env.ADAM_XAU_BROKER_SYMBOL,'XCU/USD':env.ADAM_XCU_BROKER_SYMBOL},
  };
}

function validateConfig(input) {
  if (!input || !tokenPattern.test(input.ownerToken || '') || !tokenPattern.test(input.feedWriterToken || '') ||
      input.ownerToken===input.feedWriterToken || !canonicalOrigin(input.origin) ||
      typeof input.runtimeDir!=='string' || !path.isAbsolute(input.runtimeDir)) throw Error('invalid-config');
  const host=input.host || '127.0.0.1', port=input.port ?? 8787;
  if (!['127.0.0.1','::1'].includes(host) || !Number.isInteger(port) || port<0 || port>65535) throw Error('invalid-bind');
  const brokers=Object.fromEntries(symbols.map(symbol => {
    const code=input.brokerSymbols?.[symbol];
    if (typeof code!=='string'||!brokerPattern.test(code)||!code.toUpperCase().startsWith(symbol.replace('/',''))) throw Error('invalid-broker-map');
    return [symbol,code];
  }));
  if (brokers['XAU/USD']===brokers['XCU/USD']) throw Error('invalid-broker-map');
  return { ownerHash:hydrateHash(input.ownerToken), writerHash:hydrateHash(input.feedWriterToken),
    origin:input.origin, runtimeDir:path.resolve(input.runtimeDir), host, port, brokers };
}
function isInside(dir, repo) {
  const child=path.relative(repo,dir);
  return !child || (!child.startsWith('..'+path.sep) && child!=='..' && !path.isAbsolute(child));
}
async function privateRuntime(dir,repoDir) {
  const app=await fs.realpath(repoDir);
  const parent=path.dirname(app);
  const parentCheckout=await fs.lstat(path.join(parent,'.git')).catch(error=>{
    if (error.code==='ENOENT') return null;
    throw error;
  });
  const repo=parentCheckout?parent:app;
  if (isInside(dir,repo)) throw Error('runtime-inside-repo');
  // Require an existing, private OS directory; creating arbitrary parents risks writing through links.
  const info=await fs.lstat(dir);
  const real=await fs.realpath(dir);
  if (isInside(real,repo) || real!==dir || !info.isDirectory() || info.isSymbolicLink() ||
    (info.mode & 0o077) || (typeof process.getuid==='function' && info.uid!==process.getuid())) throw Error('runtime-not-private');
  return {dir:real,dev:info.dev,ino:info.ino};
}

function serialLock() {
  let pending = Promise.resolve();
  return callback => {
    const operation = pending.then(callback);
    pending = operation.catch(() => {});
    return operation;
  };
}

function createDisk({dir,dev,ino}) {
  async function checkDirectory() {
    const current=await fs.lstat(dir);
    if(!current.isDirectory()||current.isSymbolicLink()||current.dev!==dev||current.ino!==ino||(current.mode&0o077))
      throw Error('invalid-runtime');
  }
  return {
    async read(name, limit) {
      let file;
      try {
        await checkDirectory();
        file=await fs.open(path.join(dir,name),fsFlags.O_RDONLY | fsFlags.O_NOFOLLOW | fsFlags.O_NONBLOCK);
        const stat=await file.stat();
        if (!stat.isFile()||stat.size>limit||(stat.mode&0o077)||
            (typeof process.getuid==='function' && stat.uid!==process.getuid())) throw Error('invalid-storage');
        const output=Buffer.alloc(limit+1);
        let offset=0;
        while (offset < output.length) {
          const {bytesRead}=await file.read(output,offset,output.length-offset,null);
          if (!bytesRead) break;
          offset+=bytesRead;
        }
        if (offset>limit) throw Error('invalid-storage');
        return JSON.parse(output.subarray(0,offset).toString('utf8'));
      } catch (error) {
        if (error.code==='ENOENT' && !file) {
          // Distinguish a missing snapshot (correctly empty) and a removed runtime directory.
          if(await checkDirectory().then(()=>true,()=>false))return null;
        }
        throw fail('storage-unavailable',503);
      } finally { await file?.close().catch(()=>{}); }
    },
    async write(name, payload, limit) {
      const serialized=Buffer.from(JSON.stringify(payload));
      if (serialized.length>limit) throw fail('body-too-large',413);
      let file;
      const temp=path.join(dir,'.'+name+'.'+randomUUID());
      try {
        await checkDirectory();
        file=await fs.open(temp,'wx',0o600);
        await file.writeFile(serialized);
        await file.sync();
        await file.close(); file=null;
        await checkDirectory();
        await fs.rename(temp,path.join(dir,name));
      } catch {
        throw fail('storage-unavailable',503);
      } finally {
        await file?.close().catch(()=>{});
        await fs.unlink(temp).catch(()=>{});
      }
    },
  };
}

function readJson(req, limit) {
  if (!/^application\/json(?:\s*;\s*charset=utf-8)?$/i.test(req.headers['content-type'] || '') ||
      (req.headers['content-encoding'] && req.headers['content-encoding']!=='identity')) {
    return Promise.reject(fail('json-required',415));
  }
  const size=Number(req.headers['content-length']);
  if (Number.isFinite(size) && size>limit) return Promise.reject(fail('body-too-large',413));
  return new Promise((resolve,reject)=>{
    const chunks=[]; let bytes=0, finished=false;
    const finish=(error,value)=>{
      if (finished) return; finished=true;
      clearTimeout(timeout); req.off('data',onData);
      if (error) reject(error); else resolve(value);
    };
    const timeout=setTimeout(()=>{
      req.pause();
      finish(fail('body-timeout',408));
    },BODY_TIMEOUT);
    timeout.unref?.();
    const onData=chunk=>{
      bytes+=chunk.length;
      if (bytes>limit) { req.pause();finish(fail('body-too-large',413)); }
      else chunks.push(chunk);
    };
    req.on('data',onData);
    req.once('end',()=>{
      try {finish(null,JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(Buffer.concat(chunks))));}
      catch {finish(fail('invalid-json',400));}
    });
    req.once('error',()=>finish(fail('bad-request',400)));
    req.once('aborted',()=>finish(fail('bad-request',400)));
  });
}

function feedValues(body, brokers, checkedAt) {
  if (!exact(body,['symbol','interval','brokerSymbol','series'])||!symbols.includes(body.symbol)) throw fail('invalid-feed',400);
  const interval=canonicalInterval(body.interval), step=Number(interval)*60;
  if (!interval || body.brokerSymbol!==brokers[body.symbol] ||
    !Array.isArray(body.series)||!body.series.length||body.series.length>300) throw fail('invalid-feed',400);
  let previous=0;
  for (const bar of body.series) {
    if (!Array.isArray(bar)||bar.length!==5||!bar.every(Number.isFinite)) throw fail('invalid-feed',400);
    const [time,open,high,low,close]=bar;
    if (!Number.isSafeInteger(time)||time<=previous||time+step>checkedAt||
        high<Math.max(open,close)||low>Math.min(open,close)) throw fail('invalid-feed',400);
    previous=time;
  }
  return {symbol:body.symbol,interval,brokerSymbol:body.brokerSymbol,series:body.series,lastClosedAt:previous+step};
}

function feedFile(symbol,interval) { return 'feed-'+(symbol==='XAU/USD'?'xau':'xcu')+'-'+interval+'.json'; }
const routes={
  '/api/v1/watch':['GET','PUT'],
  '/api/v1/journal':['GET','PUT'],
  '/api/v1/feed':['GET','POST'],
  '/api/v1/push':['GET','POST','DELETE'],
};

function pushSubscription(body) {
  const required=['endpoint','keys'], allowed=new Set([...required,'expirationTime','locale']);
  if(!body||typeof body!=='object'||Array.isArray(body)||required.some(field=>!Object.hasOwn(body,field))||
    Object.keys(body).some(field=>!allowed.has(field)))throw fail('invalid-push',400);
  if(typeof body.endpoint!=='string'||!body.endpoint.length||body.endpoint.length>2048||
    !exact(body.keys,['p256dh','auth'])||[body.keys.p256dh,body.keys.auth].some(key=>typeof key!=='string'||key.length<1||key.length>180)||
    (body.expirationTime!=null&&(!Number.isSafeInteger(body.expirationTime)||body.expirationTime<0))||
    (body.locale!==undefined&&!['en','tr'].includes(body.locale)))throw fail('invalid-push',400);
  return {subscription:{endpoint:body.endpoint,expirationTime:body.expirationTime??null,
    keys:{p256dh:body.keys.p256dh,auth:body.keys.auth}},locale:body.locale||'en'};
}
async function routePush(push,req,url) {
  if(url.search)throw fail('bad-request',400);
  if(!push) {
    if(req.method==='GET')return {enabled:false,publicKey:null};
    throw fail('push-unavailable',404);
  }
  if(req.method==='GET'){
    try {
      const status=await push.status();
      if(status?.enabled!==true)return {enabled:false,publicKey:null};
      if(typeof status.publicKey!=='string'||!/^[-_a-zA-Z0-9]{87}$/.test(status.publicKey))throw Error('publicKey');
      return {enabled:true,publicKey:status.publicKey};
    } catch {throw fail('push-unavailable',503);}
  }
  const body=await readJson(req,MAX_PUSH);
  const adding=req.method==='POST';
  const prepared=adding?pushSubscription(body):null;
  if(!adding&&(!exact(body,['endpoint'])||typeof body.endpoint!=='string'||!body.endpoint.length||body.endpoint.length>2048))
    throw fail('invalid-push',400);
  try {
    if(adding)await push.subscribe(prepared.subscription,{locale:prepared.locale});
    else await push.unsubscribe(body.endpoint);
    return {subscribed:adding};
  } catch(error) {
    if(error?.status===400)throw fail('invalid-push',400);
    if(error?.status===404)throw fail('push-unavailable',404);
    throw fail('push-unavailable',503);
  }
}
function response(res,status,payload) {
  if(res.destroyed||res.writableEnded)return;
  if(payload===undefined){res.writeHead(status);res.end();return;}
  const body=JSON.stringify(payload);
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Content-Length':Buffer.byteLength(body)});
  res.end(body);
}

export async function createPersonalServer({config, cleanTradeWatchItems, validateJournalBackup, push, now=millis, repoDir=defaultRepo} = {}) {
  if(typeof cleanTradeWatchItems!=='function' || typeof now!=='function')throw Error('missing-validator');
  if(validateJournalBackup!=null&&typeof validateJournalBackup!=='function')throw Error('invalid-journal-validator');
  if(push&&['status','subscribe','unsubscribe'].some(method=>typeof push[method]!=='function'))throw Error('invalid-push-controller');
  const settings=validateConfig(config);
  const disk=createDisk(await privateRuntime(settings.runtimeDir,repoDir));
  const watchLock=serialLock(), feedLock=serialLock(), journalLock=serialLock();

  function cleanJournal(journal) {
    const accepted=new Set(['format','version','exportedAt','entries','results','paper','paperResults']);
    const valid=value=>value&&typeof value==='object'&&!Array.isArray(value)&&value.format==='ADAM-Milky-Way-Journal'&&
      Array.isArray(value.entries)&&Object.keys(value).every(key=>accepted.has(key));
    if(!valid(journal))throw Error('invalid-journal');
    const clean=validateJournalBackup(journal);
    if(!valid(clean))throw Error('invalid-journal');
    return clean;
  }
  async function storedJournal() {
    const cached=await disk.read('journal.json',MAX_JOURNAL);
    if(cached===null)return {revision:0,journal:null};
    try {
      if(!exact(cached,['revision','journal'])||!validRevision(cached.revision))throw Error('revision');
      return {revision:cached.revision,journal:cleanJournal(cached.journal)};
    } catch {throw fail('storage-unavailable',503);}
  }

  async function storedWatch() {
    const stored=await disk.read('watch.json',MAX_WATCH);
    if (stored===null) return {revision:0,items:[]};
    try {
      if(!exact(stored,['revision','items'])||!validRevision(stored.revision))throw Error('revision');
      return {revision:stored.revision,items:cleanTradeWatchItems(stored.items)};
    } catch {throw fail('storage-unavailable',503);}
  }
  async function storedFeed(symbol,interval,checkedAt) {
    const stored=await disk.read(feedFile(symbol,interval),MAX_FEED);
    if(stored===null)return null;
    try {
      if(!exact(stored,['symbol','interval','brokerSymbol','series','lastClosedAt','receivedAt'])||
        stored.symbol!==symbol||stored.interval!==interval||stored.brokerSymbol!==settings.brokers[symbol]||
        !Number.isSafeInteger(stored.receivedAt)||stored.receivedAt<=0||stored.receivedAt>checkedAt)throw Error('record');
      const validation=feedValues({symbol:stored.symbol,interval:stored.interval,brokerSymbol:stored.brokerSymbol,series:stored.series},
        settings.brokers,stored.receivedAt);
      if(validation.lastClosedAt!==stored.lastClosedAt)throw Error('close');
      return {...validation,receivedAt:stored.receivedAt};
    } catch {throw fail('storage-unavailable',503);}
  }
  const server=http.createServer({headersTimeout:5000,requestTimeout:10000,keepAliveTimeout:2500,maxHeaderSize:8192},async(req,res)=>{
    res.setHeader('Cache-Control','no-store');
    res.setHeader('X-Content-Type-Options','nosniff');
    res.setHeader('Referrer-Policy','no-referrer');
    res.setHeader('Vary','Origin');
    try {
      const origin=req.headers.origin;
      if(origin!==undefined && origin!==settings.origin)throw fail('origin-forbidden',403);
      if(origin===settings.origin)res.setHeader('Access-Control-Allow-Origin',settings.origin);
      if(typeof req.url!=='string'||!req.url.startsWith('/')||req.url.startsWith('//')||req.url.length>1024||req.url.includes('#'))throw fail('bad-request',400);
      const url=new URL(req.url,'http://local.invalid'), methods=Object.hasOwn(routes,url.pathname)?routes[url.pathname]:null;
      if(req.method==='OPTIONS') {
        const requested=req.headers['access-control-request-method'];
        const headers=String(req.headers['access-control-request-headers']??'')
          .split(',').map(item=>item.trim().toLowerCase()).filter(Boolean);
        if(origin!==settings.origin||!methods?.includes(requested)||
          headers.some(header=>!['authorization','content-type'].includes(header)))throw fail('preflight-forbidden',403);
        res.setHeader('Access-Control-Allow-Methods',requested);
        res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type');
        res.setHeader('Vary','Origin, Access-Control-Request-Method, Access-Control-Request-Headers');
        return response(res,204);
      }
      const writer=url.pathname==='/api/v1/feed'&&req.method==='POST';
      if(!tokenValid(req.headers.authorization,writer?settings.writerHash:settings.ownerHash)) {
        res.setHeader('WWW-Authenticate','Bearer');
        throw fail('unauthorized',401);
      }
      if(!methods)throw fail('route-unavailable',404);
      if(!methods.includes(req.method)) {
        res.setHeader('Allow',methods.join(', '));
        throw fail('method-not-allowed',405);
      }
      if(req.method==='GET' && (req.headers['transfer-encoding'] || Number(req.headers['content-length'])>0))
        throw fail('bad-request',400);
      if(url.pathname==='/api/v1/push')return response(res,200,await routePush(push,req,url));
      if(url.pathname==='/api/v1/journal') {
        if(!validateJournalBackup)throw fail('route-unavailable',404);
        if(url.search)throw fail('bad-request',400);
        if(req.method==='GET')return response(res,200,await journalLock(storedJournal));
        const body=await readJson(req,MAX_JOURNAL);
        if(!exact(body,['revision','journal'])||!validRevision(body.revision))throw fail('invalid-journal',400);
        let journal;
        try {journal=cleanJournal(body.journal);} catch {throw fail('invalid-journal',400);}
        return response(res,200,await journalLock(async()=>{
          const current=await storedJournal();
          if(body.revision!==current.revision)throw fail('revision-conflict',409);
          if(sameRows(journal,current.journal))return current;
          if(current.revision===Number.MAX_SAFE_INTEGER)throw fail('storage-unavailable',503);
          const next={revision:current.revision+1,journal};
          await disk.write('journal.json',next,MAX_JOURNAL);
          return next;
        }));
      }
      if(url.pathname==='/api/v1/watch') {
        if(url.search)throw fail('bad-request',400);
        if(req.method==='GET') return response(res,200,await watchLock(storedWatch));
        const body=await readJson(req,MAX_WATCH);
        if(!exact(body,['revision','items'])||!validRevision(body.revision))throw fail('invalid-watch',400);
        let items;
        try {items=cleanTradeWatchItems(body.items);} catch {throw fail('invalid-watch',400);}
        return response(res,200,await watchLock(async()=>{
          const current=await storedWatch();
          if(body.revision!==current.revision)throw fail('revision-conflict',409);
          if(sameRows(items,current.items))return current;
          if(current.revision===Number.MAX_SAFE_INTEGER)throw fail('storage-unavailable',503);
          const next={revision:current.revision+1,items};
          await disk.write('watch.json',next,MAX_WATCH);
          return next;
        }));
      }
      if(req.method==='POST') {
        if(url.search)throw fail('bad-request',400);
        const body=await readJson(req,MAX_FEED);
        const checkedAt=Math.floor(now()/1000);
        const record=feedValues(body,settings.brokers,checkedAt);
        return response(res,200,await feedLock(async()=>{
          const current=await storedFeed(record.symbol,record.interval,checkedAt);
          if(current&&record.lastClosedAt<current.lastClosedAt)throw fail('feed-older-than-stored',409);
          if(!current||!sameRows(record.series,current.series)) {
            await disk.write(feedFile(record.symbol,record.interval),{...record,receivedAt:checkedAt},MAX_FEED);
          }
          return {accepted:record.series.length,lastClosedAt:record.lastClosedAt,source:'MT5'};
        }));
      }
      const params=url.searchParams;
      if(params.size!==2||params.getAll('symbol').length!==1||params.getAll('interval').length!==1)
        throw fail('invalid-feed-scope',400);
      const symbol=params.get('symbol'),interval=canonicalInterval(params.get('interval'));
      if(!symbols.includes(symbol)||!interval)throw fail('invalid-feed-scope',400);
      const checkedAt=Math.floor(now()/1000);
      const feed=await feedLock(()=>storedFeed(symbol,interval,checkedAt));
      if(!feed)throw fail('feed-unavailable',404);
      const maxAge=Math.max(900,Number(interval)*60*2.5);
      if(checkedAt-feed.lastClosedAt>maxAge)throw fail('feed-stale',404);
      return response(res,200,{...feed,source:'MT5',stale:false,live:true});
    } catch(error) {
      // Never log or return request bodies, credentials, private paths, or exception stacks.
      if(res.destroyed||res.writableEnded)return;
      if(!req.complete)res.setHeader('Connection','close');
      response(res,error.status||500,{error:error.status?error.message:'unavailable'});
    }
  });
  server.maxConnections=32;
  server.maxHeadersCount=32;
  server.timeout=12000;
  return {server,host:settings.host,port:settings.port,readWatch:()=>watchLock(storedWatch)};
}

async function main() {
  const {cleanTradeWatchItems}=await import('../../src/trade-watch.js');
  const {server,host,port}=await createPersonalServer({config:readPersonalConfig(),cleanTradeWatchItems});
  await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(port,host,resolve);});
}
if(process.argv[1]&&import.meta.url===pathToFileURL(path.resolve(process.argv[1])).href) {
  main().catch(()=>{process.exitCode=1;});
}
