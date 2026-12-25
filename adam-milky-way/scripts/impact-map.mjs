import {readFileSync,existsSync} from 'node:fs';
import {resolve,posix} from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
const project=fileURLToPath(new URL('../',import.meta.url));
const modules=/(?:\bfrom\s+|\bimport\s*(?:\(\s*)?|\bnew\s+URL\(\s*)['"](\.{1,2}\/[^'"?]+\.m?js)(\?v=\d+)?['"]/g;
const css=/(?:@import\s+(?:url\(\s*)?['"]|href=["'])([^'"?]+\.css)(\?v=\d+)?['"]/g;
const links=/<script\b[^>]*src=["']([^'"?]+\.js)(\?v=\d+)?["']/g;

export const entryPoints={
  index:'index.html',terminal:'src/observatory.js',terminalStyles:'src/observatory.css',shellStyles:'src/mission-shell.css',lab:'lab/index.html',
};
export const surfaceRoots={
  'Giriş / Parola':'src/access.js',
  'Grafik / Tetik':'src/scenario-trigger-display.js',
  'Örümcek / Görsel':'src/auto-chart-reading.js',
  'Ekran görüntüsü / Fiyat OCR':'src/image-axis.js',
  'Fiyat / Piyasa durumu':'src/trade-feed-context.js',
  'Tarama':'src/trade-desk.js',
  'Takiptekiler':'src/trade-watch.js',
  'Atölye':'src/workshop-comparison.js',
  'Arşiv':'src/archive-store.js',
  'Günlük / Yedek':'src/workspace-backup.js',
  'Samanyolu':'src/galaxy-scene.js',
};
function imports(path,input){
 const patterns=path.endsWith('.html')?[links,css]:path.endsWith('.css')?[css]:[modules];
 return patterns.flatMap(pattern=>[...input.matchAll(pattern)].flatMap(([,specifier,revision=''])=>{
  if(/^(?:https?:|data:|\/)/.test(specifier))return [];
  const where=posix.normalize(posix.join(posix.dirname(path),specifier));
  if(where.startsWith('../'))throw Error('Runtime asset escapes site: '+path+' → '+specifier);
  return [{path:where,revision}];
 }));
}
export function measureImpact(root=project,changed=[]){
 const edges=new Map(),aliases=new Map(),pending=Object.values(entryPoints).map(path=>({path,from:null,revision:''}));
 while(pending.length){
  const {path,from,revision}=pending.pop();
  if(from){
   const versions=aliases.get(path)??new Map();const sites=versions.get(revision)??new Set();sites.add(from);
   versions.set(revision,sites);aliases.set(path,versions);
  }
  if(edges.has(path))continue;
  const file=resolve(root,path);
  if(!existsSync(file))throw Error('Missing runtime asset: '+path+' from '+from);
  // Vendored third-party scripts are independently pinned and audited.
  const dependencies=path.startsWith('src/vendor/')?[]:imports(path,readFileSync(file,'utf8'));
  edges.set(path,new Set(dependencies.map(x=>x.path)));
  pending.push(...dependencies.map(edge=>({...edge,from:path})));
 }
 const reachable=(start,map=edges)=>{
  const seen=new Set(),stack=[start];
  while(stack.length){
   const f=stack.pop();if(seen.has(f))continue;seen.add(f);
   stack.push(...(map.get(f)??[]));
  }
  return seen;
 };
 const reverse=new Map();
 for(const [parent,deps] of edges)for(const dep of deps){const list=reverse.get(dep)??new Set();list.add(parent);reverse.set(dep,list);}
 const affected=new Set(changed.flatMap(path=>[...reachable(path,reverse)]));
 // Crossings through the coordinator are reported separately from direct
 // domain dependencies (the release badge alone doesn't affect each feature).
 const surfaces=Object.fromEntries(Object.entries(surfaceRoots).map(([name,asset])=>[name,{
  asset,reachable:edges.has(asset),dependencies:reachable(asset).size-1,affected:affected.has(asset)
 }]));
 const split=[...aliases].filter(([,versions])=>versions.size>1).map(([path,versions])=>({
  path,versions:Object.fromEntries([...versions].map(([v,from])=>[v||'(unpinned)',[...from].sort()]))
 }));
 return {runtimeAssets:edges.size,edges:[...edges.values()].reduce((n,s)=>n+s.size,0),surfaces,split,
  affectedEntryPoints:Object.entries(entryPoints).filter(([,path])=>affected.has(path)).map(([name])=>name)};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(resolve(process.argv[1])).href){
 const report=measureImpact(project,process.argv.slice(2));
 console.log(JSON.stringify(report,null,2));
 if(report.split.length||Object.values(report.surfaces).some(x=>!x.reachable))process.exitCode=1;
}
