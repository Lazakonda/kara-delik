import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildChartPack,leaves,hints} from '../scripts/build-chart-pack.mjs';
import * as bundle from '../src/chart-core-pack.js';
import {prepareTerminalBoot} from '../src/release.js';
const source=path=>readFileSync(new URL('../src/'+path,import.meta.url),'utf8');
assert.equal(buildChartPack(),source('chart-core-pack.js'),'regenerate the public chart pack and bump its cache revision');
assert.deepEqual(bundle.chartAliases,leaves);
assert.deepEqual(bundle.chartHints,hints);
const pinned=new Set();
function collect(js){
  for(const [,ref] of js.matchAll(/from ['"](\.\/[a-z0-9.-]+\.js\?v=\d+)['"]/g)){
    const path=ref.slice(2);
    if(pinned.has(path))continue;
    pinned.add(path);
    collect(source(path.split('?')[0]));
  }
}
collect(source('observatory.js'));
assert.equal(new Set([...leaves,...hints]).size,leaves.length+hints.length);
for(const spec of [...leaves,...hints]){
 assert(pinned.has(spec),'outdated/non-static chart asset: '+spec);
 assert(!/(personal|workspace|password|backup|secret|archive|journal|broker|auth|login|storage|credential|user-|cloud)/i.test(spec));
}
const names=new Set(['chartAliases','chartHints']);
for(const spec of leaves){
 const original=await import('../src/'+spec);
 for(const [key,value] of Object.entries(original)){
  assert(!names.has(key),key);
  names.add(key);
  assert(Object.hasOwn(bundle,key),spec+' '+key);
  const packed=bundle[key];
  if(typeof value==='function')assert.equal(packed.toString(),value.toString(),key);
  else assert.equal(JSON.stringify(packed),JSON.stringify(value),key);
 }
}
assert.deepEqual(Object.keys(bundle).sort(),[...names].sort());
const html='<html><head><script type="module" src="src/observatory.js"></script></head><body></body></html>';
const normal=prepareTerminalBoot(html);
assert(!normal.includes('type="importmap"'));
const fast=prepareTerminalBoot(html,{warm:{bundle,start:1}});
assert(fast.indexOf('type="importmap"')<fast.indexOf('type="module"'));
const {imports}=JSON.parse(fast.match(/<script type="importmap">(.+?)<\/script>/)[1]);
const pack=source('release.js').match(/import\('(\.\/chart-core-pack.js\?v=\d+)'\)/)[1];
assert.equal(Object.keys(imports).length,leaves.length);
for(const leaf of leaves)assert.equal(imports['./src/'+leaf],'./src/'+pack.slice(2));
assert.equal((fast.match(/rel="modulepreload"/g)??[]).length,hints.length);
for(const unsafe of ['https://invalid.example/injected.js','../outside.js','</script>','bad.js?v=1"','a.js?v=5&x=3']){
 const out=prepareTerminalBoot(html,{warm:{bundle:{chartAliases:[unsafe],chartHints:hints}}});
 assert.equal(out,normal);
}
console.log('Local chart pack: '+leaves.length+' source modules, '+(names.size-2)+' named exports; checked import map, exact pins and fallback.');
