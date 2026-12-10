// Run verified full regression laps sequentially, keeping resumable receipts.
// Target points to a reviewed directory such as v94 or v95. Never edits source.
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {statSync,readFileSync,mkdirSync,writeFileSync,renameSync,openSync,closeSync,unlinkSync,appendFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const app=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const work=path.dirname(app);
const state=path.resolve(process.argv[2]||'');
const total=Number(process.argv[3]??100);
assert(state!==process.cwd()&&state!==app,'Specify a separate private receipt directory');
assert(Number.isSafeInteger(total)&&total>0&&total<=100,'Choose 1–100 rounds');
mkdirSync(state,{recursive:true,mode:0o700});
const lock=path.join(state,'runner.lock');
const owner=randomUUID(), leaseMs=245000;
function leaseText(){return JSON.stringify({owner,pid:process.pid,updated:Date.now()});}
function takeLock(){
  for(let i=0;i<2;i++){
    try{const d=openSync(lock,'wx',0o600);try{writeFileSync(d,leaseText());}finally{closeSync(d);}return;}
    catch(e){
      if(e.code!=='EEXIST')throw e;
      const age=Date.now()-statSync(lock).mtimeMs;
      // A PID alone is not a durable identity across cloud restarts. The
      // owning process renews the lease before each bounded child process.
      if(age<=leaseMs)throw Error('An audit runner has an active lease.');
      unlinkSync(lock);
    }
  }
  throw Error('Could not acquire audit lease.');
}
function ownsLock(){
  try{return JSON.parse(readFileSync(lock,'utf8')).owner===owner;}catch{return false;}
}
function heartbeat(){
  if(!ownsLock())throw Error('The audit lease is no longer owned by this runner.');
  const file=lock+'.'+owner;
  writeFileSync(file,leaseText(),{mode:0o600});renameSync(file,lock);
}
const readJSON=file=>{try{return JSON.parse(readFileSync(file,'utf8'));}catch(e){if(e.code==='ENOENT')return null;throw e;}};
function commit(file,data){
  const temp=file+'.'+process.pid+'.tmp';
  writeFileSync(temp,JSON.stringify(data,null,2),{mode:0o600});renameSync(temp,file);
}
function target(){
  try{
    const raw=readFileSync(path.join(state,'target.txt'),'utf8').trim();
    if(!/^v\d{1,4}$/.test(raw))throw Error('target.txt must name a reviewed vNN directory');
    const dir=path.join(work,raw);
    if(!statSync(dir).isDirectory())throw Error('Audit target is missing');
    return dir;
  }catch(e){if(e.code==='ENOENT')return app;throw e;}
}
function test(root,entry,env={}){
  return spawnSync(process.execPath,[entry],{cwd:root,encoding:'utf8',env:{...process.env,...env},
    maxBuffer:4*1024*1024,timeout:180000});
}
takeLock();
try{
  for(let lap=1;lap<=total;lap++){
    const file=path.join(state,'round-'+String(lap).padStart(3,'0')+'.json');
    if(readJSON(file)?.status==='passed')continue;
    const start=new Date().toISOString(),root=target(),version=path.basename(root);
    // Entry first, and then the complete source/module regression set. The
    // credential is generated inside the browser fixture; no broker, website
    // password, personal account or live order is involved.
    const suite=[['entry-browser','scripts/browser-smoke.mjs',{ADAM_AUDIT_LAP:String(lap)}],
      ['whole-regression','tests/release-check.mjs',{}]];
    const entries=[];
    for(const [name,entry,env] of suite){
      heartbeat();
      const r=test(root,entry,env),passed=r.status===0&&!r.error;
      entries.push({name,passed,short:(r.stdout??'').trim().split('\n').at(-1)??'',
        ...(!passed?{failure:(r.stderr??'').slice(-6000),error:r.error?.message}: {})});
      if(!passed)break;
    }
    const pass=entries.length===suite.length&&entries.every(x=>x.passed);
    heartbeat();
    const receipt={lap,version,start,end:new Date().toISOString(),status:pass?'passed':'blocked',entries};
    commit(file,receipt);
    appendFileSync(path.join(state,'attempts.ndjson'),JSON.stringify(receipt)+'\n',{mode:0o600});
    console.log('Round '+lap+'/'+total+' '+version+': '+(pass?'PASS':'BLOCKED'));
    if(!pass){process.exitCode=1;break;}
  }
}finally{try{if(ownsLock())unlinkSync(lock);}catch{}}
