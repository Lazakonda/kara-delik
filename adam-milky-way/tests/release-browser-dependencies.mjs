import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read = path => readFileSync(new URL('../../.github/' + path, import.meta.url), 'utf8');
const workflow = read('workflows/adam-milky-way-check.yml');
const install = /^\s*npm ci --prefix "\$RUNNER_TEMP\/adam-e2e" --include=dev --ignore-scripts --no-audit --no-fund\s*$/m;
assert.match(workflow, install, 'browser CI must install from its committed lockfile with lifecycle scripts disabled');
assert.doesNotMatch(workflow, /^\s*npm install\b/m, 'the browser workflow must not resolve unpinned dependencies');
assert.match(workflow, /cp "\$GITHUB_WORKSPACE\/\.github\/ci\/milky-way-browser\/"\{package\.json,package-lock\.json\} "\$RUNNER_TEMP\/adam-e2e\//);
const manifest = JSON.parse(read('ci/milky-way-browser/package.json'));
const lock = JSON.parse(read('ci/milky-way-browser/package-lock.json'));
const version = manifest.devDependencies.playwright;
assert.equal(manifest.private,true);
assert.match(version, /^\d+\.\d+\.\d+$/);
assert.equal(lock.lockfileVersion,3);
assert.deepEqual(lock.packages[''].devDependencies,manifest.devDependencies);
const {packages} = lock;
assert.deepEqual(Object.keys(packages).sort(), ['', 'node_modules/fsevents', 'node_modules/playwright', 'node_modules/playwright-core']);
for(const name of ['playwright','playwright-core','fsevents']){
  const entry=packages['node_modules/'+name];
  assert.equal(entry.resolved,'https://registry.npmjs.org/'+name+'/-/'+name+'-'+entry.version+'.tgz');
  assert.match(entry.integrity,/^sha512-[A-Za-z0-9+/]{86}==$/);
}
assert.equal(packages['node_modules/playwright'].version,version);
assert.equal(packages['node_modules/playwright-core'].version,version);
assert.equal(packages['node_modules/playwright'].dependencies['playwright-core'],version);
assert.equal(packages['node_modules/playwright'].optionalDependencies.fsevents,packages['node_modules/fsevents'].version);
assert.deepEqual(packages['node_modules/fsevents'].os,['darwin']);
assert.equal(packages['node_modules/fsevents'].optional,true);
console.log('Browser release dependencies install from the committed npm integrity lock.');

assert.match(workflow, /^ +node scripts\/adam-fx-draw-browser\.mjs[ \t]*$/m,
  'the release browser job must check FX and ICT coexistence, chart clearing and missing-data refusal');
console.log('Release browser job includes the ADAM FX and ICT safety suite.');
