import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, extname } from 'node:path';
const root = fileURLToPath(new URL('../', import.meta.url));
const count = process.argv[2];
if (!/^\d{1,8}$/.test(count ?? '')) throw Error('Usage: node scripts/set-release-version.mjs 43');
const edit = (name, update) => {
  const path = resolve(root, name), original = readFileSync(path, 'utf8');
  const next = update(original);
  if (next !== original) writeFileSync(path, next);
};
edit('index.html', s => s.replace(/(src\/access\.(?:js|css)\?v=)\d+/g,(_,prefix) => prefix+count).replace(/aria-label="Release \d+">v\d+</g, 'aria-label="Release '+count+'">v'+count+'<'));
edit('src/release.js', s => s.replace(/(releaseVersion = ')\d+/, (_,prefix)=>prefix+count));
for (const entry of readdirSync(resolve(root,'src'))) {
  if (extname(entry) !== '.js') continue;
  edit('src/'+entry, s => s.replace(/((?:\bfrom\s+|\bimport\s*\(\s*|\bnew\s+URL\(\s*)['"])(\.{1,2}\/[^'"?#]+\.js)(?:\?v=\d+)?(['"])/g,
    (whole,prefix,path,quote) => dirname(path) === '.' ? prefix+path+'?v='+count+quote : whole));
}
console.log('Local app asset version:',count);
