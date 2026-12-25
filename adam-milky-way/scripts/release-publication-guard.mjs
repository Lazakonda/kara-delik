import {execFileSync} from 'node:child_process';

// The public Pages source is a Git tree. Check its names, never file
// contents, and never put potentially sensitive paths in public CI output.
export function privatePublicationKind(path){
  const parts=path.toLowerCase().split(/[\\/]/);
  const name=parts.at(-1);
  if(parts.slice(0,-1).some(part=>['.ssh','.aws','.gnupg','.secrets'].includes(part)))
    return 'private credential directory';
  if((/^\.env(?:\.|$)/.test(name)&&!/^\.env(?:\.[\w-]+)?\.(?:example|sample|template)$/.test(name))||
     /^\.(?:netrc|pypirc|npmrc)$/.test(name))
    return 'local credential configuration';
  if(/\.(?:pem|key|p12|pfx|kdbx|jks)$/.test(name)||/^id_(?:rsa|ed25519|ecdsa|dsa)(?:_sk)?$/.test(name))
    return 'private-key or credential container';
  if(/^(?:adam-milky-way-(?:journal|workspace)|adam-tarama-kaydi)(?: \(\d+\))?\.json$/.test(name)||
     /^adam-archive-before-[a-z0-9-]+-\d+m(?: \(\d+\))?\.csv$/.test(name)||/\.sqlite(?:3)?$/.test(name))
    return 'local workspace or archive export';
  return null;
}

export function verifyPublicationPaths(cwd){
  let tracked;
  try{
    tracked=execFileSync('git',['ls-files','--cached','--full-name','-z'],{
      cwd,encoding:'utf8',maxBuffer:16*1024*1024,stdio:['ignore','pipe','ignore']
    });
  }catch{
    throw Error('Publication path check requires a readable Git index.');
  }
  const paths=tracked.split('\0').filter(Boolean);
  if(!paths.length)throw Error('Publication path check found no versioned files.');
  const counts=new Map();
  for(const path of paths){
    const kind=privatePublicationKind(path);
    if(kind)counts.set(kind,(counts.get(kind)??0)+1);
  }
  if(counts.size)throw Error('Publication refused: '+[...counts].map(([kind,count])=>kind+' ('+count+')').join(', '));
  return paths.length;
}
