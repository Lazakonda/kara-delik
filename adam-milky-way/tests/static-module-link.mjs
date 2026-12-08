import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';
const { SourceTextModule, createContext } = vm;

if (!SourceTextModule) {
  const test = spawnSync(process.execPath,['--experimental-vm-modules',fileURLToPath(import.meta.url)],{encoding:'utf8'});
  assert.equal(test.status,0,test.stderr+'\n'+test.stdout);
  process.stdout.write(test.stdout);
} else {
  const modContext=createContext({});
  const cache=new Map();
  const load=url=>{
    if (url.protocol!=='file:') throw Error('Unexpected static external module: '+url);
    if (!cache.has(url.href)) cache.set(url.href,new SourceTextModule(readFileSync(fileURLToPath(url),'utf8'),{context:modContext,identifier:url.href}));
    return cache.get(url.href);
  };
  for (const entry of ['access.js','observatory.js','screenshot-worker.js','history-worker.js','csv-worker.js']) {
    const m=load(new URL('../src/'+entry,import.meta.url));
    if (m.status==='unlinked') await m.link((specifier,ref)=>load(new URL(specifier,ref.identifier)));
    assert.equal(m.status,'linked');
  }
  console.log('Entrypoints and worker import names linked without evaluating the protected terminal.');
}
