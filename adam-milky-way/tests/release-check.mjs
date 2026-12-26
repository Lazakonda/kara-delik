import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { verifyPublicationPaths } from '../scripts/release-publication-guard.mjs';

const root = fileURLToPath(new URL('..', import.meta.url));
verifyPublicationPaths(join(root,'..'));
console.log('Release publication paths passed the private-artifact gate.');
const files = (dir) => readdirSync(dir, { withFileTypes: true }).sort((a,b)=>a.name.localeCompare(b.name))
  .flatMap((entry) => entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]);
const sourceFiles = files(join(root, 'src')).filter((file) => file.endsWith('.js'));
const testFiles = files(join(root, 'tests')).filter((file) => file.endsWith('.mjs') && !file.endsWith('/release-check.mjs'));
for (const file of sourceFiles) {
  const source = readFileSync(file, 'utf8');
  const checked = spawnSync(process.execPath, ['--input-type=module', '--check'], { input: source, encoding: 'utf8' });
  assert.equal(checked.status, 0, file + ': ' + checked.stderr);
  for (const match of source.matchAll(/(?:\bfrom\s+|\bimport\s*\(\s*|\bnew\s+URL\(\s*)['"](\.{1,2}\/[^'"]+)['"]/g)) {
    const asset = match[1].split(/[?#]/)[0];
    assert(existsSync(join(dirname(file), asset)), file + ': missing ' + asset);
  }
}
for (const test of testFiles) {
  const ran = spawnSync(process.execPath, [test], { encoding: 'utf8', cwd: root, timeout: 60000 });
  assert.equal(ran.status, 0, test + ': ' + ran.error + '\n' + ran.stdout + '\n' + ran.stderr);
  process.stdout.write(ran.stdout);
}
console.log('Release checks passed: ' + sourceFiles.length + ' JavaScript modules and ' + testFiles.length + ' test files.');
