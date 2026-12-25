import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,mkdirSync,rmSync,writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {privatePublicationKind,verifyPublicationPaths} from '../scripts/release-publication-guard.mjs';

for(const path of ['.env','adam-milky-way/.ENV.local','adam-milky-way/.aws/credentials',
  'adam-milky-way/services/personal/local.pfx','id_ed25519','local.sqlite3',
  'adam-milky-way-workspace (2).json','adam-milky-way-journal.json','adam-tarama-kaydi.json','adam-archive-before-xau-usd-5m.csv'])
  assert(privatePublicationKind(path),'known private artifact class should be refused');
for(const path of ['.nojekyll','.env.example','app/.env.production.template','id_ed25519.pub',
  'adam-milky-way/src/terminal.v31.enc.json','adam-milky-way/lab/index.html',
  'adam-milky-way/services/personal/README.md','adam-milky-way/data/xauusd-m1-sample.csv'])
  assert.equal(privatePublicationKind(path),null,'expected public artifact class should remain allowed');

const gitDir=mkdtempSync(join(tmpdir(),'adam-publication-'));
const env={...process.env};
for(const name of Object.keys(env))if(/^GIT_(?:INDEX_FILE|DIR|WORK_TREE|COMMON_DIR|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES)$/.test(name))delete env[name];
const git=(...args)=>execFileSync('git',args,{cwd:gitDir,env,stdio:'ignore'});
try{
  // The fixture is isolated and contains no data, including the rejected file.
  git('init','-q');
  for(const path of ['index.html','adam-milky-way/.env.local']){
    if(path.includes('/'))mkdirSync(join(gitDir,'adam-milky-way'));
    writeFileSync(join(gitDir,path),'');
  }
  git('add','index.html');
  assert.equal(verifyPublicationPaths(gitDir),1);
  git('add','-f','adam-milky-way/.env.local');
  assert.throws(()=>verifyPublicationPaths(gitDir),e=>e.message.includes('local credential configuration (1)')&&
    !e.message.includes('.env.local')&&!e.message.includes(gitDir));
}finally{rmSync(gitDir,{recursive:true,force:true});}
console.log('Publication guard rejects staged private artifact classes without reading contents or logging filenames.');
